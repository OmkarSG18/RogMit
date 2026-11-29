import type { UIStrings } from '../config/languages';
import type {
  AnswerValue,
  ConsultationMode,
  FollowUpAnswer,
  FollowUpQuestion,
  PatientInfo,
  ReassessmentRecord,
  SexAssignedAtBirth,
  SymptomTrend,
  TriageDecision,
} from '../types/triage';
import type { HealthGuidance } from './guidanceEngine';
import { shouldAskPregnancyQuestion } from './triageEngine';

export interface StructuredDoctorReport {
  assessedAtFormatted: string;
  patientReported: {
    nameOrRelation: string;
    ageDisplay: string;
    sexDisplay: string | null;
    pregnancyDisplay: string | null;
    mainComplaint: string;
    symptoms: string;
    duration: string;
    medicalHistory: string;
    followUpItems: Array<{ prompt: string; answerLabel: string }>;
  };
  systemAssessment: {
    positiveFindings: string[];
    negativeFindings: string[];
    triageLevel: TriageDecision['level'];
    triageTitle: string;
    reasons: string[];
    guidanceSummary: string;
    timeframe: string;
    nextSteps: string[];
  };
  followUpHistory: Array<{
    assessedAtFormatted: string;
    trendLabel: string;
    newSymptoms: string;
    consultedDoctorLabel: string;
    triageLevel: TriageDecision['level'];
    triageTitle: string;
    reasons: string[];
    guidanceSummary: string;
  }>;
  disclaimers: {
    notOfficialRecord: string;
    mandatoryDisclaimer: string;
  };
}

export interface DoctorReportInput {
  strings: UIStrings;
  consultationMode?: ConsultationMode;
  patientInfo: PatientInfo;
  symptomText: string;
  symptomDuration: string;
  questions: FollowUpQuestion[];
  answers: FollowUpAnswer[];
  decision: TriageDecision;
  guidance: HealthGuidance;
  assessedAt: string;
  reassessments?: ReassessmentRecord[];
}

export function answerLabel(val: AnswerValue, strings: UIStrings): string {
  if (val === 'yes') return strings.followUpStage.yes;
  if (val === 'no') return strings.followUpStage.no;
  return strings.followUpStage.unknown;
}

export function sexLabel(sex: SexAssignedAtBirth, strings: UIStrings): string {
  return strings.patientStage.sexOptions[sex];
}

export function formatAgeGroupLabel(
  ageGroup: PatientInfo['ageGroup'],
  strings: UIStrings
): string {
  switch (ageGroup) {
    case 'under_5':
      return strings.patientStage.ageUnder5;
    case '5_to_64':
      return strings.patientStage.age5to64;
    case '65_plus':
      return strings.patientStage.age65Plus;
    default:
      return strings.patientStage.ageUnknown;
  }
}

export function trendLabel(trend: SymptomTrend, strings: UIStrings): string {
  if (trend === 'improved') return strings.reassessment.trendImproved;
  if (trend === 'worsened') return strings.reassessment.trendWorsened;
  return strings.reassessment.trendUnchanged;
}

