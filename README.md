# Senvis Labs — Portfolio & Project Management

Official digital platform for an AI & Robotics engineering company. Single
company profile, admin-owned content, member contributions via
draft/approval workflow.

See [`docs/MODULES.md`](docs/MODULES.md) for the full roadmap and module
boundaries.

## Architecture

```
company-platform/
├── apps/
│   └── frontend/       # Next.js app (public site + admin dashboard + API routes)
│       ├── prisma/     # schema.prisma — single source of truth for the DB
│       └── src/
│           ├── app/
│           │   ├── api/       # REST API routes (auth, projects, contacts, upload)
│           │   ├── admin/     # Admin dashboard pages
│           │   └── ...        # Public marketing pages
│           ├── components/    # Reusable React components
│           └── lib/           # Shared utilities (auth, prisma client)
├── packages/
│   ├── eslint-config/  # Shared ESLint config
│   └── tsconfig/       # Shared TypeScript config
├── docs/               # Architecture notes, module roadmap
├── docker-compose.yml  # postgres + frontend
└── .env.example
```

## Tech Stack

| Layer       | Technology                                  |
| ----------- | ------------------------------------------- |
| Framework   | Next.js 15 (App Router)                     |
| Database    | PostgreSQL 16 via Prisma ORM                |
| Auth        | JWT (jose) + bcryptjs                       |
| Storage     | Filebase (S3-compatible, IPFS-backed)       |
| Styling     | Tailwind CSS + Framer Motion                |
| Deployment  | Cloudflare Workers (OpenNext) / Docker      |

## Status

- [x] Phase 0 — Foundation: monorepo skeleton, Docker Compose, Prisma schema
- [x] Phase 1 — Auth, Admin dashboard, Projects CRUD
- [ ] Phase 2 — Research, Publications, Blog, Products, Services
- [ ] Phase 3 — Media gallery, Careers, Partners, Contact form
- [ ] Phase 4 — Member dashboard, Analytics
- [ ] Phase 5 — Public marketing pages (polish & SEO)
- [ ] Phase 6 — Hardening & production deployment

## Quick Start

```bash
# 1. Clone and install
git clone <repo-url> && cd company-platform
npm install

# 2. Configure environment
cp .env.example .env
# Fill in your Filebase credentials (S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY, S3_BUCKET_NAME)

# 3. Start database
docker compose up -d postgres

# 4. Run migrations and seed
cd apps/frontend
npx prisma migrate dev
npx prisma db seed

# 5. Start dev server
npm run dev
```

The app will be available at `http://localhost:3000`.
Admin dashboard at `http://localhost:3000/admin`.

## Deploying to Cloudflare

The site runs as a Cloudflare Worker through [OpenNext](https://opennext.js.org/cloudflare).
Configuration is in `apps/frontend/wrangler.jsonc`. It is built to fit
the Workers free plan, which allows 10 ms of CPU time per request: Postgres does the password
hashing (`pgcrypto`) and the share card is a static file. Run everything from `apps/frontend`.

Run it locally in the Workers runtime, with settings in `.dev.vars` (same format as `.env`):

```bash
npm run preview
```

First deployment:

```bash
npx wrangler login
npx wrangler kv namespace create NEXT_INC_CACHE_KV # copy id into wrangler.jsonc
npx wrangler d1 create voxel-labs-portfolio-tags   # copy database_id into wrangler.jsonc
npx wrangler secret put DATABASE_URL               # repeat for every secret below
npm run deploy
```

Runtime secrets (deploying fails if one is missing): `DATABASE_URL`,
`JWT_ACCESS_SECRET`, `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`,
`S3_BUCKET_NAME`, `SMTP_USER`, `CONTACT_TO_EMAIL`. Add `SMTP_PASS` to have contact messages
emailed as well as saved.

Build-time variables: `DATABASE_URL` (pages are pre-rendered with project data) and
`NEXT_PUBLIC_SITE_URL`. The public URL is compiled in, so rebuild after changing it.

Values in a local `.env` are used while building but are stripped from the Worker bundle
(`scripts/strip-env.mjs`). Set both build-time variables in the shell, or in Workers Builds,
so a deployment is not pre-rendered from a development database.

The site is served at https://senvislabs.com. To change the domain, add the new one to
Cloudflare, update `routes` in `wrangler.jsonc`, the `www` redirect in `worker.ts` and
`NEXT_PUBLIC_SITE_URL`, then deploy again.
