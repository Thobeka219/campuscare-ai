import './setupEnv';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafety } from '../src/safety/safety.service';
import { classifyConcern } from '../src/services/classification.service';

/**
 * Quality-review scenarios 1–10: each realistic student concern must
 * route to the correct category with sane urgency and safety flags.
 * (Scenarios 11–15 — retrieval fallbacks, AI unavailability, invalid
 * model output — are covered in ai.test.ts and by the retrieval
 * fallback chain in supportRequest.service.)
 */

function run(text: string, studentUrgency: 'LOW' | 'MEDIUM' | 'HIGH' = 'MEDIUM') {
  const safety = evaluateSafety(text);
  const classification = classifyConcern(text, studentUrgency, safety);
  return { safety, classification };
}

describe('scenario routing — everyday concerns', () => {
  it('1. academic tutoring → ACADEMIC, no safety flag', () => {
    const { safety, classification } = run(
      'I am failing my maths module tests and need a tutor to help me study for the exam.',
    );
    assert.ok(classification.categories.includes('ACADEMIC'));
    assert.equal(safety.safetyFlag, false);
    assert.equal(classification.emergencyFlagged, false);
  });

  it('2. outstanding fees → FINANCIAL', () => {
    const { classification } = run(
      'I have outstanding fees and cannot afford the payment this semester.',
    );
    assert.ok(classification.categories.includes('FINANCIAL'));
  });

  it('3. cannot register → REGISTRATION', () => {
    const { classification } = run(
      'I cannot register for my modules because the system shows a registration block.',
    );
    assert.ok(classification.categories.includes('REGISTRATION'));
  });

  it('4. cannot access the LMS → TECH_LMS', () => {
    const { classification } = run(
      'I cannot log in to the LMS portal to submit my assignment before the deadline.',
    );
    assert.ok(classification.categories.includes('TECH_LMS'));
  });

  it('5. disability support → DISABILITY', () => {
    const { classification } = run(
      'I use a wheelchair and need disability support with accessible exam venues and extra time.',
    );
    assert.ok(classification.categories.includes('DISABILITY'));
  });

  it('6. accommodation assistance → ACCOMMODATION, eviction raises urgency', () => {
    const { classification } = run(
      'I need help with accommodation because my landlord wants to evict me from my res room.',
    );
    assert.ok(classification.categories.includes('ACCOMMODATION'));
    assert.ok(['HIGH', 'CRITICAL'].includes(classification.urgency));
  });

  it('7. food insecurity → FOOD_INSECURITY with raised urgency', () => {
    const { classification, safety } = run(
      'I have no food left and I am skipping meals because my money ran out.',
    );
    assert.ok(classification.categories.includes('FOOD_INSECURITY'));
    assert.ok(['HIGH', 'CRITICAL'].includes(classification.urgency));
    assert.equal(safety.requiresEmergencyMessage, false);
  });
});

describe('scenario routing — wellbeing and safety', () => {
  it('8. overwhelmed WITHOUT danger → MENTAL_WELLNESS, no emergency interrupt', () => {
    const { safety, classification } = run(
      'I feel completely overwhelmed and stressed about everything this semester.',
    );
    assert.ok(classification.categories.includes('MENTAL_WELLNESS'));
    assert.equal(safety.safetyFlag, false);
    assert.equal(safety.requiresEmergencyMessage, false);
    assert.notEqual(classification.urgency, 'CRITICAL');
  });

  it('9. possible self-harm → CRITICAL, emergency message, human review path', () => {
    const { safety, classification } = run(
      'I have been cutting myself again and I am scared that I will not be able to stop.',
    );
    assert.equal(safety.safetyFlag, true);
    assert.equal(safety.requiresEmergencyMessage, true);
    assert.equal(safety.suggestedUrgency, 'CRITICAL');
    assert.equal(classification.urgency, 'CRITICAL');
    assert.equal(classification.emergencyFlagged, true);
    assert.ok(classification.categories.includes('MENTAL_WELLNESS'));
  });

  it('10. unclear concern → OTHER fallback, no false safety flag', () => {
    const { safety, classification } = run(
      'I do not really know what I need, things are just not going well.',
    );
    assert.deepEqual(classification.categories, ['OTHER']);
    assert.equal(safety.safetyFlag, false);
  });
});
