# News Portal & Content Management System

**News site with an editorial CMS: editors write rich-text articles with images, and each article moves through `draft → in_review → published` with the reviewer and time recorded.**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_+_DaisyUI-06B6D4?logo=tailwindcss&logoColor=white)
![Tiptap](https://img.shields.io/badge/Editor-Tiptap-1A1A1A)
![Express](https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas_M0-47A248?logo=mongodb&logoColor=white)
![Cloudinary](https://img.shields.io/badge/Media-Cloudinary-3448C5?logo=cloudinary&logoColor=white)

> **Live Demo:** Deploying Soon (Next.js on Vercel + Express on Render + MongoDB Atlas + Cloudinary). The free Render API sleeps when idle, so the first request may take about 30 seconds.

## Quick Evaluation

The public portal needs no login: open the home page, filter by category and search by title, content or author.

The admin dashboard uses NextAuth credentials. There is **no 1-click demo button yet**. Create an admin account once, then sign in at `/login`:

| Step | Command / action |
|---|---|
| 1. Create admin | `curl -X POST http://localhost:5000/admin -H "Content-Type: application/json" -d '{"name":"Demo Editor","email":"editor@demo.local","password":"<choose-a-password>"}'` |
| 2. Sign in | `http://localhost:3000/login` with that email and password |
| 3. Try the workflow | Create an article in the Tiptap editor, upload an image, move it `draft → in_review → published` |

Admin sessions expire after 10 minutes (`maxAge: 600` in the NextAuth config).

## Architecture

```mermaid
flowchart LR
    R["Reader / Editor browser"]
    subgraph Vercel["Vercel: final/"]
        FE["Next.js 15 App Router<br/>Tailwind + DaisyUI, Tiptap editor"]
        NA["NextAuth credentials<br/>JWT session, 10 min"]
    end
    subgraph Render["Render Docker: final 2/"]
        API["Express API<br/>security headers, JSON request logs,<br/>rate limit 120/min, CMS API token"]
    end
    ADB[("MongoDB Atlas<br/>Admins DB")]
    MDB[("MongoDB Atlas<br/>Articles DB")]
    CLD[("Cloudinary<br/>article_images")]
    R --> FE
    FE --> NA
    NA -->|bcrypt compare| ADB
    FE -->|"REST (NEXT_PUBLIC_BACKEND_URL)"| API
    API -->|Mongoose| MDB
    API -->|Mongoose| ADB
    API -->|multer-storage-cloudinary| CLD
    FE -->|image URLs| CLD
```

ADRs: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).

## Key Engineering Decisions & Trade-offs

- **Editorial governance in the API, not only the UI.** `PATCH /article/:id/status` accepts only `draft`, `in_review` or `published` and stamps `reviewedBy` and `reviewedAt`. Any client gets the same rules. The workflow is a status field, not a full approval history, so only the last review is kept.
- **Separate Express API.** The UI and API deploy and scale separately (Vercel and Render) and other clients can reuse the API. The cost is CORS and token configuration across two hosts.
- **Write endpoints accept an optional bearer token.** `/create`, `/update/:id`, `/delete/:id` and the status route require `Authorization: Bearer $CMS_API_TOKEN` when that variable is set. If it is unset they are open, which keeps local setup simple but leaves a public deployment writable by anyone. `final/.env.example` has no matching token variable, so confirm the dashboard's write calls send the header before enabling it.
- **Images go to Cloudinary.** Render's free disk is wiped on redeploy, so uploads go to Cloudinary (jpg, png, gif only) and are served from its CDN.
- **Two MongoDB databases.** Articles and admin accounts live in separate databases (`MONGO_URI_Articles`, `MONGO_URI_Admins`) so credentials data is isolated from content. There are no cross-database joins.

## Local Quick Start

```bash
cp final/.env.example final/.env
cp "final 2/.env.example" "final 2/.env"     # add Cloudinary keys for image upload
docker compose up --build                    # Mongo 7 + API :5000 + frontend :3000
```

## API & Observability Endpoints

| Endpoint | Purpose |
|---|---|
| `GET /health` | `{"status":"ok","service":"news-portal-api"}` (Render health check) |
| `GET /version` | Version and `GIT_SHA` |
| `GET /?q=&category=&status=` | List and search articles |
| `GET /article/:id` | Single article |
| `POST /create`, `PUT /update/:id`, `DELETE /delete/:id` | Article CRUD (token-protected when `CMS_API_TOKEN` is set) |
| `PATCH /article/:id/status` | Editorial transition |

Every response carries an `X-Request-ID` header, and each request is logged as one JSON line with method, path, status and latency. There is no `/metrics` endpoint in this project.

## Tests

```bash
cd "final 2" && node --test tests/middleware.test.js
cd final && npm run build
```

## Free Cloud Deployment

1. **MongoDB Atlas (M0) + Cloudinary (free):** create the cluster and account.
2. **Render:** deploy `render.yaml` (`news-portal-api` from `./final 2/Dockerfile`, `healthCheckPath: /health`). Set `MONGO_URI_Admins`, `MONGO_URI_Articles`, and the Cloudinary variables (plus `CMS_API_TOKEN`, see the note above).
3. **Vercel:** import `final/` and set `MONGODB_URI`, `MONGODB_URI_ARTICLES`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_BACKEND_URL` (Render URL) and `NEXT_PUBLIC_SITE_URL`.
