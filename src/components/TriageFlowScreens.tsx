import {
  AlertOctagon,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Copy,
  PhoneCall,
  Printer,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import type { UIStrings } from '../config/languages';
import {
  copyTextToClipboard,
  formatDoctorSummaryText,
  shareSummaryText,
} from '../services/summaryExport';
import type {
  AnswerValue,
  FollowUpAnswer,
  FollowUpQuestion,
  PatientInfo,
  TriageDecision,
} from '../types/triage';
import { MicrophoneButton } from './MicrophoneButton';

/* Stage 2: Free Symptom Description + Duration + Spoken Confirmation */
interface SymptomStageProps {
  strings: UIStrings;
  symptomText: string;
  symptomDuration: string;
  hasCapturedVoice: boolean;
  onChangeSymptomText: (value: string) => void;
  onChangeSymptomDuration: (value: string) => void;
  isListening: boolean;
  isSpeechSupported: boolean;
  speechError: string | null;
  speechFailureCount: number;
  onToggleListening: () => void;
  onReRecord: () => void;
  onSpeakPrompt: (text: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function SymptomDescriptionScreen({
  strings,
  symptomText,
  symptomDuration,
  hasCapturedVoice,
  onChangeSymptomText,
  onChangeSymptomDuration,
  isListening,
  isSpeechSupported,
  speechError,
  speechFailureCount,
  onToggleListening,
  onReRecord,
  onSpeakPrompt,
  onBack,
  onNext,
}: SymptomStageProps) {
  const canContinue = symptomText.trim().length > 0;
  const durationPresets = [
    strings.symptomStage.durationOptions.today,
    strings.symptomStage.durationOptions.fewDays,
    strings.symptomStage.durationOptions.oneWeekPlus,
    strings.symptomStage.durationOptions.unknown,
  ];

  return (
    <section className="rounded-3xl border border-[#D7E6DD] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073D27]">
            {strings.symptomStage.title}
          </h1>
          <p className="mt-1 text-sm text-[#425B4E]">
            {strings.symptomStage.instruction}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            onSpeakPrompt(
              `${strings.symptomStage.title} ${strings.symptomStage.instruction}`
            )
          }
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-3 py-2 text-xs font-bold text-[#073D27]"
        >
          <Volume2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.replayButton}
        </button>
      </div>

      <div className="mt-6 flex flex-col items-center rounded-2xl bg-[#F4F8F5] px-4 py-5">
        <MicrophoneButton
          isListening={isListening}
          isSupported={isSpeechSupported}
          onClick={onToggleListening}
          idleLabel={strings.symptomStage.tapToSpeak}
          listeningLabel={strings.symptomStage.listeningNow}
          size="md"
        />
        <p className="mt-2 text-xs font-medium text-[#425B4E]">
          {strings.symptomStage.maxDurationNote}
        </p>
      </div>

      {speechError && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
        >
          <span>{speechError}</span>
          {isSpeechSupported && (
            <button
              type="button"
              onClick={onToggleListening}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#991B1B]"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              {strings.retryMicButton}
            </button>
          )}
        </div>
      )}

      {speechFailureCount >= 2 && (
        <p className="mt-3 rounded-xl bg-[#FEF3C7] px-4 py-2 text-xs font-semibold text-[#92400E]">
          {strings.speechErrors.fallbackActivatedNotice}
        </p>
      )}

      {hasCapturedVoice && canContinue && !isListening && (
        <div className="mt-4 rounded-2xl border border-[#86EFAC] bg-[#F0FDF4] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase text-[#0B5D3B]">
              {strings.symptomStage.heardPrefix}
            </p>
            <button
              type="button"
              onClick={() =>
                onSpeakPrompt(
                  `${strings.symptomStage.heardPrefix} ${symptomText}. ${strings.symptomStage.confirmPrompt}`
                )
              }
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-[#073D27] shadow-2xs"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#0B5D3B]" aria-hidden="true" />
              {strings.replayButton}
            </button>
          </div>
          <p className="mt-1.5 text-base font-bold text-[#0E2419]">{symptomText}</p>
          <p className="mt-2 text-xs font-semibold text-[#425B4E]">
            {strings.symptomStage.confirmPrompt}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onNext}
              className="rounded-xl bg-[#0B5D3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#073D27]"
            >
              {strings.symptomStage.confirmButton}
            </button>
            <button
              type="button"
              onClick={onReRecord}
              className="inline-flex items-center gap-1 rounded-xl border border-[#C2D9CC] bg-white px-3 py-2 text-xs font-bold text-[#073D27]"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              {strings.symptomStage.reRecordButton}
            </button>
          </div>
        </div>
      )}

      <div className="mt-5">
        <textarea
          rows={3}
          value={symptomText}
          onChange={(e) => onChangeSymptomText(e.target.value)}
          placeholder={strings.symptomStage.placeholder}
          aria-label={strings.symptomStage.title}
          className="w-full rounded-2xl border border-[#C2D9CC] bg-[#F4F8F5] p-4 text-base text-[#0E2419] placeholder:text-[#6B8577]"
        />
        {!canContinue && (
          <p className="mt-1.5 text-xs font-medium text-[#425B4E]">
            {strings.symptomStage.emptyWarning}
          </p>
        )}
      </div>

      <div className="mt-5">
        <label
          htmlFor="symptom-duration"
          className="block text-sm font-bold text-[#073D27]"
        >
          {strings.symptomStage.durationLabel}
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {durationPresets.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onChangeSymptomDuration(preset)}
              className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                symptomDuration === preset
                  ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                  : 'border-[#C2D9CC] bg-[#F4F8F5] text-[#073D27]'
              }`}
            >
              {preset}
            </button>
          ))}
        </div>
        <input
          id="symptom-duration"
          type="text"
          value={symptomDuration}
          onChange={(e) => onChangeSymptomDuration(e.target.value)}
          placeholder={strings.symptomStage.durationPlaceholder}
          className="mt-2.5 w-full rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-4 py-2.5 text-sm text-[#0E2419]"
        />
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-[#C2D9CC] bg-white px-4 py-3 text-sm font-bold text-[#073D27] hover:bg-[#F4F8F5]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {strings.backButton}
        </button>
        <button
          type="button"
          disabled={!canContinue}
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#073D27] disabled:cursor-not-allowed disabled:bg-[#93ADA0]"
        >
          {strings.continueButton}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/* Stage 3: Patient Identification & Age (Voice + Fallback) */
interface PatientStageProps {
  strings: UIStrings;
  patientInfo: PatientInfo;
  onChangePatientInfo: (info: PatientInfo) => void;
  isListening: boolean;
  isSpeechSupported: boolean;
  speechError: string | null;
  speechFailureCount: number;
  onToggleVoicePatient: () => void;
  onSpeakPrompt: (text: string) => void;
  onBack: () => void;
  onNext: () => void;
}

export function PatientInfoScreen({
  strings,
  patientInfo,
  onChangePatientInfo,
  isListening,
  isSpeechSupported,
  speechError,
  speechFailureCount,
  onToggleVoicePatient,
  onSpeakPrompt,
  onBack,
  onNext,
}: PatientStageProps) {
  const ageGroups: Array<{ value: PatientInfo['ageGroup']; label: string }> = [
    { value: 'under_5', label: strings.patientStage.ageUnder5 },
    { value: '5_to_64', label: strings.patientStage.age5to64 },
    { value: '65_plus', label: strings.patientStage.age65Plus },
    { value: 'unknown', label: strings.patientStage.ageUnknown },
  ];

  const answerOptions: Array<{ value: AnswerValue; label: string }> = [
    { value: 'yes', label: strings.patientStage.yes },
    { value: 'no', label: strings.patientStage.no },
    { value: 'unsure', label: strings.patientStage.unknown },
  ];

  return (
    <section className="rounded-3xl border border-[#D7E6DD] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073D27]">
            {strings.patientStage.title}
          </h1>
          <p className="mt-1 text-sm text-[#425B4E]">
            {strings.patientStage.instruction}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSpeakPrompt(strings.patientStage.spokenPrompt)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-3 py-2 text-xs font-bold text-[#073D27]"
        >
          <Volume2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.replayButton}
        </button>
      </div>

      <div className="mt-5 flex flex-col items-center rounded-2xl bg-[#F4F8F5] px-4 py-4">
        <MicrophoneButton
          isListening={isListening}
          isSupported={isSpeechSupported}
          onClick={onToggleVoicePatient}
          idleLabel={strings.symptomStage.tapToSpeak}
          listeningLabel={strings.symptomStage.listeningNow}
          size="md"
        />
        <p className="mt-2 text-center text-xs font-medium text-[#425B4E]">
          {strings.patientStage.voiceHint}
        </p>
      </div>

      {speechError && (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
        >
          <span>{speechError}</span>
          {isSpeechSupported && (
            <button
              type="button"
              onClick={onToggleVoicePatient}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#991B1B]"
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              {strings.retryMicButton}
            </button>
          )}
        </div>
      )}

      {speechFailureCount >= 2 && (
        <p className="mt-3 rounded-xl bg-[#FEF3C7] px-4 py-2 text-xs font-semibold text-[#92400E]">
          {strings.speechErrors.fallbackActivatedNotice}
        </p>
      )}

      <div className="mt-6 space-y-5">
        <div>
          <label
            htmlFor="patient-relation"
            className="block text-sm font-bold text-[#073D27]"
          >
            {strings.patientStage.relationLabel}
          </label>
          <input
            id="patient-relation"
            type="text"
            value={patientInfo.nameOrRelation}
            onChange={(e) =>
              onChangePatientInfo({ ...patientInfo, nameOrRelation: e.target.value })
            }
            placeholder={strings.patientStage.relationPlaceholder}
            className="mt-1.5 w-full rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-4 py-3 text-base text-[#0E2419]"
          />
        </div>

        <div>
          <label
            htmlFor="patient-age"
            className="block text-sm font-bold text-[#073D27]"
          >
            {strings.patientStage.ageLabel}
          </label>
          <input
            id="patient-age"
            type="number"
            min={0}
            max={120}
            value={patientInfo.ageYears ?? ''}
            onChange={(e) => {
              const raw = e.target.value;
              const num = raw === '' ? null : Number(raw);
              let ageGroup = patientInfo.ageGroup;
              if (num !== null && !Number.isNaN(num)) {
                ageGroup = num < 5 ? 'under_5' : num >= 65 ? '65_plus' : '5_to_64';
              }
              onChangePatientInfo({ ...patientInfo, ageYears: num, ageGroup });
            }}
            placeholder={strings.patientStage.agePlaceholder}
            className="mt-1.5 w-full rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-4 py-3 text-base text-[#0E2419]"
          />
        </div>

        <div>
          <span className="block text-sm font-bold text-[#073D27]">
            {strings.patientStage.ageGroupLabel}
          </span>
          <div className="mt-2 grid grid-cols-2 gap-2.5">
            {ageGroups.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  onChangePatientInfo({ ...patientInfo, ageGroup: opt.value })
                }
                className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${
                  patientInfo.ageGroup === opt.value
                    ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                    : 'border-[#C2D9CC] bg-[#F4F8F5] text-[#073D27] hover:border-[#0B5D3B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-sm font-bold text-[#073D27]">
            {strings.patientStage.pregnantLabel}
          </span>
          <div className="mt-2 grid grid-cols-3 gap-2.5">
            {answerOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() =>
                  onChangePatientInfo({
                    ...patientInfo,
                    pregnantOrPostpartum: opt.value,
                  })
                }
                className={`rounded-xl border px-3 py-3 text-sm font-bold transition ${
                  patientInfo.pregnantOrPostpartum === opt.value
                    ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                    : 'border-[#C2D9CC] bg-[#F4F8F5] text-[#073D27] hover:border-[#0B5D3B]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-7 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-[#C2D9CC] bg-white px-4 py-3 text-sm font-bold text-[#073D27] hover:bg-[#F4F8F5]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {strings.backButton}
        </button>
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 py-3 text-sm font-bold text-white hover:bg-[#073D27]"
        >
          {strings.continueButton}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/* Stage 4: Follow-Up Questions (One at a Time, Voice + YES/NO/UNKNOWN) */
interface FollowUpStageProps {
  strings: UIStrings;
  questions: FollowUpQuestion[];
  currentIndex: number;
  answers: FollowUpAnswer[];
  isListening: boolean;
  isSpeechSupported: boolean;
  speechError: string | null;
  speechFailureCount: number;
  onToggleVoiceAnswer: (question: FollowUpQuestion) => void;
  onSelectAnswer: (question: FollowUpQuestion, answer: AnswerValue) => void;
  onSpeakPrompt: (text: string) => void;
  onPrevQuestion: () => void;
}

export function FollowUpScreen({
  strings,
  questions,
  currentIndex,
  answers,
  isListening,
  isSpeechSupported,
  speechError,
  speechFailureCount,
  onToggleVoiceAnswer,
  onSelectAnswer,
  onSpeakPrompt,
  onPrevQuestion,
}: FollowUpStageProps) {
  const question = questions[currentIndex] ?? questions[0];
  const currentAnswer = answers.find((a) => a.questionId === question.id)?.answer;

  const options: Array<{ value: AnswerValue; label: string }> = [
    { value: 'yes', label: strings.followUpStage.yes },
    { value: 'no', label: strings.followUpStage.no },
    { value: 'unsure', label: strings.followUpStage.unknown },
  ];

  const progressText = strings.followUpStage.questionProgress
    .replace('{current}', String(currentIndex + 1))
    .replace('{total}', String(questions.length));

  return (
    <section className="rounded-3xl border border-[#D7E6DD] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-[#073D27]">
          {strings.followUpStage.title}
        </h1>
        <span className="rounded-full bg-[#E2F2EA] px-3 py-1 text-xs font-bold text-[#0B5D3B]">
          {progressText}
        </span>
      </div>
      <p className="mt-1 text-sm text-[#425B4E]">
        {strings.followUpStage.instruction}
      </p>

      <div className="mt-5 rounded-2xl border border-[#D7E6DD] bg-[#F4F8F5] p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-lg font-extrabold leading-snug text-[#0E2419] sm:text-xl">
            {question.prompt}
          </p>
          <button
            type="button"
            onClick={() => onSpeakPrompt(question.prompt)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-white px-3 py-2 text-xs font-bold text-[#073D27]"
          >
            <Volume2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
            {strings.replayButton}
          </button>
        </div>

        <div className="mt-5 flex flex-col items-center rounded-xl bg-white px-4 py-4">
          <MicrophoneButton
            isListening={isListening}
            isSupported={isSpeechSupported}
            onClick={() => onToggleVoiceAnswer(question)}
            idleLabel={strings.symptomStage.tapToSpeak}
            listeningLabel={strings.symptomStage.listeningNow}
            size="md"
          />
          <p className="mt-2 text-center text-xs font-medium text-[#425B4E]">
            {strings.followUpStage.voiceAnswerHint}
          </p>
        </div>

        {speechError && (
          <div
            role="alert"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FEE2E2] px-4 py-3 text-sm font-medium text-[#991B1B]"
          >
            <span>{speechError}</span>
            {isSpeechSupported && (
              <button
                type="button"
                onClick={() => onToggleVoiceAnswer(question)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-[#991B1B]"
              >
                <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                {strings.retryMicButton}
              </button>
            )}
          </div>
        )}

        {speechFailureCount >= 2 && (
          <p className="mt-3 rounded-xl bg-[#FEF3C7] px-4 py-2 text-xs font-semibold text-[#92400E]">
            {strings.speechErrors.fallbackActivatedNotice}
          </p>
        )}

        <div className="mt-5 grid grid-cols-3 gap-3">
          {options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => onSelectAnswer(question, opt.value)}
              className={`rounded-xl border-2 py-3.5 text-base font-extrabold transition ${
                currentAnswer === opt.value
                  ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                  : 'border-[#C2D9CC] bg-white text-[#073D27] hover:border-[#0B5D3B]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrevQuestion}
          className="inline-flex items-center gap-2 rounded-xl border border-[#C2D9CC] bg-white px-4 py-3 text-sm font-bold text-[#073D27] hover:bg-[#F4F8F5]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {strings.backButton}
        </button>
      </div>
    </section>
  );
}

/* Stage 5: Triage Outcome */
interface OutcomeStageProps {
  strings: UIStrings;
  decision: TriageDecision;
  onSpeakPrompt: (text: string) => void;
  onBack: () => void;
  onViewSummary: () => void;
}

export function TriageOutcomeScreen({
  strings,
  decision,
  onSpeakPrompt,
  onBack,
  onViewSummary,
}: OutcomeStageProps) {
  const theme = {
    green: {
      container: 'border-[#86EFAC] bg-[#F0FDF4]',
      badge: 'bg-[#0B5D3B] text-white',
      title: strings.outcomeStage.greenTitle,
      Icon: CheckCircle2,
    },
    yellow: {
      container: 'border-[#FCD34D] bg-[#FFFBEB]',
      badge: 'bg-[#B45309] text-white',
      title: strings.outcomeStage.yellowTitle,
      Icon: AlertTriangle,
    },
    red: {
      container: 'border-[#FCA5A5] bg-[#FEF2F2]',
      badge: 'bg-[#B42318] text-white',
      title: strings.outcomeStage.redTitle,
      Icon: AlertOctagon,
    },
  }[decision.level];

  const Icon = theme.Icon;

  return (
    <section className="rounded-3xl border border-[#D7E6DD] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-extrabold text-[#073D27] sm:text-2xl">
          {strings.outcomeStage.title}
        </h1>
        <button
          type="button"
          onClick={() => onSpeakPrompt(`${theme.title}. ${decision.recommendedAction}`)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-3 py-2 text-xs font-bold text-[#073D27]"
        >
          <Volume2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.replayButton}
        </button>
      </div>

      <div className={`mt-5 rounded-2xl border-2 p-5 ${theme.container}`}>
        <div className="flex items-start gap-3">
          <span className={`rounded-xl p-2.5 ${theme.badge}`}>
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-[#0E2419] sm:text-xl">
              {theme.title}
            </h2>
            <p className="mt-2 text-base font-medium leading-relaxed text-[#0E2419]">
              {decision.recommendedAction}
            </p>
          </div>
        </div>

        {decision.level === 'red' && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-white/85 px-4 py-3 text-sm font-bold text-[#991B1B]">
            <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{strings.outcomeStage.emergencyCallHint}</span>
          </div>
        )}
      </div>

      <div className="mt-5 rounded-2xl border border-[#D7E6DD] bg-[#F4F8F5] p-4">
        <h3 className="text-sm font-bold text-[#073D27]">
          {strings.outcomeStage.reasonsTitle}
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[#425B4E]">
          {decision.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>

      <div className="mt-7 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-xl border border-[#C2D9CC] bg-white px-4 py-3 text-sm font-bold text-[#073D27] hover:bg-[#F4F8F5]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {strings.backButton}
        </button>
        <button
          type="button"
          onClick={onViewSummary}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 py-3 text-sm font-bold text-white hover:bg-[#073D27]"
        >
          {strings.outcomeStage.viewSummaryButton}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/* Stage 6: Doctor Summary */
interface SummaryStageProps {
  strings: UIStrings;
  patientInfo: PatientInfo;
  symptomText: string;
  symptomDuration: string;
  questions: FollowUpQuestion[];
  answers: FollowUpAnswer[];
  decision: TriageDecision;
  assessedAt: string;
  isSaved: boolean;
  onReplaySummary: () => void;
  onSaveSummary: () => void;
  onFinish: () => void;
}

export function DoctorSummaryScreen({
  strings,
  patientInfo,
  symptomText,
  symptomDuration,
  questions,
  answers,
  decision,
  assessedAt,
  isSaved,
  onReplaySummary,
  onSaveSummary,
  onFinish,
}: SummaryStageProps) {
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const answerLabel = (val: AnswerValue) => {
    if (val === 'yes') return strings.followUpStage.yes;
    if (val === 'no') return strings.followUpStage.no;
    return strings.followUpStage.unknown;
  };

  const outcomeTitle =
    decision.level === 'red'
      ? strings.outcomeStage.redTitle
      : decision.level === 'yellow'
        ? strings.outcomeStage.yellowTitle
        : strings.outcomeStage.greenTitle;

  const formattedDateTime = new Date(assessedAt).toLocaleString();

  const buildPlainText = () =>
    formatDoctorSummaryText({
      strings,
      patientInfo,
      symptomText,
      symptomDuration,
      questions,
      answers,
      decision,
      assessedAt,
    });

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(buildPlainText());
    setExportStatus(
      ok
        ? strings.summaryStage.copiedConfirmation
        : strings.summaryStage.copyFailedNotice
    );
  };

  const handleShare = async () => {
    const result = await shareSummaryText(
      strings.summaryStage.title,
      buildPlainText()
    );
    if (result === 'copied') {
      setExportStatus(strings.summaryStage.shareUnavailableNotice);
    } else if (result === 'failed') {
      setExportStatus(strings.summaryStage.copyFailedNotice);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print();
    }
  };

  return (
    <section className="rounded-3xl border border-[#D7E6DD] bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#073D27]">
            {strings.summaryStage.title}
          </h1>
          <p className="mt-1 text-sm text-[#425B4E]">
            {strings.summaryStage.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onReplaySummary}
          className="no-print inline-flex items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-3 py-2 text-xs font-bold text-[#073D27]"
        >
          <Volume2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.summaryStage.replaySummaryButton}
        </button>
      </div>

      <div className="mt-5 space-y-4 rounded-2xl border border-[#D7E6DD] bg-[#F4F8F5] p-5 text-sm">
        <div>
          <span className="font-bold text-[#073D27]">
            {strings.summaryStage.dateTimeLabel}:{' '}
          </span>
          <span className="text-[#0E2419]">{formattedDateTime}</span>
        </div>
        <div>
          <span className="font-bold text-[#073D27]">
            {strings.summaryStage.patientLabel}:{' '}
          </span>
          <span className="text-[#0E2419]">
            {patientInfo.nameOrRelation || strings.summaryStage.notProvided}
          </span>
        </div>
        <div>
          <span className="font-bold text-[#073D27]">
            {strings.summaryStage.ageLabel}:{' '}
          </span>
          <span className="text-[#0E2419]">
            {patientInfo.ageYears !== null
              ? `${patientInfo.ageYears} (${patientInfo.ageGroup})`
              : patientInfo.ageGroup}
          </span>
        </div>
        <div>
          <span className="font-bold text-[#073D27]">
            {strings.summaryStage.symptomsLabel}:{' '}
          </span>
          <p className="mt-1 rounded-xl bg-white p-3 text-[#0E2419]">
            {symptomText}
          </p>
        </div>
        <div>
          <span className="font-bold text-[#073D27]">
            {strings.summaryStage.durationLabel}:{' '}
          </span>
          <span className="text-[#0E2419]">
            {symptomDuration || strings.summaryStage.notProvided}
          </span>
        </div>
        <div>
          <span className="font-bold text-[#073D27]">
            {strings.summaryStage.answersLabel}:
          </span>
          <ul className="mt-1.5 space-y-1 text-[#425B4E]">
            {answers.map((a) => {
              const localizedPrompt =
                questions.find((q) => q.id === a.questionId)?.prompt ??
                a.questionText;
              return (
                <li key={a.questionId}>
                  • {localizedPrompt}:{' '}
                  <strong className="text-[#0E2419]">
                    {answerLabel(a.answer)}
                  </strong>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <span className="font-bold text-[#073D27]">
            {strings.summaryStage.triageLabel}:{' '}
          </span>
          <span className="font-extrabold text-[#0E2419]">{outcomeTitle}</span>
        </div>
        <div className="rounded-xl border border-[#FCD34D] bg-[#FFFBEB] p-3 text-xs font-semibold text-[#92400E]">
          <span className="font-bold">{strings.summaryStage.disclaimerLabel}: </span>
          {strings.mandatoryDisclaimer}
        </div>
      </div>

      {exportStatus && (
        <p
          role="status"
          className="no-print mt-3 rounded-xl bg-[#E2F2EA] px-4 py-2 text-xs font-bold text-[#073D27]"
        >
          {exportStatus}
        </p>
      )}

      <div className="no-print mt-5 flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-4 py-2.5 text-xs font-bold text-[#073D27] hover:border-[#0B5D3B]"
        >
          <Copy className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.summaryStage.copyButton}
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-4 py-2.5 text-xs font-bold text-[#073D27] hover:border-[#0B5D3B]"
        >
          <Printer className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.summaryStage.printButton}
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-4 py-2.5 text-xs font-bold text-[#073D27] hover:border-[#0B5D3B]"
        >
          <Share2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.summaryStage.shareButton}
        </button>
      </div>

      <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onSaveSummary}
          disabled={isSaved}
          className="inline-flex items-center gap-2 rounded-xl border border-[#0B5D3B] bg-white px-5 py-3 text-sm font-bold text-[#0B5D3B] hover:bg-[#E2F2EA] disabled:border-[#86EFAC] disabled:bg-[#F0FDF4]"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {isSaved
            ? strings.summaryStage.savedConfirmation
            : strings.summaryStage.saveButton}
        </button>

        <button
          type="button"
          onClick={onFinish}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 py-3 text-sm font-bold text-white hover:bg-[#073D27]"
        >
          {strings.summaryStage.finishButton}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

/* Stage 7: Closing Disclaimer */
interface ClosingStageProps {
  strings: UIStrings;
  onReplayDisclaimer: () => void;
  onResetHome: () => void;
}

export function ClosingDisclaimerScreen({
  strings,
  onReplayDisclaimer,
  onResetHome,
}: ClosingStageProps) {
  return (
    <section className="rounded-3xl border border-[#D7E6DD] bg-white p-6 text-center shadow-sm sm:p-8">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E2F2EA] text-[#0B5D3B]">
        <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
      </div>
      <h1 className="mt-4 text-2xl font-extrabold text-[#073D27]">
        {strings.closingStage.title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-base leading-relaxed text-[#425B4E]">
        {strings.closingStage.body}
      </p>
      <p className="mx-auto mt-4 max-w-lg rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] p-4 text-sm font-semibold text-[#92400E]">
        {strings.mandatoryDisclaimer}
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onReplayDisclaimer}
          className="inline-flex items-center gap-2 rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] px-5 py-3 text-sm font-bold text-[#073D27]"
        >
          <Volume2 className="h-4 w-4 text-[#0B5D3B]" aria-hidden="true" />
          {strings.closingStage.replayDisclaimerButton}
        </button>
        <button
          type="button"
          onClick={onResetHome}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0B5D3B] px-6 py-3 text-sm font-bold text-white hover:bg-[#073D27]"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {strings.closingStage.newCheckButton}
        </button>
      </div>
    </section>
  );
}
