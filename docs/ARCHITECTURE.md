# News Portal & CMS: Architecture

## System Diagram

```mermaid
flowchart LR
  Reader[Reader / Editor browser] --> FE[Next.js 15 frontend<br/>final/ on Vercel]
  FE -->|REST + API token| API[Express API<br/>final 2/ on Render]
  API -->|Mongoose| MDB[(MongoDB Atlas<br/>Articles + Admins DBs)]
  API -->|multer-storage-cloudinary| CLD[(Cloudinary<br/>article_images)]
  FE -->|image URLs| CLD
  Mon[Uptime / status checks] -->|GET /health, /version| API
```

Components:

| Component | Folder | Role |
|---|---|---|
| Frontend | `final/` | Next.js 15 App Router site with Tailwind and a Tiptap editor for article authoring. |
| API | `final 2/` | Express service with Mongoose models, bcrypt password hashing for admins, rate limiting, security headers, and `/health` and `/version` endpoints. |
| Database | MongoDB Atlas | Separate connections for articles (`MONGO_URI_Articles`) and admins (`MONGO_URI_Admins`). |
| Media | Cloudinary | Image uploads restricted to jpg, png and gif, stored under `article_images`. |

## Architecture Decision Records

### ADR-1: Next.js 15 (App Router) for the frontend

- **Status:** Accepted
- **Context:** The portal needs fast, SEO-friendly article pages and an authenticated editor UI.
- **Decision:** Use Next.js 15 with the App Router and Tailwind CSS.
- **Consequences:** Server rendering gives crawlable article pages and Vercel hosting is free. The cost is a framework-specific build and a split between server and client components.

### ADR-2: Separate Express API instead of Next.js route handlers

- **Status:** Accepted
- **Context:** Editorial logic (articles, users, uploads) should be reusable by other clients and deployable independently of the UI.
- **Decision:** Keep a standalone Express service that exposes REST endpoints, with middleware for security headers, request logging, rate limiting (120 requests per minute) and API token checks.
- **Consequences:** The UI and API deploy and scale separately (Vercel and Render). CORS and the API token must be configured through environment variables.

### ADR-3: MongoDB with Mongoose for content storage

- **Status:** Accepted
- **Context:** Articles are document-shaped (title, rich-text body, category, image URL, status) and their fields change often.
- **Decision:** Use MongoDB Atlas (M0 free tier) with Mongoose schemas, and separate databases for articles and admins.
- **Consequences:** Flexible schema and a zero-cost tier. There are no relational joins or cross-document transactions, so references stay simple.

### ADR-4: Cloudinary for media and editorial governance in the API

- **Status:** Accepted
- **Context:** Render's free disk is ephemeral, so uploaded images cannot live on the API host. Editors also need controlled publishing.
- **Decision:** Upload images to Cloudinary through `multer-storage-cloudinary`, with an allowed-format list. Enforce editorial governance in the API: write endpoints (`/create`, `/update/:id`, `/delete/:id`, `PATCH /article/:id/status`) require an API token, and articles move through `draft`, `in_review` and `published`. Each status change records `reviewedBy` and `reviewedAt`.
- **Consequences:** Media survives redeploys and is served from a CDN. Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) must stay in environment variables, never in code.

## Operational Notes

- Health: `GET /health` returns `{ "status": "ok", "service": "news-portal-api" }`. `GET /version` returns the version and `GIT_SHA`.
- Secrets live in environment variables (`MONGO_URI_Articles`, `MONGO_URI_Admins`, Cloudinary keys, API token). None are committed.
- Render free instances sleep when idle, so the first request after inactivity can take about 30 seconds.
