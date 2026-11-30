import { CatererId, EditableField, FoodType, SupportedLanguage } from '../types/vedika';

export type GlobalCommand = 'repeat' | 'stop' | 'start_over';

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[₹,?!.;:"'()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseGlobalCommand(raw: string): GlobalCommand | null {
  const t = normalizeText(raw);
  if (!t) return null;

  if (
    /\b(start over|restart|reset|begin again)\b/.test(t) ||
    t.includes('మొదటి నుండి') ||
    t.includes('మొదటి నుంచి') ||
    t.includes('మొదటినుండి') ||
    t.includes('మళ్ళీ మొదటి') ||
    t.includes('రీస్టార్ట్')
  ) {
    return 'start_over';
  }

  if (
    /^(stop|pause|quiet|cancel|end|ఆపు|ఆపండి|ఆపేయ్|ఆగండి)$/.test(t) ||
    /\b(stop listening|stop speaking|please stop)\b/.test(t) ||
    t.includes('ఆపు') ||
    t.includes('ఆపండి')
  ) {
    return 'stop';
  }

  if (
    /\b(repeat|say again|pardon|once more|again)\b/.test(t) ||
    t.includes('మళ్ళీ చెప్పు') ||
    t.includes('మళ్లీ చెప్పు') ||
    t.includes('మళ్ళీ చెప్పండి') ||
    t.includes('మరోసారి చెప్పు') ||
    t.includes('మరోసారి చెప్పండి') ||
    t.includes('ఇంకోసారి')
  ) {
    return 'repeat';
  }

  return null;
}

export function parseYesNo(raw: string): 'yes' | 'no' | null {
  const t = normalizeText(raw);
  if (!t) return null;

  const noPatterns = [
    /\b(no|nope|nah|wrong|incorrect|not correct|dont|don't|change)\b/,
    /కాదు/,
    /వద్దు/,
    /లేదు/,
    /తప్పు/,
    /కాదండి/,
    /వద్దండి/,
  ];
  const yesPatterns = [
    /\b(yes|yeah|yep|yup|correct|right|okay|ok|sure|fine|proceed|confirm|go ahead)\b/,
    /అవును/,
    /సరే/,
    /ఓకే/,
    /కరెక్ట్/,
    /నిజమే/,
    /ఖాయం/,
    /అవునండి/,
  ];

  const hasNo = noPatterns.some((re) => re.test(t));
  const hasYes = yesPatterns.some((re) => re.test(t));

  if (hasNo && !hasYes) return 'no';
  if (hasYes && !hasNo) return 'yes';

  // If user says "no, change..." it's a no
  if (hasNo) return 'no';
  return null;
}

export function parseChangeFieldCommand(raw: string): EditableField | null {
  const t = normalizeText(raw);
  if (!t) return null;

  const wantsChange =
    /\b(change|edit|modify|update|fix|wrong)\b/.test(t) ||
    t.includes('మార్చు') ||
    t.includes('మార్చండి') ||
    t.includes('మార్చాలి') ||
    t.includes('చేంజ్');

  // Allow direct field mention when we are already in ask_which_field or prefixed with change
  const fieldMatchers: Array<{ field: EditableField; patterns: RegExp[] }> = [
    {
      field: 'functionType',
      patterns: [/\b(function|event|type|occasion)\b/, /కార్యక్రమం/, /శుభకార్యం/, /ఫంక్షన్/],
    },
    {
      field: 'date',
      patterns: [/\b(date|day|when)\b/, /తేదీ/, /రోజు/, /డేట్/],
    },
    {
      field: 'location',
      patterns: [/\b(location|place|city|town|venue|where)\b/, /ప్రాంతం/, /ఊరు/, /స్థలం/, /లొకేషన్/],
    },
    {
      field: 'guests',
      patterns: [/\b(guests|guest|people|members|persons|headcount|count)\b/, /అతిథులు/, /మంది/, /జనాలు/, /గెస్ట్స్/],
    },
    {
      field: 'foodType',
      patterns: [/\b(food|veg|vegetarian|non veg|menu type)\b/, /భోజనం/, /శాకాహారం/, /మాంసాహారం/, /ఫుడ్/],
    },
    {
      field: 'dishes',
      patterns: [/\b(dishes|dish|items|menu)\b/, /వంటకాలు/, /వంటలు/, /ఐటమ్స్/, /డిషెస్/],
    },
    {
      field: 'budget',
      patterns: [/\b(budget|cost|price|amount|money|rupees)\b/, /బడ్జెట్/, /డబ్బు/, /ఖర్చు/],
    },
  ];

  for (const matcher of fieldMatchers) {
    if (matcher.patterns.some((p) => p.test(t))) {
      // If user said "yes" + something? Guarded by caller, or require either wantsChange or pure field match
      if (wantsChange || t.split(' ').length <= 4) {
        return matcher.field;
      }
    }
  }

  return null;
}

// ---------- Number Parser (Digits + English Words + Telugu Script & Transliteration) ----------

const ENGLISH_ONES: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
};

