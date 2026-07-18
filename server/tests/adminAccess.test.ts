import './setupEnv';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { NextFunction, Request, Response } from 'express';
import { apiRouter } from '../src/routes';
import { buildRequestWhere } from '../src/services/admin.service';
import {
  AUTH_COOKIE,
  issueToken,
  requireAdmin,
  requireAuth,
  requireStudent,
} from '../src/middleware/auth';
import { ApiError } from '../src/utils/ApiError';

/**
 * Route-wiring protection tests: prove by identity that every admin
 * endpoint (including the one powering the All Requests view) passes
 * through requireAdmin, and that student-facing request routes pass
 * through requireAuth. Combined with the middleware behaviour tests in
 * auth.test.ts this guarantees: students get 403 from admin endpoints,
 * admins get through, and unauthenticated calls get 401.
 */

interface RouteLayer {
  route?: {
    path: string;
    methods: Record<string, boolean | undefined>;
    stack: { handle: unknown }[];
  };
}

function routeHandles(method: string, path: string): unknown[] {
  const stack = (apiRouter as unknown as { stack: RouteLayer[] }).stack;
  for (const layer of stack) {
    if (layer.route?.path === path && layer.route.methods[method]) {
      return layer.route.stack.map((entry) => entry.handle);
    }
  }
  assert.fail(`Route ${method.toUpperCase()} ${path} is not registered`);
}

function runMiddleware(
  middleware: (req: Request, res: Response, next: NextFunction) => void,
  token?: string,
): unknown {
  const req = {
    cookies: token ? { [AUTH_COOKIE]: token } : {},
  } as unknown as Request;
  let error: unknown;
  middleware(req, {} as Response, (err?: unknown) => {
    error = err;
  });
  return error;
}

describe('admin endpoint protection', () => {
  const adminRoutes: [string, string][] = [
    ['get', '/admin/dashboard'],
    ['get', '/admin/requests'],
    ['patch', '/admin/requests/:id/review'],
  ];

  for (const [method, path] of adminRoutes) {
    it(`${method.toUpperCase()} ${path} is wired through requireAdmin`, () => {
      assert.ok(routeHandles(method, path).includes(requireAdmin));
    });
  }

  it('a student token receives 403 from the admin chain', () => {
    const error = runMiddleware(
      requireAdmin,
      issueToken({ id: 'student-1', role: 'STUDENT' }),
    );
    assert.ok(error instanceof ApiError && error.status === 403);
  });

  it('an admin token passes the admin chain (can retrieve all requests)', () => {
    const error = runMiddleware(
      requireAdmin,
      issueToken({ id: 'admin-1', role: 'ADMIN' }),
    );
    assert.equal(error, undefined);
  });

  it('an unauthenticated call receives 401 from the admin chain', () => {
    const error = runMiddleware(requireAdmin);
    assert.ok(error instanceof ApiError && error.status === 401);
  });
});

describe('All Requests filtering', () => {
  it('no filter constrains nothing — reviewed requests remain visible', () => {
    assert.deepEqual(buildRequestWhere({}), {});
  });

  it('the review queue constrains to NEEDS_REVIEW only', () => {
    assert.deepEqual(buildRequestWhere({ status: 'NEEDS_REVIEW' }), {
      status: 'NEEDS_REVIEW',
    });
  });

  it('status and urgency filters map one-to-one', () => {
    assert.deepEqual(buildRequestWhere({ status: 'REVIEWED' }), {
      status: 'REVIEWED',
    });
    assert.deepEqual(buildRequestWhere({ urgency: 'LOW' }), {
      urgency: 'LOW',
    });
  });
});

describe('review queue lifecycle (urgency vs review status)', () => {
  type Row = { status: string; urgency: string };
  const matches = (where: Record<string, string>, row: Row) =>
    Object.entries(where).every(
      ([key, value]) => row[key as keyof Row] === value,
    );

  const queueWhere = buildRequestWhere({ status: 'NEEDS_REVIEW' });
  const allWhere = buildRequestWhere({});
  const highWhere = buildRequestWhere({ urgency: 'HIGH' });

  it('a NEEDS_REVIEW high-urgency request appears in the queue', () => {
    const row = { status: 'NEEDS_REVIEW', urgency: 'HIGH' };
    assert.equal(matches(queueWhere, row), true);
    assert.equal(matches(allWhere, row), true);
  });

  it('marking it REVIEWED removes it from the queue but not from All Requests', () => {
    const row = { status: 'REVIEWED', urgency: 'HIGH' };
    assert.equal(matches(queueWhere, row), false);
    assert.equal(matches(allWhere, row), true);
  });

  it('High/Critical urgency counts are independent of the review queue', () => {
    // A reviewed critical case still counts as CRITICAL urgency while
    // being absent from the queue — the dashboard numbers can differ.
    const reviewedCritical = { status: 'REVIEWED', urgency: 'CRITICAL' };
    assert.equal(
      matches(buildRequestWhere({ urgency: 'CRITICAL' }), reviewedCritical),
      true,
    );
    assert.equal(matches(queueWhere, reviewedCritical), false);
    // And a completed high case never entered the queue at all.
    const completedHigh = { status: 'COMPLETED', urgency: 'HIGH' };
    assert.equal(matches(highWhere, completedHigh), true);
    assert.equal(matches(queueWhere, completedHigh), false);
  });
});

describe('student-only workflows reject administrators', () => {
  const studentRoutes: [string, string][] = [
    ['post', '/support-requests'],
    ['post', '/support-requests/:id/feedback'],
    ['get', '/users/:userId/support-requests'],
  ];

  for (const [method, path] of studentRoutes) {
    it(`${method.toUpperCase()} ${path} is wired through requireStudent`, () => {
      assert.ok(routeHandles(method, path).includes(requireStudent));
    });
  }

  it('an ADMIN token receives 403 from the student chain (cannot submit or give feedback)', () => {
    const error = runMiddleware(
      requireStudent,
      issueToken({ id: 'admin-1', role: 'ADMIN' }),
    );
    assert.ok(error instanceof ApiError && error.status === 403);
  });

  it('a STUDENT token passes the student chain (can submit a concern)', () => {
    const error = runMiddleware(
      requireStudent,
      issueToken({ id: 'student-1', role: 'STUDENT' }),
    );
    assert.equal(error, undefined);
  });

  it('an unauthenticated call receives 401 from the student chain', () => {
    const error = runMiddleware(requireStudent);
    assert.ok(error instanceof ApiError && error.status === 401);
  });

  it('recommendation reads stay available to owner AND admin (requireAuth, not requireStudent)', () => {
    const handles = routeHandles('get', '/support-requests/:id');
    assert.ok(handles.includes(requireAuth));
    assert.ok(!handles.includes(requireStudent));
  });
});

describe('request routes remain authenticated', () => {
  it('GET /support-requests/:id is wired through requireAuth', () => {
    assert.ok(routeHandles('get', '/support-requests/:id').includes(requireAuth));
  });

  it('service mutations require admin; the public directory does not', () => {
    assert.ok(routeHandles('post', '/services').includes(requireAdmin));
    assert.ok(routeHandles('put', '/services/:id').includes(requireAdmin));
    assert.ok(routeHandles('delete', '/services/:id').includes(requireAdmin));
    assert.ok(!routeHandles('get', '/services').includes(requireAdmin));
  });
});
