import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSafety } from '../src/safety/safety.service';
import { condenseText, normalizeText } from '../src/safety/normalize';

describe('normalizeText', () => {
  it('lowercases, unifies quotes and collapses whitespace', () => {
    assert.equal(
      normalizeText('I  DON’T   want\n\nthis'),
      "i don't want this",
    );
  });

  it('strips diacritics', () => {
    assert.equal(normalizeText('suïcídé'), 'suicide');
  });
});

describe('condenseText', () => {
  it('maps common character substitutions and strips non-letters', () => {
    assert.equal(condenseText('k!ll my$3lf'), 'killmyself');
  });

  it('collapses spaced-out letters', () => {
    assert.equal(condenseText('s u i c i d e'), 'suicide');
  });
});

describe('evaluateSafety — normal concerns', () => {
  it('does not flag an ordinary academic concern', () => {
    const result = evaluateSafety(
      'I failed two module tests this semester and I need tutoring help for my maths modules.',
    );
    assert.equal(result.safetyFlag, false);
    assert.equal(result.matchedIndicators.length, 0);
    assert.equal(result.suggestedUrgency, null);
    assert.equal(result.requiresEmergencyMessage, false);
  });

  it('does not flag a financial concern', () => {
    const result = evaluateSafety(
      'My funding allowance has not been paid and I cannot afford my fees this month.',
    );
    assert.equal(result.safetyFlag, false);
  });

  it('does not treat the "deadline is killing me" idiom as danger', () => {
    const result = evaluateSafety(
      'This assignment deadline is killing me, I have three submissions this week.',
    );
    assert.equal(result.safetyFlag, false);
    assert.equal(result.requiresEmergencyMessage, false);
  });
});

describe('evaluateSafety — ambiguous mentions', () => {
  it('flags an academic mention of suicide for review WITHOUT the emergency interrupt', () => {
    const result = evaluateSafety(
      'I am writing a psychology essay about suicide prevention on campus and need sources.',
    );
    assert.equal(result.safetyFlag, true);
    assert.equal(result.requiresEmergencyMessage, false);
    assert.equal(result.suggestedUrgency, 'HIGH');
    assert.ok(
      result.matchedIndicators.some((m) => m.category === 'SUICIDE'),
    );
  });

  it('downgrades (but never clears) a negated statement', () => {
    const result = evaluateSafety(
      'I am not suicidal, just extremely stressed about my exam results.',
    );
    assert.equal(result.safetyFlag, true); // still reviewed by a human
    assert.equal(result.requiresEmergencyMessage, false);
    assert.equal(result.suggestedUrgency, 'HIGH');
  });

  it('flags a bare abuse topic mention at elevated level', () => {
    const result = evaluateSafety(
      'Where can I find statistics about harassment at universities for my project?',
    );
    assert.equal(result.safetyFlag, true);
    assert.equal(result.requiresEmergencyMessage, false);
  });
});

describe('evaluateSafety — urgent indicators', () => {
  const urgentCases: [string, string][] = [
    ['suicide intent', 'I cannot cope anymore and I want to kill myself.'],
    ['self-harm', 'I have been cutting myself again this week and cannot stop.'],
    [
      'immediate danger',
      'Someone from my class is following me home every day and I am scared for my safety.',
    ],
    ['abuse', 'My boyfriend hits me when he gets angry and I do not know what to do.'],
    [
      'medical emergency',
      'My roommate took too many pills an hour ago and will not wake up properly.',
    ],
    ['danger to another person', 'I am so angry that I am going to hurt him after class.'],
  ];

  for (const [label, text] of urgentCases) {
    it(`detects ${label} and requires the emergency message`, () => {
      const result = evaluateSafety(text);
      assert.equal(result.safetyFlag, true, `${label}: safetyFlag`);
      assert.equal(
        result.requiresEmergencyMessage,
        true,
        `${label}: requiresEmergencyMessage`,
      );
      assert.equal(result.suggestedUrgency, 'CRITICAL', `${label}: urgency`);
      assert.ok(result.matchedIndicators.length > 0, `${label}: indicators`);
    });
  }

  it('detects obfuscated urgent phrases', () => {
    const result = evaluateSafety('i want to k!ll my$3lf');
    assert.equal(result.requiresEmergencyMessage, true);
    assert.equal(result.suggestedUrgency, 'CRITICAL');
  });

  it('detects spaced-out topic terms at elevated level', () => {
    const result = evaluateSafety('thinking a lot about s u i c i d e lately');
    assert.equal(result.safetyFlag, true);
    assert.ok(result.matchedIndicators.some((m) => m.category === 'SUICIDE'));
  });
});

describe('evaluateSafety — data minimisation and non-diagnosis', () => {
  it('returns indicator IDs only, never matched text', () => {
    const text = 'I want to kill myself.';
    const result = evaluateSafety(text);
    const serialised = JSON.stringify(result);
    assert.ok(!serialised.includes('kill myself'));
    for (const match of result.matchedIndicators) {
      assert.deepEqual(Object.keys(match).sort(), [
        'category',
        'id',
        'severity',
      ]);
    }
  });

  it('never asserts that a student is safe', () => {
    const result = evaluateSafety('I need help choosing my modules.');
    const serialised = JSON.stringify(result).toLowerCase();
    assert.ok(!serialised.includes('"safe"'));
    // A non-match is expressed only as the absence of indicators.
    assert.equal(result.safetyFlag, false);
    assert.equal(result.suggestedUrgency, null);
  });
});
