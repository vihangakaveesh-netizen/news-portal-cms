# News Portal & Content Management System

Full-stack News Portal and Editorial CMS built with **Next.js 15**, **Express**, **MongoDB**, and **Cloudinary**.

## Architecture

- `final/` — Next.js 15 frontend & admin dashboard (TipTap rich-text editor, NextAuth, Tailwind CSS / DaisyUI)
- `final 2/` — Express REST API & Cloudinary media upload service (`index.js`)

## Quick Start (Docker Compose)

```bash
cp final/.env.example final/.env
cp "final 2/.env.example" "final 2/.env"
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:5000`

## Local Development

1. **Backend (`final 2/`):**
   ```bash
   cd "final 2"
   npm install
   cp .env.example .env
   npm start
   ```
2. **Frontend (`final/`):**
   ```bash
   cd final
   npm install
   cp .env.example .env
   npm run dev
   ```
