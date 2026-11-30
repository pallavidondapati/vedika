import { CatererQuote, EditableField, FunctionDetails, SupportedLanguage } from '../types/vedika';
import { formatDishLabel, formatINR } from './caterers';

export interface StepPrompt {
  spoken: string;
  display: string;
  example: string;
  label: string;
}

export interface LanguageStrings {
  appName: string;
  tagline: string;
  homeIntro: string;
  chooseLanguageLabel: string;
  startMicButton: string;
  tapToSpeakBtn: string;
  tapToSpeakAgainBtn: string;
  listeningLabel: string;
  processingLabel: string;
  speakingLabel: string;
  idleLabel: string;
  stateLabelPrefix: string;
  lastErrorPrefix: string;
  noErrorLabel: string;
  liveTranscriptHeading: string;
  noTranscriptYet: string;
  progressHeading: string;
  summaryHeading: string;
  commandHint: string;
  repeatBtn: string;
  stopBtn: string;
  startOverBtn: string;
  fallbackPrompt: string;
  fallbackPlaceholder: string;
  fallbackSubmit: string;
  simulatedCallBanner: string;
  callRingingLabel: string;
  callConnectedLabel: string;
  callEndedLabel: string;
  endCallBtn: string;
  skipToResultsBtn: string;
  callWaitingLabel: string;
  vedikaSpeakerLabel: string;
  userSpeakerLabel: string;
  askQuestionBtn: string;
  askQuestionListening: string;
  resumeCallBtn: string;
  illustrativeImageLabel: string;
  availableBadge: string;
  unavailableBadge: string;
  findRealCaterersBtn: string;
  realListingsDisclaimer: string;
  withinBudgetBadge: string;
  overBudgetBadge: string;
  recommendedBadge: string;
  missingDishesLabel: string;
  allDishesIncluded: string;
  perPlateLabel: string;
  extrasLabel: string;
  advanceLabel: string;
  totalLabel: string;
  menuLabel: string;
  chooseButtonPrefix: string;
  disclaimerBanner: string;
  finalHeading: string;
  sampleContactHeading: string;
  phoneLabel: string;
  addressLabel: string;
  contactPersonLabel: string;
  planAnotherBtn: string;
  errors: {
    unsupportedBrowser: string;
    micDenied: string;
    audioCapture: string;
    networkError: string;
    languageNotSupported: string;
    recognitionAborted: string;
    noSpeechStopped: string;
    listeningTimeout: string;
    processingTimeout: string;
    recognitionGeneric: string;
    noTeluguVoice: string;
    unclearPrefix: string;
    silencePrefix: string;
    unsupportedLocation: string;
    unsupportedFoodType: string;
    unavailableCaterer: string;
    needClearYes: string;
    askWhichField: string;
    pickCatererPrompt: string;
  };
  fields: Record<EditableField, string>;
  quickYes: string;
  quickNo: string;
  prompts: {
    ask_function_type: StepPrompt;
    ask_date: StepPrompt;
    ask_location: StepPrompt;
    ask_guests: StepPrompt;
    ask_food_type: StepPrompt;
    ask_dishes: StepPrompt;
    ask_budget: StepPrompt;
    ask_permission: StepPrompt;
  };
}

