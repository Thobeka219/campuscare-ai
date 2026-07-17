import OpenAI from 'openai';
import { env } from '../config/env';
import { AiUnavailableError } from './errors';

/**
 * Minimal structural type for the OpenAI chat completions surface we
 * use. Production code passes the real SDK client; tests inject a mock
 * that satisfies the same interface.
 */
export interface ChatCompletionLike {
  choices: { message: { content: string | null } }[];
  model?: string;
}

export interface ChatClient {
  chat: {
    completions: {
      create(
        body: Record<string, unknown>,
        options?: { timeout?: number },
      ): Promise<ChatCompletionLike>;
    };
  };
}

let cached: OpenAI | null = null;

export function isAiEnabled(): boolean {
  return Boolean(env.OPENAI_API_KEY);
}

/**
 * Lazily constructs the real client. The API key is read once from env
 * and handed straight to the SDK — it is never logged or re-exported.
 * Transient failures (connection errors, 408/429/5xx) are retried by
 * the SDK itself (`maxRetries`), and every request carries a timeout.
 */
export function getOpenAiClient(): ChatClient {
  if (!env.OPENAI_API_KEY) {
    throw new AiUnavailableError('OPENAI_API_KEY is not configured');
  }
  if (!cached) {
    cached = new OpenAI({
      apiKey: env.OPENAI_API_KEY,
      maxRetries: 2,
      timeout: env.AI_TIMEOUT_MS,
    });
  }
  return cached as unknown as ChatClient;
}
