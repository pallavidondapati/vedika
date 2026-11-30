import { Caterer, CatererId, CatererQuote, FoodType, SupportedLanguage } from '../types/vedika';

export const SUPPORTED_CITY = 'Vizianagaram';

export const CATERERS: Caterer[] = [
  {
    id: 'A',
    name: 'Caterer A — Annapurna Bhavan',
    nameTe: 'క్యాటరర్ A — అన్నపూర్ణ భవన్',
    pricePerPlate: 240,
    extras: 2000,
    advance: 5000,
    available: true,
    city: 'Vizianagaram',
    foodType: 'vegetarian',
    offeredDishes: ['rice', 'sambar', 'two curries', 'sweet'],
    contactPerson: 'Srinivasa Rao (Sample Contact)',
    contactPersonTe: 'శ్రీనివాస రావు (నమూనా సంప్రదింపు)',
    dummyPhone: '+91 98480 00101 (Sample)',
    dummyAddress: 'MG Road, Vizianagaram, AP 535002 (Sample Address)',
    dummyAddressTe: 'ఎంజీ రోడ్, విజయనగరం, ఏపీ 535002 (నమూనా చిరునామా)',
    imagePath: '/images/caterer-a.jpg',
  },
  {
    id: 'B',
    name: 'Caterer B — Vasavi Kitchens',
    nameTe: 'క్యాటరర్ B — వాసవి కిచెన్స్',
    pricePerPlate: 260,
    extras: 0,
    advance: 8000,
    available: true,
    city: 'Vizianagaram',
    foodType: 'vegetarian',
    offeredDishes: ['rice', 'sambar', 'two curries', 'sweet', 'curd'],
    contactPerson: 'Lakshmi Narayana (Sample Contact)',
    contactPersonTe: 'లక్ష్మీ నారాయణ (నమూనా సంప్రదింపు)',
    dummyPhone: '+91 98480 00202 (Sample)',
    dummyAddress: 'Fort Junction, Vizianagaram, AP 535001 (Sample Address)',
    dummyAddressTe: 'కోట జంక్షన్, విజయనగరం, ఏపీ 535001 (నమూనా చిరునామా)',
    imagePath: '/images/caterer-b.jpg',
  },
  {
    id: 'C',
    name: 'Caterer C — Godavari Ruchulu',
    nameTe: 'క్యాటరర్ C — గోదావరి రుచులు',
    pricePerPlate: 220,
    extras: 7500,
    advance: 4000,
    available: true,
    city: 'Vizianagaram',
    foodType: 'vegetarian',
    offeredDishes: ['rice', 'sambar', 'two curries', 'sweet', 'pickle'],
    contactPerson: 'Venkatesh Sharma (Sample Contact)',
    contactPersonTe: 'వెంకటేష్ శర్మ (నమూనా సంప్రదింపు)',
    dummyPhone: '+91 98480 00303 (Sample)',
    dummyAddress: 'Dasannapeta, Vizianagaram, AP 535002 (Sample Address)',
    dummyAddressTe: 'దాసన్నపేట, విజయనగరం, ఏపీ 535002 (నమూనా చిరునామా)',
    imagePath: '/images/caterer-c.jpg',
  },
  {
    id: 'D',
    name: 'Caterer D — Kalinga Feast',
    nameTe: 'క్యాటరర్ D — కళింగ ఫీస్ట్',
    pricePerPlate: 230,
    extras: 0,
    advance: 3000,
    available: false,
    city: 'Vizianagaram',
    foodType: 'vegetarian',
    offeredDishes: ['rice', 'sambar', 'two curries', 'sweet'],
    contactPerson: 'Ramesh Babu (Sample Contact)',
    contactPersonTe: 'రమేష్ బాబు (నమూనా సంప్రదింపు)',
    dummyPhone: '+91 98480 00404 (Sample)',
    dummyAddress: 'RTC Complex Road, Vizianagaram, AP 535003 (Sample Address)',
    dummyAddressTe: 'ఆర్టీసీ కాంప్లెక్స్ రోడ్, విజయనగరం, ఏపీ 535003 (నమూనా చిరునామా)',
    imagePath: '/images/caterer-d.jpg',
  },
];

