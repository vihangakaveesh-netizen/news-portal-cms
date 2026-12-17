# News Portal & Content Management System

Full-stack News Portal and Editorial CMS built with **Next.js 15**, **Express**, **MongoDB**, and **Cloudinary**.

## Architecture

- `final/` — Next.js 15 frontend & admin dashboard (TipTap rich-text editor, NextAuth, Tailwind CSS / DaisyUI)
- `final 2/` — Express REST API & Cloudinary media upload service (`index.js`, `/health`)

## Quick Start (Docker Compose)

```bash
cp final/.env.example final/.env
cp "final 2/.env.example" "final 2/.env"
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000/health`

## Free Cloud Deployment (Vercel + Render + MongoDB Atlas + Cloudinary)

1. **MongoDB Atlas (Free M0) + Cloudinary (Free):** Create your cluster and Cloudinary account.
2. **Render (Free Docker Web Service):** Deploy `render.yaml` (`news-portal-api` from `./final 2/Dockerfile`, `healthCheckPath: /health`) and set `MONGO_URI_Admins`, `MONGO_URI_Articles`, and Cloudinary env vars.
3. **Vercel (Hobby Free):** Import `final/` as a Next.js project and set `MONGODB_URI`, `MONGODB_URI_ARTICLES`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, and `NEXT_PUBLIC_BACKEND_URL` (your Render URL).