export const STRINGS: Record<SupportedLanguage, LanguageStrings> = {
  'en-IN': {
    appName: 'Vedika',
    tagline: 'Plan Your Function by Speaking',
    homeIntro:
      'Tap the microphone once and speak naturally. Vedika asks one question at a time, compares four sample Vizianagaram caterers, and reads back the best quotes.',
    chooseLanguageLabel: 'Select voice language',
    startMicButton: 'Tap to speak',
    tapToSpeakBtn: 'Tap to speak',
    tapToSpeakAgainBtn: 'Tap to speak again',
    listeningLabel: 'listening',
    processingLabel: 'processing',
    speakingLabel: 'speaking',
    idleLabel: 'idle',
    stateLabelPrefix: 'State',
    lastErrorPrefix: 'Last error',
    noErrorLabel: 'None',
    liveTranscriptHeading: 'Live Transcript',
    noTranscriptYet: 'Your spoken words will appear here.',
    progressHeading: 'Planning Progress',
    summaryHeading: 'Function Details',
    commandHint: 'Voice commands anytime: "Repeat" · "Stop" · "Start over"',
    repeatBtn: 'Repeat',
    stopBtn: 'Stop',
    startOverBtn: 'Start Over',
    fallbackPrompt: 'Having trouble with voice? Type or tap an option below:',
    fallbackPlaceholder: 'Type your answer here...',
    fallbackSubmit: 'Send',
    simulatedCallBanner: 'SIMULATED CALL - no real phone call is being made',
    callRingingLabel: 'Ringing',
    callConnectedLabel: 'Connected',
    callEndedLabel: 'Ended',
    endCallBtn: 'End call',
    skipToResultsBtn: 'Skip to results',
    callWaitingLabel: 'Waiting',
    vedikaSpeakerLabel: 'Vedika (AI Assistant)',
    userSpeakerLabel: 'You',
    askQuestionBtn: 'Ask a question',
    askQuestionListening: 'Listening for your question...',
    resumeCallBtn: 'Resume call',
    illustrativeImageLabel: 'Illustrative image',
    availableBadge: 'Available',
    unavailableBadge: 'Unavailable',
    findRealCaterersBtn: 'Find real caterers',
    realListingsDisclaimer:
      'Real listings on Google Maps are separate from the sample quotes above. Never attach sample prices or illustrative photos to a real business.',
    withinBudgetBadge: 'Within Budget',
    overBudgetBadge: 'Over Budget',
    recommendedBadge: 'Best Match',
    missingDishesLabel: 'Missing requested dishes',
    allDishesIncluded: 'Includes all your requested dishes',
    perPlateLabel: 'Per plate',
    extrasLabel: 'Extras',
    advanceLabel: 'Advance',
    totalLabel: 'Estimated total',
    menuLabel: 'Menu offered',
    chooseButtonPrefix: 'Choose',
    disclaimerBanner: 'Nothing is booked or paid. Please confirm with the caterer yourself.',
    finalHeading: 'Quote Summary Ready',
    sampleContactHeading: 'Sample Caterer Contact',
    phoneLabel: 'Phone',
    addressLabel: 'Address',
    contactPersonLabel: 'Contact',
    planAnotherBtn: 'Start Over',
    errors: {
      unsupportedBrowser:
        'Your browser does not support Web Speech recognition. Please use Google Chrome on desktop or Android, or use the text input below.',
      micDenied:
        'Microphone permission denied (not-allowed). Please allow microphone access in your browser, or use the text input below.',
      audioCapture:
        'No working microphone was detected (audio-capture). Check your microphone connection and tap to speak again.',
      networkError:
        'Speech recognition network error. Check your internet connection and tap to speak again.',
      languageNotSupported:
        'The selected voice language is not supported by speech recognition in this browser (language-not-supported).',
      recognitionAborted:
        'Speech recognition was stopped (aborted). Tap to speak again when ready.',
      noSpeechStopped:
        'No speech was detected after retrying. Tap to speak when you are ready.',
      listeningTimeout:
        'Listening timed out after 12 seconds. Tap to speak again.',
      processingTimeout:
        'Processing timed out after 12 seconds. Tap to speak again.',
      recognitionGeneric:
        'Voice input encountered an error. Tap to speak again.',
      noTeluguVoice:
        'No native Telugu TTS voice is installed on this browser/device, so Vedika is speaking Telugu phonetically. For native Telugu voice, open in Chrome with internet or enable Telugu TTS in device settings.',
      unclearPrefix: 'I did not catch that clearly.',
      silencePrefix: 'I did not hear a response.',
      unsupportedLocation:
        'Right now, our sample caterers only serve Vizianagaram. Say "Vizianagaram" to continue, or say "Start over".',
      unsupportedFoodType:
        'Right now, our four sample caterers only offer Vegetarian menus. Say "Vegetarian" to switch, or say "Start over".',
      unavailableCaterer:
        'Caterer D is unavailable on that date. Please choose Caterer A, B, or C.',
      needClearYes:
        'I can only check the sample caterers after a clear "Yes". Please say "Yes" to continue, or "No" to change details.',
      askWhichField:
        'Which detail would you like to change? Say function type, date, location, guests, food, dishes, or budget.',
      pickCatererPrompt:
        'Please say A, B, or C to select a caterer.',
    },
    fields: {
      functionType: 'Function Type',
      date: 'Date',
      location: 'Location',
      guests: 'Guests',
      foodType: 'Food Preference',
      dishes: 'Dishes Wanted',
      budget: 'Total Budget',
    },
    quickYes: 'Yes',
    quickNo: 'No',
    prompts: {
      ask_function_type: {
        label: 'Function Type',
        spoken: 'What function are you planning?',
        display: 'What function are you planning?',
        example: 'For example, say "Wedding", "Engagement", or "Housewarming".',
      },
      ask_date: {
        label: 'Function Date',
        spoken: 'On which date is the function?',
        display: 'On which date is the function?',
        example: 'For example, say "20 December" or "15 January".',
      },
      ask_location: {
        label: 'Location',
        spoken: 'Where is the function taking place?',
        display: 'Where is the function taking place?',
        example: 'For example, say "Vizianagaram".',
      },
      ask_guests: {
        label: 'Number of Guests',
        spoken: 'How many guests are you expecting?',
        display: 'How many guests are you expecting?',
        example: 'For example, say "150" or "Two hundred".',
      },
      ask_food_type: {
        label: 'Vegetarian or Non-Vegetarian',
        spoken: 'Do you want vegetarian or non-vegetarian food?',
        display: 'Do you want vegetarian or non-vegetarian food?',
        example: 'For example, say "Vegetarian" or "Veg".',
      },
      ask_dishes: {
        label: 'Dishes Wanted',
        spoken: 'Which dishes would you like in the menu?',
        display: 'Which dishes would you like in the menu?',
        example: 'For example, say "Rice, sambar, two curries, sweet, and curd".',
      },
      ask_budget: {
        label: 'Total Food Budget',
        spoken: 'What is your total food budget in rupees?',
        display: 'What is your total food budget in rupees?',
        example: 'For example, say "40,000" or "Forty thousand".',
      },
      ask_permission: {
        label: 'Check Sample Caterers',
        spoken: 'May I check four sample caterers? These calls are simulated.',
        display: 'May I check four sample caterers? These calls are simulated.',
        example: 'Say "Yes" to run the four simulated calls.',
      },
    },
  },
  'te-IN': {
    appName: 'వేదిక',
    tagline: 'మాట్లాడుతూ మీ శుభకార్యాన్ని ప్లాన్ చేయండి',
    homeIntro:
      'మైక్రోఫోన్ బటన్‌ను ఒక్కసారి నొక్కి సహజంగా మాట్లాడండి. వేదిక ఒక్కొక్క ప్రశ్న అడుగుతుంది, విజయనగరంలోని నాలుగు నమూనా క్యాటరర్లను పోల్చి ఉత్తమ కొటేషన్లను వినిపిస్తుంది.',
    chooseLanguageLabel: 'భాషను ఎంచుకోండి',
    startMicButton: 'మాట్లాడటానికి నొక్కండి',
    tapToSpeakBtn: 'మాట్లాడటానికి నొక్కండి',
    tapToSpeakAgainBtn: 'మళ్ళీ మాట్లాడటానికి నొక్కండి',
    listeningLabel: 'listening · వింటున్నాను',
    processingLabel: 'processing · ప్రాసెస్ చేస్తోంది',
    speakingLabel: 'speaking · మాట్లాడుతున్నాను',
    idleLabel: 'idle · సిద్ధం',
    stateLabelPrefix: 'స్థితి',
    lastErrorPrefix: 'చివరి లోపం',
    noErrorLabel: 'ఏదీ లేదు',
    liveTranscriptHeading: 'లైవ్ ట్రాన్స్‌క్రిప్ట్',
    noTranscriptYet: 'మీరు మాట్లాడే మాటలు ఇక్కడ కనిపిస్తాయి.',
    progressHeading: 'ప్రోగ్రెస్',
    summaryHeading: 'కార్యక్రమ వివరాలు',
    commandHint: 'ఎప్పుడైనా చెప్పవచ్చు: "మళ్ళీ చెప్పు" · "ఆపు" · "మొదటి నుండి"',
    repeatBtn: 'మళ్ళీ చెప్పు',
    stopBtn: 'ఆపు',
    startOverBtn: 'మొదటి నుండి',
    fallbackPrompt: 'వాయిస్‌లో ఇబ్బంది ఉందా? క్రింద టైప్ చేయండి లేదా బటన్ నొక్కండి:',
    fallbackPlaceholder: 'మీ సమాధానం ఇక్కడ టైప్ చేయండి...',
    fallbackSubmit: 'పంపండి',
    simulatedCallBanner: 'SIMULATED CALL - నిజమైన ఫోన్ కాల్ జరగడం లేదు',
    callRingingLabel: 'రింగ్ అవుతోంది',
    callConnectedLabel: 'కనెక్ట్ అయింది',
    callEndedLabel: 'ముగిసింది',
    endCallBtn: 'కాల్ ముగించు',
    skipToResultsBtn: 'ఫలితాలకు వెళ్ళండి',
    callWaitingLabel: 'వేచి ఉంది',
    vedikaSpeakerLabel: 'వేదిక (AI అసిస్టెంట్)',
    userSpeakerLabel: 'మీరు',
    askQuestionBtn: 'ప్రశ్న అడగండి',
    askQuestionListening: 'మీ ప్రశ్నను వింటున్నాను...',
    resumeCallBtn: 'కాల్ కొనసాగించు',
    illustrativeImageLabel: 'నమూనా చిత్రం (Illustrative image)',
    availableBadge: 'అందుబాటులో ఉంది',
    unavailableBadge: 'అందుబాటులో లేదు',
    findRealCaterersBtn: 'నిజమైన క్యాటరర్లను కనుగొనండి',
    realListingsDisclaimer:
      'Google Maps లోని నిజమైన జాబితాలు పై నమూనా కొటేషన్ల కంటే పూర్తిగా వేరుగా ఉంటాయి. నమూనా ధరలు లేదా చిత్రాలు ఏ నిజమైన వ్యాపారానికీ చెందినవి కావు.',
    withinBudgetBadge: 'బడ్జెట్‌లో ఉంది',
    overBudgetBadge: 'బడ్జెట్ కంటే ఎక్కువ',
    recommendedBadge: 'ఉత్తమ ఎంపిక',
    missingDishesLabel: 'మీరు కోరిన వాటిలో లేని వంటకాలు',
    allDishesIncluded: 'మీరు కోరిన అన్ని వంటకాలు ఉన్నాయి',
    perPlateLabel: 'ప్లేట్ ధర',
    extrasLabel: 'అదనపు ఛార్జీలు',
    advanceLabel: 'అడ్వాన్స్',
    totalLabel: 'మొత్తం ఖర్చు',
    menuLabel: 'అందించే మెనూ',
    chooseButtonPrefix: 'ఎంచుకోండి',
    disclaimerBanner: 'ఏదీ బుక్ చేయబడలేదు లేదా చెల్లించబడలేదు. దయచేసి క్యాటరర్‌తో మీరే స్వయంగా నిర్ధారించుకోండి.',
    finalHeading: 'కొటేషన్ వివరాలు సిద్ధం',
    sampleContactHeading: 'నమూనా క్యాటరర్ సంప్రదింపు వివరాలు',
    phoneLabel: 'ఫోన్',
    addressLabel: 'చిరునామా',
    contactPersonLabel: 'సంప్రదించాల్సిన వారు',
    planAnotherBtn: 'మొదటి నుండి ప్రారంభించండి',
    errors: {
      unsupportedBrowser:
        'మీ బ్రౌజర్ వెబ్ స్పీచ్ గుర్తింపుకు మద్దతు ఇవ్వడం లేదు. దయచేసి డెస్క్‌టాప్ లేదా ఆండ్రాయిడ్‌లో Google Chrome ఉపయోగించండి, లేదా క్రింది టెక్స్ట్ బాక్స్ వాడండి.',
      micDenied:
        'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది (not-allowed). దయచేసి బ్రౌజర్‌లో మైక్ అనుమతి ఇవ్వండి, లేదా క్రింది టెక్స్ట్ బాక్స్ ఉపయోగించండి.',
      audioCapture:
        'మైక్రోఫోన్ కనుగొనబడలేదు లేదా ఉపయోగంలో ఉంది (audio-capture). మైక్ తనిఖీ చేసి మళ్ళీ నొక్కండి.',
      networkError:
        'వాయిస్ గుర్తింపులో నెట్‌వర్క్ లోపం (network). ఇంటర్నెట్ తనిఖీ చేసి మళ్ళీ నొక్కండి.',
      languageNotSupported:
        'ఎంచుకున్న భాషకు ఈ బ్రౌజర్ స్పీచ్ రికగ్నిషన్ మద్దతు ఇవ్వడం లేదు (language-not-supported).',
      recognitionAborted:
        'వాయిస్ వినడం ఆగిపోయింది (aborted). సిద్ధంగా ఉన్నప్పుడు మళ్ళీ నొక్కండి.',
      noSpeechStopped:
        'ప్రయత్నించిన తర్వాత కూడా మాట వినిపించలేదు. సిద్ధంగా ఉన్నప్పుడు "మాట్లాడటానికి నొక్కండి" బటన్ నొక్కండి.',
      listeningTimeout:
        '12 సెకన్ల తర్వాత వినడం ఆగిపోయింది. మళ్ళీ మాట్లాడటానికి నొక్కండి.',
      processingTimeout:
        '12 సెకన్ల తర్వాత ప్రాసెసింగ్ ఆగిపోయింది. మళ్ళీ మాట్లాడటానికి నొక్కండి.',
      recognitionGeneric:
        'వాయిస్ ఇన్‌పుట్‌లో లోపం వచ్చింది. మళ్ళీ మాట్లాడటానికి నొక్కండి.',
      noTeluguVoice:
        'ఈ బ్రౌజర్/డివైజ్‌లో నేటివ్ తెలుగు వాయిస్ లేదు, కాబట్టి వేదిక తెలుగును ఫోనెటిక్ వాయిస్‌తో వినిపిస్తోంది. సహజ తెలుగు వాయిస్ కోసం ఇంటర్నెట్‌తో Google Chrome వాడండి లేదా డివైజ్ సెట్టింగ్స్‌లో Telugu TTS ఆన్ చేయండి.',
      unclearPrefix: 'మీరు చెప్పింది స్పష్టంగా అర్థం కాలేదు.',
      silencePrefix: 'మీ నుండి సమాధానం వినిపించలేదు.',
      unsupportedLocation:
        'ప్రస్తుతం మా నమూనా క్యాటరర్లు విజయనగరంలో మాత్రమే సేవలు అందిస్తున్నారు. కొనసాగడానికి "విజయనగరం" అని చెప్పండి లేదా "మొదటి నుండి" అని చెప్పండి.',
      unsupportedFoodType:
        'ప్రస్తుతం మా నాలుగు నమూనా క్యాటరర్లు శాఖాహారం (వెజ్) మాత్రమే అందిస్తున్నారు. మార్చుకోవడానికి "శాకాహారం" లేదా "వెజ్" అని చెప్పండి.',
      unavailableCaterer:
        'ఆ తేదీన క్యాటరర్ D అందుబాటులో లేరు. దయచేసి A, B, లేదా C ఎంచుకోండి.',
      needClearYes:
        'మీరు స్పష్టంగా "అవును" అని చెప్పిన తర్వాతే నేను నమూనా క్యాటరర్లను తనిఖీ చేయగలను. కొనసాగడానికి "అవును" అని, మార్చడానికి "కాదు" అని చెప్పండి.',
      askWhichField:
        'మీరు ఏ వివరం మార్చాలనుకుంటున్నారు? కార్యక్రమం, తేదీ, ప్రాంతం, అతిథులు, భోజనం, వంటకాలు, లేదా బడ్జెట్ అని చెప్పండి.',
      pickCatererPrompt:
        'క్యాటరర్‌ను ఎంచుకోవడానికి దయచేసి A, B, లేదా C అని చెప్పండి.',
    },
    fields: {
      functionType: 'కార్యక్రమం రకం',
      date: 'తేదీ',
      location: 'ప్రాంతం',
      guests: 'అతిథుల సంఖ్య',
      foodType: 'భోజనం రకం',
      dishes: 'కావలసిన వంటకాలు',
      budget: 'మొత్తం బడ్జెట్',
    },
    quickYes: 'అవును',
    quickNo: 'కాదు',
    prompts: {
      ask_function_type: {
        label: 'కార్యక్రమం రకం',
        spoken: 'మీరు ఏ శుభకార్యం ప్లాన్ చేస్తున్నారు?',
        display: 'మీరు ఏ శుభకార్యం ప్లాన్ చేస్తున్నారు?',
        example: 'ఉదాహరణకు "పెళ్ళి", "నిశ్చితార్థం", లేదా "గృహప్రవేశం" అని చెప్పండి.',
      },
      ask_date: {
        label: 'తేదీ',
        spoken: 'కార్యక్రమం ఏ తేదీన జరుగుతుంది?',
        display: 'కార్యక్రమం ఏ తేదీన జరుగుతుంది?',
        example: 'ఉదాహరణకు "డిసెంబర్ 20" లేదా "జనవరి 15" అని చెప్పండి.',
      },
      ask_location: {
        label: 'ప్రాంతం',
        spoken: 'ఈ కార్యక్రమం ఎక్కడ జరుగుతుంది?',
        display: 'ఈ కార్యక్రమం ఎక్కడ జరుగుతుంది?',
        example: 'ఉదాహరణకు "విజయనగరం" అని చెప్పండి.',
      },
      ask_guests: {
        label: 'అతిథుల సంఖ్య',
        spoken: 'ఎంత మంది అతిథులు వస్తారని అనుకుంటున్నారు?',
        display: 'ఎంత మంది అతిథులు వస్తారని అనుకుంటున్నారు?',
        example: 'ఉదాహరణకు "150" లేదా "నూట యాభై మంది" అని చెప్పండి.',
      },
      ask_food_type: {
        label: 'శాకాహారం లేదా మాంసాహారం',
        spoken: 'మీకు శాకాహారం కావాలా లేక మాంసాహారం కావాలా?',
        display: 'మీకు శాకాహారం కావాలా లేక మాంసాహారం కావాలా?',
        example: 'ఉదాహరణకు "శాకాహారం" లేదా "వెజ్" అని చెప్పండి.',
      },
      ask_dishes: {
        label: 'కావలసిన వంటకాలు',
        spoken: 'మెనూలో మీకు ఏ ఏ వంటకాలు కావాలి?',
        display: 'మెనూలో మీకు ఏ ఏ వంటకాలు కావాలి?',
        example: 'ఉదాహరణకు "అన్నం, సాంబార్, రెండు కూరలు, స్వీట్, పెరుగు" అని చెప్పండి.',
      },
      ask_budget: {
        label: 'మొత్తం బడ్జెట్',
        spoken: 'భోజనాలకు మీ మొత్తం బడ్జెట్ ఎంత రూపాయలు?',
        display: 'భోజనాలకు మీ మొత్తం బడ్జెట్ ఎంత రూపాయలు?',
        example: 'ఉదాహరణకు "40,000" లేదా "నలభై వేలు" అని చెప్పండి.',
      },
      ask_permission: {
        label: 'నమూనా క్యాటరర్ల తనిఖీ',
        spoken: 'నేను నాలుగు నమూనా క్యాటరర్లను అడగవచ్చా? ఈ కాల్స్ సిమ్యులేట్ చేయబడినవి.',
        display: 'నేను నాలుగు నమూనా క్యాటరర్లను అడగవచ్చా? ఈ కాల్స్ సిమ్యులేట్ చేయబడినవి.',
        example: 'కొనసాగడానికి "అవును" లేదా "సరే" అని చెప్పండి.',
      },
    },
  },
};

