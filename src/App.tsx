import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Globe,
  RotateCcw,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { CatererComparison } from './components/CatererComparison';
import { FinalBookingCard } from './components/FinalBookingCard';
import { SimulatedCallsPanel } from './components/SimulatedCallsPanel';
import { SummaryLedger } from './components/SummaryLedger';
import { VoiceOrb } from './components/VoiceOrb';
import {
  answerCallQuestion,
  CallLineSpec,
  CATERERS,
  compareCaterers,
  getCatererById,
  getSimulatedCallDialogue,
} from './data/caterers';
import {
  buildCatererConfirmPrompt,
  buildComparisonSpokenText,
  buildReviewPrompt,
  STRINGS,
} from './data/i18n';
import { useSpeechEngine } from './hooks/useSpeechEngine';
import {
  CallStatus,
  CatererId,
  EditableField,
  FlowStep,
  FunctionDetails,
  SpeechErrorKind,
  SupportedLanguage,
} from './types/vedika';
import {
  parseCatererChoice,
  parseChangeFieldCommand,
  parseDishes,
  parseFoodType,
  parseFunctionType,
  parseGlobalCommand,
  parseLocation,
  parseSpokenDate,
  parseSpokenNumber,
  parseYesNo,
} from './utils/speechParsers';

const INITIAL_DETAILS: FunctionDetails = {
  functionType: '',
  date: '',
  location: '',
  guests: null,
  foodType: null,
  dishes: [],
  budget: null,
};

const FIELD_TO_STEP: Record<EditableField, FlowStep> = {
  functionType: 'ask_function_type',
  date: 'ask_date',
  location: 'ask_location',
  guests: 'ask_guests',
  foodType: 'ask_food_type',
  dishes: 'ask_dishes',
  budget: 'ask_budget',
};

