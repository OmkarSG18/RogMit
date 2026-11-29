import type { UIStrings } from '../config/languages';
import type {
  FollowUpAnswer,
  FollowUpQuestion,
  PatientInfo,
  SexAssignedAtBirth,
  TriageDecision,
} from '../types/triage';

const RED_FLAG_KEYWORDS = [
  // Breathing difficulty (EN, KN, HI, MR, TA, TE, BN)
  'breathing',
  'shortness of breath',
  'cannot breathe',
  'ಉಸಿರು',
  'ಉಸಿರಾಟ',
  'सांस',
  'दम घुट',
  'श्वास',
  'மூச்சு',
  'శ్వాస',
  'শ্বাস',
  // Unconsciousness / Seizures
  'unconscious',
  'fainted',
  'not responding',
  'seizure',
  'convulsion',
  'ಪ್ರಜ್ಞೆ',
  'ಮೂರ್ಛೆ',
  'ಸೆಳೆತ',
  'बेहोश',
  'होश नहीं',
  'दौरा',
  'झटके',
  'फिट्स',
  'बेशुद्ध',
  'आकडी',
  'மயக்கம்',
  'வலிப்பு',
  'స్పృహ',
  'మూర్ఛ',
  'ఫిట్స్',
  'অজ্ঞান',
  'খিঁচুনি',
  // Chest pain
  'chest pain',
  'ಎದೆ ನೋವು',
  'ಎದೆಯಲ್ಲಿ',
  'सीने में दर्द',
  'छाती में दर्द',
  'छातीत',
  'நெஞ்சு வலி',
  'நெஞ்சில்',
  'ఛాతీ',
  'বুকে ব্যথা',
  'বুকে',
];

/**
 * Modular eligibility rule for displaying the pregnancy/recent-delivery question.
 * Male patients skip this question by default; all other selections display it.
 */
export function shouldAskPregnancyQuestion(
  sexAssignedAtBirth: SexAssignedAtBirth | null
): boolean {
  if (sexAssignedAtBirth === null) return false;
  return sexAssignedAtBirth !== 'male';
}

export function buildFollowUpQuestions(strings: UIStrings): FollowUpQuestion[] {
  return [
    {
      id: 'breathing',
      prompt: strings.followUpStage.questions.breathing,
      isCriticalRedFlag: true,
    },
    {
      id: 'chestPain',
      prompt: strings.followUpStage.questions.chestPain,
      isCriticalRedFlag: true,
    },
    {
      id: 'unconsciousOrSeizures',
      prompt: strings.followUpStage.questions.unconsciousOrSeizures,
      isCriticalRedFlag: true,
    },
    {
      id: 'existingConditions',
      prompt: strings.followUpStage.questions.existingConditions,
      isCriticalRedFlag: false,
    },
  ];
}

export function evaluateTriage(
  symptomText: string,
  patientInfo: PatientInfo,
  followUpAnswers: FollowUpAnswer[],
  strings: UIStrings
): TriageDecision {
  const normalizedText = symptomText.toLowerCase();
  const reasons: string[] = [];

  // 1. Explicit critical Red Flag answers (always resolved in current UI language)
  const positiveCritical = followUpAnswers.filter(
    (a) => a.isCriticalRedFlag && a.answer === 'yes'
  );
  if (positiveCritical.length > 0) {
    const localizedQuestions = buildFollowUpQuestions(strings);
    for (const item of positiveCritical) {
      const localizedPrompt =
        localizedQuestions.find((q) => q.id === item.questionId)?.prompt ??
        item.questionText;
      reasons.push(localizedPrompt);
    }
    return {
      level: 'red',
      reasons,
      recommendedAction: strings.outcomeStage.redAction,
      safetyNote: strings.mandatoryDisclaimer,
      isConservativeEscalation: false,
    };
  }

  // 2. Red Flag keywords in free-text symptom description
  const matchedKeywords = RED_FLAG_KEYWORDS.filter((kw) =>
    normalizedText.includes(kw.toLowerCase())
  );
  if (matchedKeywords.length > 0) {
    reasons.push(
      `${strings.outcomeStage.reasons.keywordDetected} (${matchedKeywords[0]})`
    );
    return {
      level: 'red',
      reasons,
      recommendedAction: strings.outcomeStage.redAction,
      safetyNote: strings.mandatoryDisclaimer,
      isConservativeEscalation: true,
    };
  }

  // 3. Conservative handling for UNKNOWN or missing critical answers (never automatic Green)
  const criticalIds = ['breathing', 'chestPain', 'unconsciousOrSeizures'];
  const hasUnknownOrMissingCritical = criticalIds.some((id) => {
    const found = followUpAnswers.find((a) => a.questionId === id);
    return !found || found.answer === 'unsure';
  });
  if (hasUnknownOrMissingCritical) {
    reasons.push(strings.outcomeStage.reasons.criticalUnknown);
  }

  // 4. Higher-risk patient groups
  const isUnder5 =
    patientInfo.ageGroup === 'under_5' ||
    (patientInfo.ageYears !== null && patientInfo.ageYears < 5);
  const isElderly =
    patientInfo.ageGroup === '65_plus' ||
    (patientInfo.ageYears !== null && patientInfo.ageYears >= 65);

  const pregnancyRelevant = shouldAskPregnancyQuestion(
    patientInfo.sexAssignedAtBirth
  );
  const isPregnantOrPostpartum =
    pregnancyRelevant && patientInfo.pregnantOrPostpartum === 'yes';

  if (isUnder5) {
    reasons.push(strings.outcomeStage.reasons.under5);
  }
  if (isElderly) {
    reasons.push(strings.outcomeStage.reasons.elderly);
  }
  if (isPregnantOrPostpartum) {
    reasons.push(strings.outcomeStage.reasons.pregnant);
  }

  // 5. Existing conditions (diabetes, high BP, etc.)
  const existingAnswer = followUpAnswers.find(
    (a) => a.questionId === 'existingConditions'
  );
  if (existingAnswer && existingAnswer.answer !== 'no') {
    reasons.push(strings.outcomeStage.reasons.existingConditions);
  }

  // 6. Uncertain patient risk status (including unknown/unanswered pregnancy when relevant)
  const isPregnancyUncertain =
    pregnancyRelevant &&
    (patientInfo.pregnantOrPostpartum === 'unsure' ||
      patientInfo.pregnantOrPostpartum === null);

  if (patientInfo.ageGroup === 'unknown' || isPregnancyUncertain) {
    reasons.push(strings.outcomeStage.reasons.uncertainRisk);
  }

  if (reasons.length > 0) {
    return {
      level: 'yellow',
      reasons,
      recommendedAction: strings.outcomeStage.yellowAction,
      safetyNote: strings.mandatoryDisclaimer,
      isConservativeEscalation: true,
    };
  }

  // 7. Green outcome only when no red flags, no high-risk flags, and all critical answers are explicitly 'no'
  return {
    level: 'green',
    reasons: [strings.outcomeStage.reasons.noRisk],
    recommendedAction: strings.outcomeStage.greenAction,
    safetyNote: strings.mandatoryDisclaimer,
    isConservativeEscalation: false,
  };
}
