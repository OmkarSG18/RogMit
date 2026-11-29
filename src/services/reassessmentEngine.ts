import type { UIStrings } from '../config/languages';
import type {
  AnswerValue,
  FollowUpAnswer,
  ReassessmentRecord,
  SavedSummary,
  SymptomTrend,
  TriageDecision,
} from '../types/triage';
import { generateHealthGuidance, type HealthGuidance } from './guidanceEngine';
import { evaluateTriage, shouldAskPregnancyQuestion } from './triageEngine';

export interface ReassessmentInput {
  trend: SymptomTrend;
  newSymptoms: string;
  consultedDoctor: AnswerValue;
  criticalAnswers: FollowUpAnswer[];
  pregnancyWarning: AnswerValue | null;
}

export interface ReassessmentEvaluation {
  record: ReassessmentRecord;
  guidance: HealthGuidance;
}

/**
 * Deterministic reassessment engine.
 * - Never automatically downgrades an existing RED result.
 * - Does not automatically downgrade YELLOW on an isolated 'improved' response.
 * - Escalates GREEN to YELLOW/RED if symptoms worsened, new symptoms appeared,
 *   or critical answers are positive/unknown.
 */
export function evaluateReassessment(
  original: SavedSummary,
  input: ReassessmentInput,
  strings: UIStrings,
  assessedAt = new Date().toISOString()
): ReassessmentEvaluation {
  const combinedSymptoms = [original.symptomText, input.newSymptoms.trim()]
    .filter(Boolean)
    .join('. ');

  const originalExistingCond = original.followUpAnswers.find(
    (a) => a.questionId === 'existingConditions'
  );

  const mergedAnswers: FollowUpAnswer[] = [
    ...input.criticalAnswers,
    ...(originalExistingCond ? [originalExistingCond] : []),
  ];

  const reEvaluated = evaluateTriage(
    combinedSymptoms,
    original.patientInfo,
    mergedAnswers,
    strings
  );

  const reasons = [...reEvaluated.reasons];
  let finalLevel = reEvaluated.level;

  const isPregnant =
    shouldAskPregnancyQuestion(original.patientInfo.sexAssignedAtBirth) &&
    original.patientInfo.pregnantOrPostpartum === 'yes';

  if (isPregnant && input.pregnancyWarning && input.pregnancyWarning !== 'no') {
    reasons.push(strings.reassessment.pregnancyWarningReason);
    if (finalLevel === 'green') {
      finalLevel = 'yellow';
    }
  }

  if (input.trend === 'worsened') {
    reasons.push(strings.reassessment.worsenedReason);
    if (finalLevel === 'green') {
      finalLevel = 'yellow';
    }
  }

  if (input.newSymptoms.trim().length > 0 && finalLevel === 'green') {
    reasons.push(strings.reassessment.newSymptomsReason);
    finalLevel = 'yellow';
  }

  // RED protection: existing RED result must NEVER be automatically downgraded
  if (original.decision.level === 'red') {
    finalLevel = 'red';
    if (!reasons.includes(strings.reassessment.redProtectedReason)) {
      reasons.unshift(strings.reassessment.redProtectedReason);
    }
  } else if (original.decision.level === 'yellow') {
    // YELLOW protection: do not auto-downgrade YELLOW based on an isolated improvement
    if (finalLevel === 'green' || input.trend === 'improved') {
      if (finalLevel === 'green') finalLevel = 'yellow';
      if (!reasons.includes(strings.reassessment.yellowProtectedReason)) {
        reasons.unshift(strings.reassessment.yellowProtectedReason);
      }
    }
  }

  const recommendedAction =
    finalLevel === 'red'
      ? strings.outcomeStage.redAction
      : finalLevel === 'yellow'
        ? strings.outcomeStage.yellowAction
        : strings.outcomeStage.greenAction;

  const finalDecision: TriageDecision = {
    level: finalLevel,
    reasons: Array.from(new Set(reasons)),
    recommendedAction,
    safetyNote: strings.mandatoryDisclaimer,
    isConservativeEscalation:
      reEvaluated.isConservativeEscalation ||
      finalLevel !== reEvaluated.level,
  };

  const guidance = generateHealthGuidance(
    combinedSymptoms,
    original.patientInfo,
    mergedAnswers,
    finalDecision,
    strings
  );

  const record: ReassessmentRecord = {
    id: `reassess-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    assessedAt,
    trend: input.trend,
    newSymptoms: input.newSymptoms.trim(),
    consultedDoctor: input.consultedDoctor,
    updatedAnswers: input.criticalAnswers,
    decision: finalDecision,
    guidanceSummary: `${guidance.assessmentSummary} ${guidance.nonDiagnosticNotice}`,
  };

  return { record, guidance };
}
