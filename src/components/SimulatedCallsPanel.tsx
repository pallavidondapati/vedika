import { FormEvent, useState } from 'react';
import { HelpCircle, Mic, Phone, PhoneCall, PhoneOff, Play, Send, SkipForward } from 'lucide-react';
import { CATERERS, CallLineSpec } from '../data/caterers';
import { STRINGS } from '../data/i18n';
import { CallStatus, SupportedLanguage, VoiceEngineState } from '../types/vedika';

interface SimulatedCallsPanelProps {
  language: SupportedLanguage;
  activeCallIndex: number;
  callStatus: CallStatus;
  callSeconds: number;
  visibleLines: CallLineSpec[];
  isAskingQuestion: boolean;
  engineState: VoiceEngineState;
  liveTranscript: string;
  onAskQuestion: () => void;
  onSubmitTypedQuestion: (question: string) => void;
  onResumeCall: () => void;
  onEndCall: () => void;
  onSkipToResults: () => void;
}

function formatCallTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function SimulatedCallsPanel({
  language,
  activeCallIndex,
  callStatus,
  callSeconds,
  visibleLines,
  isAskingQuestion,
  engineState,
  liveTranscript,
  onAskQuestion,
  onSubmitTypedQuestion,
  onResumeCall,
  onEndCall,
  onSkipToResults,
}: SimulatedCallsPanelProps) {
  const t = STRINGS[language];
  const [typedQuestion, setTypedQuestion] = useState('');

  const safeIdx = Math.min(Math.max(activeCallIndex, 0), CATERERS.length - 1);
  const activeCaterer = CATERERS[safeIdx];
  const catererName = language === 'te-IN' ? activeCaterer.nameTe : activeCaterer.name;

  const progressText =
    language === 'te-IN'
      ? `కాల్ ${safeIdx + 1} / ${CATERERS.length}`
      : `Call ${safeIdx + 1} of ${CATERERS.length}`;

  const statusText =
    callStatus === 'ringing'
      ? t.callRingingLabel
      : callStatus === 'connected'
        ? t.callConnectedLabel
        : t.callEndedLabel;

  const statusStyle =
    callStatus === 'ringing'
      ? 'bg-[#FDF3DC] text-[#9C5C00] border-[#E09100]'
      : callStatus === 'connected'
        ? 'bg-[#E9F7EF] text-[#1E6B3A] border-[#9AD3B0]'
        : 'bg-[#F4EDE1] text-[#63514D] border-[#D6C7B2]';

  const handleQuestionSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!typedQuestion.trim()) return;
    const q = typedQuestion.trim();
    setTypedQuestion('');
    onSubmitTypedQuestion(q);
  };

  return (
    <section className="space-y-4">
      {/* Always-visible large SIMULATED CALL banner */}
      <div
        role="region"
        aria-label={t.simulatedCallBanner}
        className="rounded-2xl bg-[#7A1C24] text-[#FBF7F0] px-4 py-3.5 sm:px-5 sm:py-4 text-center shadow-sm"
      >
        <p className="text-base sm:text-lg font-bold tracking-wide">{t.simulatedCallBanner}</p>
      </div>

      {/* Progress & Skip row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-sm sm:text-base font-bold text-[#241715] tabular-nums">
            {progressText}
          </span>
          <span aria-hidden="true" className="text-[#9B8983]">
            ·
          </span>
          <div className="flex items-center gap-1.5">
            {CATERERS.map((cat, idx) => (
              <span
                key={cat.id}
                className={`text-xs font-semibold px-2 py-0.5 rounded-md tabular-nums ${
                  idx === safeIdx
                    ? 'bg-[#7A1C24] text-[#FBF7F0]'
                    : idx < safeIdx
                      ? 'bg-[#E6DAC8] text-[#241715]'
                      : 'bg-[#F4EDE1] text-[#8A7772]'
                }`}
              >
                {cat.id}
              </span>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={onSkipToResults}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-[#FDF3DC] hover:bg-[#F7E5BA] border border-[#E09100] text-[#241715] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <SkipForward className="w-4 h-4 text-[#7A1C24]" aria-hidden="true" />
          <span>{t.skipToResultsBtn}</span>
        </button>
      </div>

      {/* Phone Call Interface Card */}
      <div className="rounded-3xl bg-[#FFFFFF] border-2 border-[#E2D5C1] overflow-hidden shadow-sm">
        {/* Call Header */}
        <div className="bg-[#241715] text-[#FBF7F0] px-5 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#7A1C24] border border-[#E09100] flex items-center justify-center shrink-0">
              {callStatus === 'ringing' ? (
                <Phone className="w-6 h-6 text-[#FBF7F0] animate-bounce" aria-hidden="true" />
              ) : callStatus === 'connected' ? (
                <PhoneCall className="w-6 h-6 text-[#E09100]" aria-hidden="true" />
              ) : (
                <PhoneOff className="w-6 h-6 text-[#D6C7B2]" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs text-[#E6DAC8] font-medium tabular-nums">
                {activeCaterer.dummyPhone}
              </p>
              <h2 className="text-lg sm:text-xl font-semibold text-[#FBF7F0] truncate">
                {catererName}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-center">
            <span
              className={`px-3 py-1 rounded-lg border text-xs font-semibold whitespace-nowrap ${statusStyle}`}
            >
              {statusText}
            </span>
            <span
              aria-label="Call timer"
              className="text-base font-bold font-mono tabular-nums text-[#FDF3DC] bg-[#3B2926] px-3 py-1 rounded-lg"
            >
              {formatCallTimer(callSeconds)}
            </span>
          </div>
        </div>

        {/* Live Chat Bubbles (one line at a time as spoken) */}
        <div className="p-5 bg-[#FBF7F0] min-h-[240px] max-h-[380px] overflow-y-auto space-y-3">
          {visibleLines.length === 0 ? (
            <div className="h-[180px] flex flex-col items-center justify-center text-center text-sm text-[#63514D] gap-2">
              <Phone className="w-6 h-6 text-[#7A1C24]" aria-hidden="true" />
              <p>
                {callStatus === 'ringing'
                  ? language === 'te-IN'
                    ? `${catererName} కు రింగ్ అవుతోంది...`
                    : `Calling ${catererName}...`
                  : t.callWaitingLabel}
              </p>
            </div>
          ) : (
            visibleLines.map((line) => {
              const isVedika = line.speaker === 'vedika';
              const isUser = line.speaker === 'user';
              return (
                <div
                  key={line.id}
                  className={`flex flex-col ${isVedika || isUser ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[11px] font-semibold text-[#63514D] mb-1 px-1">
                    {isUser
                      ? t.userSpeakerLabel
                      : isVedika
                        ? t.vedikaSpeakerLabel
                        : catererName}
                  </span>
                  <div
                    className={`max-w-[88%] sm:max-w-[80%] rounded-2xl px-4 py-2.5 text-sm sm:text-base leading-relaxed shadow-xs ${
                      isUser
                        ? 'bg-[#FDF3DC] text-[#241715] border border-[#E09100] rounded-br-sm'
                        : isVedika
                          ? 'bg-[#7A1C24] text-[#FBF7F0] rounded-br-sm'
                          : 'bg-[#FFFFFF] text-[#241715] border border-[#E2D5C1] rounded-bl-sm'
                    }`}
                  >
                    {line.text}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Active Ask-a-Question Listening Panel */}
        {isAskingQuestion && (
          <div className="px-5 py-4 bg-[#FDF3DC] border-t border-[#E09100] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#7A1C24]">
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span>
                  {engineState === 'listening'
                    ? t.askQuestionListening
                    : `${t.stateLabelPrefix}: ${engineState}`}
                </span>
              </div>
              <div className="flex items-center gap-2">
                {engineState === 'idle' && (
                  <button
                    type="button"
                    onClick={onAskQuestion}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#7A1C24] text-xs font-semibold text-[#FBF7F0] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.tapToSpeakBtn}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onResumeCall}
                  className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#FFFFFF] border border-[#D6C7B2] text-xs font-semibold text-[#241715] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-[#7A1C24]" aria-hidden="true" />
                  <span>{t.resumeCallBtn}</span>
                </button>
              </div>
            </div>

            {liveTranscript && (
              <p className="text-sm text-[#241715]">“{liveTranscript}”</p>
            )}

            <form onSubmit={handleQuestionSubmit} className="flex gap-2">
              <input
                type="text"
                value={typedQuestion}
                onChange={(e) => setTypedQuestion(e.target.value)}
                placeholder={
                  language === 'te-IN'
                    ? 'ప్రశ్న టైప్ చేయండి (ధర, మెనూ, అడ్వాన్స్...)'
                    : 'Type a question (price, menu, extras, advance...)'
                }
                className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-[#FFFFFF] border border-[#D6C7B2] text-sm text-[#241715] focus:outline-none focus:ring-2 focus:ring-[#7A1C24]"
              />
              <button
                type="submit"
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5C1219] text-[#FBF7F0] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>{t.fallbackSubmit}</span>
              </button>
            </form>
          </div>
        )}

        {/* Call Footer Controls */}
        <div className="px-5 py-4 bg-[#F4EDE1] border-t border-[#E2D5C1] flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onAskQuestion}
            disabled={callStatus === 'ended' || isAskingQuestion}
            className={`min-h-[48px] px-5 py-2.5 rounded-full font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-colors ${
              callStatus === 'ended' || isAskingQuestion
                ? 'bg-[#E6DAC8] text-[#8A7772] cursor-not-allowed'
                : 'bg-[#FFFFFF] hover:bg-[#FDF3DC] border border-[#7A1C24] text-[#7A1C24] cursor-pointer'
            }`}
          >
            <HelpCircle className="w-5 h-5" aria-hidden="true" />
            <span>{t.askQuestionBtn}</span>
          </button>

          <button
            type="button"
            onClick={onEndCall}
            disabled={callStatus === 'ended'}
            className={`min-h-[48px] px-7 py-2.5 rounded-full font-semibold text-sm sm:text-base inline-flex items-center gap-2 transition-colors ${
              callStatus === 'ended'
                ? 'bg-[#D6C7B2] text-[#63514D] cursor-not-allowed'
                : 'bg-[#B3261E] hover:bg-[#8E1D17] text-[#FFFFFF] cursor-pointer'
            }`}
          >
            <PhoneOff className="w-5 h-5" aria-hidden="true" />
            <span>{t.endCallBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
