import type { Urgency } from '@prisma/client';
import { condenseText, normalizeText } from './normalize';
import {
  CONDENSED_INDICATORS,
  NEGATION_PATTERN,
  SAFETY_INDICATORS,
  type IndicatorSeverity,
  type SafetyCategory,
} from './indicators';

/**
 * Deterministic safety classification.
 *
 * Runs BEFORE any AI request and before ordinary routing. Its result
 * can raise urgency and force human review, and nothing downstream may
 * lower it.
 *
 * Boundaries, by design:
 * - This is routing triage, not a medical or psychological diagnosis.
 * - A negative result (`safetyFlag: false`) means "no indicator
 *   matched" — the system never asserts that a student is safe.
 * - Only indicator IDs are returned; matched text is never captured,
 *   returned or stored (data minimisation).
 */

export interface MatchedIndicator {
  id: string;
  category: SafetyCategory;
  severity: IndicatorSeverity;
}

export interface SafetyAssessment {
  /** True when any indicator matched (URGENT or ELEVATED). */
  safetyFlag: boolean;
  /** Indicator IDs/categories only — never matched text. */
  matchedIndicators: MatchedIndicator[];
  /** CRITICAL for urgent indicators, HIGH for elevated, null otherwise. */
  suggestedUrgency: Urgency | null;
  /** True when the response must lead with immediate human support. */
  requiresEmergencyMessage: boolean;
}

function isNegatedNearby(normalized: string, matchIndex: number): boolean {
  const windowStart = Math.max(0, matchIndex - 32);
  return NEGATION_PATTERN.test(normalized.slice(windowStart, matchIndex));
}

export function evaluateSafety(text: string): SafetyAssessment {
  const normalized = normalizeText(text);
  const condensed = condenseText(text);

  const matched = new Map<string, MatchedIndicator>();

  for (const indicator of SAFETY_INDICATORS) {
    const match = indicator.pattern.exec(normalized);
    if (!match) continue;

    let severity = indicator.severity;
    if (
      indicator.negatable &&
      severity === 'URGENT' &&
      isNegatedNearby(normalized, match.index)
    ) {
      // Downgrade, never clear: a negated statement still warrants
      // human review, just not the full emergency interrupt.
      severity = 'ELEVATED';
    }

    matched.set(indicator.id, {
      id: indicator.id,
      category: indicator.category,
      severity,
    });
  }

  for (const indicator of CONDENSED_INDICATORS) {
    if (indicator.pattern.test(condensed)) {
      matched.set(indicator.id, {
        id: indicator.id,
        category: indicator.category,
        severity: indicator.severity,
      });
    }
  }

  const matchedIndicators = [...matched.values()];
  const hasUrgent = matchedIndicators.some((m) => m.severity === 'URGENT');

  return {
    safetyFlag: matchedIndicators.length > 0,
    matchedIndicators,
    suggestedUrgency: hasUrgent
      ? 'CRITICAL'
      : matchedIndicators.length > 0
        ? 'HIGH'
        : null,
    requiresEmergencyMessage: hasUrgent,
  };
}
