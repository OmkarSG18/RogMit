import type { LanguageCode } from '../types/triage';

export interface LanguageConfig {
  code: LanguageCode;
  englishName: string;
  nativeName: string;
  speechRecognitionLang: string;
  speechSynthesisLang: string;
  isPrimary: boolean;
  supportStatus: 'full' | 'beta';
  browserSupportNote: string;
}

export interface UIStrings {
  appName: string;
  appTagline: string;
  welcomeBadge: string;
  welcomeHeadline: string;
  welcomeSubtext: string;
  welcomeSpokenGreeting: string;
  micPromptLabel: string;
  micStartButton: string;
  micListeningLabel: string;
  micUnsupportedHint: string;
  orTypeInstead: string;
  howItWorksTitle: string;
  howItWorksSteps: [
    { title: string; description: string },
    { title: string; description: string },
    { title: string; description: string }
  ];
  emergencyDisclaimerTitle: string;
  mandatoryDisclaimer: string;
  savedSummariesButton: string;
  savedSummariesTitle: string;
  savedSummariesEmpty: string;
  closeLabel: string;
  deleteLabel: string;
  clearAllLabel: string;
  languageLabel: string;
  languageSupportNotice: string;
  listenAloudButton: string;
  replayButton: string;
  stopSpeakingButton: string;
  retryMicButton: string;
  backButton: string;
  continueButton: string;
  startOverButton: string;
  offlineNotice: string;
  speechErrors: {
    permissionDenied: string;
    noSpeech: string;
    emptyTranscript: string;
    network: string;
    notSupported: string;
    unknown: string;
    fallbackActivatedNotice: string;
  };
  stages: {
    welcome: string;
    symptom_description: string;
    patient_info: string;
    follow_up: string;
    triage_outcome: string;
    doctor_summary: string;
    closing_disclaimer: string;
  };
  symptomStage: {
    title: string;
    instruction: string;
    placeholder: string;
    tapToSpeak: string;
    listeningNow: string;
    stopListening: string;
    emptyWarning: string;
    maxDurationNote: string;
    heardPrefix: string;
    confirmPrompt: string;
    confirmButton: string;
    reRecordButton: string;
    durationLabel: string;
    durationPlaceholder: string;
    durationOptions: {
      today: string;
      fewDays: string;
      oneWeekPlus: string;
      unknown: string;
    };
  };
  patientStage: {
    title: string;
    instruction: string;
    spokenPrompt: string;
    voiceHint: string;
    relationLabel: string;
    relationPlaceholder: string;
    ageLabel: string;
    agePlaceholder: string;
    ageGroupLabel: string;
    ageUnder5: string;
    age5to64: string;
    age65Plus: string;
    ageUnknown: string;
    pregnantLabel: string;
    yes: string;
    no: string;
    unknown: string;
  };
  followUpStage: {
    title: string;
    instruction: string;
    questionProgress: string;
    voiceAnswerHint: string;
    yes: string;
    no: string;
    unknown: string;
    questions: {
      breathing: string;
      chestPain: string;
      unconsciousOrSeizures: string;
      pregnancy: string;
      existingConditions: string;
    };
  };
  outcomeStage: {
    title: string;
    greenTitle: string;
    greenAction: string;
    yellowTitle: string;
    yellowAction: string;
    redTitle: string;
    redAction: string;
    reasonsTitle: string;
    viewSummaryButton: string;
    emergencyCallHint: string;
    reasons: {
      keywordDetected: string;
      criticalUnknown: string;
      under5: string;
      elderly: string;
      pregnant: string;
      existingConditions: string;
      uncertainRisk: string;
      noRisk: string;
    };
  };
  summaryStage: {
    title: string;
    subtitle: string;
    dateTimeLabel: string;
    patientLabel: string;
    ageLabel: string;
    symptomsLabel: string;
    durationLabel: string;
    answersLabel: string;
    triageLabel: string;
    disclaimerLabel: string;
    saveButton: string;
    savedConfirmation: string;
    copyButton: string;
    copiedConfirmation: string;
    copyFailedNotice: string;
    printButton: string;
    shareButton: string;
    shareUnavailableNotice: string;
    finishButton: string;
    replaySummaryButton: string;
    notProvided: string;
  };
  closingStage: {
    title: string;
    body: string;
    newCheckButton: string;
    replayDisclaimerButton: string;
  };
}

export const SUPPORTED_LANGUAGES: Record<LanguageCode, LanguageConfig> = {
  hi: {
    code: 'hi',
    englishName: 'Hindi',
    nativeName: 'हिन्दी',
    speechRecognitionLang: 'hi-IN',
    speechSynthesisLang: 'hi-IN',
    isPrimary: true,
    supportStatus: 'full',
    browserSupportNote:
      'Primary language. Browser speech recognition requires an internet connection in Chrome/Edge; typed input is always available.',
  },
  mr: {
    code: 'mr',
    englishName: 'Marathi',
    nativeName: 'मराठी',
    speechRecognitionLang: 'mr-IN',
    speechSynthesisLang: 'mr-IN',
    isPrimary: false,
    supportStatus: 'full',
    browserSupportNote:
      'Marathi UI and voice codes (mr-IN) configured. Browser speech recognition & voice availability vary by device; typed input always works.',
  },
  ta: {
    code: 'ta',
    englishName: 'Tamil',
    nativeName: 'தமிழ்',
    speechRecognitionLang: 'ta-IN',
    speechSynthesisLang: 'ta-IN',
    isPrimary: false,
    supportStatus: 'full',
    browserSupportNote:
      'Tamil UI and voice codes (ta-IN) configured. Browser speech recognition & voice availability vary by device; typed input always works.',
  },
  te: {
    code: 'te',
    englishName: 'Telugu',
    nativeName: 'తెలుగు',
    speechRecognitionLang: 'te-IN',
    speechSynthesisLang: 'te-IN',
    isPrimary: false,
    supportStatus: 'full',
    browserSupportNote:
      'Telugu UI and voice codes (te-IN) configured. Browser speech recognition & voice availability vary by device; typed input always works.',
  },
  bn: {
    code: 'bn',
    englishName: 'Bengali',
    nativeName: 'বাংলা',
    speechRecognitionLang: 'bn-IN',
    speechSynthesisLang: 'bn-IN',
    isPrimary: false,
    supportStatus: 'full',
    browserSupportNote:
      'Bengali UI and voice codes (bn-IN) configured. Browser speech recognition & voice availability vary by device; typed input always works.',
  },
};

export const LANGUAGE_LIST: LanguageConfig[] = Object.values(SUPPORTED_LANGUAGES);
