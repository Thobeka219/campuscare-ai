/**
 * Text normalisation for safety matching.
 *
 * `normalizeText` is conservative: it makes matching reliable without
 * distorting meaning (unicode folding, quote unification, lowercase,
 * whitespace collapse).
 *
 * `condenseText` is aggressive and used ONLY against a small set of
 * obfuscation-resistant indicators: it maps common character
 * substitutions (k!ll, su1cide) and strips all non-letters so spaced or
 * punctuated evasions ("s u i c i d e") still match.
 *
 * Neither output is ever stored — they exist only in memory during
 * evaluation.
 */

const LEET_MAP: Record<string, string> = {
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '@': 'a',
  '$': 's',
  '!': 'i',
};

export function normalizeText(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // strip diacritics
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”]/g, '"')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function condenseText(text: string): string {
  return normalizeText(text)
    .split('')
    .map((ch) => LEET_MAP[ch] ?? ch)
    .join('')
    .replace(/[^a-z]/g, '');
}