export function buildStructuredDoctorReport({
  strings,
  patientInfo,
  symptomText,
  symptomDuration,
  questions,
  answers,
  decision,
  guidance,
  assessedAt,
  reassessments = [],
}: DoctorReportInput): StructuredDoctorReport {
  const ageGroupText = formatAgeGroupLabel(patientInfo.ageGroup, strings);
  const ageDisplay =
    patientInfo.ageYears !== null
      ? `${patientInfo.ageYears} (${ageGroupText})`
      : ageGroupText;

  const sexDisplay =
    patientInfo.sexAssignedAtBirth !== null
      ? sexLabel(patientInfo.sexAssignedAtBirth, strings)
      : null;

  const pregnancyRelevant = shouldAskPregnancyQuestion(
    patientInfo.sexAssignedAtBirth
  );
  const pregnancyDisplay =
    pregnancyRelevant && patientInfo.pregnantOrPostpartum !== null
      ? answerLabel(patientInfo.pregnantOrPostpartum, strings)
      : null;

  const existingCondAnswer = answers.find(
    (a) => a.questionId === 'existingConditions'
  );
  const medicalHistory = existingCondAnswer
    ? `${existingCondAnswer.questionText}: ${answerLabel(existingCondAnswer.answer, strings)}`
    : strings.summaryStage.notProvided;

  const followUpItems = answers.map((a) => {
    const prompt =
      questions.find((q) => q.id === a.questionId)?.prompt ?? a.questionText;
    return {
      prompt,
      answerLabel: answerLabel(a.answer, strings),
    };
  });

  const positiveFindings: string[] = [];
  const negativeFindings: string[] = [];

  for (const a of answers) {
    const prompt =
      questions.find((q) => q.id === a.questionId)?.prompt ?? a.questionText;
    if (a.answer === 'yes' || a.answer === 'unsure') {
      positiveFindings.push(`${prompt} (${answerLabel(a.answer, strings)})`);
    } else {
      negativeFindings.push(prompt);
    }
  }

  if (pregnancyRelevant && patientInfo.pregnantOrPostpartum === 'yes') {
    positiveFindings.push(
      `${strings.summaryStage.pregnancyLabel}: ${strings.patientStage.yes}`
    );
  } else if (pregnancyRelevant && patientInfo.pregnantOrPostpartum === 'no') {
    negativeFindings.push(
      `${strings.summaryStage.pregnancyLabel}: ${strings.patientStage.no}`
    );
  }

  const triageTitle =
    decision.level === 'red'
      ? strings.outcomeStage.redTitle
      : decision.level === 'yellow'
        ? strings.outcomeStage.yellowTitle
        : strings.outcomeStage.greenTitle;

  const firstClause = symptomText.split(/[.,।\n]/)[0]?.trim() || symptomText;

  return {
    assessedAtFormatted: new Date(assessedAt).toLocaleString(),
    patientReported: {
      nameOrRelation:
        patientInfo.nameOrRelation || strings.summaryStage.notProvided,
      ageDisplay,
      sexDisplay,
      pregnancyDisplay,
      mainComplaint: firstClause,
      symptoms: symptomText,
      duration: symptomDuration || strings.summaryStage.notProvided,
      medicalHistory,
      followUpItems,
    },
    systemAssessment: {
      positiveFindings,
      negativeFindings,
      triageLevel: decision.level,
      triageTitle,
      reasons: decision.reasons,
      guidanceSummary: `${guidance.assessmentSummary} ${guidance.nonDiagnosticNotice}`,
      timeframe: guidance.timeframe,
      nextSteps: guidance.nextSteps,
    },
    followUpHistory: reassessments.map((r) => ({
      assessedAtFormatted: new Date(r.assessedAt).toLocaleString(),
      trendLabel: trendLabel(r.trend, strings),
      newSymptoms: r.newSymptoms || strings.report.noneReported,
      consultedDoctorLabel: answerLabel(r.consultedDoctor, strings),
      triageLevel: r.decision.level,
      triageTitle:
        r.decision.level === 'red'
          ? strings.outcomeStage.redTitle
          : r.decision.level === 'yellow'
            ? strings.outcomeStage.yellowTitle
            : strings.outcomeStage.greenTitle,
      reasons: r.decision.reasons,
      guidanceSummary: r.guidanceSummary,
    })),
    disclaimers: {
      notOfficialRecord: strings.report.notOfficialRecordNotice,
      mandatoryDisclaimer: strings.mandatoryDisclaimer,
    },
  };
}

