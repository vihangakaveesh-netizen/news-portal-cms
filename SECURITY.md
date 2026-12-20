# Security Policy

## Supported Versions

| Version | Supported |
|---|---|
| `main` branch / current production deployment | Yes |
| Older commits, tags and forks | No |

This is a portfolio project maintained by one person. Fixes land on `main` only.

## Secret Management

- All secrets are read from environment variables. Placeholders live in `final/.env.example` and `final 2/.env.example`; real `.env` files must never be committed.
- API secrets (Render): `MONGO_URI_Admins`, `MONGO_URI_Articles`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CMS_API_TOKEN`.
- Frontend secrets (Vercel): `MONGODB_URI`, `MONGODB_URI_ARTICLES`, `NEXTAUTH_SECRET`. `NEXT_PUBLIC_*` values are bundled into the browser and must not hold secrets.
- Set `CMS_API_TOKEN` in every public deployment; without it the article write endpoints accept unauthenticated requests.
- Scan for secrets with Gitleaks before pushing. If a secret is exposed, rotate it first (Cloudinary keys and Atlas users can be regenerated), then remove it from history.

## Security Controls in Place

- Bcrypt-hashed admin passwords; NextAuth JWT sessions that expire after 10 minutes.
- Optional bearer-token check (`CMS_API_TOKEN`) on `/create`, `/update/:id`, `/delete/:id` and `PATCH /article/:id/status`.
- Editorial status restricted to `draft`, `in_review`, `published`, with reviewer and timestamp recorded.
- Rate limiting (120 requests/min per IP), security headers, and JSON request logs with an `X-Request-ID`.
- Uploads limited to jpg, png and gif and stored on Cloudinary, not on the API host.

## Reporting a Vulnerability

Please **do not open a public issue**. Report privately by either:

- GitHub: **Security → Report a vulnerability** on this repository (private vulnerability reporting), or
- Email: [vihangapalliyage@gmail.com](mailto:vihangapalliyage@gmail.com) with the subject `SECURITY: news-portal-cms`.

Include the affected endpoint or file, reproduction steps and the impact you observed. You can expect an acknowledgement within 3 business days and a status update within 14 days (best effort). Please give a reasonable window to fix the issue before public disclosure, and do not run denial-of-service or data-destructive tests against the live demo.