const ENGLISH_TENS: Record<string, number> = {
  twenty: 20,
  thirty: 30,
  forty: 40,
  fourty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

const TELUGU_NUMBER_TOKENS: Record<string, { type: 'val' | 'mult'; value: number }> = {
  // 1-9
  'ఒకటి': { type: 'val', value: 1 },
  'ఒక': { type: 'val', value: 1 },
  'ఒక్క': { type: 'val', value: 1 },
  'రెండు': { type: 'val', value: 2 },
  'ఇద్దరు': { type: 'val', value: 2 },
  'మూడు': { type: 'val', value: 3 },
  'ముగ్గురు': { type: 'val', value: 3 },
  'నాలుగు': { type: 'val', value: 4 },
  'నలుగురు': { type: 'val', value: 4 },
  'ఐదు': { type: 'val', value: 5 },
  'అయిదు': { type: 'val', value: 5 },
  'ఐదుగురు': { type: 'val', value: 5 },
  'ఆరు': { type: 'val', value: 6 },
  'ఆరుగురు': { type: 'val', value: 6 },
  'ఏడు': { type: 'val', value: 7 },
  'ఏడుగురు': { type: 'val', value: 7 },
  'ఎనిమిది': { type: 'val', value: 8 },
  'తొమ్మిది': { type: 'val', value: 9 },
  // 10-19
  'పది': { type: 'val', value: 10 },
  'పదకొండు': { type: 'val', value: 11 },
  'పన్నెండు': { type: 'val', value: 12 },
  'పదమూడు': { type: 'val', value: 13 },
  'పద్నాలుగు': { type: 'val', value: 14 },
  'పదిహేను': { type: 'val', value: 15 },
  'పదహారు': { type: 'val', value: 16 },
  'పదిహేడు': { type: 'val', value: 17 },
  'పద్దెనిమిది': { type: 'val', value: 18 },
  'పందొమ్మిది': { type: 'val', value: 19 },
  // Tens
  'ఇరవై': { type: 'val', value: 20 },
  'ముప్పై': { type: 'val', value: 30 },
  'నలభై': { type: 'val', value: 40 },
  'నలబై': { type: 'val', value: 40 },
  'యాభై': { type: 'val', value: 50 },
  'అరవై': { type: 'val', value: 60 },
  'డెబ్బై': { type: 'val', value: 70 },
  'ఎనభై': { type: 'val', value: 80 },
  'తొంభై': { type: 'val', value: 90 },
  // 100s prefixes like నూట (100 + x)
  'నూట': { type: 'val', value: 100 },
  'నూరు': { type: 'mult', value: 100 },
  'వంద': { type: 'mult', value: 100 },
  'వందల': { type: 'mult', value: 100 },
  'వందలు': { type: 'mult', value: 100 },
  'రెండువందలు': { type: 'val', value: 200 },
  'మూడువందలు': { type: 'val', value: 300 },
  'నాలుగువందలు': { type: 'val', value: 400 },
  'ఐదువందలు': { type: 'val', value: 500 },
  // Thousands
  'వెయ్యి': { type: 'mult', value: 1000 },
  'వేయి': { type: 'mult', value: 1000 },
  'వేలు': { type: 'mult', value: 1000 },
  'వేల': { type: 'mult', value: 1000 },
  'పదివేలు': { type: 'val', value: 10000 },
  'ఇరవైవేలు': { type: 'val', value: 20000 },
  'ముప్పైవేలు': { type: 'val', value: 30000 },
  'నలభైవేలు': { type: 'val', value: 40000 },
  'యాభైవేలు': { type: 'val', value: 50000 },
  // Lakhs
  'లక్ష': { type: 'mult', value: 100000 },
  'లక్షలు': { type: 'mult', value: 100000 },
  'లక్షల': { type: 'mult', value: 100000 },
  // Common Latin transliterations of Telugu numbers
  okati: { type: 'val', value: 1 },
  rendu: { type: 'val', value: 2 },
  moodu: { type: 'val', value: 3 },
  nalugu: { type: 'val', value: 4 },
  aidu: { type: 'val', value: 5 },
  padi: { type: 'val', value: 10 },
  iravai: { type: 'val', value: 20 },
  muppai: { type: 'val', value: 30 },
  nalabhai: { type: 'val', value: 40 },
  yabhai: { type: 'val', value: 50 },
  aravai: { type: 'val', value: 60 },
  debbai: { type: 'val', value: 70 },
  enabhai: { type: 'val', value: 80 },
  tombhai: { type: 'val', value: 90 },
  noota: { type: 'val', value: 100 },
  vanda: { type: 'mult', value: 100 },
  vandalu: { type: 'mult', value: 100 },
  veyi: { type: 'mult', value: 1000 },
  velu: { type: 'mult', value: 1000 },
  vela: { type: 'mult', value: 1000 },
  laksha: { type: 'mult', value: 100000 },
  lakshalu: { type: 'mult', value: 100000 },
};

// Map Telugu "నూట" / "వంద" compound forms & "అర" (half)
export function parseSpokenNumber(raw: string): number | null {
  if (!raw || !raw.trim()) return null;

  // Handle "40,000", "150", "40k", "1.5 lakh", "40 వేలు"
  const cleaned = raw
    .toLowerCase()
    .replace(/[₹,]/g, '')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Shorthand like "40k" or "40 k"
  const kMatch = cleaned.match(/\b(\d+(?:\.\d+)?)\s*k\b/);
  if (kMatch) {
    const n = Math.round(parseFloat(kMatch[1]) * 1000);
    return n > 0 ? n : null;
  }

  // Shorthand like "1.5 lakh" / "2 lakhs" / "1.5 లక్షలు"
  const lakhNumMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs|లక్ష|లక్షలు|లక్షల)\b/);
  if (lakhNumMatch) {
    const n = Math.round(parseFloat(lakhNumMatch[1]) * 100000);
    return n > 0 ? n : null;
  }

  // Shorthand like "40 thousand" or "40 వేలు"
  const thousandNumMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*(?:thousand|thousands|వేలు|వేల|వెయ్యి|వేయి|velu)\b/);
  if (thousandNumMatch) {
    const n = Math.round(parseFloat(thousandNumMatch[1]) * 1000);
    return n > 0 ? n : null;
  }

  // Token-based English + Telugu word accumulator (supports mixed tokens like "40 వేలు" or "నలభై వేలు")
  const tokens = cleaned.split(' ');
  let total = 0;
  let current = 0;
  let matchedAnyWord = false;

  for (const token of tokens) {
    if (!token || token === 'and' || token === 'rupees' || token === 'rs' || token === 'guests' || token === 'people' || token === 'మంది' || token === 'రూపాయలు') {
      continue;
    }

    if (/^\d+$/.test(token)) {
      current += parseInt(token, 10);
      matchedAnyWord = true;
      continue;
    }

    if (token in ENGLISH_ONES) {
      current += ENGLISH_ONES[token];
      matchedAnyWord = true;
      continue;
    }

    if (token in ENGLISH_TENS) {
      current += ENGLISH_TENS[token];
      matchedAnyWord = true;
      continue;
    }

    if (token === 'hundred' || token === 'hundreds') {
      current = (current === 0 ? 1 : current) * 100;
      matchedAnyWord = true;
      continue;
    }

    if (token === 'thousand' || token === 'thousands') {
      total += (current === 0 ? 1 : current) * 1000;
      current = 0;
      matchedAnyWord = true;
      continue;
    }

    if (token === 'lakh' || token === 'lakhs' || token === 'lac' || token === 'lacs') {
      total += (current === 0 ? 1 : current) * 100000;
      current = 0;
      matchedAnyWord = true;
      continue;
    }

    // Handle Telugu suffix forms like "రెండొందల" / "నలభైఐదు" / standard token lookup
    if (token in TELUGU_NUMBER_TOKENS) {
      const entry = TELUGU_NUMBER_TOKENS[token];
      matchedAnyWord = true;
      if (entry.type === 'val') {
        current += entry.value;
      } else {
        if (entry.value === 100) {
          current = (current === 0 ? 1 : current) * 100;
        } else {
          total += (current === 0 ? 1 : current) * entry.value;
          current = 0;
        }
      }
      continue;
    }
  }

  if (matchedAnyWord) {
    const result = total + current;
    return result > 0 ? result : null;
  }

  // Fallback: extract plain standalone digits if present
  const digitMatch = cleaned.match(/\b(\d{1,7})\b/);
  if (digitMatch) {
    const val = parseInt(digitMatch[1], 10);
    return val > 0 ? val : null;
  }

  return null;
}