export function formatStructuredReportText(input: DoctorReportInput): string {
  const report = buildStructuredDoctorReport(input);
  const { strings, consultationMode = 'patient' } = input;

  const lines: string[] = [
    `${strings.appName} — ${strings.summaryStage.title}`,
    ...(consultationMode === 'asha_anm'
      ? [`[${strings.ashaMode.workerAssistedTag}]`]
      : []),
    `${strings.summaryStage.dateTimeLabel}: ${report.assessedAtFormatted}`,
    '',
    `[${
      consultationMode === 'asha_anm'
        ? `${strings.report.patientReportedSection} / ${strings.ashaMode.workerEnteredSection}`
        : strings.report.patientReportedSection
    }]`,
    `${strings.summaryStage.patientLabel}: ${report.patientReported.nameOrRelation}`,
    `${strings.summaryStage.ageLabel}: ${report.patientReported.ageDisplay}`,
  ];

  if (report.patientReported.sexDisplay) {
    lines.push(
      `${strings.summaryStage.sexLabel}: ${report.patientReported.sexDisplay}`
    );
  }
  if (report.patientReported.pregnancyDisplay) {
    lines.push(
      `${strings.summaryStage.pregnancyLabel}: ${report.patientReported.pregnancyDisplay}`
    );
  }

  lines.push(
    `${strings.report.mainComplaintLabel}: ${report.patientReported.mainComplaint}`,
    `${strings.summaryStage.symptomsLabel}: ${report.patientReported.symptoms}`,
    `${strings.summaryStage.durationLabel}: ${report.patientReported.duration}`,
    `${strings.report.medicalHistoryLabel}: ${report.patientReported.medicalHistory}`,
    `${strings.summaryStage.answersLabel}:`,
    ...report.patientReported.followUpItems.map(
      (item) => `- ${item.prompt}: ${item.answerLabel}`
    ),
    '',
    `[${strings.report.systemAssessmentSection}]`,
    `${strings.report.positiveFindingsLabel}: ${
      report.systemAssessment.positiveFindings.length > 0
        ? report.systemAssessment.positiveFindings.join('; ')
        : strings.report.noneReported
    }`,
    `${strings.report.negativeFindingsLabel}: ${
      report.systemAssessment.negativeFindings.length > 0
        ? report.systemAssessment.negativeFindings.join('; ')
        : strings.report.noneReported
    }`,
    `${strings.summaryStage.triageLabel}: ${report.systemAssessment.triageTitle}`,
    `${strings.outcomeStage.reasonsTitle}:`,
    ...report.systemAssessment.reasons.map((r) => `- ${r}`),
    `${strings.report.guidanceProvidedLabel}: ${report.systemAssessment.guidanceSummary}`,
    `${strings.guidance.timeframeLabel}: ${report.systemAssessment.timeframe}`,
    `${strings.report.nextStepsLabel}:`,
    ...report.systemAssessment.nextSteps.map((s) => `- ${s}`),
    ...(report.followUpHistory.length > 0
      ? [
          '',
          `[${strings.reassessment.historySectionTitle}]`,
          ...report.followUpHistory.flatMap((item, idx) => [
            `${strings.reassessment.followUpEntryLabel} #${idx + 1} (${item.assessedAtFormatted})`,
            `- ${strings.reassessment.trendQuestion}: ${item.trendLabel}`,
            `- ${strings.reassessment.newSymptomsLabel}: ${item.newSymptoms}`,
            `- ${strings.reassessment.consultedDoctorLabel}: ${item.consultedDoctorLabel}`,
            `- ${strings.summaryStage.triageLabel}: ${item.triageTitle}`,
            ...item.reasons.map((r) => `  * ${r}`),
            `- ${strings.report.guidanceProvidedLabel}: ${item.guidanceSummary}`,
          ]),
        ]
      : []),
    '',
    `${strings.summaryStage.disclaimerLabel}: ${report.disclaimers.mandatoryDisclaimer}`,
    report.disclaimers.notOfficialRecord
  );

  return lines.join('\n');
}
