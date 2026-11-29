export type LanguageCode = 'hi' | 'mr' | 'ta' | 'te' | 'bn';

export type TriageStage =
  | 'welcome'
  | 'symptom_description'
  | 'patient_info'
  | 'follow_up'
  | 'triage_outcome'
  | 'doctor_summary'
  | 'closing_disclaimer';

export type TriageLevel = 'green' | 'yellow' | 'red';

export type AnswerValue = 'yes' | 'no' | 'unsure';

export interface PatientInfo {
  nameOrRelation: string;
  ageYears: number | null;
  ageGroup: 'under_5' | '5_to_64' | '65_plus' | 'unknown';
  pregnantOrPostpartum: AnswerValue;
}

export interface FollowUpQuestion {
  id: string;
  prompt: string;
  isCriticalRedFlag: boolean;
}

export interface FollowUpAnswer {
  questionId: string;
  questionText: string;
  answer: AnswerValue;
  isCriticalRedFlag: boolean;
}

export interface TriageDecision {
  level: TriageLevel;
  reasons: string[];
  recommendedAction: string;
  safetyNote: string;
  isConservativeEscalation: boolean;
}

export interface SavedSummary {
  id: string;
  createdAt: string;
  language: LanguageCode;
  patientInfo: PatientInfo;
  symptomText: string;
  symptomDuration: string;
  followUpAnswers: FollowUpAnswer[];
  decision: TriageDecision;
}

export interface TriageSessionState {
  stage: TriageStage;
  language: LanguageCode;
  symptomText: string;
  symptomDuration: string;
  patientInfo: PatientInfo;
  followUpAnswers: FollowUpAnswer[];
  decision: TriageDecision | null;
}
