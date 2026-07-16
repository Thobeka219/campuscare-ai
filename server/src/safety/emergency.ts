/**
 * Deterministic emergency keyword check.
 *
 * This runs BEFORE any AI processing and its result can never be
 * overridden or lowered by a model. It is intentionally a fixed,
 * reviewable list rather than anything learned.
 */
const EMERGENCY_PATTERNS: RegExp[] = [
  /suicid/i,
  /kill (myself|me)/i,
  /end (my life|it all|everything)/i,
  /self[- ]?harm/i,
  /hurt (myself|me)/i,
  /don'?t want to (live|be here|wake up)/i,
  /no reason to live/i,
  /overdose/i,
  /assault/i,
  /raped?\b/i,
  /being (stalked|followed|threatened)/i,
  /in danger/i,
  /someone is going to hurt/i,
  /abus(e|ed|ing)/i,
];

export function checkEmergency(text: string): boolean {
  return EMERGENCY_PATTERNS.some((pattern) => pattern.test(text));
}
