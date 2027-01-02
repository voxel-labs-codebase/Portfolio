// OpenNext copies values from local .env files into the Worker bundle. Runtime settings come
// from Cloudflare secrets (or .dev.vars locally), so drop the copies before running or uploading.
import { writeFileSync } from 'node:fs';

writeFileSync(
  new URL('../.open-next/cloudflare/next-env.mjs', import.meta.url),
  ['production', 'development', 'test'].map((mode) => `export const ${mode} = {};\n`).join(''),
);
