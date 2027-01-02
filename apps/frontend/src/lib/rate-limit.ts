import 'server-only';
import crypto from 'crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

/**
 * Fixed-window rate limiting backed by Postgres, so limits hold across serverless
 * instances. IPs are stored only as salted hashes. If the database is unavailable
 * the request is allowed (fail open): availability beats strictness for a website.
 */

// A flag rather than a shared promise: on Workers a request must not await I/O started by another.
let tableReady = false;
async function ensureTable() {
  if (tableReady) return;
  await prisma.$executeRawUnsafe(
    `CREATE TABLE IF NOT EXISTS "rate_limits" ("key" TEXT PRIMARY KEY, "count" INTEGER NOT NULL, "resetAt" TIMESTAMP(3) NOT NULL)`,
  );
  tableReady = true;
}

export function clientIp(request: NextRequest) {
  return (
    // Set by Cloudflare itself; the other two can be forged by the visitor there.
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown'
  );
}

const hash = (s: string) =>
  crypto
    .createHash('sha256')
    .update(`${process.env.JWT_ACCESS_SECRET ?? 'voxel'}:${s}`)
    .digest('hex')
    .slice(0, 32);

/** Counts one hit for `id` in `bucket`. Returns seconds to wait when over `limit`, else 0. */
export async function hit(bucket: string, id: string, limit: number, windowSec: number): Promise<number> {
  try {
    await ensureTable();
    const key = `${bucket}:${hash(id)}`;
    const rows = await prisma.$queryRawUnsafe<{ count: number; resetAt: Date }[]>(
      `INSERT INTO "rate_limits" ("key", "count", "resetAt")
       VALUES ($1, 1, NOW() + ($2 || ' seconds')::interval)
       ON CONFLICT ("key") DO UPDATE SET
         "count"   = CASE WHEN "rate_limits"."resetAt" < NOW() THEN 1 ELSE "rate_limits"."count" + 1 END,
         "resetAt" = CASE WHEN "rate_limits"."resetAt" < NOW() THEN EXCLUDED."resetAt" ELSE "rate_limits"."resetAt" END
       RETURNING "count", "resetAt"`,
      key,
      String(windowSec),
    );
    const row = rows[0];
    if (row && row.count > limit) return Math.max(1, Math.ceil((new Date(row.resetAt).getTime() - Date.now()) / 1000));
    // Occasional cleanup of expired windows
    if (Math.random() < 0.02) await prisma.$executeRawUnsafe(`DELETE FROM "rate_limits" WHERE "resetAt" < NOW()`);
    return 0;
  } catch (err) {
    console.error('Rate limit check failed (allowing request):', err);
    return 0;
  }
}

export function tooMany(retryAfter: number, message = 'Too many requests. Please try again later.') {
  return NextResponse.json({ message }, { status: 429, headers: { 'Retry-After': String(retryAfter) } });
}