// ---------- Date Parser ----------

const MONTHS: Array<{ canonical: string; te: string; aliases: string[] }> = [
  { canonical: 'January', te: 'జనవరి', aliases: ['january', 'jan', 'జనవరి'] },
  { canonical: 'February', te: 'ఫిబ్రవరి', aliases: ['february', 'feb', 'ఫిబ్రవరి'] },
  { canonical: 'March', te: 'మార్చి', aliases: ['march', 'mar', 'మార్చి', 'మార్చ్'] },
  { canonical: 'April', te: 'ఏప్రిల్', aliases: ['april', 'apr', 'ఏప్రిల్'] },
  { canonical: 'May', te: 'మే', aliases: ['may', 'మే'] },
  { canonical: 'June', te: 'జూన్', aliases: ['june', 'jun', 'జూన్'] },
  { canonical: 'July', te: 'జూలై', aliases: ['july', 'jul', 'జూలై'] },
  { canonical: 'August', te: 'ఆగస్టు', aliases: ['august', 'aug', 'ఆగస్టు', 'ఆగస్ట్'] },
  { canonical: 'September', te: 'సెప్టెంబర్', aliases: ['september', 'sep', 'sept', 'సెప్టెంబర్'] },
  { canonical: 'October', te: 'అక్టోబర్', aliases: ['october', 'oct', 'అక్టోబర్'] },
  { canonical: 'November', te: 'నవంబర్', aliases: ['november', 'nov', 'నవంబర్'] },
  { canonical: 'December', te: 'డిసెంబర్', aliases: ['december', 'dec', 'డిసెంబర్', 'డిసెంబరు'] },
];

