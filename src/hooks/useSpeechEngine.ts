import { useCallback, useEffect, useRef, useState } from 'react';
import { STRINGS } from '../data/i18n';
import { SpeechErrorKind, SupportedLanguage, VoiceEngineState } from '../types/vedika';
import { hasTeluguScript, transliterateTeluguToPhonetic } from '../utils/teluguPhonetics';

interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResult {
  readonly length: number;
  readonly isFinal: boolean;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
  readonly message: string;
}

interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onstart: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
  onresult: ((this: BrowserSpeechRecognition, ev: SpeechRecognitionEvent) => void) | null;
  onerror: ((this: BrowserSpeechRecognition, ev: SpeechRecognitionErrorEvent) => void) | null;
  onend: ((this: BrowserSpeechRecognition, ev: Event) => void) | null;
}

interface SpeechRecognitionConstructor {
  new (): BrowserSpeechRecognition;
}

const MAX_NO_SPEECH_RESTARTS = 2;
const POST_SPEECH_LISTEN_DELAY_MS = 400;
const STATE_WATCHDOG_TIMEOUT_MS = 12000;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function isTeluguVoice(voice: SpeechSynthesisVoice): boolean {
  const normLang = voice.lang.toLowerCase().replace('_', '-');
  const normName = voice.name.toLowerCase();
  return (
    normLang === 'te' ||
    normLang.startsWith('te-') ||
    normName.includes('telugu') ||
    voice.name.includes('తెలుగు')
  );
}

function getEnglishVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const enVoices = voices.filter((v) => v.lang.toLowerCase().replace('_', '-').startsWith('en'));
  return [
    ...enVoices.filter((v) => v.lang.toLowerCase().replace('_', '-') === 'en-in'),
    ...enVoices.filter((v) => v.lang.toLowerCase().replace('_', '-') !== 'en-in'),
  ];
}

export interface UseSpeechEngineOptions {
  language: SupportedLanguage;
  onTranscript: (transcript: string) => void;
  onInterimOnlyTranscript: (interimTranscript: string) => void;
  onError: (kind: SpeechErrorKind, message: string) => void;
}

export interface SpeakOptions {
  listenAfter?: boolean;
  voiceRole?: 'vedika' | 'caterer' | 'user';
  onComplete?: () => void;
}