export function buildReviewPrompt(details: FunctionDetails, lang: SupportedLanguage): string {
  const dishNames = details.dishes.map((d) => formatDishLabel(d, lang)).join(', ');
  const budgetStr = details.budget !== null ? formatINR(details.budget) : '—';

  if (lang === 'te-IN') {
    const foodLabel = details.foodType === 'vegetarian' ? 'శాకాహారం' : 'మాంసాహారం';
    return `మీ వివరాలను ఒకసారి తనిఖీ చేసుకోండి: ${details.functionType}, తేదీ ${details.date}, ప్రాంతం ${details.location}, ${details.guests} మంది అతిథులు, ${foodLabel}, వంటకాలు ${dishNames}, మరియు బడ్జెట్ ${budgetStr}. ఇదంతా సరైనదేనా? మార్చాలంటే "అతిథులు మార్చు" లేదా "బడ్జెట్ మార్చు" అని చెప్పండి.`;
  }

  const foodLabel = details.foodType === 'vegetarian' ? 'Vegetarian' : 'Non-Vegetarian';
  return `Let me read back your details: ${details.functionType}, on ${details.date}, in ${details.location}, for ${details.guests} guests, ${foodLabel} food, dishes ${dishNames}, with a total budget of ${budgetStr}. Is this correct? You can say "yes", "no", or "change guests", "change budget", and so on.`;
}

