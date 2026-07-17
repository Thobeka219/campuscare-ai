import './setupEnv';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { NextFunction, Request, Response } from 'express';
import {
  issueToken,
  requireAdmin,
  requireAuth,
  verifyToken,
  AUTH_COOKIE,
  authCookieOptions,
} from '../src/middleware/auth';
import {
  registerStudent,
  verifyLogin,
  type UserDb,
} from '../src/services/auth.service';
import { passwordSchema, registerSchema } from '../src/schemas/auth.schema';
import { ApiError } from '../src/utils/ApiError';

/** In-memory UserDb fake (same injection pattern as the mocked OpenAI client). */
function fakeDb(): UserDb & { rows: Record<string, unknown>[] } {
  const rows: Record<string, unknown>[] = [];
  return {
    rows,
    user: {
      async findUnique(args: unknown) {
        const where = (args as { where: Record<string, string> }).where;
        const [key, value] = Object.entries(where)[0];
        return (rows.find((r) => r[key] === value) ??
          null) as never;
      },
      async create(args: unknown) {
        const data = (args as { data: Record<string, unknown> }).data;
        const row = { id: `user-${rows.length + 1}`, ...data };
        rows.push(row);
        return row as never;
      },
    },
  };
}

const REGISTRATION = {
  name: 'Naledi Mokoena',
  email: 'naledi@campuscare-demo.example',
  studentNumber: '2210345',
  campus: 'Main Campus',
  programme: 'BSc Computer Science',
  password: 'CorrectHorse1',
};

function fakeReqRes(cookieValue?: string) {
  const req = {
    cookies: cookieValue ? { [AUTH_COOKIE]: cookieValue } : {},
  } as unknown as Request;
  const res = {} as Response;
  let error: unknown;
  let called = false;
  const next: NextFunction = (err?: unknown) => {
    called = true;
    error = err;
  };
  return { req, res, next, gotError: () => error, nextCalled: () => called };
}

describe('password policy', () => {
  it('accepts a reasonable password', () => {
    assert.equal(passwordSchema.safeParse('Sunshine42').success, true);
  });
  it('rejects short, letter-only and number-only passwords', () => {
    for (const bad of ['Ab1', 'onlyletters', '12345678901']) {
      assert.equal(passwordSchema.safeParse(bad).success, false, bad);
    }
  });
  it('registration schema has no role field (STUDENT only by design)', () => {
    assert.ok(!('role' in registerSchema.shape));
  });
});

describe('registration and login', () => {
  it('registers a student, hashes the password and returns no hash', async () => {
    const db = fakeDb();
    const user = await registerStudent(REGISTRATION, db);
    assert.equal(user.role, 'STUDENT');
    assert.equal(user.email, REGISTRATION.email);
    assert.ok(!('passwordHash' in user), 'safe user must not expose the hash');
    const stored = db.rows[0] as { passwordHash: string; role: string };
    assert.equal(stored.role, 'STUDENT');
    assert.notEqual(stored.passwordHash, REGISTRATION.password);
    assert.ok(stored.passwordHash.startsWith('$2'), 'bcrypt hash expected');
  });

  it('rejects a duplicate email with a conflict', async () => {
    const db = fakeDb();
    await registerStudent(REGISTRATION, db);
    await assert.rejects(
      () => registerStudent({ ...REGISTRATION, studentNumber: '9999999' }, db),
      (e: unknown) => e instanceof ApiError && e.status === 409,
    );
  });

  it('logs in with correct credentials', async () => {
    const db = fakeDb();
    await registerStudent(REGISTRATION, db);
    const user = await verifyLogin(
      { email: REGISTRATION.email, password: REGISTRATION.password },
      db,
    );
    assert.equal(user.email, REGISTRATION.email);
  });

  it('rejects a wrong password and an unknown email with the SAME generic error', async () => {
    const db = fakeDb();
    await registerStudent(REGISTRATION, db);
    const errors: string[] = [];
    for (const attempt of [
      { email: REGISTRATION.email, password: 'WrongPassword1' },
      { email: 'nobody@campuscare-demo.example', password: 'WrongPassword1' },
    ]) {
      try {
        await verifyLogin(attempt, db);
        assert.fail('login should have been rejected');
      } catch (error) {
        assert.ok(error instanceof ApiError && error.status === 401);
        errors.push((error as ApiError).message);
      }
    }
    // Account existence is not disclosed: identical messages.
    assert.equal(errors[0], errors[1]);
  });
});

describe('tokens and middleware', () => {
  it('issues and verifies a token carrying id and role', () => {
    const token = issueToken({ id: 'user-9', role: 'ADMIN' });
    assert.deepEqual(verifyToken(token), { id: 'user-9', role: 'ADMIN' });
  });

  it('rejects tampered tokens', () => {
    const token = issueToken({ id: 'user-9', role: 'STUDENT' });
    assert.equal(verifyToken(`${token}x`), null);
  });

  it('requireAuth rejects requests without a cookie (unauthenticated)', () => {
    const { req, res, next, gotError } = fakeReqRes();
    requireAuth(req, res, next);
    const error = gotError();
    assert.ok(error instanceof ApiError && error.status === 401);
  });

  it('requireAuth accepts a valid cookie and attaches the user', () => {
    const token = issueToken({ id: 'user-1', role: 'STUDENT' });
    const { req, res, next, gotError } = fakeReqRes(token);
    requireAuth(req, res, next);
    assert.equal(gotError(), undefined);
    assert.deepEqual(req.user, { id: 'user-1', role: 'STUDENT' });
  });

  it('requireAdmin rejects a student token with 403', () => {
    const token = issueToken({ id: 'user-1', role: 'STUDENT' });
    const { req, res, next, gotError } = fakeReqRes(token);
    requireAdmin(req, res, next);
    const error = gotError();
    assert.ok(error instanceof ApiError && error.status === 403);
  });

  it('requireAdmin accepts an admin token', () => {
    const token = issueToken({ id: 'admin-1', role: 'ADMIN' });
    const { req, res, next, gotError } = fakeReqRes(token);
    requireAdmin(req, res, next);
    assert.equal(gotError(), undefined);
    assert.deepEqual(req.user, { id: 'admin-1', role: 'ADMIN' });
  });

  it('a cleared cookie means requests are unauthenticated again (logout)', () => {
    // Logout clears the cookie; a request without it must be rejected.
    const { req, res, next, gotError } = fakeReqRes(undefined);
    requireAuth(req, res, next);
    assert.ok(gotError() instanceof ApiError);
  });

  it('auth cookie is HTTP-only with sane SameSite', () => {
    const options = authCookieOptions();
    assert.equal(options.httpOnly, true);
    assert.ok(['lax', 'none'].includes(options.sameSite));
  });
});
