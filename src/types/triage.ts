export type LanguageCode = 'kn' | 'en' | 'hi' | 'mr' | 'ta' | 'te' | 'bn';

export type ConsultationMode = 'patient' | 'asha_anm';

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

export type SymptomTrend = 'improved' | 'unchanged' | 'worsened';

export interface ReassessmentRecord {
  id: string;
  assessedAt: string;
  trend: SymptomTrend;
  newSymptoms: string;
  consultedDoctor: AnswerValue;
  updatedAnswers: FollowUpAnswer[];
  decision: TriageDecision;
  guidanceSummary: string;
}

export type SexAssignedAtBirth =
  | 'male'
  | 'female'
  | 'intersex'
  | 'not_sure'
  | 'prefer_not_to_say';

export interface PatientInfo {
  nameOrRelation: string;
  ageYears: number | null;
  ageGroup: 'under_5' | '5_to_64' | '65_plus' | 'unknown';
  sexAssignedAtBirth: SexAssignedAtBirth | null;
  pregnantOrPostpartum: AnswerValue | null;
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
  schemaVersion?: number;
  id: string;
  createdAt: string;
  language: LanguageCode;
  consultationMode?: ConsultationMode;
  workerConsentConfirmed?: boolean;
  patientInfo: PatientInfo;
  symptomText: string;
  symptomDuration: string;
  followUpAnswers: FollowUpAnswer[];
  decision: TriageDecision;
  reassessments?: ReassessmentRecord[];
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
