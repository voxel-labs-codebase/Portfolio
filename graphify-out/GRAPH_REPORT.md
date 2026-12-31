# Graph Report - Portfolio  (2026-09-24)

## Corpus Check
- Large corpus: 84 files · ~685,216 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 390 nodes · 596 edges · 30 communities (21 shown, 9 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.79)
- Token cost: 170,104 input · 0 output

## Community Hubs (Navigation)
- Auth & Admin API Routes
- Hero Robot Arm Animation
- Pages & Dashboard UI
- Roadmap, Mockups & Docker
- Backend TS Config
- Frontend TS Config
- Frontend Package Manifest
- Neon Platform Features
- Shared Base TS Config
- Root Workspace Package
- Frontend Runtime Dependencies
- Neon Postgres Connections
- Frontend Dev Dependencies
- ESLint Config Package
- Projects API & S3 Signing
- Prisma Seed Script
- Frontend npm Scripts
- Scratch Prisma Script
- ESLint Rules
- Allowed Install Scripts
- DB Connection Test
- TSConfig Package
- Next.js Config
- Prisma Config
- Next Env Types
- Prisma Seed Command
- Global CSS Types

## God Nodes (most connected - your core abstractions)
1. `next` - 24 edges
2. `requireAuth()` - 22 edges
3. `mountRobotArm()` - 19 edges
4. `compilerOptions` - 16 edges
5. `react` - 15 edges
6. `compilerOptions` - 15 edges
7. `prisma` - 14 edges
8. `compilerOptions` - 14 edges
9. `neon-postgres Skill` - 13 edges
10. `neon Skill (Overview)` - 13 edges

## Surprising Connections (you probably didn't know these)
- `Module Roadmap (MODULES.md)` --semantically_similar_to--> `Branch-First Dev Flow`  [INFERRED] [semantically similar]
  docs/MODULES.md → .agents/skills/neon/SKILL.md
- `JWT Auth (jose + bcryptjs)` --conceptually_related_to--> `Phase 1 — Identity & Access + Core Content`  [INFERRED]
  README.md → docs/MODULES.md
- `Filebase (S3-compatible, IPFS-backed) Storage` --conceptually_related_to--> `Phase 1 — Identity & Access + Core Content`  [INFERRED]
  README.md → docs/MODULES.md
- `AdminDashboardVisionFlowAI (Admin.html)` --references--> `Company Platform README`  [INFERRED]
  docs/Pages/Admin.html → README.md
- `postgres service (postgres:16-alpine)` --conceptually_related_to--> `PostgreSQL 16`  [INFERRED]
  docker-compose.yml → README.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Neon Agent Skills Documentation Set** — agents_skills_neon_skill, agents_skills_neon_postgres_skill, agents_skills_neon_references_claimable_neon [EXTRACTED 0.90]
- **Company Platform Setup & Roadmap** — readme, docker_compose, docs_modules [EXTRACTED 0.85]
- **VisionFlow AI Design Mockup Set** — docs_pages_home, docs_pages_about_us, docs_pages_admin, docs_pages_contact_us, docs_pages_projects [EXTRACTED 0.90]

## Communities (30 total, 9 thin omitted)

### Community 0 - "Auth & Admin API Routes"
Cohesion: 0.09
Nodes (39): POST(), POST(), dynamic, GET(), POST(), dynamic, GET(), PATCH() (+31 more)

### Community 1 - "Hero Robot Arm Animation"
Cohesion: 0.09
Nodes (45): ABOVE_PICK, ABOVE_PLACE, add(), AT_PICK, AT_PLACE, Attrs, BoxState, C (+37 more)

### Community 2 - "Pages & Dashboard UI"
Cohesion: 0.09
Nodes (8): apps_frontend_src_app_globals, metadata, AnimatedBackground(), Footer(), HeroIllustration(), NAV_LINKS, Navbar(), react

### Community 3 - "Roadmap, Mockups & Docker"
Cohesion: 0.16
Nodes (24): frontend service (Next.js app), postgres service (postgres:16-alpine), Module Roadmap (MODULES.md), Phase 0 — Foundation, Phase 1 — Identity & Access + Core Content, Phase 2 — Company Content Domains, Phase 3 — Supporting Domains, Phase 4 — Dashboards (+16 more)

### Community 4 - "Backend TS Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowSyntheticDefaultImports, baseUrl, emitDecoratorMetadata, experimentalDecorators, incremental, module, noFallthroughCasesInSwitch (+11 more)

