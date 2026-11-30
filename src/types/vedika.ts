export type SupportedLanguage = 'en-IN' | 'te-IN';

export type VoiceEngineState = 'idle' | 'speaking' | 'listening' | 'processing';

export type FlowStep =
  | 'home'
  | 'ask_function_type'
  | 'ask_date'
  | 'ask_location'
  | 'ask_guests'
  | 'ask_food_type'
  | 'ask_dishes'
  | 'ask_budget'
  | 'review'
  | 'ask_which_field'
  | 'ask_permission'
  | 'simulated_calls'
  | 'compare_results'
  | 'confirm_caterer'
  | 'final_summary';

export type EditableField =
  | 'functionType'
  | 'date'
  | 'location'
  | 'guests'
  | 'foodType'
  | 'dishes'
  | 'budget';

export type FoodType = 'vegetarian' | 'non-vegetarian';

export interface FunctionDetails {
  functionType: string;
  date: string;
  location: string;
  guests: number | null;
  foodType: FoodType | null;
  dishes: string[];
  budget: number | null;
}

export type CatererId = 'A' | 'B' | 'C' | 'D';

export interface Caterer {
  id: CatererId;
  name: string;
  nameTe: string;
  pricePerPlate: number;
  extras: number;
  advance: number;
  available: boolean;
  city: string;
  foodType: FoodType;
  offeredDishes: string[];
  contactPerson: string;
  contactPersonTe: string;
  dummyPhone: string;
  dummyAddress: string;
  dummyAddressTe: string;
  imagePath: string;
}

export interface CatererQuote {
  caterer: Caterer;
  total: number;
  withinBudget: boolean;
  excessOverBudget: number;
  missingDishes: string[];
}

export type SpeechErrorKind =
  | 'unsupported_browser'
  | 'mic_denied'
  | 'audio_capture'
  | 'network'
  | 'language_not_supported'
  | 'aborted'
  | 'no_speech'
  | 'no_telugu_voice'
  | 'timeout'
  | 'recognition_error';

export type CallStatus = 'ringing' | 'connected' | 'ended';

export interface CallDialogueLine {
  id: string;
  speaker: 'vedika' | 'caterer' | 'user';
  text: string;
  pauseMs?: number;
}
