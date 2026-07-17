/**
 * Creates the timestamped Prisma migration folder for the staged,
 * data-preserving auth migration (prisma/scripts/auth-migration.sql).
 *
 * Run:  npm run auth:prepare-migration
 * Then: npx prisma migrate dev     (applies it without data loss)
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const prismaDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = join(prismaDir, 'migrations');
const sourceSql = join(prismaDir, 'scripts', 'auth-migration.sql');

if (!existsSync(sourceSql)) {
  console.error('auth-migration.sql not found — nothing to prepare.');
  process.exit(1);
}

if (
  existsSync(migrationsDir) &&
  readdirSync(migrationsDir).some((entry) => entry.endsWith('_auth'))
) {
  console.log('An *_auth migration already exists — nothing to do.');
  process.exit(0);
}

const now = new Date();
const pad = (value) => String(value).padStart(2, '0');
const stamp =
  `${now.getUTCFullYear()}${pad(now.getUTCMonth() + 1)}${pad(now.getUTCDate())}` +
  `${pad(now.getUTCHours())}${pad(now.getUTCMinutes())}${pad(now.getUTCSeconds())}`;

const targetDir = join(migrationsDir, `${stamp}_auth`);
mkdirSync(targetDir, { recursive: true });
copyFileSync(sourceSql, join(targetDir, 'migration.sql'));

console.log(`Created ${targetDir}`);
console.log('Next: npx prisma migrate dev   (applies it, preserving all data)');