export function useSpeechEngine({
  language,
  onTranscript,
  onInterimOnlyTranscript,
  onError,
}: UseSpeechEngineOptions) {
  const [engineState, setEngineState] = useState<VoiceEngineState>('idle');
  const [liveTranscript, setLiveTranscript] = useState<string>('');
  const [lastError, setLastError] = useState<string | null>(null);
  const [showTapToSpeak, setShowTapToSpeak] = useState<boolean>(false);
  const [voicesLoaded, setVoicesLoaded] = useState<boolean>(false);
  const [hasTeluguVoice, setHasTeluguVoice] = useState<boolean>(true);
  const [isRecognitionSupported] = useState<boolean>(() => getSpeechRecognitionConstructor() !== null);
  const [isSynthesisSupported] = useState<boolean>(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  // Single controller refs
  const engineStateRef = useRef<VoiceEngineState>('idle');
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const sessionTokenRef = useRef<number>(0);
  const isManualAbortRef = useRef<boolean>(false);
  const noSpeechRestartCountRef = useRef<number>(0);

  // Active timers
  const speakStartTimerRef = useRef<number | null>(null);
  const speakFallbackTimerRef = useRef<number | null>(null);
  const listenDelayTimerRef = useRef<number | null>(null);
  const retryRestartTimerRef = useRef<number | null>(null);
  const watchdogTimerRef = useRef<number | null>(null);

  const callbacksRef = useRef({ onTranscript, onInterimOnlyTranscript, onError });
  callbacksRef.current = { onTranscript, onInterimOnlyTranscript, onError };

  const languageRef = useRef(language);
  languageRef.current = language;

  const setStateSynced = useCallback((next: VoiceEngineState) => {
    engineStateRef.current = next;
    setEngineState(next);
  }, []);

  // Monitor available speech synthesis voices
  useEffect(() => {
    if (!isSynthesisSupported) {
      setVoicesLoaded(true);
      setHasTeluguVoice(false);
      return;
    }

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setVoicesLoaded(true);
        setHasTeluguVoice(voices.some(isTeluguVoice));
      }
    };

    updateVoices();
    window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    const fallbackCheck = window.setTimeout(() => {
      const voices = window.speechSynthesis.getVoices();
      setVoicesLoaded(true);
      setHasTeluguVoice(voices.some(isTeluguVoice));
    }, 1000);

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', updateVoices);
      window.clearTimeout(fallbackCheck);
    };
  }, [isSynthesisSupported]);

  const clearTimers = useCallback(() => {
    if (speakStartTimerRef.current !== null) {
      window.clearTimeout(speakStartTimerRef.current);
      speakStartTimerRef.current = null;
    }
    if (speakFallbackTimerRef.current !== null) {
      window.clearTimeout(speakFallbackTimerRef.current);
      speakFallbackTimerRef.current = null;
    }
    if (listenDelayTimerRef.current !== null) {
      window.clearTimeout(listenDelayTimerRef.current);
      listenDelayTimerRef.current = null;
    }
    if (retryRestartTimerRef.current !== null) {
      window.clearTimeout(retryRestartTimerRef.current);
      retryRestartTimerRef.current = null;
    }
    if (watchdogTimerRef.current !== null) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  const abortRecognition = useCallback(() => {
    if (recognitionRef.current) {
      isManualAbortRef.current = true;
      const oldRec = recognitionRef.current;
      recognitionRef.current = null;
      oldRec.onstart = null;
      oldRec.onresult = null;
      oldRec.onerror = null;
      oldRec.onend = null;
      try {
        oldRec.abort();
      } catch {
        // Ignore abort errors on already-stopped instance
      }
    }
  }, []);

  const cancelSpeechSynthesis = useCallback(() => {
    if (currentUtteranceRef.current) {
      currentUtteranceRef.current.onend = null;
      currentUtteranceRef.current.onerror = null;
      currentUtteranceRef.current = null;
    }
    if (isSynthesisSupported) {
      try {
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
      } catch {
        // Ignore synthesis cancel errors
      }
    }
  }, [isSynthesisSupported]);

  const stopAll = useCallback(() => {
    sessionTokenRef.current += 1;
    clearTimers();
    abortRecognition();
    cancelSpeechSynthesis();
    noSpeechRestartCountRef.current = 0;
    setStateSynced('idle');
  }, [abortRecognition, cancelSpeechSynthesis, clearTimers, setStateSynced]);

  const clearError = useCallback(() => {
    setLastError(null);
  }, []);

  const startProcessingWatchdog = useCallback(
    (token: number) => {
      if (watchdogTimerRef.current !== null) {
        window.clearTimeout(watchdogTimerRef.current);
      }
      watchdogTimerRef.current = window.setTimeout(() => {
        if (token !== sessionTokenRef.current) return;
        if (engineStateRef.current !== 'processing') return;
        const msg = STRINGS[languageRef.current].errors.processingTimeout;
        setLastError(msg);
        setShowTapToSpeak(true);
        setStateSynced('idle');
        callbacksRef.current.onError('timeout', msg);
      }, STATE_WATCHDOG_TIMEOUT_MS);
    },
    [setStateSynced]
  );

  const startRecognitionSession = useCallback(
    (resetNoSpeechCount: boolean) => {
      const RecognitionCtor = getSpeechRecognitionConstructor();
      const strings = STRINGS[languageRef.current];

      if (!RecognitionCtor) {
        const msg = strings.errors.unsupportedBrowser;
        setLastError(msg);
        setShowTapToSpeak(true);
        setStateSynced('idle');
        callbacksRef.current.onError('unsupported_browser', msg);
        return;
      }

      // Abort any previous session and clear timers before starting a fresh turn
      abortRecognition();
      clearTimers();
      cancelSpeechSynthesis();

      if (resetNoSpeechCount) {
        noSpeechRestartCountRef.current = 0;
      }

      const myToken = ++sessionTokenRef.current;
      isManualAbortRef.current = false;
      setShowTapToSpeak(false);
      setLiveTranscript('');

      const rec = new RecognitionCtor();
      rec.lang = languageRef.current;
      rec.continuous = false;
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      recognitionRef.current = rec;

      let receivedFinal = false;
      let latestInterim = '';
      let handledEnd = false;

      const isStale = () =>
        myToken !== sessionTokenRef.current || recognitionRef.current !== rec;

      const scheduleNoSpeechRestart = () => {
        if (noSpeechRestartCountRef.current < MAX_NO_SPEECH_RESTARTS) {
          noSpeechRestartCountRef.current += 1;
          setStateSynced('idle');
          retryRestartTimerRef.current = window.setTimeout(() => {
            if (myToken !== sessionTokenRef.current) return;
            startRecognitionSession(false);
          }, 180);
        } else {
          const msg = STRINGS[languageRef.current].errors.noSpeechStopped;
          setLastError(msg);
          setShowTapToSpeak(true);
          setStateSynced('idle');
          callbacksRef.current.onError('no_speech', msg);
        }
      };

      // 12-second watchdog so app never stays stuck in listening
      watchdogTimerRef.current = window.setTimeout(() => {
        if (isStale()) return;
        handledEnd = true;
        abortRecognition();
        clearTimers();

        if (latestInterim.trim()) {
          noSpeechRestartCountRef.current = 0;
          setStateSynced('processing');
          startProcessingWatchdog(myToken);
          callbacksRef.current.onInterimOnlyTranscript(latestInterim.trim());
        } else {
          const msg = STRINGS[languageRef.current].errors.listeningTimeout;
          setLastError(msg);
          setShowTapToSpeak(true);
          setStateSynced('idle');
          callbacksRef.current.onError('timeout', msg);
        }
      }, STATE_WATCHDOG_TIMEOUT_MS);

      rec.onstart = () => {
        if (isStale()) return;
        setStateSynced('listening');
      };

      rec.onresult = (event: SpeechRecognitionEvent) => {
        if (isStale()) return;

        let interim = '';
        let finalChunk = '';

        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalChunk += text;
          } else {
            interim += text;
          }
        }

        if (interim.trim()) {
          latestInterim = interim.trim();
        }

        const display = (finalChunk || interim).trim();
        if (display) {
          setLiveTranscript(display);
        }

        if (finalChunk.trim()) {
          receivedFinal = true;
          handledEnd = true;
          noSpeechRestartCountRef.current = 0;
          setLastError(null);
          clearTimers();
          abortRecognition();
          setStateSynced('processing');
          startProcessingWatchdog(myToken);
          callbacksRef.current.onTranscript(finalChunk.trim());
        }
      };

      rec.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (isStale()) return;
        if (isManualAbortRef.current) return;

        handledEnd = true;
        clearTimers();
        recognitionRef.current = null;
        rec.onstart = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;

        const errStrings = STRINGS[languageRef.current].errors;

        switch (event.error) {
          case 'no-speech': {
            if (latestInterim.trim()) {
              noSpeechRestartCountRef.current = 0;
              setStateSynced('processing');
              startProcessingWatchdog(myToken);
              callbacksRef.current.onInterimOnlyTranscript(latestInterim.trim());
            } else {
              scheduleNoSpeechRestart();
            }
            return;
          }
          case 'not-allowed':
          case 'service-not-allowed': {
            setLastError(errStrings.micDenied);
            setShowTapToSpeak(true);
            setStateSynced('idle');
            callbacksRef.current.onError('mic_denied', errStrings.micDenied);
            return;
          }
          case 'audio-capture': {
            setLastError(errStrings.audioCapture);
            setShowTapToSpeak(true);
            setStateSynced('idle');
            callbacksRef.current.onError('audio_capture', errStrings.audioCapture);
            return;
          }
          case 'network': {
            setLastError(errStrings.networkError);
            setShowTapToSpeak(true);
            setStateSynced('idle');
            callbacksRef.current.onError('network', errStrings.networkError);
            return;
          }
          case 'language-not-supported': {
            setLastError(errStrings.languageNotSupported);
            setShowTapToSpeak(true);
            setStateSynced('idle');
            callbacksRef.current.onError('language_not_supported', errStrings.languageNotSupported);
            return;
          }
          case 'aborted': {
            setLastError(errStrings.recognitionAborted);
            setShowTapToSpeak(true);
            setStateSynced('idle');
            callbacksRef.current.onError('aborted', errStrings.recognitionAborted);
            return;
          }
          default: {
            setLastError(errStrings.recognitionGeneric);
            setShowTapToSpeak(true);
            setStateSynced('idle');
            callbacksRef.current.onError('recognition_error', errStrings.recognitionGeneric);
          }
        }
      };

      rec.onend = () => {
        if (isStale()) return;
        recognitionRef.current = null;
        clearTimers();

        if (isManualAbortRef.current || handledEnd || receivedFinal) {
          return;
        }

        if (latestInterim.trim()) {
          noSpeechRestartCountRef.current = 0;
          setStateSynced('processing');
          startProcessingWatchdog(myToken);
          callbacksRef.current.onInterimOnlyTranscript(latestInterim.trim());
          return;
        }

        scheduleNoSpeechRestart();
      };

      try {
        setStateSynced('listening');
        rec.start();
      } catch {
        recognitionRef.current = null;
        clearTimers();
        const msg = STRINGS[languageRef.current].errors.recognitionGeneric;
        setLastError(msg);
        setShowTapToSpeak(true);
        setStateSynced('idle');
        callbacksRef.current.onError('recognition_error', msg);
      }
    },
    [
      abortRecognition,
      cancelSpeechSynthesis,
      clearTimers,
      setStateSynced,
      startProcessingWatchdog,
    ]
  );

  const startListening = useCallback(() => {
    setLastError(null);
    startRecognitionSession(true);
  }, [startRecognitionSession]);

  const speak = useCallback(
    (text: string, options: SpeakOptions = {}) => {
      const { listenAfter = true, voiceRole = 'vedika', onComplete } = options;

      // Cancel any prior recognition, timers, and speech before speaking
      abortRecognition();
      clearTimers();
      cancelSpeechSynthesis();

      noSpeechRestartCountRef.current = 0;
      setShowTapToSpeak(false);

      const myToken = ++sessionTokenRef.current;
      const activeLang = languageRef.current;

      const finishSpeaking = () => {
        if (myToken !== sessionTokenRef.current) return;
        clearTimers();
        if (currentUtteranceRef.current) {
          currentUtteranceRef.current.onend = null;
          currentUtteranceRef.current.onerror = null;
          currentUtteranceRef.current = null;
        }

        if (!listenAfter) {
          setStateSynced('idle');
        }

        if (onComplete) {
          onComplete();
        }

        if (listenAfter) {
          listenDelayTimerRef.current = window.setTimeout(() => {
            if (myToken !== sessionTokenRef.current) return;
            startRecognitionSession(true);
          }, POST_SPEECH_LISTEN_DELAY_MS);
        }
      };

      if (!isSynthesisSupported) {
        setStateSynced('speaking');
        const readPauseMs = Math.min(4500, Math.max(1200, text.length * 32));
        speakFallbackTimerRef.current = window.setTimeout(finishSpeaking, readPauseMs);
        return;
      }

      const voices = window.speechSynthesis.getVoices();
      const teluguVoices = voices.filter(isTeluguVoice);
      const englishVoices = getEnglishVoices(voices);

      if (voices.length > 0) {
        setVoicesLoaded(true);
        setHasTeluguVoice(teluguVoices.length > 0);
      }

      const usePhoneticFallback =
        activeLang === 'te-IN' &&
        voices.length > 0 &&
        teluguVoices.length === 0 &&
        hasTeluguScript(text);

      if (activeLang === 'te-IN' && voices.length > 0 && teluguVoices.length === 0) {
        const msg = STRINGS['te-IN'].errors.noTeluguVoice;
        setLastError(msg);
        callbacksRef.current.onError('no_telugu_voice', msg);
      }

      const buildUtterance = (phoneticMode: boolean): SpeechSynthesisUtterance => {
        const spokenText = phoneticMode ? transliterateTeluguToPhonetic(text) : text;
        const u = new SpeechSynthesisUtterance(spokenText);
        u.rate = phoneticMode ? 0.92 : 0.96;

        if (activeLang === 'te-IN' && !phoneticMode) {
          u.lang = 'te-IN';
          if (teluguVoices.length >= 2) {
            u.voice = voiceRole === 'caterer' ? teluguVoices[1] : teluguVoices[0];
            u.pitch = voiceRole === 'caterer' ? 0.92 : 1.06;
          } else if (teluguVoices.length === 1) {
            u.voice = teluguVoices[0];
            u.pitch = voiceRole === 'caterer' ? 0.85 : 1.08;
          } else {
            u.pitch = voiceRole === 'caterer' ? 0.85 : 1.08;
          }
        } else {
          u.lang = 'en-IN';
          if (englishVoices.length >= 2) {
            u.voice = voiceRole === 'caterer' ? englishVoices[1] : englishVoices[0];
            u.pitch = voiceRole === 'caterer' ? 0.92 : 1.06;
          } else if (englishVoices.length === 1) {
            u.voice = englishVoices[0];
            u.pitch = voiceRole === 'caterer' ? 0.84 : 1.08;
          } else {
            u.pitch = voiceRole === 'caterer' ? 0.84 : 1.08;
          }
        }
        return u;
      };

      setStateSynced('speaking');
      let completed = false;
      let retriedPhonetic = false;
      let speakStartedAt = 0;

      const safeFinish = () => {
        if (completed || myToken !== sessionTokenRef.current) return;
        completed = true;
        finishSpeaking();
      };

      const startUtterance = (phoneticMode: boolean) => {
        if (completed || myToken !== sessionTokenRef.current) return;
        const utterance = buildUtterance(phoneticMode);
        currentUtteranceRef.current = utterance;

        const handleEndOrError = (isErrorEvent: boolean) => {
          if (completed || myToken !== sessionTokenRef.current) return;
          const elapsed = Date.now() - speakStartedAt;

          // If native te-IN utterance silently skipped or failed immediately on a device
          // without Telugu TTS, retry once with phonetic en-IN speech instead of silence.
          if (
            activeLang === 'te-IN' &&
            !phoneticMode &&
            !retriedPhonetic &&
            hasTeluguScript(text) &&
            (isErrorEvent || (text.length > 10 && elapsed < 140))
          ) {
            retriedPhonetic = true;
            const refreshedVoices = window.speechSynthesis.getVoices();
            if (refreshedVoices.filter(isTeluguVoice).length === 0) {
              const msg = STRINGS['te-IN'].errors.noTeluguVoice;
              setLastError(msg);
              callbacksRef.current.onError('no_telugu_voice', msg);
              startUtterance(true);
              return;
            }
          }

          safeFinish();
        };

        utterance.onend = () => handleEndOrError(false);
        utterance.onerror = () => handleEndOrError(true);

        speakStartedAt = Date.now();
        try {
          if (window.speechSynthesis.paused) {
            window.speechSynthesis.resume();
          }
          window.speechSynthesis.speak(utterance);
        } catch {
          cancelSpeechSynthesis();
          safeFinish();
        }
      };

      // Fallback timer based on line length in case speech "end" or "error" event never fires
      const spokenLength = usePhoneticFallback
        ? transliterateTeluguToPhonetic(text).length
        : text.length;
      const fallbackMs = Math.min(12000, Math.max(2400, spokenLength * 85 + 900));
      speakFallbackTimerRef.current = window.setTimeout(() => {
        if (completed || myToken !== sessionTokenRef.current) return;
        cancelSpeechSynthesis();
        safeFinish();
      }, fallbackMs);

      // Brief 40ms yield after cancel() prevents Chromium from dropping the next utterance
      speakStartTimerRef.current = window.setTimeout(() => {
        speakStartTimerRef.current = null;
        startUtterance(usePhoneticFallback);
      }, 40);
    },
    [
      abortRecognition,
      cancelSpeechSynthesis,
      clearTimers,
      isSynthesisSupported,
      setStateSynced,
      startRecognitionSession,
    ]
  );

  // Cleanup all timers and sessions on unmount or language change
  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      clearTimers();
      abortRecognition();
      cancelSpeechSynthesis();
    };
  }, [abortRecognition, cancelSpeechSynthesis, clearTimers]);

  return {
    engineState,
    liveTranscript,
    setLiveTranscript,
    lastError,
    setLastError,
    clearError,
    showTapToSpeak,
    setShowTapToSpeak,
    hasTeluguVoice,
    voicesLoaded,
    isRecognitionSupported,
    speak,
    startListening,
    stopAll,
  };
}
