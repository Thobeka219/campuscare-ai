-- CampusCare AI — authentication migration (data-preserving).
--
-- Runs as ONE transaction: expand → backfill → contract. If any step
-- fails, PostgreSQL rolls everything back and existing data is
-- untouched. No table is dropped or truncated; all support requests,
-- recommendations, feedback, services and audit logs are preserved.

-- ── Stage 1: EXPAND — add/ensure columns, nullable for now ──────────
-- (email and role already exist in databases created from the initial
--  migration; IF NOT EXISTS makes this safe either way.)
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "passwordHash" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "role" "Role" NOT NULL DEFAULT 'STUDENT';

-- ── Stage 2: BACKFILL existing rows ─────────────────────────────────
-- 2a. Unique, demo-safe placeholder emails where missing. The user id
--     guarantees uniqueness; the reserved .example domain guarantees
--     these can never be real addresses.
UPDATE "users"
SET "email" = 'user-' || "id" || '@placeholder.campuscare-demo.example'
WHERE "email" IS NULL OR "email" = '';

-- 2b. Resolve duplicate emails, keeping the oldest account's address.
UPDATE "users" u
SET "email" = 'user-' || u."id" || '@placeholder.campuscare-demo.example'
WHERE EXISTS (
  SELECT 1 FROM "users" o
  WHERE o."email" = u."email"
    AND (o."createdAt" < u."createdAt"
         OR (o."createdAt" = u."createdAt" AND o."id" < u."id"))
);

-- 2c. Accounts that pre-date passwords get a sentinel that is NOT a
--     valid bcrypt hash: bcrypt comparison always fails, so these
--     accounts cannot log in until a real password is set. No
--     predictable production passwords are ever created.
UPDATE "users"
SET "passwordHash" = 'LEGACY_NO_PASSWORD'
WHERE "passwordHash" IS NULL;

-- 2d. Roles: the column has defaulted to 'STUDENT' since the initial
--     migration, and seeded administrators already carry 'ADMIN' — no
--     changes needed.

-- ── Stage 3: CONTRACT — enforce constraints now that data is safe ───
ALTER TABLE "users" ALTER COLUMN "email" SET NOT NULL;
ALTER TABLE "users" ALTER COLUMN "passwordHash" SET NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS "users_email_key" ON "users"("email");