export default function App() {
  const [language, setLanguage] = useState<SupportedLanguage>('en-IN');
  const [step, setStep] = useState<FlowStep>('home');
  const [details, setDetails] = useState<FunctionDetails>(INITIAL_DETAILS);
  const [failureCount, setFailureCount] = useState<number>(0);
  const [editingSingleField, setEditingSingleField] = useState<boolean>(false);
  const [selectedCatererId, setSelectedCatererId] = useState<CatererId | null>(null);
  const [pendingInterimText, setPendingInterimText] = useState<string | null>(null);

  // Simulated phone-call screen state
  const [activeCallIndex, setActiveCallIndex] = useState<number>(0);
  const [callStatus, setCallStatus] = useState<CallStatus>('ringing');
  const [callSeconds, setCallSeconds] = useState<number>(0);
  const [visibleCallLines, setVisibleCallLines] = useState<CallLineSpec[]>([]);
  const [isAskingQuestion, setIsAskingQuestion] = useState<boolean>(false);

  const [promptText, setPromptText] = useState<string>('');
  const [promptExample, setPromptExample] = useState<string>('');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [fallbackText, setFallbackText] = useState<string>('');

  const t = STRINGS[language];

  // Mirror state in refs so Web Speech callbacks always read fresh values
  const stateRef = useRef({
    language,
    step,
    details,
    failureCount,
    editingSingleField,
    selectedCatererId,
    pendingInterimText,
    activeCallIndex,
    isAskingQuestion,
  });
  stateRef.current = {
    language,
    step,
    details,
    failureCount,
    editingSingleField,
    selectedCatererId,
    pendingInterimText,
    activeCallIndex,
    isAskingQuestion,
  };

  // Single call queue state & timers
  const callSessionTokenRef = useRef<number>(0);
  const hasOpenedResultsRef = useRef<boolean>(false);
  const callQueueRef = useRef<{
    callIdx: number;
    lineIdx: number;
    lineStarted: boolean;
    dialogue: CallLineSpec[];
    activeDetails: FunctionDetails;
    paused: boolean;
  }>({
    callIdx: 0,
    lineIdx: 0,
    lineStarted: false,
    dialogue: [],
    activeDetails: INITIAL_DETAILS,
    paused: false,
  });
  const ringTimerRef = useRef<number | null>(null);
  const callNextTimerRef = useRef<number | null>(null);
  const callDurationIntervalRef = useRef<number | null>(null);

  const clearAllCallTimers = useCallback(() => {
    callSessionTokenRef.current += 1;
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    if (callNextTimerRef.current !== null) {
      window.clearTimeout(callNextTimerRef.current);
      callNextTimerRef.current = null;
    }
    if (callDurationIntervalRef.current !== null) {
      window.clearInterval(callDurationIntervalRef.current);
      callDurationIntervalRef.current = null;
    }
  }, []);

  const handleEngineError = useCallback((kind: SpeechErrorKind, message: string) => {
    if (
      kind === 'unsupported_browser' ||
      kind === 'mic_denied' ||
      kind === 'audio_capture' ||
      kind === 'network' ||
      kind === 'language_not_supported' ||
      kind === 'no_speech' ||
      kind === 'timeout'
    ) {
      setErrorBanner(message);
      setFailureCount((c) => Math.max(c, 2));
    } else if (kind === 'no_telugu_voice') {
      setErrorBanner(message);
    } else if (kind === 'aborted' || kind === 'recognition_error') {
      setErrorBanner(message);
    }
  }, []);

  const transcriptHandlerRef = useRef<(text: string) => void>(() => {});
  const interimHandlerRef = useRef<(text: string) => void>(() => {});

  const {
    engineState,
    liveTranscript,
    setLiveTranscript,
    lastError,
    clearError,
    showTapToSpeak,
    hasTeluguVoice,
    voicesLoaded,
    isRecognitionSupported,
    speak,
    startListening,
    stopAll,
  } = useSpeechEngine({
    language,
    onTranscript: (text) => transcriptHandlerRef.current(text),
    onInterimOnlyTranscript: (text) => interimHandlerRef.current(text),
    onError: handleEngineError,
  });

  // Show unsupported browser or missing Telugu voice notice proactively
  useEffect(() => {
    if (!isRecognitionSupported) {
      setErrorBanner(STRINGS[language].errors.unsupportedBrowser);
      return;
    }
    if (language === 'te-IN' && voicesLoaded && !hasTeluguVoice) {
      setErrorBanner(STRINGS[language].errors.noTeluguVoice);
    } else {
      setErrorBanner(null);
    }
  }, [hasTeluguVoice, isRecognitionSupported, language, voicesLoaded]);

  // Cleanup all call timers on unmount
  useEffect(() => {
    return () => {
      clearAllCallTimers();
    };
  }, [clearAllCallTimers]);

  const askStepPrompt = useCallback(
    (
      targetStep: FlowStep,
      overrideDetails?: FunctionDetails,
      overrideCatererId?: CatererId | null,
      prefixNotice?: string
    ) => {
      const lang = stateRef.current.language;
      const strings = STRINGS[lang];
      const activeDetails = overrideDetails ?? stateRef.current.details;
      const activeCaterer = overrideCatererId ?? stateRef.current.selectedCatererId;

      if (targetStep !== 'simulated_calls') {
        clearAllCallTimers();
      }

      setPendingInterimText(null);
      setStep(targetStep);
      setFallbackText('');

      if (
        targetStep === 'ask_function_type' ||
        targetStep === 'ask_date' ||
        targetStep === 'ask_location' ||
        targetStep === 'ask_guests' ||
        targetStep === 'ask_food_type' ||
        targetStep === 'ask_dishes' ||
        targetStep === 'ask_budget' ||
        targetStep === 'ask_permission'
      ) {
        const promptObj = strings.prompts[targetStep];
        const spoken = prefixNotice ? `${prefixNotice} ${promptObj.spoken}` : promptObj.spoken;
        setPromptText(promptObj.display);
        setPromptExample(promptObj.example);
        speak(spoken, { listenAfter: true });
        return;
      }

      if (targetStep === 'review') {
        const reviewStr = buildReviewPrompt(activeDetails, lang);
        setPromptText(reviewStr);
        setPromptExample(
          lang === 'te-IN'
            ? '"అవును", "కాదు", లేదా "బడ్జెట్ మార్చు" అని చెప్పండి.'
            : 'Say "Yes", "No", or "Change guests / budget".'
        );
        speak(prefixNotice ? `${prefixNotice} ${reviewStr}` : reviewStr, { listenAfter: true });
        return;
      }

      if (targetStep === 'ask_which_field') {
        const msg = strings.errors.askWhichField;
        setPromptText(msg);
        setPromptExample(
          lang === 'te-IN'
            ? 'ఉదాహరణ: "అతిథులు" లేదా "బడ్జెట్".'
            : 'For example: "Guests" or "Budget".'
        );
        speak(prefixNotice ? `${prefixNotice} ${msg}` : msg, { listenAfter: true });
        return;
      }

      if (targetStep === 'compare_results') {
        const guests = activeDetails.guests ?? 0;
        const budget = activeDetails.budget ?? 0;
        const comparison = compareCaterers(guests, budget, activeDetails.dishes);
        const msg = buildComparisonSpokenText(
          comparison.quotes,
          comparison.cheapestWithinBudget,
          comparison.cheapestAvailableOverall,
          budget,
          lang
        );
        setPromptText(msg);
        setPromptExample(strings.errors.pickCatererPrompt);
        speak(prefixNotice ? `${prefixNotice} ${msg}` : msg, { listenAfter: true });
        return;
      }

      if (targetStep === 'confirm_caterer' && activeCaterer) {
        const guests = activeDetails.guests ?? 0;
        const budget = activeDetails.budget ?? 0;
        const comparison = compareCaterers(guests, budget, activeDetails.dishes);
        const quote = comparison.quotes.find((q) => q.caterer.id === activeCaterer);
        if (quote) {
          const msg = buildCatererConfirmPrompt(quote, lang);
          setPromptText(msg);
          setPromptExample(
            lang === 'te-IN' ? '"అవును" లేదా "కాదు" అని చెప్పండి.' : 'Say "Yes" or "No".'
          );
          speak(prefixNotice ? `${prefixNotice} ${msg}` : msg, { listenAfter: true });
        }
        return;
      }

      if (targetStep === 'final_summary') {
        const msg = strings.disclaimerBanner;
        setPromptText(msg);
        setPromptExample('');
        speak(msg, { listenAfter: false });
      }
    },
    [clearAllCallTimers, speak]
  );

  const openComparisonOnce = useCallback(
    (activeDetails: FunctionDetails) => {
      if (hasOpenedResultsRef.current) return;
      hasOpenedResultsRef.current = true;
      clearAllCallTimers();
      stopAll();
      setIsAskingQuestion(false);
      askStepPrompt('compare_results', activeDetails);
    },
    [askStepPrompt, clearAllCallTimers, stopAll]
  );

  const playQueueLineRef = useRef<
    (callIdx: number, lineIdx: number, dialogue: CallLineSpec[], activeDetails: FunctionDetails, token: number) => void
  >(() => {});

  // Start a specific simulated phone call index (0..3) from the single queue
  const startCallAtIndex = useCallback(
    (callIdx: number, activeDetails: FunctionDetails) => {
      clearAllCallTimers();
      stopAll();
      setIsAskingQuestion(false);

      if (callIdx >= CATERERS.length) {
        openComparisonOnce(activeDetails);
        return;
      }

      const callToken = ++callSessionTokenRef.current;
      const lang = stateRef.current.language;
      const caterer = CATERERS[callIdx];
      const guests = activeDetails.guests ?? 0;
      const date = activeDetails.date;
      const dialogue = getSimulatedCallDialogue(
        caterer,
        date,
        guests,
        activeDetails.foodType,
        lang
      );

      callQueueRef.current = {
        callIdx,
        lineIdx: 0,
        lineStarted: false,
        dialogue,
        activeDetails,
        paused: false,
      };

      setActiveCallIndex(callIdx);
      setCallStatus('ringing');
      setCallSeconds(0);
      setVisibleCallLines([]);

      // Ring for 850ms, then connect and start timer + conversation
      ringTimerRef.current = window.setTimeout(() => {
        if (callToken !== callSessionTokenRef.current) return;
        setCallStatus('connected');
        setCallSeconds(0);
        callDurationIntervalRef.current = window.setInterval(() => {
          setCallSeconds((s) => s + 1);
        }, 1000);
        playQueueLineRef.current(callIdx, 0, dialogue, activeDetails, callToken);
      }, 850);
    },
    [clearAllCallTimers, openComparisonOnce, stopAll]
  );

  playQueueLineRef.current = (callIdx, lineIdx, dialogue, activeDetails, token) => {
    if (token !== callSessionTokenRef.current || callQueueRef.current.paused) return;

    if (lineIdx >= dialogue.length) {
      setCallStatus('ended');
      if (callDurationIntervalRef.current !== null) {
        window.clearInterval(callDurationIntervalRef.current);
        callDurationIntervalRef.current = null;
      }
      let finishedCall = false;
      const finishCallOnce = () => {
        if (finishedCall || token !== callSessionTokenRef.current) return;
        finishedCall = true;
        if (callIdx + 1 >= CATERERS.length) {
          openComparisonOnce(activeDetails);
        } else {
          startCallAtIndex(callIdx + 1, activeDetails);
        }
      };
      callNextTimerRef.current = window.setTimeout(finishCallOnce, 800);
      return;
    }

    const currentLine = dialogue[lineIdx];
    callQueueRef.current = {
      callIdx,
      lineIdx,
      lineStarted: true,
      dialogue,
      activeDetails,
      paused: false,
    };

    setVisibleCallLines((prev) =>
      prev.some((l) => l.id === currentLine.id) ? prev : [...prev, currentLine]
    );

    let lineAdvanced = false;
    const advanceLineOnce = () => {
      if (
        lineAdvanced ||
        token !== callSessionTokenRef.current ||
        callQueueRef.current.paused
      ) {
        return;
      }
      lineAdvanced = true;
      const pauseDuration = currentLine.pauseMs ?? 280;
      callNextTimerRef.current = window.setTimeout(() => {
        if (token !== callSessionTokenRef.current || callQueueRef.current.paused) return;
        playQueueLineRef.current(callIdx, lineIdx + 1, dialogue, activeDetails, token);
      }, pauseDuration);
    };

    speak(currentLine.text, {
      listenAfter: false,
      voiceRole: currentLine.speaker,
      onComplete: advanceLineOnce,
    });
  };

  const runSimulatedCalls = useCallback(
    (activeDetails: FunctionDetails) => {
      clearAllCallTimers();
      stopAll();
      hasOpenedResultsRef.current = false;
      setIsAskingQuestion(false);
      setStep('simulated_calls');
      setFailureCount(0);
      setPendingInterimText(null);

      const lang = stateRef.current.language;
      setPromptText(
        lang === 'te-IN'
          ? 'నమూనా క్యాటరర్లకు కాల్స్ చేస్తున్నాము...'
          : 'Calling the four sample caterers...'
      );
      setPromptExample('');
      startCallAtIndex(0, activeDetails);
    },
    [clearAllCallTimers, startCallAtIndex, stopAll]
  );

  const handleResumeCallQueue = useCallback(() => {
    if (stateRef.current.step !== 'simulated_calls') return;
    clearAllCallTimers();
    stopAll();
    setIsAskingQuestion(false);

    const queue = callQueueRef.current;
    queue.paused = false;
    const nextToken = ++callSessionTokenRef.current;

    if (callDurationIntervalRef.current === null) {
      setCallStatus('connected');
      callDurationIntervalRef.current = window.setInterval(() => {
        setCallSeconds((s) => s + 1);
      }, 1000);
    }

    const nextLineIdx = queue.lineStarted ? queue.lineIdx + 1 : queue.lineIdx;
    playQueueLineRef.current(
      queue.callIdx,
      nextLineIdx,
      queue.dialogue,
      queue.activeDetails,
      nextToken
    );
  }, [clearAllCallTimers, stopAll]);

  const handleAskQuestionInCall = useCallback(() => {
    if (stateRef.current.step !== 'simulated_calls') return;
    // Pause call queue without resetting callDurationInterval or call progress
    callSessionTokenRef.current += 1;
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    if (callNextTimerRef.current !== null) {
      window.clearTimeout(callNextTimerRef.current);
      callNextTimerRef.current = null;
    }
    stopAll();
    callQueueRef.current.paused = true;
    setCallStatus('connected');
    if (callDurationIntervalRef.current === null) {
      callDurationIntervalRef.current = window.setInterval(() => {
        setCallSeconds((s) => s + 1);
      }, 1000);
    }
    setIsAskingQuestion(true);
    startListening();
  }, [startListening, stopAll]);

  const handleAnswerCallQuestion = useCallback(
    (rawQuestion: string) => {
      const trimmed = rawQuestion.trim();
      if (!trimmed) {
        handleResumeCallQueue();
        return;
      }

      const cmd = parseGlobalCommand(trimmed);
      if (cmd === 'start_over') {
        startOverRef.current();
        return;
      }

      const lang = stateRef.current.language;
      const queue = callQueueRef.current;
      const caterer = CATERERS[queue.callIdx] ?? CATERERS[0];
      const guests = queue.activeDetails.guests ?? 0;
      const date = queue.activeDetails.date;

      const answer = answerCallQuestion(trimmed, caterer, guests, date, lang);
      const qLine: CallLineSpec = {
        id: `user-q-${Date.now()}`,
        speaker: 'user',
        text: trimmed,
      };
      const aLine: CallLineSpec = {
        id: `ans-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        speaker: 'caterer',
        text: answer,
      };

      setVisibleCallLines((prev) => [...prev, qLine, aLine]);
      setIsAskingQuestion(false);

      const answerToken = ++callSessionTokenRef.current;
      let answeredOnce = false;
      speak(answer, {
        listenAfter: false,
        voiceRole: 'caterer',
        onComplete: () => {
          if (answeredOnce || answerToken !== callSessionTokenRef.current) return;
          answeredOnce = true;
          callNextTimerRef.current = window.setTimeout(() => {
            if (answerToken !== callSessionTokenRef.current) return;
            handleResumeCallQueue();
          }, 300);
        },
      });
    },
    [clearAllCallTimers, handleResumeCallQueue, speak, stopAll]
  );

  const handleEndCurrentCall = useCallback(() => {
    if (stateRef.current.step !== 'simulated_calls') return;
    const nextIdx = stateRef.current.activeCallIndex + 1;
    const activeDetails = stateRef.current.details;

    clearAllCallTimers();
    stopAll();
    setIsAskingQuestion(false);
    const token = ++callSessionTokenRef.current;
    setCallStatus('ended');

    callNextTimerRef.current = window.setTimeout(() => {
      if (token !== callSessionTokenRef.current) return;
      if (nextIdx >= CATERERS.length) {
        openComparisonOnce(activeDetails);
      } else {
        startCallAtIndex(nextIdx, activeDetails);
      }
    }, 350);
  }, [clearAllCallTimers, openComparisonOnce, startCallAtIndex, stopAll]);

  const handleSkipToResults = useCallback(() => {
    openComparisonOnce(stateRef.current.details);
  }, [openComparisonOnce]);

  const startOverRef = useRef<() => void>(() => {});

  const handleStartOver = useCallback(() => {
    clearAllCallTimers();
    stopAll();
    clearError();
    hasOpenedResultsRef.current = false;
    setIsAskingQuestion(false);
    setStep('home');
    setDetails(INITIAL_DETAILS);
    setFailureCount(0);
    setEditingSingleField(false);
    setSelectedCatererId(null);
    setPendingInterimText(null);
    setActiveCallIndex(0);
    setCallStatus('ringing');
    setCallSeconds(0);
    setVisibleCallLines([]);
    setPromptText('');
    setPromptExample('');
    setLiveTranscript('');
    setFallbackText('');
  }, [clearAllCallTimers, clearError, setLiveTranscript, stopAll]);
  startOverRef.current = handleStartOver;

  const handleSpeakAgain = useCallback(() => {
    const currentStep = stateRef.current.step;
    if (currentStep === 'home' || currentStep === 'simulated_calls') return;
    clearAllCallTimers();
    stopAll();
    clearError();
    setPendingInterimText(null);
    askStepPrompt(currentStep);
  }, [askStepPrompt, clearAllCallTimers, clearError, stopAll]);

  const handleStop = useCallback(() => {
    clearAllCallTimers();
    stopAll();
  }, [clearAllCallTimers, stopAll]);

  const handleInterimOnlyTranscript = useCallback(
    (interimText: string) => {
      const { step: currentStep, language: lang, isAskingQuestion: askingInCall } = stateRef.current;
      if (currentStep === 'simulated_calls' && askingInCall) {
        handleAnswerCallQuestion(interimText);
        return;
      }
      if (currentStep === 'home' || currentStep === 'simulated_calls' || currentStep === 'final_summary') {
        stopAll();
        return;
      }

      const cmd = parseGlobalCommand(interimText);
      if (cmd === 'start_over') {
        handleStartOver();
        return;
      }
      if (cmd === 'stop') {
        handleStop();
        return;
      }
      if (cmd === 'repeat') {
        handleSpeakAgain();
        return;
      }

      setPendingInterimText(interimText);
      const confirmMsg =
        lang === 'te-IN'
          ? `మీరు "${interimText}" అన్నారని విన్నాను. దీనిని వాడమంటారా? అవును లేదా కాదు అని చెప్పండి.`
          : `I heard "${interimText}". Should I use this? Say yes or no.`;

      setPromptText(confirmMsg);
      setPromptExample(
        lang === 'te-IN' ? '"అవును" లేదా "కాదు" అని చెప్పండి.' : 'Say "Yes" or "No".'
      );
      speak(confirmMsg, { listenAfter: true });
    },
    [handleSpeakAgain, handleStartOver, handleStop, speak, stopAll]
  );

  const handleUserInput = useCallback(
    (rawInput: string) => {
      const trimmed = rawInput.trim();
      if (!trimmed) {
        stopAll();
        return;
      }

      const {
        language: lang,
        step: currentStep,
        details: currentDetails,
        editingSingleField: isSingleEdit,
        pendingInterimText: pendingInterim,
        isAskingQuestion: askingInCall,
      } = stateRef.current;
      const strings = STRINGS[lang];

      // Handle Ask-a-question voice input during simulated calls
      if (currentStep === 'simulated_calls' && askingInCall) {
        handleAnswerCallQuestion(trimmed);
        return;
      }

      // 1. Global voice commands always work
      const cmd = parseGlobalCommand(trimmed);
      if (cmd === 'start_over') {
        handleStartOver();
        return;
      }
      if (cmd === 'stop') {
        handleStop();
        return;
      }
      if (cmd === 'repeat') {
        handleSpeakAgain();
        return;
      }

      // 2. If waiting for confirmation of an interim-only transcript
      if (pendingInterim !== null) {
        const yn = parseYesNo(trimmed);
        if (yn === 'yes') {
          setPendingInterimText(null);
          handleUserInput(pendingInterim);
          return;
        }
        if (yn === 'no') {
          setPendingInterimText(null);
          askStepPrompt(currentStep, currentDetails);
          return;
        }
        // Unclear confirmation response -> ask again cleanly
        const reask =
          lang === 'te-IN'
            ? `దయచేసి అవును లేదా కాదు అని చెప్పండి. మీరు "${pendingInterim}" అని చెప్పారా?`
            : `Please say yes or no. Did you say "${pendingInterim}"?`;
        speak(reask, { listenAfter: true });
        return;
      }

      const failStep = (prefix: string) => {
        setFailureCount((c) => c + 1);
        askStepPrompt(currentStep, currentDetails, undefined, prefix);
      };

      // 3. Step-specific rule-based parsing
      switch (currentStep) {
        case 'ask_function_type': {
          const parsed = parseFunctionType(trimmed, lang);
          if (!parsed) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          const nextDetails = { ...currentDetails, functionType: parsed };
          setDetails(nextDetails);
          setFailureCount(0);
          if (isSingleEdit) {
            setEditingSingleField(false);
            askStepPrompt('review', nextDetails);
          } else {
            askStepPrompt('ask_date', nextDetails);
          }
          return;
        }

        case 'ask_date': {
          const parsed = parseSpokenDate(trimmed, lang);
          if (!parsed) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          const nextDetails = { ...currentDetails, date: parsed };
          setDetails(nextDetails);
          setFailureCount(0);
          if (isSingleEdit) {
            setEditingSingleField(false);
            askStepPrompt('review', nextDetails);
          } else {
            askStepPrompt('ask_location', nextDetails);
          }
          return;
        }

        case 'ask_location': {
          const parsed = parseLocation(trimmed, lang);
          if (!parsed) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          if (!parsed.isSupported) {
            setFailureCount((c) => c + 1);
            setPromptText(strings.errors.unsupportedLocation);
            setPromptExample(strings.prompts.ask_location.example);
            speak(strings.errors.unsupportedLocation, { listenAfter: true });
            return;
          }
          const nextDetails = { ...currentDetails, location: parsed.location };
          setDetails(nextDetails);
          setFailureCount(0);
          if (isSingleEdit) {
            setEditingSingleField(false);
            askStepPrompt('review', nextDetails);
          } else {
            askStepPrompt('ask_guests', nextDetails);
          }
          return;
        }

        case 'ask_guests': {
          const parsed = parseSpokenNumber(trimmed);
          if (parsed === null || parsed < 1 || parsed > 100000) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          const nextDetails = { ...currentDetails, guests: parsed };
          setDetails(nextDetails);
          setFailureCount(0);
          if (isSingleEdit) {
            setEditingSingleField(false);
            askStepPrompt('review', nextDetails);
          } else {
            askStepPrompt('ask_food_type', nextDetails);
          }
          return;
        }

        case 'ask_food_type': {
          const parsed = parseFoodType(trimmed);
          if (!parsed) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          if (!parsed.isSupported) {
            setFailureCount((c) => c + 1);
            setPromptText(strings.errors.unsupportedFoodType);
            setPromptExample(strings.prompts.ask_food_type.example);
            speak(strings.errors.unsupportedFoodType, { listenAfter: true });
            return;
          }
          const nextDetails = { ...currentDetails, foodType: parsed.foodType };
          setDetails(nextDetails);
          setFailureCount(0);
          if (isSingleEdit) {
            setEditingSingleField(false);
            askStepPrompt('review', nextDetails);
          } else {
            askStepPrompt('ask_dishes', nextDetails);
          }
          return;
        }

        case 'ask_dishes': {
          const parsed = parseDishes(trimmed);
          if (!parsed || parsed.length === 0) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          const nextDetails = { ...currentDetails, dishes: parsed };
          setDetails(nextDetails);
          setFailureCount(0);
          if (isSingleEdit) {
            setEditingSingleField(false);
            askStepPrompt('review', nextDetails);
          } else {
            askStepPrompt('ask_budget', nextDetails);
          }
          return;
        }

        case 'ask_budget': {
          const parsed = parseSpokenNumber(trimmed);
          if (parsed === null || parsed < 100) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          const nextDetails = { ...currentDetails, budget: parsed };
          setDetails(nextDetails);
          setFailureCount(0);
          setEditingSingleField(false);
          askStepPrompt('review', nextDetails);
          return;
        }

        case 'review': {
          const changeField = parseChangeFieldCommand(trimmed);
          if (changeField) {
            setFailureCount(0);
            setEditingSingleField(true);
            askStepPrompt(FIELD_TO_STEP[changeField], currentDetails);
            return;
          }

          const yn = parseYesNo(trimmed);
          if (yn === 'yes') {
            setFailureCount(0);
            askStepPrompt('ask_permission', currentDetails);
            return;
          }
          if (yn === 'no') {
            setFailureCount(0);
            askStepPrompt('ask_which_field', currentDetails);
            return;
          }

          failStep(strings.errors.unclearPrefix);
          return;
        }

        case 'ask_which_field': {
          const field = parseChangeFieldCommand(trimmed);
          if (!field) {
            failStep(strings.errors.unclearPrefix);
            return;
          }
          setFailureCount(0);
          setEditingSingleField(true);
          askStepPrompt(FIELD_TO_STEP[field], currentDetails);
          return;
        }

        case 'ask_permission': {
          const yn = parseYesNo(trimmed);
          if (yn === 'yes') {
            setFailureCount(0);
            runSimulatedCalls(currentDetails);
            return;
          }
          if (yn === 'no') {
            setFailureCount(0);
            askStepPrompt('review', currentDetails);
            return;
          }
          setFailureCount((c) => c + 1);
          setPromptText(strings.errors.needClearYes);
          speak(strings.errors.needClearYes, { listenAfter: true });
          return;
        }

        case 'compare_results': {
          const changeField = parseChangeFieldCommand(trimmed);
          if (changeField === 'budget' || changeField === 'guests' || changeField === 'dishes') {
            setFailureCount(0);
            setEditingSingleField(true);
            askStepPrompt(FIELD_TO_STEP[changeField], currentDetails);
            return;
          }

          const choice = parseCatererChoice(trimmed);
          if (!choice) {
            failStep(strings.errors.pickCatererPrompt);
            return;
          }

          const chosen = getCatererById(choice);
          if (!chosen.available) {
            setFailureCount((c) => c + 1);
            setPromptText(strings.errors.unavailableCaterer);
            speak(strings.errors.unavailableCaterer, { listenAfter: true });
            return;
          }

          setFailureCount(0);
          setSelectedCatererId(choice);
          askStepPrompt('confirm_caterer', currentDetails, choice);
          return;
        }

        case 'confirm_caterer': {
          const yn = parseYesNo(trimmed);
          if (yn === 'yes') {
            setFailureCount(0);
            askStepPrompt('final_summary', currentDetails, stateRef.current.selectedCatererId);
            return;
          }
          if (yn === 'no') {
            setFailureCount(0);
            setSelectedCatererId(null);
            askStepPrompt('compare_results', currentDetails);
            return;
          }
          failStep(strings.errors.unclearPrefix);
          return;
        }

        default:
          stopAll();
          return;
      }
    },
    [
      askStepPrompt,
      handleSpeakAgain,
      handleStartOver,
      handleStop,
      runSimulatedCalls,
      speak,
      stopAll,
    ]
  );

  transcriptHandlerRef.current = handleUserInput;
  interimHandlerRef.current = handleInterimOnlyTranscript;

  const handleStartSession = () => {
    clearAllCallTimers();
    clearError();
    setFailureCount(0);
    setDetails(INITIAL_DETAILS);
    setSelectedCatererId(null);
    setEditingSingleField(false);
    setPendingInterimText(null);
    setLiveTranscript('');
    askStepPrompt('ask_function_type', INITIAL_DETAILS);
  };

  const handleMicTap = () => {
    if (step === 'home') {
      handleStartSession();
      return;
    }
    if (step === 'simulated_calls') {
      return;
    }
    startListening();
  };

  const handleLanguageSelect = (nextLang: SupportedLanguage) => {
    if (nextLang === language) return;
    clearAllCallTimers();
    stopAll();
    clearError();
    setLanguage(nextLang);
    if (step !== 'home') {
      setStep('home');
      setDetails(INITIAL_DETAILS);
      setFailureCount(0);
      setEditingSingleField(false);
      setSelectedCatererId(null);
      setPendingInterimText(null);
      setPromptText('');
      setPromptExample('');
      setLiveTranscript('');
      setFallbackText('');
    }
  };

  const handleFallbackSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fallbackText.trim()) return;
    const text = fallbackText.trim();
    setLiveTranscript(text);
    setFallbackText('');
    handleUserInput(text);
  };

  const handleQuickButton = (value: string) => {
    setLiveTranscript(value);
    handleUserInput(value);
  };

  const handleEditFieldFromLedger = (field: EditableField) => {
    clearAllCallTimers();
    stopAll();
    setFailureCount(0);
    setEditingSingleField(true);
    askStepPrompt(FIELD_TO_STEP[field]);
  };

  const handleSelectCatererClick = (id: CatererId) => {
    const chosen = getCatererById(id);
    if (!chosen.available) {
      setFailureCount((c) => c + 1);
      setPromptText(t.errors.unavailableCaterer);
      speak(t.errors.unavailableCaterer, { listenAfter: true });
      return;
    }
    setFailureCount(0);
    setSelectedCatererId(id);
    askStepPrompt('confirm_caterer', details, id);
  };

  const comparison = useMemo(() => {
    if (details.guests === null || details.budget === null) return null;
    return compareCaterers(details.guests, details.budget, details.dishes);
  }, [details.budget, details.dishes, details.guests]);

  const selectedQuote = useMemo(() => {
    if (!comparison || !selectedCatererId) return null;
    return comparison.quotes.find((q) => q.caterer.id === selectedCatererId) ?? null;
  }, [comparison, selectedCatererId]);

  const showFallback =
    step !== 'home' &&
    step !== 'simulated_calls' &&
    step !== 'final_summary' &&
    (failureCount >= 2 || !isRecognitionSupported || showTapToSpeak);

  const getQuickOptionsForStep = (): Array<{ label: string; value: string }> => {
    if (language === 'te-IN') {
      switch (step) {
        case 'ask_function_type':
          return [
            { label: 'పెళ్ళి', value: 'పెళ్ళి' },
            { label: 'నిశ్చితార్థం', value: 'నిశ్చితార్థం' },
            { label: 'గృహప్రవేశం', value: 'గృహప్రవేశం' },
          ];
        case 'ask_date':
          return [
            { label: 'డిసెంబర్ 20', value: 'డిసెంబర్ 20' },
            { label: 'జనవరి 15', value: 'జనవరి 15' },
          ];
        case 'ask_location':
          return [{ label: 'విజయనగరం', value: 'విజయనగరం' }];
        case 'ask_guests':
          return [
            { label: '100 మంది', value: '100' },
            { label: '150 మంది', value: '150' },
            { label: '250 మంది', value: '250' },
          ];
        case 'ask_food_type':
          return [{ label: 'శాకాహారం (Veg)', value: 'శాకాహారం' }];
        case 'ask_dishes':
          return [
            {
              label: 'అన్నం, సాంబార్, కూరలు, స్వీట్',
              value: 'అన్నం, సాంబార్, రెండు కూరలు, స్వీట్',
            },
            {
              label: 'పెరుగు & పచ్చడితో',
              value: 'అన్నం, సాంబార్, రెండు కూరలు, స్వీట్, పెరుగు, పచ్చడి',
            },
          ];
        case 'ask_budget':
          return [
            { label: '₹35,000', value: '35000' },
            { label: 'నలభై వేలు (₹40,000)', value: 'నలభై వేలు' },
            { label: '₹50,000', value: '50000' },
          ];
        case 'review':
        case 'ask_permission':
        case 'confirm_caterer':
          return [
            { label: t.quickYes, value: 'అవును' },
            { label: t.quickNo, value: 'కాదు' },
          ];
        case 'ask_which_field':
          return [
            { label: 'అతిథులు', value: 'అతిథులు' },
            { label: 'తేదీ', value: 'తేదీ' },
            { label: 'బడ్జెట్', value: 'బడ్జెట్' },
            { label: 'వంటకాలు', value: 'వంటకాలు' },
          ];
        case 'compare_results':
          return [
            { label: 'A', value: 'A' },
            { label: 'B', value: 'B' },
            { label: 'C', value: 'C' },
          ];
        default:
          return [];
      }
    }

    switch (step) {
      case 'ask_function_type':
        return [
          { label: 'Wedding', value: 'Wedding' },
          { label: 'Engagement', value: 'Engagement' },
          { label: 'Housewarming', value: 'Housewarming' },
        ];
      case 'ask_date':
        return [
          { label: '20 December', value: '20 December' },
          { label: '15 January', value: '15 January' },
        ];
      case 'ask_location':
        return [{ label: 'Vizianagaram', value: 'Vizianagaram' }];
      case 'ask_guests':
        return [
          { label: '100', value: '100' },
          { label: '150', value: '150' },
          { label: '250', value: '250' },
        ];
      case 'ask_food_type':
        return [{ label: 'Vegetarian', value: 'Vegetarian' }];
      case 'ask_dishes':
        return [
          {
            label: 'Rice, sambar, two curries, sweet',
            value: 'rice, sambar, two curries, sweet',
          },
          {
            label: 'Add curd & pickle',
            value: 'rice, sambar, two curries, sweet, curd, pickle',
          },
        ];
      case 'ask_budget':
        return [
          { label: '₹35,000', value: '35000' },
          { label: 'Forty thousand (₹40,000)', value: 'forty thousand' },
          { label: '₹50,000', value: '50000' },
        ];
      case 'review':
      case 'ask_permission':
      case 'confirm_caterer':
        return [
          { label: t.quickYes, value: 'yes' },
          { label: t.quickNo, value: 'no' },
        ];
      case 'ask_which_field':
        return [
          { label: 'Guests', value: 'guests' },
          { label: 'Date', value: 'date' },
          { label: 'Budget', value: 'budget' },
          { label: 'Dishes', value: 'dishes' },
        ];
      case 'compare_results':
        return [
          { label: 'A', value: 'A' },
          { label: 'B', value: 'B' },
          { label: 'C', value: 'C' },
        ];
      default:
        return [];
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF7F0] text-[#241715]">
      {/* Compact Sticky Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#FBF7F0]/95 backdrop-blur-sm border-b border-[#E6DAC8]">
        <div className="max-w-5xl mx-auto h-full px-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleStartOver}
            className="text-lg sm:text-xl font-bold tracking-tight text-[#7A1C24] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.appName}
          </button>

          {/* Language Switcher */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F4EDE1] border border-[#E2D5C1]"
            role="group"
            aria-label={t.chooseLanguageLabel}
          >
            <button
              type="button"
              onClick={() => handleLanguageSelect('en-IN')}
              className={`min-h-[34px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'en-IN'
                  ? 'bg-[#7A1C24] text-[#FBF7F0]'
                  : 'text-[#63514D] hover:text-[#241715]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => handleLanguageSelect('te-IN')}
              className={`min-h-[34px] px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                language === 'te-IN'
                  ? 'bg-[#7A1C24] text-[#FBF7F0]'
                  : 'text-[#63514D] hover:text-[#241715]'
              }`}
            >
              తెలుగు
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-6 sm:py-8">
        {/* Notice / Error Banner */}
        {errorBanner && (
          <div
            role="alert"
            className="mb-5 rounded-xl bg-[#FDF3DC] border border-[#E09100] px-4 py-3 flex items-start gap-3 text-sm text-[#241715]"
          >
            <AlertCircle className="w-5 h-5 text-[#9C5C00] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{errorBanner}</p>
          </div>
        )}

        {step === 'home' ? (
          /* Home Screen: Language Selection + Single Large Mic Tap */
          <section className="max-w-2xl mx-auto text-center py-4 sm:py-10 space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] tracking-wide">
                <Globe className="w-4 h-4 text-[#E09100]" aria-hidden="true" />
                <span>English (en-IN) · తెలుగు (te-IN)</span>
              </div>
              <h1 className="text-3xl sm:text-5xl font-semibold text-[#241715] leading-tight">
                {t.appName}: {t.tagline}
              </h1>
              <p className="text-base sm:text-lg text-[#63514D] max-w-xl mx-auto leading-relaxed">
                {t.homeIntro}
              </p>
            </div>

            {/* Prominent Home Language Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleLanguageSelect('en-IN')}
                className={`min-h-[48px] px-6 py-3 rounded-xl font-semibold text-base border transition-colors cursor-pointer ${
                  language === 'en-IN'
                    ? 'bg-[#7A1C24] text-[#FBF7F0] border-[#7A1C24]'
                    : 'bg-[#FFFFFF] text-[#241715] border-[#D6C7B2] hover:border-[#7A1C24]'
                }`}
              >
                English (en-IN)
              </button>
              <button
                type="button"
                onClick={() => handleLanguageSelect('te-IN')}
                className={`min-h-[48px] px-6 py-3 rounded-xl font-semibold text-base border transition-colors cursor-pointer ${
                  language === 'te-IN'
                    ? 'bg-[#7A1C24] text-[#FBF7F0] border-[#7A1C24]'
                    : 'bg-[#FFFFFF] text-[#241715] border-[#D6C7B2] hover:border-[#7A1C24]'
                }`}
              >
                తెలుగు (te-IN)
              </button>
            </div>

            {/* Large One-Tap Microphone Start */}
            <div className="rounded-3xl bg-[#FFFFFF] border border-[#E2D5C1] p-6 sm:p-10 shadow-sm">
              <VoiceOrb
                language={language}
                engineState={engineState}
                liveTranscript={liveTranscript}
                lastError={lastError}
                showTapToSpeak={showTapToSpeak}
                isHome={true}
                onMicTap={handleMicTap}
                onStopTap={handleStop}
                onSpeakAgain={handleSpeakAgain}
              />
              <p className="mt-5 text-xs text-[#63514D]">{t.commandHint}</p>
            </div>
          </section>
        ) : (
          /* Active Session Layout */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-5">
              {step === 'simulated_calls' ? (
                /* Calling Screen: Phone-call UI with Ask a question, End call & Skip */
                <SimulatedCallsPanel
                  language={language}
                  activeCallIndex={activeCallIndex}
                  callStatus={callStatus}
                  callSeconds={callSeconds}
                  visibleLines={visibleCallLines}
                  isAskingQuestion={isAskingQuestion}
                  engineState={engineState}
                  liveTranscript={liveTranscript}
                  onAskQuestion={handleAskQuestionInCall}
                  onSubmitTypedQuestion={handleAnswerCallQuestion}
                  onResumeCall={handleResumeCallQueue}
                  onEndCall={handleEndCurrentCall}
                  onSkipToResults={handleSkipToResults}
                />
              ) : (
                /* Normal Voice Prompt Card */
                <section className="rounded-3xl bg-[#FFFFFF] border border-[#E2D5C1] p-5 sm:p-7 space-y-6">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[#B36B00] tracking-wide">
                      {t.appName} · {t.tagline}
                    </p>
                    <h1 className="text-2xl sm:text-3xl font-semibold text-[#241715] leading-snug">
                      {promptText}
                    </h1>
                    {promptExample && (
                      <p className="text-sm sm:text-base text-[#63514D]">{promptExample}</p>
                    )}
                  </div>

                  {/* Interim-Only Transcript Confirmation Buttons */}
                  {pendingInterimText !== null && (
                    <div className="rounded-2xl bg-[#FDF3DC] border border-[#E09100] p-4 flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-semibold text-[#241715]">
                        “{pendingInterimText}”
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleQuickButton(language === 'te-IN' ? 'అవును' : 'yes')}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#7A1C24] text-[#FBF7F0] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>{t.quickYes}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickButton(language === 'te-IN' ? 'కాదు' : 'no')}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFFFF] border border-[#D6C7B2] text-[#241715] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                          <span>{t.quickNo}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Voice Controller Orb, State, Last Error & Transcript */}
                  <VoiceOrb
                    language={language}
                    engineState={engineState}
                    liveTranscript={liveTranscript}
                    lastError={lastError}
                    showTapToSpeak={showTapToSpeak}
                    isHome={false}
                    onMicTap={handleMicTap}
                    onStopTap={handleStop}
                    onSpeakAgain={handleSpeakAgain}
                  />

                  {/* Voice Controls */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2 border-t border-[#F0E6D6]">
                    <button
                      type="button"
                      onClick={handleSpeakAgain}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EDE1] hover:bg-[#EAE0CE] text-[#241715] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="w-4 h-4 text-[#7A1C24]" aria-hidden="true" />
                      <span>{t.repeatBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStop}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EDE1] hover:bg-[#EAE0CE] text-[#241715] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Square className="w-4 h-4 text-[#7A1C24]" aria-hidden="true" />
                      <span>{t.stopBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStartOver}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F4EDE1] hover:bg-[#EAE0CE] text-[#241715] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4 text-[#7A1C24]" aria-hidden="true" />
                      <span>{t.startOverBtn}</span>
                    </button>
                  </div>

                  <p className="text-xs text-center text-[#63514D]">{t.commandHint}</p>
                </section>
              )}

              {/* Fallback Input & Quick Buttons */}
              {showFallback && (
                <section className="rounded-2xl bg-[#FDF3DC] border border-[#E09100] p-4 sm:p-5 space-y-3">
                  <p className="text-sm font-semibold text-[#241715]">{t.fallbackPrompt}</p>

                  {getQuickOptionsForStep().length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {getQuickOptionsForStep().map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleQuickButton(opt.value)}
                          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FFFFFF] hover:bg-[#7A1C24] hover:text-[#FBF7F0] border border-[#D6C7B2] text-sm font-semibold text-[#241715] transition-colors cursor-pointer"
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}

                  <form onSubmit={handleFallbackSubmit} className="flex gap-2">
                    <input
                      type="text"
                      value={fallbackText}
                      onChange={(e) => setFallbackText(e.target.value)}
                      placeholder={t.fallbackPlaceholder}
                      className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FFFFFF] border border-[#D6C7B2] text-base text-[#241715] focus:outline-none focus:ring-2 focus:ring-[#7A1C24]"
                    />
                    <button
                      type="submit"
                      className="min-h-[44px] px-5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5C1219] text-[#FBF7F0] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{t.fallbackSubmit}</span>
                    </button>
                  </form>
                </section>
              )}

              {/* Step 5 & 6: Caterer Comparison & Selection */}
              {(step === 'compare_results' || step === 'confirm_caterer') && comparison && (
                <CatererComparison
                  language={language}
                  comparison={comparison}
                  location={details.location}
                  budget={details.budget ?? 0}
                  guests={details.guests ?? 0}
                  selectedId={selectedCatererId}
                  onSelectCaterer={handleSelectCatererClick}
                  onChangeBudget={() => {
                    setFailureCount(0);
                    setEditingSingleField(true);
                    askStepPrompt('ask_budget');
                  }}
                />
              )}

              {/* Step 7: Final Summary & Dummy Contact */}
              {step === 'final_summary' && selectedQuote && (
                <FinalBookingCard
                  language={language}
                  quote={selectedQuote}
                  details={details}
                  onStartOver={handleStartOver}
                />
              )}
            </div>

            {/* Secondary Column: Progress & Collected Function Ledger */}
            <div className="lg:col-span-5 lg:sticky lg:top-20">
              <SummaryLedger
                language={language}
                step={step}
                details={details}
                allowEdit={
                  step === 'review' ||
                  step === 'ask_which_field' ||
                  step === 'compare_results'
                }
                onEditField={handleEditFieldFromLedger}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
