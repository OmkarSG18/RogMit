import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DisclaimerFooter } from './components/DisclaimerFooter';
import { Header } from './components/Header';
import { ReassessmentPanel } from './components/ReassessmentPanel';
import { SavedSummariesModal } from './components/SavedSummariesModal';
import { StageStepper } from './components/StageStepper';
import {
  ClosingDisclaimerScreen,
  DoctorSummaryScreen,
  FollowUpScreen,
  PatientInfoScreen,
  SymptomDescriptionScreen,
  TriageOutcomeScreen,
} from './components/TriageFlowScreens';
import { WelcomeScreen } from './components/WelcomeScreen';
import { getUIStrings } from './config/i18n';
import { SUPPORTED_LANGUAGES, type UIStrings } from './config/languages';
import { sessionStorageService } from './services/sessionStorage';
import { formatAgeGroupLabel } from './services/summaryExport';
import {
  parseSpokenAnswer,
  parseSpokenPatientInfo,
  speechRecognitionService,
  type SpeechErrorCode,
} from './services/speechRecognition';
import { generateHealthGuidance } from './services/guidanceEngine';
import { buildFollowUpQuestions, evaluateTriage } from './services/triageEngine';
import { ttsService } from './services/tts';
import type {
  AnswerValue,
  ConsultationMode,
  FollowUpAnswer,
  FollowUpQuestion,
  LanguageCode,
  PatientInfo,
  ReassessmentRecord,
  SavedSummary,
  TriageDecision,
  TriageStage,
} from './types/triage';

const INITIAL_PATIENT: PatientInfo = {
  nameOrRelation: '',
  ageYears: null,
  ageGroup: '5_to_64',
  sexAssignedAtBirth: null,
  pregnantOrPostpartum: null,
};

function mapSpeechErrorMessage(code: SpeechErrorCode, strings: UIStrings): string {
  switch (code) {
    case 'permission-denied':
      return strings.speechErrors.permissionDenied;
    case 'no-speech':
      return strings.speechErrors.noSpeech;
    case 'empty-transcript':
      return strings.speechErrors.emptyTranscript;
    case 'network':
      return strings.speechErrors.network;
    case 'not-supported':
      return strings.speechErrors.notSupported;
    default:
      return strings.speechErrors.unknown;
  }
}

