import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Mic,
  PhoneCall,
  Square,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { SUPPORTED_LANGUAGES, type UIStrings } from '../config/languages';
import {
  evaluateReassessment,
  type ReassessmentEvaluation,
} from '../services/reassessmentEngine';
import { speechRecognitionService } from '../services/speechRecognition';
import {
  buildFollowUpQuestions,
  shouldAskPregnancyQuestion,
} from '../services/triageEngine';
import type {
  AnswerValue,
  FollowUpAnswer,
  LanguageCode,
  ReassessmentRecord,
  SavedSummary,
  SymptomTrend,
} from '../types/triage';

interface ReassessmentPanelProps {
  summary: SavedSummary;
  language: LanguageCode;
  strings: UIStrings;
  onSaveReassessment: (summaryId: string, record: ReassessmentRecord) => void;
  onClose: () => void;
}

export function ReassessmentPanel({
  summary,
  language,
  strings,
  onSaveReassessment,
  onClose,
}: ReassessmentPanelProps) {
  const [trend, setTrend] = useState<SymptomTrend>('unchanged');
  const [newSymptoms, setNewSymptoms] = useState('');
  const [consultedDoctor, setConsultedDoctor] = useState<AnswerValue>('no');
  const [criticalAnswers, setCriticalAnswers] = useState<
    Record<string, AnswerValue>
  >({});
  const [pregnancyWarning, setPregnancyWarning] =
    useState<AnswerValue>('no');
  const [evaluation, setEvaluation] = useState<ReassessmentEvaluation | null>(
    null
  );
  const [isListening, setIsListening] = useState(false);

  const isSpeechSupported = speechRecognitionService.isSupported();
  const langConfig = SUPPORTED_LANGUAGES[language];

  const criticalQuestions = buildFollowUpQuestions(strings).filter(
    (q) => q.isCriticalRedFlag
  );

  const showPregnancyWarning =
    shouldAskPregnancyQuestion(summary.patientInfo.sexAssignedAtBirth) &&
    summary.patientInfo.pregnantOrPostpartum === 'yes';

  const handleToggleMic = () => {
    if (isListening) {
      speechRecognitionService.stop();
      setIsListening(false);
      return;
    }
    const started = speechRecognitionService.start(
      langConfig.speechRecognitionLang,
      {
        maxDurationMs: 30_000,
        onFinalResult: (text) => {
          setNewSymptoms((prev) =>
            prev ? `${prev.trim()} ${text}`.trim() : text
          );
        },
        onEnd: () => setIsListening(false),
        onError: () => setIsListening(false),
      }
    );
    setIsListening(started);
  };

  const handleSubmit = () => {
    const formattedCritical: FollowUpAnswer[] = criticalQuestions
      .filter((q) => criticalAnswers[q.id] !== undefined)
      .map((q) => ({
        questionId: q.id,
        questionText: q.prompt,
        answer: criticalAnswers[q.id],
        isCriticalRedFlag: true,
      }));

    const result = evaluateReassessment(
      summary,
      {
        trend,
        newSymptoms,
        consultedDoctor,
        criticalAnswers: formattedCritical,
        pregnancyWarning: showPregnancyWarning ? pregnancyWarning : null,
      },
      strings
    );
    onSaveReassessment(summary.id, result.record);
    setEvaluation(result);
  };

  const trendOptions: Array<{ value: SymptomTrend; label: string }> = [
    { value: 'improved', label: strings.reassessment.trendImproved },
    { value: 'unchanged', label: strings.reassessment.trendUnchanged },
    { value: 'worsened', label: strings.reassessment.trendWorsened },
  ];

  const ynOptions: Array<{ value: AnswerValue; label: string }> = [
    { value: 'yes', label: strings.followUpStage.yes },
    { value: 'no', label: strings.followUpStage.no },
    { value: 'unsure', label: strings.followUpStage.unknown },
  ];

  const resultTheme = evaluation
    ? {
        green: {
          box: 'border-[#86EFAC] bg-[#F0FDF4]',
          title: strings.outcomeStage.greenTitle,
          Icon: CheckCircle2,
        },
        yellow: {
          box: 'border-[#FCD34D] bg-[#FFFBEB]',
          title: strings.outcomeStage.yellowTitle,
          Icon: AlertTriangle,
        },
        red: {
          box: 'border-[#FCA5A5] bg-[#FEF2F2]',
          title: strings.outcomeStage.redTitle,
          Icon: AlertOctagon,
        },
      }[evaluation.record.decision.level]
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reassessment-heading"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#073D27]/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#D7E6DD] px-5 py-4">
          <div>
            <h2
              id="reassessment-heading"
              className="text-lg font-extrabold text-[#073D27]"
            >
              {strings.reassessment.title}
            </h2>
            <p className="mt-0.5 text-xs text-[#425B4E]">
              {strings.reassessment.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              speechRecognitionService.abort();
              onClose();
            }}
            aria-label={strings.closeLabel}
            className="rounded-xl p-2 text-[#425B4E] hover:bg-[#F4F8F5]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
          {/* Original RED Emergency Protection Banner */}
          {summary.decision.level === 'red' && (
            <div
              role="alert"
              className="rounded-2xl border-2 border-[#B42318] bg-[#FEF2F2] p-4 text-[#991B1B]"
            >
              <div className="flex items-center gap-2 font-extrabold">
                <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{strings.outcomeStage.emergencyCallHint}</span>
              </div>
              <p className="mt-1.5 text-xs font-bold">
                {strings.reassessment.redEmergencyTopNotice}
              </p>
            </div>
          )}

          {/* Original Consultation Snapshot */}
          <div className="rounded-2xl border border-[#D7E6DD] bg-[#F4F8F5] p-3.5 text-xs">
            <p className="font-bold text-[#073D27]">
              {strings.reassessment.originalLabel} (
              {new Date(summary.createdAt).toLocaleString()}) •{' '}
              <span className="uppercase">{summary.decision.level}</span>
            </p>
            <p className="mt-1 font-medium text-[#0E2419]">
              {summary.symptomText}
            </p>
            <p className="mt-1.5 text-[#425B4E]">
              {strings.reassessment.localStorageNotice}
            </p>
          </div>

          {evaluation && resultTheme ? (
            <div className="space-y-4">
              {evaluation.record.decision.level === 'red' && (
                <div className="flex items-center gap-2 rounded-2xl border-2 border-[#B42318] bg-[#FEF2F2] p-3.5 text-sm font-extrabold text-[#991B1B]">
                  <PhoneCall className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>{strings.outcomeStage.emergencyCallHint}</span>
                </div>
              )}

              <div className={`rounded-2xl border-2 p-4 ${resultTheme.box}`}>
                <p className="text-xs font-extrabold uppercase text-[#425B4E]">
                  {strings.reassessment.resultTitle}
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <resultTheme.Icon
                    className="h-5 w-5 shrink-0 text-[#0E2419]"
                    aria-hidden="true"
                  />
                  <h3 className="text-base font-extrabold text-[#0E2419]">
                    {resultTheme.title}
                  </h3>
                </div>
                <p className="mt-2 text-sm font-medium text-[#0E2419]">
                  {evaluation.record.decision.recommendedAction}
                </p>
                <p className="mt-1.5 text-xs font-bold text-[#073D27]">
                  {strings.guidance.timeframeLabel}:{' '}
                  {evaluation.guidance.timeframe}
                </p>
                <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs text-[#425B4E]">
                  {evaluation.record.decision.reasons.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-[#D7E6DD] bg-[#F4F8F5] p-4 text-xs">
                <p className="font-bold text-[#073D27]">
                  {strings.guidance.assessmentTitle}
                </p>
                <p className="mt-1 text-[#0E2419]">
                  {evaluation.guidance.assessmentSummary}
                </p>
                <p className="mt-1.5 text-[#425B4E]">
                  {evaluation.guidance.nonDiagnosticNotice}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 1. Symptom Trend */}
              <div>
                <span className="block font-bold text-[#073D27]">
                  {strings.reassessment.trendQuestion}
                </span>
                <div
                  role="group"
                  aria-label={strings.reassessment.trendQuestion}
                  className="mt-2 grid grid-cols-3 gap-2"
                >
                  {trendOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={trend === opt.value}
                      onClick={() => setTrend(opt.value)}
                      className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                        trend === opt.value
                          ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                          : 'border-[#C2D9CC] bg-[#F4F8F5] text-[#073D27]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. New Symptoms (Voice + Typed) */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="reassess-new-symptoms"
                    className="font-bold text-[#073D27]"
                  >
                    {strings.reassessment.newSymptomsLabel}
                  </label>
                  {isSpeechSupported && (
                    <button
                      type="button"
                      onClick={handleToggleMic}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold text-white ${
                        isListening ? 'bg-[#B42318]' : 'bg-[#0B5D3B]'
                      }`}
                    >
                      {isListening ? (
                        <Square className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {isListening
                        ? strings.symptomStage.stopListening
                        : strings.symptomStage.tapToSpeak}
                    </button>
                  )}
                </div>
                <textarea
                  id="reassess-new-symptoms"
                  rows={2}
                  value={newSymptoms}
                  onChange={(e) => setNewSymptoms(e.target.value)}
                  placeholder={strings.reassessment.newSymptomsPlaceholder}
                  className="mt-1.5 w-full rounded-xl border border-[#C2D9CC] bg-[#F4F8F5] p-3 text-sm text-[#0E2419]"
                />
              </div>

              {/* 3. Consulted Healthcare Professional */}
              <div>
                <span className="block font-bold text-[#073D27]">
                  {strings.reassessment.consultedDoctorLabel}
                </span>
                <div
                  role="group"
                  aria-label={strings.reassessment.consultedDoctorLabel}
                  className="mt-2 grid grid-cols-3 gap-2"
                >
                  {ynOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      aria-pressed={consultedDoctor === opt.value}
                      onClick={() => setConsultedDoctor(opt.value)}
                      className={`rounded-xl border py-2 text-xs font-bold ${
                        consultedDoctor === opt.value
                          ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                          : 'border-[#C2D9CC] bg-[#F4F8F5] text-[#073D27]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Critical Warning Signs Check */}
              <div className="space-y-3 rounded-2xl border border-[#D7E6DD] bg-[#F4F8F5] p-4">
                <p className="text-xs font-extrabold uppercase text-[#073D27]">
                  {strings.reassessment.criticalCheckTitle}
                </p>
                {criticalQuestions.map((q) => (
                  <div key={q.id}>
                    <p className="text-xs font-bold text-[#0E2419]">
                      {q.prompt}
                    </p>
                    <div
                      role="group"
                      aria-label={q.prompt}
                      className="mt-1.5 grid grid-cols-3 gap-2"
                    >
                      {ynOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={criticalAnswers[q.id] === opt.value}
                          onClick={() =>
                            setCriticalAnswers((prev) => ({
                              ...prev,
                              [q.id]: opt.value,
                            }))
                          }
                          className={`rounded-xl border py-2 text-xs font-bold ${
                            criticalAnswers[q.id] === opt.value
                              ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                              : 'border-[#C2D9CC] bg-white text-[#073D27]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {showPregnancyWarning && (
                  <div>
                    <p className="text-xs font-bold text-[#0E2419]">
                      {strings.reassessment.pregnancyWarningQuestion}
                    </p>
                    <div
                      role="group"
                      aria-label={strings.reassessment.pregnancyWarningQuestion}
                      className="mt-1.5 grid grid-cols-3 gap-2"
                    >
                      {ynOptions.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          aria-pressed={pregnancyWarning === opt.value}
                          onClick={() => setPregnancyWarning(opt.value)}
                          className={`rounded-xl border py-2 text-xs font-bold ${
                            pregnancyWarning === opt.value
                              ? 'border-[#0B5D3B] bg-[#0B5D3B] text-white'
                              : 'border-[#C2D9CC] bg-white text-[#073D27]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-[#D7E6DD] px-5 py-3.5">
          {evaluation ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-[#0B5D3B] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#073D27]"
            >
              {strings.closeLabel}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#C2D9CC] bg-white px-4 py-2.5 text-sm font-bold text-[#073D27]"
              >
                {strings.reassessment.cancelButton}
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-xl bg-[#0B5D3B] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#073D27]"
              >
                {strings.reassessment.submitButton}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
