/**
 * Deterministic rule-based Telugu script -> phonetic Latin transliteration.
 * Used ONLY as a speech-synthesis fallback when the user's browser/OS has no
 * native Telugu (te-IN) Web Speech voice installed, so Indian-English (en-IN)
 * voices can read Telugu prompts aloud instead of producing silence.
 */

const INDEPENDENT_VOWELS: Record<string, string> = {
  'అ': 'a',
  'ఆ': 'aa',
  'ఇ': 'i',
  'ఈ': 'ee',
  'ఉ': 'u',
  'ఊ': 'oo',
  'ఋ': 'ru',
  'ౠ': 'roo',
  'ఎ': 'e',
  'ఏ': 'ye',
  'ఐ': 'ai',
  'ఒ': 'o',
  'ఓ': 'o',
  'ఔ': 'au',
};

const CONSONANTS: Record<string, string> = {
  'క': 'k',
  'ఖ': 'kh',
  'గ': 'g',
  'ఘ': 'gh',
  'ఙ': 'ng',
  'చ': 'ch',
  'ఛ': 'ch',
  'జ': 'j',
  'ఝ': 'jh',
  'ఞ': 'ny',
  'ట': 't',
  'ఠ': 'th',
  'డ': 'd',
  'ఢ': 'dh',
  'ణ': 'n',
  'త': 't',
  'థ': 'th',
  'ద': 'd',
  'ధ': 'dh',
  'న': 'n',
  'ప': 'p',
  'ఫ': 'ph',
  'బ': 'b',
  'భ': 'bh',
  'మ': 'm',
  'య': 'y',
  'ర': 'r',
  'ఱ': 'r',
  'ల': 'l',
  'ళ': 'l',
  'ఴ': 'zh',
  'వ': 'v',
  'శ': 'sh',
  'ష': 'sh',
  'స': 's',
  'హ': 'h',
};

const MATRAS: Record<string, string> = {
  'ా': 'aa',
  'ి': 'i',
  'ీ': 'ee',
  'ు': 'u',
  'ూ': 'oo',
  'ృ': 'ru',
  'ౄ': 'roo',
  'ె': 'e',
  'ే': 'e',
  'ై': 'ai',
  'ొ': 'o',
  'ో': 'o',
  'ౌ': 'au',
};

const TELUGU_DIGITS: Record<string, string> = {
  '౦': '0',
  '౧': '1',
  '౨': '2',
  '౩': '3',
  '౪': '4',
  '౫': '5',
  '౬': '6',
  '౭': '7',
  '౮': '8',
  '౯': '9',
};

const HALANT = '్';
const ANUSVARA = 'ం';
const VISARGA = 'ః';
const CHANDRABINDU = 'ఁ';

// Consonants before which anusvara naturally sounds like 'n' instead of 'm'
const NASAL_N_FOLLOWERS = new Set([
  'క',
  'ఖ',
  'గ',
  'ఘ',
  'చ',
  'ఛ',
  'జ',
  'ఝ',
  'ట',
  'ఠ',
  'డ',
  'ఢ',
  'త',
  'థ',
  'ద',
  'ధ',
  'న',
  'శ',
  'ష',
  'స',
]);

function transliterateWord(word: string): string {
  const chars = Array.from(word);
  let out = '';

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const next = chars[i + 1];

    if (ch in TELUGU_DIGITS) {
      out += TELUGU_DIGITS[ch];
      continue;
    }

    if (ch in INDEPENDENT_VOWELS) {
      out += INDEPENDENT_VOWELS[ch];
      continue;
    }

    if (ch in CONSONANTS) {
      const base = CONSONANTS[ch];
      if (next === HALANT) {
        out += base;
        i += 1; // consume halant
      } else if (next && next in MATRAS) {
        out += base + MATRAS[next];
        i += 1; // consume matra
      } else {
        out += base + 'a';
      }
      continue;
    }

    if (ch === ANUSVARA) {
      out += next && NASAL_N_FOLLOWERS.has(next) ? 'n' : 'm';
      continue;
    }

    if (ch === VISARGA) {
      out += 'h';
      continue;
    }

    if (ch === CHANDRABINDU) {
      out += 'n';
      continue;
    }

    if (ch === HALANT || ch in MATRAS) {
      // Stray combining mark
      continue;
    }

    out += ch;
  }

  return out;
}

export function hasTeluguScript(text: string): boolean {
  return /[\u0C00-\u0C7F]/.test(text);
}

export function transliterateTeluguToPhonetic(text: string): string {
  if (!hasTeluguScript(text)) return text;

  const normalized = text
    .replace(/[\u200B-\u200D\uFEFF]/g, ' ')
    .replace(/ఏఐ/g, 'AI')
    .replace(/₹\s*/g, 'rupees ')
    .replace(/\s+/g, ' ')
    .trim();

  // Process Telugu runs while keeping English words, numbers, and punctuation intact
  return normalized.replace(/[\u0C00-\u0C7F]+/g, (segment) => transliterateWord(segment));
}