export function App() {
  const [language, setLanguage] = useState<LanguageCode>('kn');
  const [consultationMode, setConsultationMode] =
    useState<ConsultationMode>('patient');
  const [workerConsentConfirmed, setWorkerConsentConfirmed] = useState(false);
  const [stage, setStage] = useState<TriageStage>('welcome');
  const [symptomText, setSymptomText] = useState('');
  const [symptomDuration, setSymptomDuration] = useState('');
  const [hasCapturedVoice, setHasCapturedVoice] = useState(false);
  const [patientInfo, setPatientInfo] = useState<PatientInfo>(INITIAL_PATIENT);
  const [followUpAnswers, setFollowUpAnswers] = useState<FollowUpAnswer[]>([]);
  const [followUpIndex, setFollowUpIndex] = useState(0);
  const [isReviewingFollowUps, setIsReviewingFollowUps] = useState(false);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [hasCompletedTriage, setHasCompletedTriage] = useState(false);
  const [assessedAt, setAssessedAt] = useState<string>(() =>
    new Date().toISOString()
  );
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [speechFailureCount, setSpeechFailureCount] = useState(0);
  const [isSavedModalOpen, setIsSavedModalOpen] = useState(false);
  const [currentSummaryId, setCurrentSummaryId] = useState<string | null>(null);
  const [activeReassessmentId, setActiveReassessmentId] = useState<
    string | null
  >(null);
  const [isCurrentSaved, setIsCurrentSaved] = useState(false);
  const [savedSummaries, setSavedSummaries] = useState<SavedSummary[]>(() =>
    sessionStorageService.listSummaries()
  );

  const strings = useMemo(() => getUIStrings(language), [language]);
  const langConfig = SUPPORTED_LANGUAGES[language];
  const isSpeechSupported = speechRecognitionService.isSupported();
  const isTTSSupported = ttsService.isSupported();
  const followUpQuestions = useMemo(
    () => buildFollowUpQuestions(strings),
    [strings]
  );

  const decision = useMemo<TriageDecision | null>(() => {
    if (!hasCompletedTriage) return null;
    return evaluateTriage(symptomText, patientInfo, followUpAnswers, strings);
  }, [
    followUpAnswers,
    hasCompletedTriage,
    patientInfo,
    strings,
    symptomText,
  ]);

  const guidance = useMemo(() => {
    if (!decision) return null;
    return generateHealthGuidance(
      symptomText,
      patientInfo,
      followUpAnswers,
      decision,
      strings
    );
  }, [decision, followUpAnswers, patientInfo, strings, symptomText]);

  const latestSymptomRef = useRef('');

  const speakText = useCallback(
    (text: string) => {
      if (!ttsService.isSupported() || !text.trim()) return;
      ttsService.speak(text, langConfig.speechSynthesisLang, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    },
    [langConfig.speechSynthesisLang]
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      speechRecognitionService.abort();
      ttsService.stop();
    };
  }, []);

  const buildSummarySpeechText = useCallback(
    (currentDecision: TriageDecision): string => {
      const outcomeTitle =
        currentDecision.level === 'red'
          ? strings.outcomeStage.redTitle
          : currentDecision.level === 'yellow'
            ? strings.outcomeStage.yellowTitle
            : strings.outcomeStage.greenTitle;

      const answersText = followUpAnswers
        .map((a) => {
          const prompt =
            followUpQuestions.find((q) => q.id === a.questionId)?.prompt ??
            a.questionText;
          const label =
            a.answer === 'yes'
              ? strings.followUpStage.yes
              : a.answer === 'no'
                ? strings.followUpStage.no
                : strings.followUpStage.unknown;
          return `${prompt} ${label}`;
        })
        .join('. ');

      return [
        `${strings.summaryStage.title}.`,
        `${strings.summaryStage.patientLabel}: ${patientInfo.nameOrRelation || strings.summaryStage.notProvided}.`,
        `${strings.summaryStage.ageLabel}: ${
          patientInfo.ageYears !== null
            ? `${patientInfo.ageYears} (${formatAgeGroupLabel(patientInfo.ageGroup, strings)})`
            : formatAgeGroupLabel(patientInfo.ageGroup, strings)
        }.`,
        `${strings.summaryStage.symptomsLabel}: ${symptomText}.`,
        `${strings.summaryStage.durationLabel}: ${symptomDuration || strings.summaryStage.notProvided}.`,
        `${strings.summaryStage.answersLabel}: ${answersText}.`,
        `${strings.summaryStage.triageLabel}: ${outcomeTitle}.`,
      ].join(' ');
    },
    [
      followUpAnswers,
      followUpQuestions,
      patientInfo.ageGroup,
      patientInfo.ageYears,
      patientInfo.nameOrRelation,
      strings,
      symptomDuration,
      symptomText,
    ]
  );

  // Speak stage prompt automatically on stage/question change
  useEffect(() => {
    if (stage === 'patient_info') {
      speakText(strings.patientStage.spokenPrompt);
    } else if (stage === 'follow_up') {
      const q = followUpQuestions[followUpIndex];
      if (q) speakText(q.prompt);
    } else if (stage === 'triage_outcome' && decision) {
      const title =
        decision.level === 'red'
          ? strings.outcomeStage.redTitle
          : decision.level === 'yellow'
            ? strings.outcomeStage.yellowTitle
            : strings.outcomeStage.greenTitle;
      speakText(`${title}. ${decision.recommendedAction}`);
    } else if (stage === 'doctor_summary' && decision) {
      speakText(buildSummarySpeechText(decision));
    } else if (stage === 'closing_disclaimer') {
      speakText(`${strings.closingStage.body} ${strings.mandatoryDisclaimer}`);
    }
  }, [
    buildSummarySpeechText,
    decision,
    followUpIndex,
    followUpQuestions,
    speakText,
    stage,
    strings,
  ]);

  const stopSpeechAndTTS = () => {
    speechRecognitionService.abort();
    ttsService.stop();
    setIsListening(false);
    setIsSpeaking(false);
  };

  const handleToggleSymptomVoice = (moveFromWelcome: boolean) => {
    setSpeechError(null);
    if (isListening) {
      speechRecognitionService.stop();
      setIsListening(false);
      return;
    }

    ttsService.stop();
    setIsSpeaking(false);

    if (moveFromWelcome && stage === 'welcome') {
      setStage('symptom_description');
    }

    latestSymptomRef.current = '';
    const started = speechRecognitionService.start(
      langConfig.speechRecognitionLang,
      {
        maxDurationMs: 60_000,
        onInterimResult: (interim) => {
          latestSymptomRef.current = interim;
          setSymptomText(interim);
        },
        onFinalResult: (finalText) => {
          latestSymptomRef.current = finalText;
          setSymptomText(finalText);
          setHasCapturedVoice(true);
          setSpeechFailureCount(0);
        },
        onError: (code) => {
          setSpeechError(mapSpeechErrorMessage(code, strings));
          setSpeechFailureCount((c) => c + 1);
          setIsListening(false);
        },
        onEnd: () => {
          setIsListening(false);
          if (latestSymptomRef.current.trim()) {
            speakText(
              `${strings.symptomStage.heardPrefix} ${latestSymptomRef.current}. ${strings.symptomStage.confirmPrompt}`
            );
          }
        },
      }
    );

    setIsListening(started);
  };

  const handleTogglePatientVoice = () => {
    setSpeechError(null);
    if (isListening) {
      speechRecognitionService.stop();
      setIsListening(false);
      return;
    }

    ttsService.stop();
    setIsSpeaking(false);

    const started = speechRecognitionService.start(
      langConfig.speechRecognitionLang,
      {
        maxDurationMs: 20_000,
        onFinalResult: (finalText) => {
          const parsed = parseSpokenPatientInfo(finalText, language);
          setPatientInfo((prev) => {
            const nextAge = parsed.ageYears ?? prev.ageYears;
            let nextGroup = prev.ageGroup;
            if (parsed.ageYears !== null) {
              nextGroup =
                parsed.ageYears < 5
                  ? 'under_5'
                  : parsed.ageYears >= 65
                    ? '65_plus'
                    : '5_to_64';
            }
            return {
              ...prev,
              nameOrRelation: parsed.relation || prev.nameOrRelation,
              ageYears: nextAge,
              ageGroup: nextGroup,
            };
          });
          setSpeechFailureCount(0);
        },
        onError: (code) => {
          setSpeechError(mapSpeechErrorMessage(code, strings));
          setSpeechFailureCount((c) => c + 1);
          setIsListening(false);
        },
        onEnd: () => setIsListening(false),
      }
    );

    setIsListening(started);
  };

  const recordFollowUpAnswer = (
    question: FollowUpQuestion,
    answer: AnswerValue
  ) => {
    const updatedAnswers: FollowUpAnswer[] = [
      ...followUpAnswers.filter((item) => item.questionId !== question.id),
      {
        questionId: question.id,
        questionText: question.prompt,
        answer,
        isCriticalRedFlag: question.isCriticalRedFlag,
      },
    ];
    setFollowUpAnswers(updatedAnswers);
    setSpeechError(null);
    if (followUpIndex + 1 < followUpQuestions.length) {
      setFollowUpIndex((idx) => idx + 1);
    } else if (consultationMode === 'asha_anm') {
      stopSpeechAndTTS();
      setIsReviewingFollowUps(true);
    } else {
      stopSpeechAndTTS();
      setAssessedAt(new Date().toISOString());
      setHasCompletedTriage(true);
      setIsCurrentSaved(false);
      setStage('triage_outcome');
    }
  };

  const handleToggleFollowUpVoice = (question: FollowUpQuestion) => {
    setSpeechError(null);
    if (isListening) {
      speechRecognitionService.stop();
      setIsListening(false);
      return;
    }

    ttsService.stop();
    setIsSpeaking(false);

    const started = speechRecognitionService.start(
      langConfig.speechRecognitionLang,
      {
        maxDurationMs: 12_000,
        onFinalResult: (finalText) => {
          const parsed = parseSpokenAnswer(finalText);
          if (parsed) {
            setSpeechFailureCount(0);
            recordFollowUpAnswer(question, parsed);
          } else {
            setSpeechError(strings.speechErrors.emptyTranscript);
            setSpeechFailureCount((c) => c + 1);
          }
        },
        onError: (code) => {
          setSpeechError(mapSpeechErrorMessage(code, strings));
          setSpeechFailureCount((c) => c + 1);
          setIsListening(false);
        },
        onEnd: () => setIsListening(false),
      }
    );

    setIsListening(started);
  };

  const handleSaveCurrentSummary = (): string | null => {
    if (!decision) return null;
    const id =
      currentSummaryId ??
      `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const existing = savedSummaries.find((s) => s.id === id);
    const summary: SavedSummary = {
      schemaVersion: 2,
      id,
      createdAt: assessedAt,
      language,
      consultationMode,
      workerConsentConfirmed:
        consultationMode === 'asha_anm' ? workerConsentConfirmed : undefined,
      patientInfo,
      symptomText,
      symptomDuration,
      followUpAnswers,
      decision,
      reassessments: existing?.reassessments ?? [],
    };
    const updated = sessionStorageService.saveSummary(summary);
    setSavedSummaries(updated);
    setCurrentSummaryId(id);
    setIsCurrentSaved(true);
    return id;
  };

  const handleStartReassessmentFromCurrent = () => {
    const savedId = handleSaveCurrentSummary();
    if (savedId) {
      setActiveReassessmentId(savedId);
    }
  };

  const handleAppendReassessment = (
    summaryId: string,
    record: ReassessmentRecord
  ) => {
    const updated = sessionStorageService.appendReassessment(summaryId, record);
    setSavedSummaries(updated);
  };

  const handleResetSession = () => {
    stopSpeechAndTTS();
    setStage('welcome');
    setSymptomText('');
    setSymptomDuration('');
    setHasCapturedVoice(false);
    setPatientInfo(INITIAL_PATIENT);
    setFollowUpAnswers([]);
    setFollowUpIndex(0);
    setIsReviewingFollowUps(false);
    setWorkerConsentConfirmed(false);
    setHasCompletedTriage(false);
    setCurrentSummaryId(null);
    setSpeechError(null);
    setSpeechFailureCount(0);
    setIsCurrentSaved(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F8F5] text-[#0E2419]">
      <Header
        language={language}
        onLanguageChange={(nextLang) => {
          stopSpeechAndTTS();
          setSpeechError(null);
          setLanguage(nextLang);
        }}
        strings={strings}
        savedCount={savedSummaries.length}
        onOpenSaved={() => setIsSavedModalOpen(true)}
        onGoHome={handleResetSession}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {consultationMode === 'asha_anm' && (
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0B5D3B] bg-[#E2F2EA] px-4 py-2.5 text-xs font-bold text-[#073D27]">
            <span>{strings.ashaMode.activeBanner}</span>
            <button
              type="button"
              onClick={() => setConsultationMode('patient')}
              className="rounded-lg border border-[#0B5D3B] bg-white px-3 py-1 text-xs font-bold text-[#0B5D3B] hover:bg-[#F4F8F5]"
            >
              {strings.ashaMode.returnToPatientMode}
            </button>
          </div>
        )}
        {isOffline && (
          <div
            role="status"
            className="no-print mb-4 rounded-2xl border border-[#FCD34D] bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#92400E] sm:text-sm"
          >
            {strings.offlineNotice}
          </div>
        )}
        <StageStepper currentStage={stage} strings={strings} />

        {stage === 'welcome' && (
          <WelcomeScreen
            language={language}
            consultationMode={consultationMode}
            onChangeMode={setConsultationMode}
            strings={strings}
            isListening={isListening}
            isSpeechSupported={isSpeechSupported}
            isSpeaking={isSpeaking}
            isTTSSupported={isTTSSupported}
            speechError={speechError}
            speechFailureCount={speechFailureCount}
            savedCount={savedSummaries.length}
            onStartVoiceTriage={() => {
              speakText(strings.welcomeSpokenGreeting);
              handleToggleSymptomVoice(true);
            }}
            onStartTextTriage={() => {
              stopSpeechAndTTS();
              setSpeechError(null);
              setStage('symptom_description');
            }}
            onSpeakWelcome={() => {
              if (isSpeaking) {
                ttsService.stop();
                setIsSpeaking(false);
              } else {
                speakText(strings.welcomeSpokenGreeting);
              }
            }}
            onOpenSaved={() => setIsSavedModalOpen(true)}
          />
        )}

        {stage === 'symptom_description' && (
          <SymptomDescriptionScreen
            strings={strings}
            symptomText={symptomText}
            symptomDuration={symptomDuration}
            hasCapturedVoice={hasCapturedVoice}
            onChangeSymptomText={(val) => {
              setSymptomText(val);
              setHasCapturedVoice(false);
            }}
            onChangeSymptomDuration={setSymptomDuration}
            isListening={isListening}
            isSpeechSupported={isSpeechSupported}
            speechError={speechError}
            speechFailureCount={speechFailureCount}
            onToggleListening={() => handleToggleSymptomVoice(false)}
            onReRecord={() => {
              setSymptomText('');
              setHasCapturedVoice(false);
              handleToggleSymptomVoice(false);
            }}
            onSpeakPrompt={speakText}
            onBack={handleResetSession}
            onNext={() => {
              stopSpeechAndTTS();
              setSpeechError(null);
              setStage('patient_info');
            }}
          />
        )}

        {stage === 'patient_info' && (
          <PatientInfoScreen
            strings={strings}
            patientInfo={patientInfo}
            onChangePatientInfo={setPatientInfo}
            isListening={isListening}
            isSpeechSupported={isSpeechSupported}
            speechError={speechError}
            speechFailureCount={speechFailureCount}
            onToggleVoicePatient={handleTogglePatientVoice}
            onSpeakPrompt={speakText}
            onBack={() => {
              stopSpeechAndTTS();
              setSpeechError(null);
              setStage('symptom_description');
            }}
            onNext={() => {
              stopSpeechAndTTS();
              setSpeechError(null);
              setFollowUpIndex(0);
              setStage('follow_up');
            }}
          />
        )}

        {stage === 'follow_up' && (
          <FollowUpScreen
            strings={strings}
            consultationMode={consultationMode}
            isReviewingAnswers={isReviewingFollowUps}
            questions={followUpQuestions}
            currentIndex={followUpIndex}
            answers={followUpAnswers}
            isListening={isListening}
            isSpeechSupported={isSpeechSupported}
            speechError={speechError}
            speechFailureCount={speechFailureCount}
            onToggleVoiceAnswer={handleToggleFollowUpVoice}
            onSelectAnswer={recordFollowUpAnswer}
            onEditQuestionIndex={(idx) => {
              setIsReviewingFollowUps(false);
              setFollowUpIndex(idx);
            }}
            onConfirmAnswers={() => {
              stopSpeechAndTTS();
              setIsReviewingFollowUps(false);
              setAssessedAt(new Date().toISOString());
              setHasCompletedTriage(true);
              setIsCurrentSaved(false);
              setStage('triage_outcome');
            }}
            onSpeakPrompt={speakText}
            onPrevQuestion={() => {
              stopSpeechAndTTS();
              setSpeechError(null);
              if (followUpIndex > 0) {
                setFollowUpIndex((idx) => idx - 1);
              } else {
                setStage('patient_info');
              }
            }}
          />
        )}

        {stage === 'triage_outcome' && decision && guidance && (
          <TriageOutcomeScreen
            strings={strings}
            consultationMode={consultationMode}
            decision={decision}
            guidance={guidance}
            selectedDistrict={selectedDistrict}
            onSelectDistrict={setSelectedDistrict}
            onSpeakPrompt={speakText}
            onBack={() => {
              stopSpeechAndTTS();
              setFollowUpIndex(followUpQuestions.length - 1);
              setIsReviewingFollowUps(consultationMode === 'asha_anm');
              setStage('follow_up');
            }}
            onViewSummary={() => {
              stopSpeechAndTTS();
              setStage('doctor_summary');
            }}
          />
        )}

        {stage === 'doctor_summary' && decision && guidance && (
          <DoctorSummaryScreen
            strings={strings}
            consultationMode={consultationMode}
            workerConsentConfirmed={workerConsentConfirmed}
            onToggleWorkerConsent={setWorkerConsentConfirmed}
            patientInfo={patientInfo}
            symptomText={symptomText}
            symptomDuration={symptomDuration}
            questions={followUpQuestions}
            answers={followUpAnswers}
            decision={decision}
            guidance={guidance}
            assessedAt={assessedAt}
            reassessments={
              savedSummaries.find((s) => s.id === currentSummaryId)
                ?.reassessments ?? []
            }
            isSaved={isCurrentSaved}
            onReplaySummary={() => speakText(buildSummarySpeechText(decision))}
            onSaveSummary={() => {
              handleSaveCurrentSummary();
            }}
            onStartReassessment={handleStartReassessmentFromCurrent}
            onFinish={() => {
              stopSpeechAndTTS();
              setStage('closing_disclaimer');
            }}
          />
        )}

        {stage === 'closing_disclaimer' && (
          <ClosingDisclaimerScreen
            strings={strings}
            onReplayDisclaimer={() =>
              speakText(
                `${strings.closingStage.body} ${strings.mandatoryDisclaimer}`
              )
            }
            onResetHome={handleResetSession}
          />
        )}
      </main>

      <DisclaimerFooter strings={strings} />

      <SavedSummariesModal
        isOpen={isSavedModalOpen}
        onClose={() => setIsSavedModalOpen(false)}
        summaries={savedSummaries}
        onStartReassessment={(summaryId) => {
          setIsSavedModalOpen(false);
          setActiveReassessmentId(summaryId);
        }}
        onDelete={(id) =>
          setSavedSummaries(sessionStorageService.deleteSummary(id))
        }
        onClearAll={() => {
          sessionStorageService.clearAll();
          setSavedSummaries([]);
        }}
        strings={strings}
      />

      {activeReassessmentId &&
        (() => {
          const targetSummary = savedSummaries.find(
            (s) => s.id === activeReassessmentId
          );
          if (!targetSummary) return null;
          return (
            <ReassessmentPanel
              summary={targetSummary}
              language={language}
              strings={strings}
              onSaveReassessment={handleAppendReassessment}
              onClose={() => setActiveReassessmentId(null)}
            />
          );
        })()}
    </div>
  );
}

export default App;