const ORDINAL_WORDS: Record<string, number> = {
  first: 1,
  second: 2,
  third: 3,
  fourth: 4,
  fifth: 5,
  sixth: 6,
  seventh: 7,
  eighth: 8,
  ninth: 9,
  tenth: 10,
  eleventh: 11,
  twelfth: 12,
  thirteenth: 13,
  fourteenth: 14,
  fifteenth: 15,
  sixteenth: 16,
  seventeenth: 17,
  eighteenth: 18,
  nineteenth: 19,
  twentieth: 20,
  'twenty first': 21,
  'twenty second': 22,
  'twenty third': 23,
  'twenty fourth': 24,
  'twenty fifth': 25,
  'twenty sixth': 26,
  'twenty seventh': 27,
  'twenty eighth': 28,
  'twenty ninth': 29,
  thirtieth: 30,
  'thirty first': 31,
};

export function parseSpokenDate(raw: string, lang: SupportedLanguage): string | null {
  const t = normalizeText(raw).replace(/(\d+)(st|nd|rd|th)\b/g, '$1');
  if (!t) return null;

  // Match explicit month
  let matchedMonth: (typeof MONTHS)[number] | null = null;
  for (const m of MONTHS) {
    for (const alias of m.aliases) {
      if (t.includes(alias)) {
        matchedMonth = m;
        break;
      }
    }
    if (matchedMonth) break;
  }

  // Extract day (1..31) and optional year (2025..2035)
  const yearMatch = t.match(/\b(202[5-9]|203\d)\b/);
  const yearStr = yearMatch ? ` ${yearMatch[1]}` : '';

  let day: number | null = null;
  const withoutYear = yearMatch ? t.replace(yearMatch[0], ' ') : t;
  const dayMatch = withoutYear.match(/\b([1-9]|[12]\d|3[01])\b/);
  if (dayMatch) {
    day = parseInt(dayMatch[1], 10);
  } else {
    // Check ordinal words or Telugu number words for day
    for (const [word, val] of Object.entries(ORDINAL_WORDS)) {
      if (withoutYear.includes(word)) {
        day = val;
        break;
      }
    }
    if (day === null && matchedMonth) {
      // Try stripping month name and parsing spoken number
      let remainder = withoutYear;
      for (const alias of matchedMonth.aliases) {
        remainder = remainder.replace(alias, ' ');
      }
      const n = parseSpokenNumber(remainder);
      if (n !== null && n >= 1 && n <= 31) {
        day = n;
      }
    }
  }

  if (matchedMonth && day !== null) {
    return lang === 'te-IN'
      ? `${matchedMonth.te} ${day}${yearStr}`
      : `${day} ${matchedMonth.canonical}${yearStr}`;
  }

  // Numeric format like 20/12/2026 or 20-12
  const numericDate = t.match(/\b([1-9]|[12]\d|3[01])\s*[/-]\s*([1-9]|1[0-2])(?:\s*[/-]\s*(202\d))?\b/);
  if (numericDate) {
    const d = parseInt(numericDate[1], 10);
    const mIdx = parseInt(numericDate[2], 10) - 1;
    const m = MONTHS[mIdx];
    const yr = numericDate[3] ? ` ${numericDate[3]}` : '';
    if (m) {
      return lang === 'te-IN' ? `${m.te} ${d}${yr}` : `${d} ${m.canonical}${yr}`;
    }
  }

  // Relative dates like "next Sunday", "tomorrow", "రేపు"
  if (/\b(tomorrow|next week|next sunday|next saturday|this sunday|this weekend)\b/.test(t) || t.includes('రేపు') || t.includes('వచ్చే ఆదివారం')) {
    return raw.trim();
  }

  return null;
}

