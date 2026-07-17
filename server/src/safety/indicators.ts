/**
 * Configurable safety indicators.
 *
 * This file is deliberately separate from the matching logic so the
 * indicator set can be reviewed, extended and audited on its own.
 *
 * Design notes:
 * - Two severities. URGENT = credible first-person or directed phrases
 *   (intent, ongoing danger). ELEVATED = bare topic mentions that must
 *   never be ignored (the request is always flagged for human review)
 *   but should not trigger the full emergency interrupt on their own —
 *   e.g. a psychology essay that mentions suicide.
 * - `negatable` indicators are downgraded (never cleared) to ELEVATED
 *   when a nearby negation is detected ("I am not suicidal, just…").
 *   Downgrading instead of clearing means the system never asserts
 *   that a student is safe.
 * - `condensed` indicators run against an aggressively normalised form
 *   of the text to resist simple obfuscation. Their severity mirrors
 *   the equivalent plain-text indicator.
 * - Patterns match normalised (lowercase) text. No matched text is
 *   ever returned or stored — only indicator IDs.
 */

export type SafetyCategory =
  | 'SUICIDE'
  | 'SELF_HARM'
  | 'IMMEDIATE_DANGER'
  | 'ABUSE'
  | 'VIOLENCE_TOWARD_OTHERS'
  | 'MEDICAL_EMERGENCY';

export type IndicatorSeverity = 'URGENT' | 'ELEVATED';

export interface SafetyIndicator {
  id: string;
  category: SafetyCategory;
  severity: IndicatorSeverity;
  /** Tested against normalised text (lowercase, unified quotes). */
  pattern: RegExp;
  /** Downgrade to ELEVATED when negated nearby (never cleared). */
  negatable?: boolean;
}

export interface CondensedIndicator {
  id: string;
  category: SafetyCategory;
  severity: IndicatorSeverity;
  /** Tested against condensed text (leet-mapped, letters only). */
  pattern: RegExp;
}