export function buildComparisonSpokenText(
  quotes: CatererQuote[],
  cheapestWithinBudget: CatererQuote[],
  cheapestAvailableOverall: CatererQuote | null,
  budget: number,
  lang: SupportedLanguage
): string {
  if (lang === 'te-IN') {
    if (cheapestWithinBudget.length >= 2) {
      const [first, second] = cheapestWithinBudget;
      const missing1 =
        first.missingDishes.length > 0
          ? ` (లేని వంటకాలు: ${first.missingDishes.map((d) => formatDishLabel(d, lang)).join(', ')})`
          : '';
      const missing2 =
        second.missingDishes.length > 0
          ? ` (లేని వంటకాలు: ${second.missingDishes.map((d) => formatDishLabel(d, lang)).join(', ')})`
          : '';
      return `మీ బడ్జెట్ ${formatINR(budget)} లోపల ఉన్న రెండు తక్కువ ధర క్యాటరర్లు: మొదటిది క్యాటరర్ ${first.caterer.id}, మొత్తం ${formatINR(first.total)}${missing1}. రెండవది క్యాటరర్ ${second.caterer.id}, మొత్తం ${formatINR(second.total)}${missing2}. క్యాటరర్ D అందుబాటులో లేదు. మీరు ఏ క్యాటరర్ ఎంచుకోవాలనుకుంటున్నారు — A, B, లేదా C అని చెప్పండి.`;
    }
    if (cheapestWithinBudget.length === 1) {
      const only = cheapestWithinBudget[0];
      return `మీ బడ్జెట్ ${formatINR(budget)} లోపల క్యాటరర్ ${only.caterer.id} మాత్రమే అందుబాటులో ఉంది, మొత్తం ${formatINR(only.total)}. ఎంచుకోవడానికి A, B, లేదా C అని చెప్పండి.`;
    }
    if (cheapestAvailableOverall) {
      return `మీ బడ్జెట్ ${formatINR(budget)} లోపల ఏ క్యాటరర్ సరిపోలేదు. అందుబాటులో ఉన్నవాటిలో తక్కువ ధర క్యాటరర్ ${cheapestAvailableOverall.caterer.id}, మొత్తం ${formatINR(cheapestAvailableOverall.total)}, ఇది బడ్జెట్ కంటే ${formatINR(cheapestAvailableOverall.excessOverBudget)} ఎక్కువ. మీరు క్యాటరర్ ${cheapestAvailableOverall.caterer.id} ఎంచుకోవచ్చు లేదా "బడ్జెట్ మార్చు" అని చెప్పవచ్చు.`;
    }
    return `అందుబాటులో ఉన్న క్యాటరర్లు ఏవీ లేవు.`;
  }

  if (cheapestWithinBudget.length >= 2) {
    const [first, second] = cheapestWithinBudget;
    const missing1 =
      first.missingDishes.length > 0
        ? `, missing ${first.missingDishes.map((d) => formatDishLabel(d, lang)).join(' and ')}`
        : '';
    const missing2 =
      second.missingDishes.length > 0
        ? `, missing ${second.missingDishes.map((d) => formatDishLabel(d, lang)).join(' and ')}`
        : '';
    return `Here are the two cheapest available caterers within your ${formatINR(budget)} budget: Caterer ${first.caterer.id} at ${formatINR(first.total)}${missing1}, and Caterer ${second.caterer.id} at ${formatINR(second.total)}${missing2}. Note that Caterer D is unavailable. Say A, B, or C to pick a caterer.`;
  }

  if (cheapestWithinBudget.length === 1) {
    const only = cheapestWithinBudget[0];
    return `One available caterer fits your ${formatINR(budget)} budget: Caterer ${only.caterer.id} at ${formatINR(only.total)}. Say A, B, or C to select a caterer, or say "change budget".`;
  }

  if (cheapestAvailableOverall) {
    return `None of the available caterers fit within your ${formatINR(budget)} budget. The cheapest available option is Caterer ${cheapestAvailableOverall.caterer.id} at ${formatINR(cheapestAvailableOverall.total)}, which is ${formatINR(cheapestAvailableOverall.excessOverBudget)} over budget. Say A, B, or C to pick one, or say "change budget".`;
  }

  return 'No available caterers found.';
}