// ---------- Function Type Parser ----------

const FUNCTION_KEYWORDS: Array<{ en: string; te: string; patterns: RegExp[] }> = [
  {
    en: 'Wedding',
    te: 'పెళ్ళి',
    patterns: [/\b(wedding|marriage|shaadi|kalyanam)\b/, /పెళ్ళి/, /పెళ్లి/, /వివాహం/, /కళ్యాణం/],
  },
  {
    en: 'Engagement',
    te: 'నిశ్చితార్థం',
    patterns: [/\b(engagement|ring ceremony)\b/, /నిశ్చితార్థం/, /ఎంగేజ్మెంట్/],
  },
  {
    en: 'Reception',
    te: 'రిసెప్షన్',
    patterns: [/\b(reception)\b/, /రిసెప్షన్/],
  },
  {
    en: 'Housewarming',
    te: 'గృహప్రవేశం',
    patterns: [/\b(housewarming|house warming|griha pravesh|gruhapravesam)\b/, /గృహప్రవేశం/, /ఇంటిపండుగ/],
  },
  {
    en: 'Birthday Party',
    te: 'పుట్టినరోజు వేడుక',
    patterns: [/\b(birthday|bday)\b/, /పుట్టినరోజు/, /బర్త్‌డే/, /బర్త్డే/],
  },
  {
    en: 'Naming Ceremony',
    te: 'నామకరణం',
    patterns: [/\b(naming|cradle|annaprasana|barasala)\b/, /నామకరణం/, /బారసాల/, /అన్నప్రాశన/],
  },
  {
    en: 'Half-Saree / Dhoti Function',
    te: 'ఓణీల / పంచె కట్టు వేడుక',
    patterns: [/\b(half saree|saree function|dhoti|thread ceremony|upanayanam)\b/, /ఓణీల/, /లంగా ఓణీ/, /ఉపనయనం/],
  },
  {
    en: 'Family Pooja / Satyanarayana Vratam',
    te: 'సత్యనారాయణ వ్రతం / పూజ',
    patterns: [/\b(pooja|puja|vratam|satyanarayana|ceremony|anniversary|get together)\b/, /పూజ/, /వ్రతం/, /యానివర్సరీ/],
  },
];