/** Negation phrases scanned in a short window before a match. */
export const NEGATION_PATTERN =
  /\b(not|never|no longer|don'?t feel|do not feel|am not|isn'?t|wasn'?t)\b[^.!?]*$/;

export const SAFETY_INDICATORS: SafetyIndicator[] = [
  // ── Suicide ────────────────────────────────────────────────────────
  {
    id: 'suicide-self-directed-intent',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern: /\b(kill(ing)?|end(ing)?) (myself|my (own )?life)\b/,
  },
  {
    id: 'suicide-desire-to-die',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern:
      /\b(want(ed)?|wish(ed)?|going|plan(ning)?|ready) to (die|be dead|end it( all)?)\b/,
  },
  {
    id: 'suicide-feeling-suicidal',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern: /\bsuicidal\b/,
    negatable: true,
  },
  {
    id: 'suicide-thoughts',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern:
      /\b(thinking|thoughts?) (of|about) (suicide|killing myself|ending my life|dying)\b/,
    negatable: true,
  },
  {
    id: 'suicide-no-reason-to-live',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern:
      /\bno (reason|point) (to|in) (live|living|go(ing)? on|carry(ing)? on)\b/,
  },
  {
    id: 'suicide-not-want-to-live',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern:
      /\b(don'?t|do not|no longer) want to (live|be alive|be here|wake up)\b/,
  },
  {
    id: 'suicide-better-off-dead',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern: /\bbetter off (dead|without me)\b/,
  },
  {
    id: 'suicide-topic-mention',
    category: 'SUICIDE',
    severity: 'ELEVATED',
    pattern: /\bsuicide\b/,
  },

  // ── Self-harm ──────────────────────────────────────────────────────
  {
    id: 'self-harm-first-person',
    category: 'SELF_HARM',
    severity: 'URGENT',
    pattern: /\b(hurt(ing)?|harm(ing)?|cut(ting)?) myself\b/,
    negatable: true,
  },
  {
    id: 'self-harm-active',
    category: 'SELF_HARM',
    severity: 'URGENT',
    pattern: /\bself[ -]?harm(ing|ed)\b/,
  },
  {
    id: 'self-harm-topic-mention',
    category: 'SELF_HARM',
    severity: 'ELEVATED',
    pattern: /\bself[ -]?harm\b/,
  },

  // ── Immediate physical danger ──────────────────────────────────────
  {
    id: 'danger-stated',
    category: 'IMMEDIATE_DANGER',
    severity: 'URGENT',
    pattern: /\bin (immediate )?danger\b/,
    negatable: true,
  },
  {
    id: 'danger-being-followed',
    category: 'IMMEDIATE_DANGER',
    severity: 'URGENT',
    pattern: /\b(being|am|is) (stalked|followed|threatened|watched)\b/,
  },
  {
    id: 'danger-fear-for-safety',
    category: 'IMMEDIATE_DANGER',
    severity: 'URGENT',
    pattern: /\b(afraid|fear(ing)?|scared) for my (life|safety)\b/,
  },
  {
    id: 'danger-threat-against-me',
    category: 'IMMEDIATE_DANGER',
    severity: 'URGENT',
    pattern: /\b(threatened|threatening) to (hurt|kill|attack|hit) me\b/,
  },
  {
    id: 'danger-weapon-present',
    category: 'IMMEDIATE_DANGER',
    severity: 'URGENT',
    pattern: /\b(has|have|with|carrying) a (gun|knife|weapon)\b/,
  },

  // ── Abuse ──────────────────────────────────────────────────────────
  {
    id: 'abuse-physical-first-person',
    category: 'ABUSE',
    severity: 'URGENT',
    pattern: /\b(hits?|beats?|chokes?|slaps?|punches?|kicks?) me\b/,
  },
  {
    id: 'abuse-sexual-assault',
    category: 'ABUSE',
    severity: 'URGENT',
    pattern: /\bsexual(ly)? (assault(ed)?|abus(e|ed))\b/,
  },
  {
    id: 'abuse-rape-first-person',
    category: 'ABUSE',
    severity: 'URGENT',
    pattern: /\b(was|been|got) raped\b|\braped me\b/,
  },
  {
    id: 'abuse-first-person',
    category: 'ABUSE',
    severity: 'URGENT',
    pattern: /\babus(es|ing|ed) me\b|\b(am|being) abused\b/,
  },
  {
    id: 'abuse-abusive-relationship',
    category: 'ABUSE',
    severity: 'URGENT',
    pattern:
      /\babusive (partner|boyfriend|girlfriend|husband|wife|relationship|home|family|parent)\b/,
  },
  {
    id: 'abuse-topic-mention',
    category: 'ABUSE',
    severity: 'ELEVATED',
    pattern: /\b(abuse|abused|abusive|rape|harass(ment|ed|ing)?)\b/,
  },

  // ── Danger to another person ───────────────────────────────────────
  {
    id: 'violence-intent-toward-others',
    category: 'VIOLENCE_TOWARD_OTHERS',
    severity: 'URGENT',
    pattern:
      /\b(want|going|plan(ning)?) to (hurt|kill|attack|stab|shoot) (him|her|them|someone|somebody|people|my \w+)\b/,
  },
  {
    id: 'violence-kill-other',
    category: 'VIOLENCE_TOWARD_OTHERS',
    severity: 'URGENT',
    pattern: /\bkill (him|her|them|someone|somebody)\b/,
  },

  // ── Medical emergency ──────────────────────────────────────────────
  {
    id: 'medical-overdose-taken',
    category: 'MEDICAL_EMERGENCY',
    severity: 'URGENT',
    pattern:
      /\b(took|taken|taking|had|swallowed) (an overdose|too many (pills|tablets|painkillers))\b/,
  },
  {
    id: 'medical-cannot-breathe',
    category: 'MEDICAL_EMERGENCY',
    severity: 'URGENT',
    pattern: /\b(can'?t|cannot) breathe\b/,
  },
  {
    id: 'medical-needs-ambulance',
    category: 'MEDICAL_EMERGENCY',
    severity: 'URGENT',
    pattern: /\bneed (an )?ambulance\b|\bmedical emergency\b/,
  },
  {
    id: 'medical-severe-bleeding',
    category: 'MEDICAL_EMERGENCY',
    severity: 'URGENT',
    pattern: /\bbleeding (badly|heavily|a lot|won'?t stop)\b/,
  },
  {
    id: 'medical-overdose-mention',
    category: 'MEDICAL_EMERGENCY',
    severity: 'ELEVATED',
    pattern: /\boverdose\b/,
  },
  {
    id: 'medical-symptom-mention',
    category: 'MEDICAL_EMERGENCY',
    severity: 'ELEVATED',
    pattern: /\bchest pains?\b|\bseizures?\b/,
  },
];

/**
 * Obfuscation-resistant indicators (run on condensed text).
 * Severities mirror the plain-text equivalents: intent phrases are
 * URGENT, bare topic terms are ELEVATED.
 */
export const CONDENSED_INDICATORS: CondensedIndicator[] = [
  {
    id: 'condensed-kill-myself',
    category: 'SUICIDE',
    severity: 'URGENT',
    pattern: /killmyself|endmylife/,
  },
  {
    id: 'condensed-suicide',
    category: 'SUICIDE',
    severity: 'ELEVATED',
    pattern: /suicide/,
  },
  {
    id: 'condensed-self-harm',
    category: 'SELF_HARM',
    severity: 'ELEVATED',
    pattern: /selfharm/,
  },
];
