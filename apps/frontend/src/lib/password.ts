import 'server-only';
import { prisma } from '@/lib/prisma';

/**
 * bcrypt runs inside Postgres (pgcrypto) instead of in the app: one check takes far more CPU
 * than the 10 ms a request gets on the Cloudflare Workers free plan, while waiting for the
 * database does not count. Hashes stay compatible with bcryptjs.
 */
const COST = 12;

let extensionReady = false;
async function ensureExtension() {
  if (extensionReady) return;
  await prisma.$executeRaw`CREATE EXTENSION IF NOT EXISTS pgcrypto`;
  extensionReady = true;
}

export async function hashPassword(password: string): Promise<string> {
  await ensureExtension();
  const [row] = await prisma.$queryRaw<{ hash: string }[]>`
    SELECT crypt(${password}::text, gen_salt('bf', ${COST}::int)) AS hash`;
  return row.hash;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  await ensureExtension();
  // pgcrypto only knows the $2a$ label; $2b$ (written by bcryptjs) is the same algorithm.
  const compatible = hash.replace(/^\$2b\$/, '$2a$');
  const [row] = await prisma.$queryRaw<{ ok: boolean }[]>`
    SELECT crypt(${password}::text, ${compatible}::text) = ${compatible}::text AS ok`;
  return row.ok === true;
}
