/**
 * Test environment defaults. Imported FIRST by test files so that
 * src/config/env.ts (which validates process.env at import time) loads
 * without a real database or API key. No real services are contacted.
 */
process.env.NODE_ENV = process.env.NODE_ENV ?? 'test';
process.env.DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgresql://test:test@localhost:5432/campuscare_test?schema=public';
process.env.OPENAI_API_KEY = process.env.OPENAI_API_KEY ?? 'test-key-not-real';
process.env.JWT_SECRET =
  process.env.JWT_SECRET ?? 'test-secret-not-real-0123456789abcdef';
