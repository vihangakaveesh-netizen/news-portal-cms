const mongoose = require('mongoose');

const Article = new mongoose.Schema({
  title: String,
  content: String,
  author: String,
  image: String,
  category: { type: String, default: 'General' },
  status: {
    type: String,
    enum: ['draft', 'in_review', 'published'],
    default: 'published',
  },
  tags: { type: [String], default: [] },
  reviewedBy: { type: String, default: null },
  reviewedAt: { type: Date, default: null },
  timestamp: { type: Date, default: Date.now },
});

const ArticleModel = mongoose.model('Articles', Article);
module.exports = ArticleModel;