export function parseFunctionType(raw: string, lang: SupportedLanguage): string | null {
  const t = normalizeText(raw);
  if (!t || t.length < 2) return null;

  for (const item of FUNCTION_KEYWORDS) {
    if (item.patterns.some((p) => p.test(t))) {
      return lang === 'te-IN' ? item.te : item.en;
    }
  }

  // If user speaks a reasonable 1-4 word function name, preserve it cleanly instead of failing unnecessarily
  const words = raw.trim().split(/\s+/);
  if (words.length >= 1 && words.length <= 5 && !/^\d+$/.test(t)) {
    return raw.trim();
  }

  return null;
}

// ---------- Location Parser ----------

export interface LocationParseResult {
  location: string;
  isSupported: boolean;
}

export function parseLocation(raw: string, lang: SupportedLanguage): LocationParseResult | null {
  const t = normalizeText(raw);
  if (!t || t.length < 2) return null;

  const vizianagaramPatterns = [
    /\bvizianagaram\b/,
    /\bvijayanagaram\b/,
    /\bvizianagram\b/,
    /\bvijayanagram\b/,
    /\bvzm\b/,
    /విజయనగరం/,
    /విజయనగరంలో/,
  ];

  if (vizianagaramPatterns.some((p) => p.test(t))) {
    return {
      location: lang === 'te-IN' ? 'విజయనగరం' : 'Vizianagaram',
      isSupported: true,
    };
  }

  // Check if user actually gave a place name (not filler noise)
  const cleaned = raw.trim().replace(/[.?!]+$/, '');
  if (cleaned.length >= 2 && !/^\d+$/.test(cleaned)) {
    return {
      location: cleaned,
      isSupported: false,
    };
  }

  return null;
}

// ---------- Food Type Parser ----------

export interface FoodTypeParseResult {
  foodType: FoodType;
  isSupported: boolean;
}

export function parseFoodType(raw: string): FoodTypeParseResult | null {
  const t = normalizeText(raw);
  if (!t) return null;

  const nonVegPatterns = [
    /\b(non veg|non-veg|nonveg|non vegetarian|non-vegetarian|chicken|mutton|fish|meat)\b/,
    /మాంసాహారం/,
    /నాన్ వెజ్/,
    /నాన్‌వెజ్/,
    /నాన్వేజ్/,
  ];

  if (nonVegPatterns.some((p) => p.test(t))) {
    return { foodType: 'non-vegetarian', isSupported: false };
  }

  const vegPatterns = [
    /\b(veg|vegetarian|pure veg|pure vegetarian|shakaharam)\b/,
    /శాకాహారం/,
    /వెజ్/,
    /వెజిటేరియన్/,
  ];

  if (vegPatterns.some((p) => p.test(t))) {
    return { foodType: 'vegetarian', isSupported: true };
  }

  return null;
}

// ---------- Dishes Parser ----------

