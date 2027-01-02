import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { getCloudflareContext } from '@opennextjs/cloudflare';

const createPrismaClient = (connectionString: string) =>
  new PrismaClient({
    adapter: new PrismaPg(new Pool({ connectionString, max: 5 })),
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

/**
 * Workers cannot reuse a socket opened by another request, so each request gets its
 * own client, keyed by its execution context. Under plain Node (next dev, next build,
 * Docker) one client is shared by the whole process.
 */
const perRequest = new WeakMap<object, PrismaClient>();
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const isWorker = typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';

function getClient(): PrismaClient {
  if (!isWorker) return (globalForPrisma.prisma ??= createPrismaClient(process.env.DATABASE_URL ?? ''));

  const { env, ctx } = getCloudflareContext();
  let client = perRequest.get(ctx);
  if (!client) {
    // Hyperdrive (optional binding) pools connections close to the database.
    const hyperdrive = (env as { HYPERDRIVE?: { connectionString: string } }).HYPERDRIVE;
    client = createPrismaClient(hyperdrive?.connectionString ?? process.env.DATABASE_URL ?? '');
    perRequest.set(ctx, client);
  }
  return client;
}

/** Resolves to the right client on every access, so callers can import it as usual. */
export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
