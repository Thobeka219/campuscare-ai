import type { ZodType, ZodTypeDef } from 'zod';
import type { Category, ContactMethod, SupportService, Urgency } from '@prisma/client';
import { env, isProduction } from '../config/env';
import { AiOutputError, AiUnavailableError } from './errors';
import { getOpenAiClient, type ChatClient } from './openaiClient';
import {
  aiClassificationSchema,
  aiReferralSchemaFor,
  type AiClassification,
  type AiReferral,
} from './schemas';
import {
  CLASSIFICATION_PROMPT_VERSION,
  CLASSIFICATION_SYSTEM_PROMPT,
  buildClassificationUserPrompt,
} from './prompts/classification.v2';
import {
  REFERRAL_PROMPT_VERSION,
  REFERRAL_SYSTEM_PROMPT,
  buildReferralUserPrompt,
} from './prompts/referral.v2';

export const PROMPT_VERSIONS = `${CLASSIFICATION_PROMPT_VERSION}+${REFERRAL_PROMPT_VERSION}`;

/**
 * Privacy-aware structured logging for AI calls. Never logs the API key
 * (never touched here) and never logs the student's concern text in
 * production — only its length travels to the logs.
 */
function logAi(
  event: string,
  detail: Record<string, unknown>,
  level: 'info' | 'warn' = 'warn',
): void {
  // eslint-disable-next-line no-console
  console.log(
    JSON.stringify({
      time: new Date().toISOString(),
      level,
      component: 'ai',
      event,
      ...detail,
    }),
  );
}

function errorSummary(error: unknown): string {
  if (error instanceof Error) return `${error.name}: ${error.message}`;
  return String(error);
}

/**
 * Runs one JSON-mode completion and validates it against `schema`.
 * - Transport failures: the SDK has already retried transient errors
 *   (maxRetries) with a per-request timeout → AiUnavailableError.
 * - Invalid output: one corrective retry that quotes the validation
 *   issue back to the model; if still invalid → AiOutputError. Invalid
 *   output is never returned to callers, so it can never be saved.
 */
async function completeJson<T>(
  label: string,
  schema: ZodType<T, ZodTypeDef, unknown>,
  systemPrompt: string,
  userPrompt: string,
  client: ChatClient,
): Promise<T> {
  let lastIssue = '';

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    let content: string | null = null;
    try {
      const completion = await client.chat.completions.create(
        {
          model: env.OPENAI_MODEL,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content:
                attempt === 1
                  ? userPrompt
                  : `${userPrompt}\n\nYour previous reply was invalid (${lastIssue}). Reply again with ONLY a valid JSON object that satisfies every rule.`,
            },
          ],
        },
        { timeout: env.AI_TIMEOUT_MS },
      );
      content = completion.choices[0]?.message?.content ?? null;
    } catch (error) {
      logAi(`${label}.request_failed`, { attempt, error: errorSummary(error) });
      throw new AiUnavailableError(
        `AI ${label} request failed: ${errorSummary(error)}`,
      );
    }

    if (content === null) {
      lastIssue = 'empty response';
    } else {
      try {
        const parsed = schema.safeParse(JSON.parse(content));
        if (parsed.success) return parsed.data;
        lastIssue = JSON.stringify(parsed.error.flatten()).slice(0, 400);
      } catch {
        lastIssue = 'response was not valid JSON';
      }
    }
    logAi(`${label}.invalid_output`, { attempt, issue: lastIssue });
  }

  throw new AiOutputError(`AI ${label} output failed validation twice`);
}

export interface ClassifyWithAiInput {
  concernText: string;
  studentUrgency: Urgency;
  selectedCategory?: Category;
  safetyFlagged: boolean;
}

/** Task 1 — structured classification. */
export async function classifyWithAi(
  input: ClassifyWithAiInput,
  client: ChatClient = getOpenAiClient(),
): Promise<AiClassification> {
  if (!isProduction) {
    logAi(
      'classification.start',
      { concernLength: input.concernText.length },
      'info',
    );
  }
  return completeJson(
    'classification',
    aiClassificationSchema,
    CLASSIFICATION_SYSTEM_PROMPT,
    buildClassificationUserPrompt(input),
    client,
  );
}

export interface RecommendWithAiInput {
  concernText: string;
  preferredContact: ContactMethod;
  classificationSummary: string | null;
  safetyFlagged: boolean;
  services: SupportService[];
}

/** Task 2 — referral grounded strictly in the retrieved services. */
export async function recommendWithAi(
  input: RecommendWithAiInput,
  client: ChatClient = getOpenAiClient(),
): Promise<AiReferral> {
  if (input.services.length === 0) {
    throw new AiOutputError('No retrieved services to ground a referral in');
  }
  const schema = aiReferralSchemaFor(input.services.map((s) => s.id));
  return completeJson(
    'referral',
    schema,
    REFERRAL_SYSTEM_PROMPT,
    buildReferralUserPrompt(input),
    client,
  );
}

/**
 * Urgent safety output takes priority over ordinary routing: the
 * emergency text becomes the escalation message and reaching immediate
 * human support becomes the first step, ahead of any AI-suggested step.
 */
export function applyEmergencyPriority(
  referral: AiReferral,
  emergencyBody: string,
  firstContactLine: string | null,
): AiReferral {
  const emergencyStep =
    firstContactLine ??
    'Before anything else, contact your local emergency services or a trusted person near you.';
  return {
    ...referral,
    escalationMessage: emergencyBody,
    immediateSteps: [
      emergencyStep,
      ...referral.immediateSteps.filter((step) => step !== emergencyStep),
    ].slice(0, 6),
  };
}
