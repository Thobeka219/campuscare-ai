import './setupEnv';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { phoneSchema } from '../src/schemas/supportRequest.schema';
import { resolveContactDetails } from '../src/services/supportRequest.service';
import { ApiError } from '../src/utils/ApiError';

describe('phone validation (South African formats, reasonably lenient)', () => {
  it('accepts common formats and normalises them', () => {
    const cases: [string, string][] = [
      ['0821234567', '0821234567'],
      ['082 123 4567', '0821234567'],
      ['082-123-4567', '0821234567'],
      ['+27 82 123 4567', '+27821234567'],
      ['(082) 123 4567', '0821234567'],
    ];
    for (const [input, expected] of cases) {
      const parsed = phoneSchema.safeParse(input);
      assert.equal(parsed.success, true, input);
      if (parsed.success) assert.equal(parsed.data, expected);
    }
  });

  it('rejects clearly invalid numbers', () => {
    for (const bad of ['123', '08212345', 'phone me', '+1 555 0100', '']) {
      assert.equal(phoneSchema.safeParse(bad).success, false, bad);
    }
  });
});

describe('resolveContactDetails', () => {
  it('EMAIL: nothing extra required — account email is used downstream', () => {
    const result = resolveContactDetails('EMAIL', {}, { phone: null });
    assert.deepEqual(result, { phone: null, availabilityNote: null });
  });

  it('PHONE: requires a number when none is on file', () => {
    assert.throws(
      () => resolveContactDetails('PHONE', {}, { phone: null }),
      (e: unknown) => e instanceof ApiError && e.status === 400,
    );
  });

  it('PHONE: the number typed on the form wins', () => {
    const result = resolveContactDetails(
      'PHONE',
      { phone: '0821234567' },
      { phone: '0119876543' },
    );
    assert.equal(result.phone, '0821234567');
  });

  it('PHONE: falls back to the profile number (reuse, no re-entry)', () => {
    const result = resolveContactDetails('PHONE', {}, { phone: '0821234567' });
    assert.equal(result.phone, '0821234567');
  });

  it('IN_PERSON: keeps the availability note with the request', () => {
    const result = resolveContactDetails(
      'IN_PERSON',
      { availabilityNote: 'weekday mornings' },
      { phone: null },
    );
    assert.equal(result.availabilityNote, 'weekday mornings');
    // Campus comes from the profile — nothing to resolve here.
  });

  it('availability notes never leak onto non-in-person requests', () => {
    const result = resolveContactDetails(
      'EMAIL',
      { availabilityNote: 'weekday mornings' },
      { phone: null },
    );
    assert.equal(result.availabilityNote, null);
  });
});
