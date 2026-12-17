const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const ArticleModel = require('./Articles');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const {
  securityHeaders,
  requestLogger,
  createRateLimiter,
  requireApiToken,
} = require('./middleware');
dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

// Cloudinary and Multer imports
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Configure Cloudinary Storage for Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'article_images', 
    allowed_formats: ['jpg', 'png', 'gif'], 
  },
});

// Create Multer instance
const upload = multer({ storage });

app.use(securityHeaders);
app.use(requestLogger);
app.use(createRateLimiter({ maxRequests: 120, windowMs: 60_000 }));
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'news-portal-api' });
});

app.get('/version', (_req, res) => {
  res.json({ service: 'news-portal-api', version: '1.1.0', git_sha: process.env.GIT_SHA || 'dev' });
});

// Connect to MongoDB Databases
async function connectToDatabases() {
  try {
    // Connect to the Articles database
    await mongoose.connect(process.env.MONGO_URI_Articles, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Successfully connected to Articles database');

    // Connect to the Admins database using a separate connection
    const adminDb = mongoose.createConnection(process.env.MONGO_URI_Admins, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('Successfully connected to Admins database');

    // Use the `adminDb` connection for Admin model operations
    const Admin = adminDb.model('Admin', {
      name: String,
      email: String,
      password: String,
    });

    // Admin route
    app.post('/admin', async (req, res) => {
      const { name, email, password } = req.body;

      // Hash the password
      const hashedPassword = await bcrypt.hash(password, 10);

      const newAdmin = new Admin({
        name,
        email,
        password: hashedPassword,
      });

      try {
        await newAdmin.save();
        res.status(201).json({ message: 'Admin created successfully', admin: newAdmin });
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    });
  } catch (error) {
    console.error('Error connecting to MongoDB databases:', error.message);
  }
}

connectToDatabases();

// Routes for Articles CRUD operations
app.get('/', (req, res) => {
  const { q, category, status } = req.query;
  const filter = {};
  if (category && category !== 'All') {
    filter.category = category;
  }
  if (status && ['draft', 'in_review', 'published'].includes(status)) {
    filter.status = status;
  }
  if (q && String(q).trim()) {
    const regex = new RegExp(String(q).trim(), 'i');
    filter.$or = [{ title: regex }, { content: regex }, { author: regex }];
  }

  ArticleModel.find(filter)
    .sort({ timestamp: -1 })
    .then((articles) => res.json(articles))
    .catch((err) => res.status(500).json({ error: err.message }));
});

app.get('/article/:id', (req, res) => {
  const { id } = req.params;
  ArticleModel.findById(id)
    .then((article) => res.json(article))
    .catch((err) => res.status(500).json({ error: err.message }));
});

// Create Article with Image
app.post('/create', requireApiToken, upload.single('image'), async (req, res) => {
  const { title, content, author, category, status, tags } = req.body;

  try {
    const newArticle = new ArticleModel({
      title,
      content,
      author,
      category: category || 'General',
      status: ['draft', 'in_review', 'published'].includes(status) ? status : 'published',
      tags: Array.isArray(tags)
        ? tags
        : typeof tags === 'string'
        ? tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [],
      image: req.file ? req.file.path : null,
    });

    const savedArticle = await newArticle.save();
    res.status(201).json(savedArticle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Article with New Image
app.put('/update/:id', requireApiToken, upload.single('image'), async (req, res) => {
  const { title, content, author, category, status } = req.body;
  const updateFields = { title, content, author };
  if (category) updateFields.category = category;
  if (['draft', 'in_review', 'published'].includes(status)) updateFields.status = status;

  if (req.file) {
    updateFields.image = req.file.path;
  }

  try {
    const updatedArticle = await ArticleModel.findByIdAndUpdate(req.params.id, updateFields, { new: true });
    res.status(200).json(updatedArticle);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Editorial Change Governance Transition
app.patch('/article/:id/status', requireApiToken, async (req, res) => {
  const { status, reviewedBy } = req.body || {};
  if (!['draft', 'in_review', 'published'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status. Use draft, in_review, or published.' });
  }

  try {
    const updated = await ArticleModel.findByIdAndUpdate(
      req.params.id,
      {
        status,
        reviewedBy: reviewedBy || 'Editorial Admin',
        reviewedAt: new Date(),
      },
      { new: true },
    );
    if (!updated) {
      return res.status(404).json({ error: 'Article not found' });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Article
app.delete('/delete/:id', requireApiToken, async (req, res) => {
  const { id } = req.params;

  try {
    const deletedArticle = await ArticleModel.findByIdAndDelete(id);
    res.status(200).json({ message: 'Article deleted', article: deletedArticle });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});