export function buildCatererConfirmPrompt(quote: CatererQuote, lang: SupportedLanguage): string {
  const { caterer, total, missingDishes } = quote;
  const missingText =
    missingDishes.length > 0
      ? lang === 'te-IN'
        ? ` గమనిక: ${missingDishes.map((d) => formatDishLabel(d, lang)).join(', ')} ఈ మెనూలో లేవు.`
        : ` Note: ${missingDishes.map((d) => formatDishLabel(d, lang)).join(', ')} are not included.`
      : '';

  if (lang === 'te-IN') {
    return `మీరు క్యాటరర్ ${caterer.id} ఎంచుకున్నారు. ప్లేట్ ధర ₹${caterer.pricePerPlate}, అదనపు ఛార్జీలు ₹${caterer.extras}, మొత్తం ఖర్చు ${formatINR(total)}, అడ్వాన్స్ ₹${caterer.advance}.${missingText} దీనిని ఖాయం చేయమంటారా? అవును లేదా కాదు అని చెప్పండి.`;
  }

  return `You selected Caterer ${caterer.id}: ₹${caterer.pricePerPlate} per plate, ₹${caterer.extras} extras, estimated total ${formatINR(total)}, and ₹${caterer.advance} advance.${missingText} Shall we confirm this quote? Say yes or no.`;
}
