# Module Roadmap

Each module is built, tested, and reviewed independently. A module is
"done" when its Prisma models are migrated, its Next.js API routes
(controller logic + validation) are complete, and — where applicable — its
frontend pages and admin dashboard panels exist.

Build order matters: later modules depend on earlier ones (mainly Auth and
the shared Contributor/Media/Tag relations), but modules within the same
phase are independent of each other and can be built in any order.

---

## Phase 0 — Foundation (infrastructure, no business logic)
**Depends on:** nothing
- Monorepo scaffold (npm workspaces)
- Docker Compose: postgres + frontend
- Full Prisma schema (all tables up front, since Phase 2 modules share
  Contributor/Media/Tag/Category relations — adding tables piecemeal later
  would mean repeated migrations)
- Base Next.js bootstrap (App Router, API routes, Tailwind, Framer Motion)

## Phase 1 — Identity & Access + Core Content
**Depends on:** Phase 0
- `auth`: login, JWT via `jose`, admin-only access
- `projects`: full CRUD, image upload to Filebase (IPFS-backed), tech stack,
  status tracking, featured projects
- `contacts`: public contact form submission + admin inbox

API surface (Next.js API routes):
- `POST /api/auth/login`, `GET /api/auth/me`
- `GET/POST /api/projects`, `GET/PUT/DELETE /api/projects/:id`
- `GET/POST /api/contacts`, `DELETE /api/contacts/:id`
- `POST /api/upload/images`

## Phase 2 — Company Content Domains (independent of each other)
**Depends on:** Phase 1 (needs auth + contributor relation)
- `research`
- `publications`
- `blog` — draft → submitted → approved workflow
- `products`
- `services` / `case-studies` / `open-source`

Each of these will be a standalone set of API routes + pages. They only
share the `Contributor`, `Media`, `Tag`, `Category` join tables from
Phase 0's schema — no cross-imports between these modules themselves.

## Phase 3 — Supporting Domains
**Depends on:** Phase 1 (some depend on Phase 2 for `relatedProjectId` etc.)
- `media` — gallery management, uploaded via Filebase SDK to IPFS
- `careers` — openings + applications
- `partners`, `clients`, `testimonials`
- `contact` — enhanced contact form with categories
- `notifications` — email integration (future)
- `audit-log` — writes on every admin mutating action
- `settings` — site-wide config (SEO, feature flags, homepage sections)

## Phase 4 — Dashboards
**Depends on:** Phases 1–3
- `dashboard` (admin): overview stats, pulls from every module
- `dashboard` (member): "my submissions", profile editor
- `analytics`: page views / project views, simple event table + aggregation

## Phase 5 — Public Frontend
**Depends on:** Phase 2 content being queryable
- All public marketing pages (Home, About, Services, Industries, Tech
  Stack, Research, Projects, Products, Case Studies, Open Source, Blog,
  Publications, Team, Careers, Partners, Clients, Contact)
- Design system: dark theme, glassmorphism, Framer Motion, project cards,
  animated timelines, tech badges

## Phase 6 — Hardening & Deployment
**Depends on:** everything
- Rate limiting, CSRF where applicable, secure cookies
- Production docker-compose + TLS
- CI (lint, test, build) via GitHub Actions
- Load/security review pass

---

## Suggested next step

Continue with Phase 2 content modules (`research`, `blog`, etc.) or
polish the Phase 5 public frontend pages.
