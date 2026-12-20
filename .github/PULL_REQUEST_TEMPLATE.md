## Change Request Summary

<!-- One or two sentences: what changes and who is affected. Link the ticket / issue. -->

**Ticket / Issue:** 

## Change Type

- [ ] **CR** (Change Request: planned change to editorial workflow, content rules or configuration)
- [ ] **Feature** (new capability)
- [ ] **Bugfix** (defect correction)
- [ ] **KTLO** (keep-the-lights-on: dependency bumps, maintenance, docs, CI)

**Risk:** [ ] Low  [ ] Medium  [ ] High

## Root Cause / Motivation

<!-- Bugfix: what failed, why, and how this change prevents it. CR / Feature: the reason. -->

## Impact Assessment

- [ ] Express API routes (`final 2/index.js`)
- [ ] Editorial workflow states (`draft`, `in_review`, `published`)
- [ ] Auth (NextAuth config, `CMS_API_TOKEN`, admin accounts)
- [ ] Media upload rules (Cloudinary formats / folder)
- [ ] Next.js frontend (`final/`)
- [ ] New or changed environment variables (documented in `final/.env.example`, `final 2/.env.example`, `render.yaml`)

## Automated Validation Checklist

- [ ] **Unit tests:** `cd "final 2" && node --test tests/middleware.test.js` passes
- [ ] **Frontend build:** `cd final && npm run build` passes
- [ ] **Postman / API validation:** `npx newman run postman/news-portal.postman_collection.json --env-var "baseUrl=http://localhost:5000"` passes (drafts hidden from feed, full status workflow)
- [ ] **Security / secrets:** secret scan clean (Gitleaks); no Cloudinary keys, MongoDB URIs, `NEXTAUTH_SECRET` or `CMS_API_TOKEN` committed
- [ ] **Observability:** `GET /health` returns `200 {"status":"ok"}` and `GET /version` returns the expected `git_sha`; responses carry `X-Request-ID`

## Evidence

<!-- Screenshots, Newman summary, or log excerpts. -->

## Rollback Plan

<!-- Fill in the exact steps for this change. Defaults: -->

1. **API (Render):** roll back to the previous deploy (Deploys → Rollback), or `git revert <sha>` and push.
2. **Frontend (Vercel):** promote the previous production deployment.
3. **Data:** MongoDB has no migrations. If this change rewrites articles or admins, describe the reverse script or Atlas snapshot: . Uploaded Cloudinary images are not deleted by a rollback.
4. **Verify after rollback:** `/health` 200, Newman suite green, published articles render.

## Post-Deployment Verification

- [ ] Home page lists published articles; search and category filter work
- [ ] Admin can sign in and move an article through the workflow
- [ ] portfolio-hub status badge shows `UP`
