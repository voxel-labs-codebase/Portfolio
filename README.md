# Company Platform — Portfolio & Project Management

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
| Framework   | Next.js 14 (App Router)                     |
| Database    | PostgreSQL 16 via Prisma ORM                |
| Auth        | JWT (jose) + bcryptjs                       |
| Storage     | Filebase (S3-compatible, IPFS-backed)       |
| Styling     | Tailwind CSS + Framer Motion                |
| Deployment  | Docker Compose / Vercel                     |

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
