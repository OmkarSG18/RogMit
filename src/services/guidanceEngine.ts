import type { UIStrings } from '../config/languages';
import type {
  FollowUpAnswer,
  PatientInfo,
  TriageDecision,
} from '../types/triage';
import { classifySymptoms, type SymptomCluster } from './symptomClassifier';
import { shouldAskPregnancyQuestion } from './triageEngine';

export interface HealthGuidance {
  cluster: SymptomCluster;
  hasSpecificPattern: boolean;
  assessmentSummary: string;
  nonDiagnosticNotice: string;
  triageMeaning: string;
  timeframe: string;
  nextSteps: string[];
  precautions: string[];
  warningSigns: string[];
  contentMetadata: {
    source: string;
    version: string;
    reviewStatus: 'educational-prototype-unreviewed';
  };
}

export const GUIDANCE_CONTENT_METADATA = {
  source:
    'Curated educational guidance aligned with WHO/ICMR primary triage red-flag principles (no clinical validation claimed)',
  version: '2.1.0',
  reviewStatus: 'educational-prototype-unreviewed' as const,
};

/**
 * Deterministic guidance generator that consumes patient info, follow-up answers,
 * and the existing triage decision without ever overriding or downgrading triage urgency.
 */
export function generateHealthGuidance(
  symptomText: string,
  patientInfo: PatientInfo,
  followUpAnswers: FollowUpAnswer[],
  decision: TriageDecision,
  strings: UIStrings
): HealthGuidance {
  let cluster = classifySymptoms(symptomText);

  // If pregnancy/postpartum is positive and no higher-acuity alert cluster matched, use maternal_obstetric
  if (
    cluster === 'general_other' &&
    shouldAskPregnancyQuestion(patientInfo.sexAssignedAtBirth) &&
    patientInfo.pregnantOrPostpartum === 'yes'
  ) {
    cluster = 'maternal_obstetric';
  }

  // If a critical red flag was answered 'yes', ensure alert-level guidance framing
  const hasBreathingOrChestYes = followUpAnswers.some(
    (a) =>
      (a.questionId === 'breathing' || a.questionId === 'chestPain') &&
      a.answer === 'yes'
  );
  const hasNeuroYes = followUpAnswers.some(
    (a) => a.questionId === 'unconsciousOrSeizures' && a.answer === 'yes'
  );

  if (hasBreathingOrChestYes) {
    cluster = 'cardiorespiratory_alert';
  } else if (hasNeuroYes) {
    cluster = 'neurological_alert';
  }

  const clusterContent = strings.guidance.clusters[cluster];
  const hasSpecificPattern = cluster !== 'general_other';

  const assessmentSummary = hasSpecificPattern
    ? clusterContent.assessment
    : `${strings.guidance.insufficientInfoNotice} ${clusterContent.assessment}`;

  const nonDiagnosticNotice =
    decision.level === 'green'
      ? `${strings.guidance.nonDiagnosticNotice} ${strings.guidance.greenNotRuledOutNotice}`
      : strings.guidance.nonDiagnosticNotice;

  const triageMeaning = strings.guidance.triageMeaning[decision.level];
  const timeframe = strings.guidance.timeframes[decision.level];

  const nextSteps =
    decision.level === 'red'
      ? [decision.recommendedAction, ...clusterContent.nextSteps.slice(0, 2)]
      : decision.level === 'yellow'
        ? [decision.recommendedAction, ...clusterContent.nextSteps]
        : [decision.recommendedAction, ...clusterContent.nextSteps];

  const isPregnant =
    shouldAskPregnancyQuestion(patientInfo.sexAssignedAtBirth) &&
    patientInfo.pregnantOrPostpartum === 'yes';

  const warningSigns =
    isPregnant && cluster !== 'maternal_obstetric'
      ? [
          ...clusterContent.warningSigns,
          ...strings.guidance.clusters.maternal_obstetric.warningSigns,
        ]
      : clusterContent.warningSigns;

  return {
    cluster,
    hasSpecificPattern,
    assessmentSummary,
    nonDiagnosticNotice,
    triageMeaning,
    timeframe,
    nextSteps,
    precautions: clusterContent.precautions,
    warningSigns,
    contentMetadata: GUIDANCE_CONTENT_METADATA,
  };
}