const DISH_MATCHERS: Array<{ key: string; patterns: RegExp[] }> = [
  { key: 'rice', patterns: [/\b(rice|white rice|steamed rice|annam)\b/, /అన్నం/, /రైస్/] },
  { key: 'sambar', patterns: [/\b(sambar|sambaar)\b/, /సాంబార్/, /సాంబారు/] },
  {
    key: 'two curries',
    patterns: [/\b(two curries|2 curries|curries|curry|koora|kooralu)\b/, /రెండు కూరలు/, /కూరలు/, /కూర/, /కర్రీస్/, /కర్రీ/],
  },
  { key: 'sweet', patterns: [/\b(sweet|sweets|dessert|payasam|laddu|halwa)\b/, /స్వీట్/, /స్వీట్లు/, /తీపి/, /పాయసం/] },
  { key: 'curd', patterns: [/\b(curd|yogurt|dahi|perugu)\b/, /పెరుగు/, /కర్డ్/] },
  { key: 'pickle', patterns: [/\b(pickle|pickles|avakaya|pachadi|chutney)\b/, /పచ్చడి/, /ఆవకాయ/, /పికెల్/] },
  { key: 'biryani', patterns: [/\b(biryani|biriyani|pulao|pulav)\b/, /బిర్యానీ/, /పులావ్/] },
  { key: 'dal', patterns: [/\b(dal|pappu)\b/, /పప్పు/] },
  { key: 'pulihora', patterns: [/\b(pulihora|tamarind rice)\b/, /పులిహోర/] },
  { key: 'papad', patterns: [/\b(papad|appadam|fryums)\b/, /అప్పడం/, /అప్పడాలు/, /వడియాలు/] },
  { key: 'ice cream', patterns: [/\b(ice cream|icecream)\b/, /ఐస్ క్రీమ్/, /ఐస్‌క్రీమ్/] },
  { key: 'rasam', patterns: [/\b(rasam|charu)\b/, /రసం/, /చారు/] },
  { key: 'paneer', patterns: [/\b(paneer)\b/, /పనీర్/] },
  { key: 'fry', patterns: [/\b(fry|vepudu)\b/, /వేపుడు/, /ఫ్రై/] },
  { key: 'roti', patterns: [/\b(roti|chapati|naan)\b/, /రోటీ/, /చపాతీ/] },
  { key: 'poori', patterns: [/\b(poori|puri)\b/, /పూరీ/] },
  { key: 'gulab jamun', patterns: [/\b(gulab jamun|jamun)\b/, /గులాబ్ జామూన్/, /జామూన్/] },
];

export function parseDishes(raw: string): string[] | null {
  const t = normalizeText(raw);
  if (!t) return null;

  const found: string[] = [];
  for (const dish of DISH_MATCHERS) {
    if (dish.patterns.some((p) => p.test(t))) {
      if (!found.includes(dish.key)) {
        found.push(dish.key);
      }
    }
  }

  // Handle "all" or "standard meal" or "regular"
  if (
    found.length === 0 &&
    (/\b(standard|regular|normal|basic|full meal|meals)\b/.test(t) ||
      t.includes('సాధారణ') ||
      t.includes('భోజనం') ||
      t.includes('మీల్స్'))
  ) {
    return ['rice', 'sambar', 'two curries', 'sweet'];
  }

  return found.length > 0 ? found : null;
}

// ---------- Caterer Selection Parser ("A", "B", "C", "D") ----------

export function parseCatererChoice(raw: string): CatererId | null {
  const t = normalizeText(raw);
  if (!t) return null;

  // Explicit caterer / option prefixes
  if (/\b(caterer a|option a|choose a|select a|first one|first)\b/.test(t) || t.includes('క్యాటరర్ a') || t.includes('క్యాటరర్ ఏ')) return 'A';
  if (/\b(caterer b|option b|choose b|select b|second one|second)\b/.test(t) || t.includes('క్యాటరర్ b') || t.includes('క్యాటరర్ బి')) return 'B';
  if (/\b(caterer c|option c|choose c|select c|third one|third)\b/.test(t) || t.includes('క్యాటరర్ c') || t.includes('క్యాటరర్ సి')) return 'C';
  if (/\b(caterer d|option d|choose d|select d|fourth one|fourth)\b/.test(t) || t.includes('క్యాటరర్ d') || t.includes('క్యాటరర్ డి')) return 'D';

  // Single letter or phonetic match
  if (/^(a|ay|eh|hey|ఏ)$/.test(t) || /\ba\b/.test(t)) return 'A';
  if (/^(b|be|bee|బి|బీ)$/.test(t) || /\bb\b/.test(t)) return 'B';
  if (/^(c|see|sea|సి|సీ)$/.test(t) || /\bc\b/.test(t)) return 'C';
  if (/^(d|dee|డి|డీ)$/.test(t) || /\bd\b/.test(t)) return 'D';

  // Match caterer names
  if (t.includes('annapurna') || t.includes('అన్నపూర్ణ')) return 'A';
  if (t.includes('vasavi') || t.includes('వాసవి')) return 'B';
  if (t.includes('godavari') || t.includes('గోదావరి')) return 'C';
  if (t.includes('kalinga') || t.includes('కళింగ')) return 'D';

  return null;
}