### Community 5 - "Frontend TS Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 6 - "Frontend Package Manifest"
Cohesion: 0.11
Nodes (18): @company-platform/eslint-config, name, private, version, autoprefixer, axios, @company-platform/tsconfig, eslint-config-next (+10 more)

### Community 7 - "Neon Platform Features"
Cohesion: 0.14
Nodes (18): Neon AI Gateway, Why Neon composes with a host app platform, Neon Auth (Managed Better Auth), Branch-First Dev Flow, Claimable Neon (concept), Neon CLI, Neon Functions, Lakebase Postgres (+10 more)

### Community 8 - "Shared Base TS Config"
Cohesion: 0.11
Nodes (17): compilerOptions, composite, declaration, declarationMap, esModuleInterop, forceConsistentCasingInFileNames, inlineSources, isolatedModules (+9 more)

### Community 9 - "Root Workspace Package"
Cohesion: 0.12
Nodes (15): allowScripts, prisma, @prisma/engines, devDependencies, eslint, name, private, scripts (+7 more)

### Community 10 - "Frontend Runtime Dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @aws-sdk/client-s3, @aws-sdk/s3-request-presigner, axios, bcryptjs, dotenv, @filebase/sdk, framer-motion (+7 more)

### Community 11 - "Neon Postgres Connections"
Cohesion: 0.16
Nodes (14): Autoscaling, Neon Branching, Connection Pooling (PgBouncer), Direct (Unpooled) Connection, Drizzle ORM, Instant Restore, IP Allow Lists, Logical Replication (+6 more)

### Community 12 - "Frontend Dev Dependencies"
Cohesion: 0.17
Nodes (12): devDependencies, autoprefixer, @company-platform/eslint-config, @company-platform/tsconfig, eslint-config-next, postcss, prisma, tailwindcss (+4 more)

### Community 13 - "ESLint Config Package"
Cohesion: 0.17
Nodes (11): dependencies, eslint-config-prettier, @typescript-eslint/eslint-plugin, @typescript-eslint/parser, main, name, private, version (+3 more)

### Community 14 - "Projects API & S3 Signing"
Cohesion: 0.27
Nodes (8): dynamic, GET(), dynamic, GET(), POST(), getS3Client(), signImageUrls(), @aws-sdk/s3-request-presigner

### Community 15 - "Prisma Seed Script"
Cohesion: 0.22
Nodes (7): adapter, bcrypt, { Pool }, prisma, { PrismaClient }, { PrismaPg }, @prisma/adapter-pg

### Community 16 - "Frontend npm Scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, lint, postinstall, start

### Community 17 - "Scratch Prisma Script"
Cohesion: 0.40
Nodes (3): prisma, { PrismaClient }, @prisma/client

### Community 18 - "ESLint Rules"
Cohesion: 0.50
Nodes (3): extends, @company-platform/eslint-config, next/core-web-vitals

### Community 19 - "Allowed Install Scripts"
Cohesion: 0.50
Nodes (4): allowScripts, prisma, @prisma/engines, unrs-resolver

### Community 21 - "TSConfig Package"
Cohesion: 0.50
Nodes (3): name, private, version

## Knowledge Gaps
- **193 isolated node(s):** `extends`, `@company-platform/tsconfig/base.json`, `module`, `removeComments`, `emitDecoratorMetadata` (+188 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 223 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **9 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `next` connect `Auth & Admin API Routes` to `Pages & Dashboard UI`, `Frontend Package Manifest`, `Projects API & S3 Signing`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **Why does `react` connect `Pages & Dashboard UI` to `Frontend Package Manifest`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Why does `dependencies` connect `Frontend Runtime Dependencies` to `Frontend Package Manifest`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **What connects `extends`, `@company-platform/tsconfig/base.json`, `module` to the rest of the system?**
  _193 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth & Admin API Routes` be split into smaller, more focused modules?**
  _Cohesion score 0.09273182957393483 - nodes in this community are weakly interconnected._
- **Should `Hero Robot Arm Animation` be split into smaller, more focused modules?**
  _Cohesion score 0.08788159111933395 - nodes in this community are weakly interconnected._
- **Should `Pages & Dashboard UI` be split into smaller, more focused modules?**
  _Cohesion score 0.0855614973262032 - nodes in this community are weakly interconnected._