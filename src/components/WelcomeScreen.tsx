import {
  AlertTriangle,
  History,
  Keyboard,
  MessageSquareHeart,
  RotateCw,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SUPPORTED_LANGUAGES, type UIStrings } from '../config/languages';
import type { ConsultationMode, LanguageCode } from '../types/triage';
import { MicrophoneButton } from './MicrophoneButton';

interface WelcomeScreenProps {
  language: LanguageCode;
  consultationMode: ConsultationMode;
  onChangeMode: (mode: ConsultationMode) => void;
  strings: UIStrings;
  isListening: boolean;
  isSpeechSupported: boolean;
  isSpeaking: boolean;
  isTTSSupported: boolean;
  speechError: string | null;
  speechFailureCount: number;
  savedCount: number;
  onStartVoiceTriage: () => void;
  onStartTextTriage: () => void;
  onSpeakWelcome: () => void;
  onOpenSaved: () => void;
}

export function WelcomeScreen({
  language,
  consultationMode,
  onChangeMode,
  strings,
  isListening,
  isSpeechSupported,
  isSpeaking,
  isTTSSupported,
  speechError,
  speechFailureCount,
  savedCount,
  onStartVoiceTriage,
  onStartTextTriage,
  onSpeakWelcome,
  onOpenSaved,
}: WelcomeScreenProps) {
  const langConfig = SUPPORTED_LANGUAGES[language];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#D7E6DD] bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E2F2EA] px-3.5 py-1 text-xs font-bold text-[#0B5D3B]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {strings.welcomeBadge}
          </span>

          {isTTSSupported && (
            <button
              type="button"
              onClick={onSpeakWelcome}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-3 py-1.5 text-xs font-bold text-[#073D27] transition hover:border-[#0B5D3B]"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-4 w-4 text-[#B42318]" aria-hidden="true" />
                  {strings.stopSpeakingButton}
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
                  {strings.replayButton}
                </>
              )}
            </button>
          )}
        </div>

        <div className="mt-5 text-center">
          <p className="inline-block rounded-2xl bg-[#E2F2EA] px-4 py-2 text-sm font-bold text-[#073D27] sm:text-base">
            “{strings.welcomeSpokenGreeting}”
          </p>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#073D27] sm:text-4xl">
            {strings.welcomeHeadline}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[#425B4E] sm:text-lg">
            {strings.welcomeSubtext}
          </p>
        </div>

        {/* Consultation Mode Selector (Patient Mode default vs ASHA/ANM Assisted Mode) */}
        <div className="mt-6">
          <span className="block text-center text-xs font-bold uppercase tracking-wide text-[#425B4E]">
            {strings.ashaMode.modeSelectorLabel}
          </span>
          <div
            role="group"
            aria-label={strings.ashaMode.modeSelectorLabel}
            className="mt-2 grid gap-2.5 sm:grid-cols-2"
          >
            <button
              type="button"
              aria-pressed={consultationMode === 'patient'}
              onClick={() => onChangeMode('patient')}
              className={`rounded-2xl border p-3.5 text-left transition ${
                consultationMode === 'patient'
                  ? 'border-[#0B5D3B] bg-[#E2F2EA] text-[#073D27]'
                  : 'border-[#D7E6DD] bg-[#F4F8F5] text-[#425B4E] hover:border-[#0B5D3B]'
              }`}
            >
              <span className="block text-sm font-extrabold">
                {strings.ashaMode.patientModeLabel}
              </span>
              <span className="mt-0.5 block text-xs">
                {strings.ashaMode.patientModeDesc}
              </span>
            </button>
            <button
              type="button"
              aria-pressed={consultationMode === 'asha_anm'}
              onClick={() => onChangeMode('asha_anm')}
              className={`rounded-2xl border p-3.5 text-left transition ${
                consultationMode === 'asha_anm'
                  ? 'border-[#0B5D3B] bg-[#E2F2EA] text-[#073D27]'
                  : 'border-[#D7E6DD] bg-[#F4F8F5] text-[#425B4E] hover:border-[#0B5D3B]'
              }`}
            >
              <span className="block text-sm font-extrabold">
                {strings.ashaMode.ashaModeLabel}
              </span>
              <span className="mt-0.5 block text-xs">
                {strings.ashaMode.ashaModeDesc}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl bg-[#F4F8F5] px-4 py-7">
          <MicrophoneButton
            isListening={isListening}
            isSupported={isSpeechSupported}
            onClick={onStartVoiceTriage}
            idleLabel={strings.micStartButton}
            listeningLabel={strings.micListeningLabel}
            size="lg"
          />

          {!isSpeechSupported && (
            <p className="mt-3 max-w-md text-center text-sm font-medium text-[#92400E]">
              {strings.micUnsupportedHint}
            </p>
          )}

          {speechError && (
            <div
              role="alert"
              className="mt-4 flex max-w-md flex-col items-center gap-2 rounded-xl bg-[#FEE2E2] px-4 py-3 text-center text-sm font-medium text-[#991B1B]"
            >
              <p>{speechError}</p>
              {isSpeechSupported && (
                <button
                  type="button"
                  onClick={onStartVoiceTriage}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#991B1B] shadow-2xs"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  {strings.retryMicButton}
                </button>
              )}
            </div>
          )}

          {speechFailureCount >= 2 && (
            <p className="mt-3 max-w-md rounded-xl bg-[#FEF3C7] px-4 py-2 text-center text-xs font-semibold text-[#92400E]">
              {strings.speechErrors.fallbackActivatedNotice}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onStartTextTriage}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0B5D3B] bg-white px-5 py-3 text-sm font-bold text-[#0B5D3B] transition hover:bg-[#E2F2EA]"
            >
              <Keyboard className="h-4 w-4" aria-hidden="true" />
              {strings.orTypeInstead}
            </button>

            {savedCount > 0 && (
              <button
                type="button"
                onClick={onOpenSaved}
                className="inline-flex items-center gap-2 rounded-xl border border-[#C2D9CC] bg-white px-4 py-3 text-sm font-semibold text-[#073D27] transition hover:bg-[#E2F2EA]"
              >
                <History className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
                {strings.savedSummariesButton} ({savedCount})
              </button>
            )}
          </div>
        </div>

        <p className="mt-4 text-center text-xs leading-relaxed text-[#425B4E]">
          <span className="font-semibold text-[#073D27]">
            {langConfig.nativeName} ({langConfig.speechRecognitionLang}):
          </span>{' '}
          {strings.browserSpeechSupportNote}
        </p>
      </section>

      <section aria-labelledby="how-it-works-heading">
        <h2
          id="how-it-works-heading"
          className="mb-3 flex items-center gap-2 text-lg font-bold text-[#073D27]"
        >
          <MessageSquareHeart className="h-5 w-5 text-[#0B5D3B]" aria-hidden="true" />
          {strings.howItWorksTitle}
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {strings.howItWorksSteps.map((step) => (
            <div
              key={step.title}
              className="rounded-2xl border border-[#D7E6DD] bg-white p-5 shadow-2xs"
            >
              <h3 className="text-base font-bold text-[#0B5D3B]">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#425B4E]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        aria-label={strings.emergencyDisclaimerTitle}
        className="rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-5"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle
            className="mt-0.5 h-6 w-6 shrink-0 text-[#B45309]"
            aria-hidden="true"
          />
          <div>
            <h2 className="text-base font-bold text-[#78350F]">
              {strings.emergencyDisclaimerTitle}
            </h2>
            <p className="mt-1 text-sm font-medium leading-relaxed text-[#92400E]">
              {strings.mandatoryDisclaimer}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