export const DISH_LABELS: Record<string, { en: string; te: string }> = {
  rice: { en: 'Rice', te: 'అన్నం' },
  sambar: { en: 'Sambar', te: 'సాంబార్' },
  'two curries': { en: 'Two curries', te: 'రెండు కూరలు' },
  sweet: { en: 'Sweet', te: 'స్వీట్' },
  curd: { en: 'Curd', te: 'పెరుగు' },
  pickle: { en: 'Pickle', te: 'పచ్చడి' },
  biryani: { en: 'Biryani', te: 'బిర్యానీ' },
  dal: { en: 'Dal / Pappu', te: 'పప్పు' },
  pulihora: { en: 'Pulihora', te: 'పులిహోర' },
  papad: { en: 'Papad / Appadam', te: 'అప్పడం' },
  'ice cream': { en: 'Ice cream', te: 'ఐస్ క్రీమ్' },
  rasam: { en: 'Rasam', te: 'రసం' },
  paneer: { en: 'Paneer curry', te: 'పనీర్ కూర' },
  fry: { en: 'Vegetable fry', te: 'వేపుడు' },
  roti: { en: 'Roti / Chapati', te: 'రోటీ' },
  poori: { en: 'Poori', te: 'పూరీ' },
  'gulab jamun': { en: 'Gulab jamun', te: 'గులాబ్ జామూన్' },
};

export function formatDishLabel(dishKey: string, lang: SupportedLanguage): string {
  const entry = DISH_LABELS[dishKey];
  if (!entry) return dishKey;
  return lang === 'te-IN' ? entry.te : entry.en;
}

export function findMissingDishes(requestedDishes: string[], offeredDishes: string[]): string[] {
  const offeredSet = new Set(offeredDishes.map((d) => d.toLowerCase()));
  return requestedDishes.filter((dish) => !offeredSet.has(dish.toLowerCase()));
}

export function computeCatererQuote(
  caterer: Caterer,
  guests: number,
  budget: number,
  requestedDishes: string[]
): CatererQuote {
  const total = guests * caterer.pricePerPlate + caterer.extras;
  const withinBudget = total <= budget;
  const excessOverBudget = Math.max(0, total - budget);
  const missingDishes = findMissingDishes(requestedDishes, caterer.offeredDishes);

  return {
    caterer,
    total,
    withinBudget,
    excessOverBudget,
    missingDishes,
  };
}

export interface ComparisonSummary {
  quotes: CatererQuote[];
  cheapestWithinBudget: CatererQuote[];
  cheapestAvailableOverall: CatererQuote | null;
}

export function compareCaterers(
  guests: number,
  budget: number,
  requestedDishes: string[]
): ComparisonSummary {
  const quotes = CATERERS.map((c) => computeCatererQuote(c, guests, budget, requestedDishes));

  const availableSorted = quotes
    .filter((q) => q.caterer.available)
    .sort((a, b) => a.total - b.total);

  const cheapestWithinBudget = availableSorted.filter((q) => q.withinBudget).slice(0, 2);
  const cheapestAvailableOverall = availableSorted.length > 0 ? availableSorted[0] : null;

  return {
    quotes,
    cheapestWithinBudget,
    cheapestAvailableOverall,
  };
}

