-- Testimonials submitted through /testimonials/submit and approved in /admin/testimonials.
CREATE TABLE IF NOT EXISTS "testimonials" (
  "id"          TEXT PRIMARY KEY,
  "quote"       TEXT NOT NULL,
  "name"        TEXT NOT NULL,
  "role"        TEXT NOT NULL,
  "company"     TEXT NOT NULL,
  "email"       TEXT NOT NULL,
  "linkedinUrl" TEXT,
  "consent"     BOOLEAN NOT NULL DEFAULT false,
  "published"   BOOLEAN NOT NULL DEFAULT false,
  "sortOrder"   INTEGER NOT NULL DEFAULT 0,
  "createdAt"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   TIMESTAMP(3) NOT NULL
);
