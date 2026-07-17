import './setupEnv';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { SupportService } from '@prisma/client';
import type { ChatClient } from '../src/ai/openaiClient';
import { AiOutputError, AiUnavailableError } from '../src/ai/errors';
import {
  applyEmergencyPriority,
  classifyWithAi,
  recommendWithAi,
} from '../src/ai/pipeline';

/** Mocked OpenAI client: returns queued payloads or throws queued errors. */
function mockClient(responses: (string | Error)[]) {
  let calls = 0;
  const client: ChatClient = {
    chat: {
      completions: {
        create: async () => {
          const next = responses[Math.min(calls, responses.length - 1)];
          calls += 1;
          if (next instanceof Error) throw next;
          return { choices: [{ message: { content: next } }] };
        },
      },
    },
  };
  return { client, calls: () => calls };
}

function service(id: string, category: SupportService['category']): SupportService {
  return {
    id,
    name: `Service ${id}`,
    category,
    description: 'Demonstration service used only in unit tests.',
    contactEmail: `${id}@campuscare-demo.example`,
    phone: '010 000 0000',
    location: 'Test Building',
    url: null,
    hours: 'Mon–Fri 08:00–16:00',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

const SERVICES = [service('svc-a', 'FINANCIAL'), service('svc-b', 'FOOD_INSECURITY')];

const CLASSIFY_INPUT = {
  concernText:
    'My funding allowance has not been paid for two months and I am skipping meals.',
  studentUrgency: 'HIGH' as const,
  safetyFlagged: false,
};

const REFERRAL_INPUT = {
  concernText: CLASSIFY_INPUT.concernText,
  preferredContact: 'PHONE' as const,
  classificationSummary: 'Unpaid funding allowance causing food insecurity.',
  safetyFlagged: false,
  services: SERVICES,
};

const VALID_CLASSIFICATION = JSON.stringify({
  category: 'FINANCIAL',
  urgency: 'HIGH',
  summary: 'Student reports an unpaid funding allowance and skipped meals.',
  supportNeeds: ['funding payment follow-up', 'meal assistance'],
  confidence: 0.86,
  requiresHumanReview: false,
});

const VALID_REFERRAL = JSON.stringify({
  primaryServiceId: 'svc-a',
  reason:
    'The financial aid office can investigate the delayed allowance payment.',
  immediateSteps: ['Call Service svc-a during office hours.'],
  documentsNeeded: ['student card'],
  alternativeServiceIds: ['svc-b', 'svc-invented'],
  appointmentGuidance:
    'Call in the morning and ask for a funding query reference number.',
  escalationMessage: null,
  disclaimer:
    'Routing guidance to university services only; not medical advice and no outcome is guaranteed.',
});

describe('classifyWithAi', () => {
  it('parses a valid structured classification', async () => {
    const { client } = mockClient([VALID_CLASSIFICATION]);
    const result = await classifyWithAi(CLASSIFY_INPUT, client);
    assert.equal(result.category, 'FINANCIAL');
    assert.equal(result.urgency, 'HIGH');
    assert.equal(result.requiresHumanReview, false);
    assert.ok(result.confidence > 0.8);
    assert.equal(result.supportNeeds.length, 2);
  });

  it('recovers from one invalid reply via a corrective retry', async () => {
    const { client, calls } = mockClient(['not json at all', VALID_CLASSIFICATION]);
    const result = await classifyWithAi(CLASSIFY_INPUT, client);
    assert.equal(result.category, 'FINANCIAL');
    assert.equal(calls(), 2);
  });

  it('rejects persistently invalid output with AiOutputError (never returned)', async () => {
    const bad = JSON.stringify({ category: 'NOT_A_CATEGORY', urgency: 'HIGH' });
    const { client, calls } = mockClient([bad, bad]);
    await assert.rejects(
      () => classifyWithAi(CLASSIFY_INPUT, client),
      AiOutputError,
    );
    assert.equal(calls(), 2);
  });

  it('maps transport failures to AiUnavailableError', async () => {
    const { client } = mockClient([new Error('connection timed out')]);
    await assert.rejects(
      () => classifyWithAi(CLASSIFY_INPUT, client),
      AiUnavailableError,
    );
  });
});

describe('recommendWithAi', () => {
  it('accepts a grounded referral and filters invented alternative ids', async () => {
    const { client } = mockClient([VALID_REFERRAL]);
    const result = await recommendWithAi(REFERRAL_INPUT, client);
    assert.equal(result.primaryServiceId, 'svc-a');
    // 'svc-invented' must be dropped; 'svc-b' kept.
    assert.deepEqual(result.alternativeServiceIds, ['svc-b']);
    assert.ok(result.disclaimer.length > 0);
  });

  it('rejects an invented primary service id (model may not invent services)', async () => {
    const invented = JSON.stringify({
      ...JSON.parse(VALID_REFERRAL),
      primaryServiceId: 'svc-made-up',
    });
    const { client, calls } = mockClient([invented, invented]);
    await assert.rejects(
      () => recommendWithAi(REFERRAL_INPUT, client),
      AiOutputError,
    );
    assert.equal(calls(), 2);
  });

  it('recovers when the corrective retry fixes an invented primary id', async () => {
    const invented = JSON.stringify({
      ...JSON.parse(VALID_REFERRAL),
      primaryServiceId: 'svc-made-up',
    });
    const { client, calls } = mockClient([invented, VALID_REFERRAL]);
    const result = await recommendWithAi(REFERRAL_INPUT, client);
    assert.equal(result.primaryServiceId, 'svc-a');
    assert.equal(calls(), 2);
  });

  it('rejects output missing the disclaimer', async () => {
    const { disclaimer: _omitted, ...withoutDisclaimer } =
      JSON.parse(VALID_REFERRAL);
    const bad = JSON.stringify(withoutDisclaimer);
    const { client } = mockClient([bad, bad]);
    await assert.rejects(
      () => recommendWithAi(REFERRAL_INPUT, client),
      AiOutputError,
    );
  });

  it('rejects more than two alternative services (core rule)', async () => {
    const tooMany = JSON.stringify({
      ...JSON.parse(VALID_REFERRAL),
      alternativeServiceIds: ['svc-b', 'svc-b2', 'svc-b3'],
    });
    const { client } = mockClient([tooMany, tooMany]);
    await assert.rejects(
      () => recommendWithAi(REFERRAL_INPUT, client),
      AiOutputError,
    );
  });

  it('fails fast without calling the model when no services were retrieved', async () => {
    const { client, calls } = mockClient([VALID_REFERRAL]);
    await assert.rejects(
      () => recommendWithAi({ ...REFERRAL_INPUT, services: [] }, client),
      AiOutputError,
    );
    assert.equal(calls(), 0);
  });
});

describe('applyEmergencyPriority', () => {
  it('puts immediate human support before ordinary routing', () => {
    const referral = JSON.parse(VALID_REFERRAL);
    referral.alternativeServiceIds = ['svc-b'];
    const result = applyEmergencyPriority(
      referral,
      'Please reach immediate human help before following routing steps.',
      'Before anything else, contact Campus Protection.',
    );
    assert.equal(
      result.escalationMessage,
      'Please reach immediate human help before following routing steps.',
    );
    assert.equal(
      result.immediateSteps[0],
      'Before anything else, contact Campus Protection.',
    );
    assert.ok(result.immediateSteps.length <= 6);
  });
});
