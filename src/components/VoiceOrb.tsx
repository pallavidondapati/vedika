import { Mic, Volume2, Loader2, RefreshCw } from 'lucide-react';
import { STRINGS } from '../data/i18n';
import { SupportedLanguage, VoiceEngineState } from '../types/vedika';

interface VoiceOrbProps {
  language: SupportedLanguage;
  engineState: VoiceEngineState;
  liveTranscript: string;
  lastError: string | null;
  showTapToSpeak: boolean;
  isHome: boolean;
  hideMicControls?: boolean;
  onMicTap: () => void;
  onStopTap: () => void;
  onSpeakAgain: () => void;
}

export function VoiceOrb({
  language,
  engineState,
  liveTranscript,
  lastError,
  showTapToSpeak,
  isHome,
  hideMicControls = false,
  onMicTap,
  onStopTap,
  onSpeakAgain,
}: VoiceOrbProps) {
  const t = STRINGS[language];

  const stateConfig: Record<
    VoiceEngineState,
    { label: string; badgeStyle: string; ringStyle: string }
  > = {
    listening: {
      label: t.listeningLabel,
      badgeStyle: 'bg-[#FDF3DC] text-[#7A1C24] border border-[#E09100]',
      ringStyle: 'ring-8 ring-[#E09100]/30 bg-[#7A1C24] text-[#FBF7F0]',
    },
    processing: {
      label: t.processingLabel,
      badgeStyle: 'bg-[#F4EDE1] text-[#241715] border border-[#D6C7B2]',
      ringStyle: 'ring-4 ring-[#E09100]/20 bg-[#5C1219] text-[#FBF7F0]',
    },
    speaking: {
      label: t.speakingLabel,
      badgeStyle: 'bg-[#7A1C24] text-[#FBF7F0] border border-[#7A1C24]',
      ringStyle: 'ring-8 ring-[#7A1C24]/20 bg-[#E09100] text-[#241715]',
    },
    idle: {
      label: t.idleLabel,
      badgeStyle: 'bg-[#F4EDE1] text-[#63514D] border border-[#D6C7B2]',
      ringStyle: 'bg-[#7A1C24] text-[#FBF7F0]',
    },
  };

  const current = stateConfig[engineState];

  const renderStateIcon = () => {
    switch (engineState) {
      case 'speaking':
        return <Volume2 className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true" />;
      case 'processing':
        return <Loader2 className="w-8 h-8 sm:w-9 sm:h-9 animate-spin" aria-hidden="true" />;
      default:
        return <Mic className="w-8 h-8 sm:w-9 sm:h-9" aria-hidden="true" />;
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      {/* Current state badge */}
      <div
        role="status"
        aria-live="polite"
        className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors ${current.badgeStyle}`}
      >
        {engineState === 'listening' && <Mic className="w-4 h-4" aria-hidden="true" />}
        {engineState === 'speaking' && <Volume2 className="w-4 h-4" aria-hidden="true" />}
        {engineState === 'processing' && (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        )}
        <span>
          {t.stateLabelPrefix}: {current.label}
        </span>
      </div>

      {!hideMicControls && (
        <>
          {/* Large tactile microphone orb */}
          <div className="relative flex items-center justify-center">
            {engineState === 'listening' && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-[#E09100] animate-ping opacity-40 pointer-events-none"
              />
            )}
            <button
              type="button"
              onClick={engineState === 'listening' || engineState === 'speaking' ? onStopTap : onMicTap}
              aria-label={
                isHome
                  ? t.startMicButton
                  : engineState === 'listening' || engineState === 'speaking'
                    ? t.stopBtn
                    : t.tapToSpeakBtn
              }
              className={`relative z-10 flex flex-col items-center justify-center rounded-full shadow-md transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#E09100] cursor-pointer ${
                isHome ? 'w-28 h-28 sm:w-32 sm:h-32' : 'w-20 h-20 sm:w-24 sm:h-24'
              } ${current.ringStyle}`}
            >
              {renderStateIcon()}
            </button>
          </div>

          {/* Large "Tap to speak" button when retries stopped or idle */}
          {!isHome && (showTapToSpeak || engineState === 'idle') && (
            <button
              type="button"
              onClick={onMicTap}
              className="w-full sm:w-auto min-h-[52px] px-7 py-3 rounded-2xl bg-[#7A1C24] hover:bg-[#5C1219] text-[#FBF7F0] text-base font-semibold inline-flex items-center justify-center gap-2.5 shadow-sm cursor-pointer transition-colors"
            >
              <Mic className="w-5 h-5" aria-hidden="true" />
              <span>{t.tapToSpeakBtn}</span>
            </button>
          )}

          {isHome && (
            <p className="text-sm font-medium text-[#63514D] text-center">{t.startMicButton}</p>
          )}

          {/* Always-visible "Tap to speak again" button during active turns */}
          {!isHome && (
            <button
              type="button"
              onClick={onSpeakAgain}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FDF3DC] hover:bg-[#F7E5BA] border border-[#E09100] text-[#241715] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4 text-[#7A1C24]" aria-hidden="true" />
              <span>{t.tapToSpeakAgainBtn}</span>
            </button>
          )}
        </>
      )}

      {/* Live transcript & Last error readout during active session */}
      {!isHome && (
        <div className="w-full space-y-2.5">
          {!hideMicControls && (
            <div className="w-full rounded-xl bg-[#F4EDE1] border border-[#E2D5C1] px-4 py-3 text-left">
              <div className="text-xs font-semibold text-[#63514D] mb-1">
                {t.liveTranscriptHeading}
              </div>
              <p className="text-base text-[#241715] min-h-[1.5rem] leading-relaxed break-words">
                {liveTranscript ? (
                  <span>“{liveTranscript}”</span>
                ) : (
                  <span className="text-[#8A7772]">{t.noTranscriptYet}</span>
                )}
              </p>
            </div>
          )}

          <div
            className={`w-full rounded-xl border px-4 py-2.5 text-left text-xs sm:text-sm ${
              lastError
                ? 'bg-[#FEECEB] border-[#E5A9A4] text-[#8E1D17]'
                : 'bg-[#FBF7F0] border-[#E6DAC8] text-[#63514D]'
            }`}
          >
            <span className="font-semibold">{t.lastErrorPrefix}: </span>
            <span>{lastError ?? t.noErrorLabel}</span>
          </div>
        </div>
      )}
    </div>
  );
}