export function getCatererById(id: CatererId): Caterer {
  const found = CATERERS.find((c) => c.id === id);
  if (!found) {
    throw new Error(`Unknown caterer ${id}`);
  }
  return found;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export interface CallLineSpec {
  id: string;
  speaker: 'vedika' | 'caterer' | 'user';
  text: string;
  pauseMs?: number;
}

export function getSimulatedCallDialogue(
  caterer: Caterer,
  date: string,
  guests: number,
  foodType: FoodType | null,
  lang: SupportedLanguage
): CallLineSpec[] {
  const extrasEn =
    caterer.extras === 0
      ? 'no extra charges'
      : `₹${caterer.extras.toLocaleString('en-IN')} for extras`;
  const extrasTe =
    caterer.extras === 0
      ? 'అదనపు ఛార్జీలు ఏమీ లేవు'
      : `అదనపు ఛార్జీలు ₹${caterer.extras.toLocaleString('en-IN')}`;
  const advanceEn = `₹${caterer.advance.toLocaleString('en-IN')}`;
  const advanceTe = `₹${caterer.advance.toLocaleString('en-IN')}`;

  if (lang === 'te-IN') {
    const foodLabel = foodType === 'non-vegetarian' ? 'మాంసాహారం' : 'శాకాహారం';

    if (caterer.id === 'A') {
      return [
        {
          id: 'A-1',
          speaker: 'vedika',
          text: 'నమస్కారం! నేను వేదిక, విజయనగరంలో ఒక కుటుంబం తరఫున మాట్లాడుతున్న ఏఐ అసిస్టెంట్‌ను.',
          pauseMs: 280,
        },
        {
          id: 'A-2',
          speaker: 'vedika',
          text: `${date} నాడు ${guests} మందికి ${foodLabel} భోజనం కావాలి. ఆ రోజు మీరు ఖాళీగా ఉన్నారా?`,
          pauseMs: 360,
        },
        {
          id: 'A-3',
          speaker: 'caterer',
          text: `నమస్కారం! అవునండీ, ${date} తేదీన మేము ఖాళీగానే ఉన్నాము.`,
          pauseMs: 280,
        },
        {
          id: 'A-4',
          speaker: 'vedika',
          text: 'చాలా సంతోషం! ప్లేట్ ధర, అదనపు ఛార్జీలు, అడ్వాన్స్ ఎంత ఉంటాయో చెబుతారా?',
          pauseMs: 340,
        },
        {
          id: 'A-5',
          speaker: 'caterer',
          text: `తప్పకుండా అండీ. ప్లేట్ ₹${caterer.pricePerPlate}, ${extrasTe}, అడ్వాన్స్ ${advanceTe} ఉంటుంది.`,
          pauseMs: 280,
        },
        {
          id: 'A-6',
          speaker: 'vedika',
          text: 'బాగుంది, వివరాలకు ధన్యవాదాలు! మేము చూసుకొని మళ్ళీ మాట్లాడతాము.',
          pauseMs: 350,
        },
      ];
    }

    if (caterer.id === 'B') {
      return [
        {
          id: 'B-1',
          speaker: 'vedika',
          text: 'హలో అండీ! నేను వేదిక, విజయనగరంలో ఒక ఫ్యామిలీ శుభకార్యం కోసం కాల్ చేస్తున్నాను.',
          pauseMs: 280,
        },
        {
          id: 'B-2',
          speaker: 'vedika',
          text: `${date} న ${guests} మందికి ${foodLabel} మెనూకు మీరు అందుబాటులో ఉన్నారా?`,
          pauseMs: 360,
        },
        {
          id: 'B-3',
          speaker: 'caterer',
          text: `హలో! ఒక్క నిమిషం... అవును, ${date} నాడు మేము వండటానికి సిద్ధంగా ఉన్నాము.`,
          pauseMs: 280,
        },
        {
          id: 'B-4',
          speaker: 'vedika',
          text: 'అలాగా, చాలా మంచిది! మీ ప్లేట్ ధర, ఎక్స్‌ట్రాలు, అడ్వాన్స్ వివరాలు చెప్పండి.',
          pauseMs: 340,
        },
        {
          id: 'B-5',
          speaker: 'caterer',
          text: `మా దగ్గర ప్లేట్ ₹${caterer.pricePerPlate}, ${extrasTe}, మరియు అడ్వాన్స్ ${advanceTe}.`,
          pauseMs: 280,
        },
        {
          id: 'B-6',
          speaker: 'vedika',
          text: 'చాలా థ్యాంక్స్ అండీ! త్వరలోనే తెలియజేస్తాము.',
          pauseMs: 350,
        },
      ];
    }

    if (caterer.id === 'C') {
      return [
        {
          id: 'C-1',
          speaker: 'vedika',
          text: 'నమస్తే! నేను వేదిక, ఒక కుటుంబం క్యాటరింగ్ ప్లాన్ చేయడంలో సహాయం చేస్తున్న ఏఐ అసిస్టెంట్‌ను.',
          pauseMs: 280,
        },
        {
          id: 'C-2',
          speaker: 'vedika',
          text: `${date} తేదీన ${guests} మంది అతిథులకు ${foodLabel} క్యాటరింగ్ చేయగలరా?`,
          pauseMs: 360,
        },
        {
          id: 'C-3',
          speaker: 'caterer',
          text: `నమస్తే అండీ! అవును, ${date} తేదీ ఖాళీగా ఉంది. సంతోషంగా చేస్తాము.`,
          pauseMs: 280,
        },
        {
          id: 'C-4',
          speaker: 'vedika',
          text: 'ధన్యవాదాలు! ప్లేట్ రేటు, అదనపు ఖర్చులు, అడ్వాన్స్ ఎంత అవుతుంది?',
          pauseMs: 340,
        },
        {
          id: 'C-5',
          speaker: 'caterer',
          text: `ప్లేట్ ₹${caterer.pricePerPlate}, ${extrasTe}, అడ్వాన్స్ ${advanceTe} ఇవ్వాలి.`,
          pauseMs: 280,
        },
        {
          id: 'C-6',
          speaker: 'vedika',
          text: 'సరేనండీ, వివరాలు నోట్ చేసుకున్నాను. చాలా ధన్యవాదాలు!',
          pauseMs: 350,
        },
      ];
    }

    // Caterer D (Unavailable)
    return [
      {
        id: 'D-1',
        speaker: 'vedika',
        text: 'నమస్కారం! నేను వేదిక, విజయనగరంలో ఒక కుటుంబం తరఫున కాల్ చేస్తున్న ఏఐ అసిస్టెంట్‌ను.',
        pauseMs: 280,
      },
      {
        id: 'D-2',
        speaker: 'vedika',
        text: `${date} తేదీన ${guests} మందికి ${foodLabel} భోజనానికి మీరు అందుబాటులో ఉన్నారా?`,
        pauseMs: 360,
      },
      {
        id: 'D-3',
        speaker: 'caterer',
        text: `నమస్కారం అండీ. క్షమించండి, ${date} తేదీన మాకు వేరే బుకింగ్ ఉంది, ఖాళీ లేదు.`,
        pauseMs: 300,
      },
      {
        id: 'D-4',
        speaker: 'vedika',
        text: 'పర్వాలేదు అండీ, వెంటనే చెప్పినందుకు ధన్యవాదాలు!',
        pauseMs: 350,
      },
    ];
  }

  // English warm conversational dialogues
  const foodLabel = foodType === 'non-vegetarian' ? 'non-vegetarian' : 'vegetarian';

  if (caterer.id === 'A') {
    return [
      {
        id: 'A-1',
        speaker: 'vedika',
        text: "Namaste! I'm Vedika, an AI assistant calling for a family in Vizianagaram.",
        pauseMs: 280,
      },
      {
        id: 'A-2',
        speaker: 'vedika',
        text: `We need ${foodLabel} catering for ${guests} guests on ${date}. Are you available that day?`,
        pauseMs: 360,
      },
      {
        id: 'A-3',
        speaker: 'caterer',
        text: `Namaste! Yes, ${date} is open for us. We would be happy to serve the family.`,
        pauseMs: 280,
      },
      {
        id: 'A-4',
        speaker: 'vedika',
        text: 'That is great to hear! Could you share your price per plate, extra charges, and advance?',
        pauseMs: 340,
      },
      {
        id: 'A-5',
        speaker: 'caterer',
        text: `Sure. Our rate is ₹${caterer.pricePerPlate} per plate, ${extrasEn}, and ${advanceEn} advance.`,
        pauseMs: 280,
      },
      {
        id: 'A-6',
        speaker: 'vedika',
        text: "Got it, thank you so much! We'll compare and get back to you.",
        pauseMs: 350,
      },
    ];
  }

  if (caterer.id === 'B') {
    return [
      {
        id: 'B-1',
        speaker: 'vedika',
        text: 'Hello! I am Vedika, an AI assistant helping a family plan their function in Vizianagaram.',
        pauseMs: 280,
      },
      {
        id: 'B-2',
        speaker: 'vedika',
        text: `Are you free on ${date} to cook a ${foodLabel} meal for ${guests} guests?`,
        pauseMs: 360,
      },
      {
        id: 'B-3',
        speaker: 'caterer',
        text: `Hello! Let me check... yes, we are available on ${date}.`,
        pauseMs: 280,
      },
      {
        id: 'B-4',
        speaker: 'vedika',
        text: 'Wonderful! What is your price per plate, extra charges, and booking advance?',
        pauseMs: 340,
      },
      {
        id: 'B-5',
        speaker: 'caterer',
        text: `It is ₹${caterer.pricePerPlate} per plate, with ${extrasEn}, and ${advanceEn} advance.`,
        pauseMs: 280,
      },
      {
        id: 'B-6',
        speaker: 'vedika',
        text: 'Lovely, thank you for the clear details!',
        pauseMs: 350,
      },
    ];
  }

  if (caterer.id === 'C') {
    return [
      {
        id: 'C-1',
        speaker: 'vedika',
        text: "Hi there! I'm Vedika, an AI assistant calling on behalf of a family in Vizianagaram.",
        pauseMs: 280,
      },
      {
        id: 'C-2',
        speaker: 'vedika',
        text: `Could you cater a ${foodLabel} meal for ${guests} guests on ${date}?`,
        pauseMs: 360,
      },
      {
        id: 'C-3',
        speaker: 'caterer',
        text: `Yes, we are available on ${date}. We can take this order.`,
        pauseMs: 280,
      },
      {
        id: 'C-4',
        speaker: 'vedika',
        text: 'Thank you! Please tell me your per-plate rate, any extra charges, and the advance.',
        pauseMs: 340,
      },
      {
        id: 'C-5',
        speaker: 'caterer',
        text: `We charge ₹${caterer.pricePerPlate} per plate, ${extrasEn}, and ${advanceEn} advance.`,
        pauseMs: 280,
      },
      {
        id: 'C-6',
        speaker: 'vedika',
        text: 'Understood, thanks kindly for your time!',
        pauseMs: 350,
      },
    ];
  }

  // Caterer D (Unavailable)
  return [
    {
      id: 'D-1',
      speaker: 'vedika',
      text: "Namaste! I'm Vedika, an AI assistant calling for a family function in Vizianagaram.",
      pauseMs: 280,
    },
    {
      id: 'D-2',
      speaker: 'vedika',
      text: `Are you available on ${date} for ${guests} guests, ${foodLabel} menu?`,
      pauseMs: 360,
    },
    {
      id: 'D-3',
      speaker: 'caterer',
      text: `Sorry, ${date} is not available for us. We are already booked that day.`,
      pauseMs: 300,
    },
    {
      id: 'D-4',
      speaker: 'vedika',
      text: 'No problem at all. Thank you for letting us know!',
      pauseMs: 350,
    },
  ];
}

export function answerCallQuestion(
  rawQuestion: string,
  caterer: Caterer,
  guests: number,
  date: string,
  lang: SupportedLanguage
): string {
  const q = rawQuestion.toLowerCase().trim();

  const asksAvailability =
    /\b(available|availability|free|open|booked|date)\b/.test(q) ||
    q.includes('అందుబాటు') ||
    q.includes('ఖాళీ') ||
    q.includes('బుక్') ||
    q.includes('తేదీ');

  const asksPrice =
    /\b(price|rate|cost|plate|per plate|total|how much|charge|charges)\b/.test(q) ||
    q.includes('ధర') ||
    q.includes('రేటు') ||
    q.includes('ప్లేట్') ||
    q.includes('మొత్తం') ||
    q.includes('ఎంత');

  const asksExtras =
    /\b(extra|extras|additional|transport|delivery|serving|service)\b/.test(q) ||
    q.includes('అదనపు') ||
    q.includes('ఎక్స్‌ట్రా') ||
    q.includes('ఎక్స్ట్రా');

  const asksAdvance =
    /\b(advance|deposit|booking|token|upfront)\b/.test(q) ||
    q.includes('అడ్వాన్స్') ||
    q.includes('డిపాజిట్') ||
    q.includes('ముందుగా');

  const asksMenu =
    /\b(menu|dish|dishes|food|item|items|rice|sambar|curry|curries|sweet|curd|pickle|serve|included)\b/.test(q) ||
    q.includes('మెనూ') ||
    q.includes('వంటకాలు') ||
    q.includes('భోజనం') ||
    q.includes('పెరుగు') ||
    q.includes('పచ్చడి') ||
    q.includes('స్వీట్') ||
    q.includes('సాంబార్') ||
    q.includes('అన్నం');

  if (asksExtras) {
    if (lang === 'te-IN') {
      return caterer.extras === 0
        ? `${caterer.nameTe} కు అదనపు ఛార్జీలు ఏమీ లేవు (₹0).`
        : `${caterer.nameTe} కు అదనపు ఛార్జీలు ₹${caterer.extras.toLocaleString('en-IN')} ఉంటాయి.`;
    }
    return caterer.extras === 0
      ? `${caterer.name} has zero extra charges.`
      : `${caterer.name} charges ₹${caterer.extras.toLocaleString('en-IN')} in extra charges.`;
  }

  if (asksAdvance) {
    if (lang === 'te-IN') {
      return `${caterer.nameTe} కు అడ్వాన్స్ ₹${caterer.advance.toLocaleString('en-IN')}.`;
    }
    return `${caterer.name} asks for ₹${caterer.advance.toLocaleString('en-IN')} advance.`;
  }

  if (asksMenu) {
    const dishesText = caterer.offeredDishes
      .map((d) => formatDishLabel(d, lang))
      .join(', ');
    if (lang === 'te-IN') {
      return `${caterer.nameTe} అందించే మెనూ: ${dishesText}.`;
    }
    return `${caterer.name} serves ${dishesText}.`;
  }

  if (asksAvailability) {
    if (lang === 'te-IN') {
      return caterer.available
        ? `అవును, ${date} తేదీన ${caterer.nameTe} అందుబాటులో ఉన్నారు.`
        : `లేదు, ${date} తేదీన ${caterer.nameTe} అందుబాటులో లేరు.`;
    }
    return caterer.available
      ? `Yes, ${caterer.name} is available on ${date}.`
      : `No, ${caterer.name} is unavailable on ${date}.`;
  }

  if (asksPrice) {
    const total = guests * caterer.pricePerPlate + caterer.extras;
    if (lang === 'te-IN') {
      return `${caterer.nameTe} ప్లేట్ ధర ₹${caterer.pricePerPlate}, మరియు ${guests} మందికి అదనపు ఛార్జీలతో మొత్తం ${formatINR(total)} అవుతుంది.`;
    }
    return `${caterer.name} is ₹${caterer.pricePerPlate} per plate, which comes to ${formatINR(total)} total for ${guests} guests including extras.`;
  }

  return lang === 'te-IN'
    ? 'నా దగ్గర ఆ సమాచారం లేదు. దయచేసి క్యాటరర్‌ను నేరుగా అడగండి.'
    : "I don't have that information. Please ask the caterer directly.";
}


