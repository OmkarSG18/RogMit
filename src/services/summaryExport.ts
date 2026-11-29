import type { UIStrings } from '../config/languages';
import type {
  AnswerValue,
  FollowUpAnswer,
  FollowUpQuestion,
  PatientInfo,
  TriageDecision,
} from '../types/triage';

export interface DoctorSummaryPayload {
  strings: UIStrings;
  patientInfo: PatientInfo;
  symptomText: string;
  symptomDuration: string;
  questions: FollowUpQuestion[];
  answers: FollowUpAnswer[];
  decision: TriageDecision;
  assessedAt: string;
}

function answerLabel(val: AnswerValue, strings: UIStrings): string {
  if (val === 'yes') return strings.followUpStage.yes;
  if (val === 'no') return strings.followUpStage.no;
  return strings.followUpStage.unknown;
}

export function formatDoctorSummaryText({
  strings,
  patientInfo,
  symptomText,
  symptomDuration,
  questions,
  answers,
  decision,
  assessedAt,
}: DoctorSummaryPayload): string {
  const outcomeTitle =
    decision.level === 'red'
      ? strings.outcomeStage.redTitle
      : decision.level === 'yellow'
        ? strings.outcomeStage.yellowTitle
        : strings.outcomeStage.greenTitle;

  const formattedDate = new Date(assessedAt).toLocaleString();
  const answerLines = answers.map((a) => {
    const prompt =
      questions.find((q) => q.id === a.questionId)?.prompt ?? a.questionText;
    return `- ${prompt}: ${answerLabel(a.answer, strings)}`;
  });

  return [
    `${strings.appName} — ${strings.summaryStage.title}`,
    `${strings.summaryStage.dateTimeLabel}: ${formattedDate}`,
    `${strings.summaryStage.patientLabel}: ${patientInfo.nameOrRelation || strings.summaryStage.notProvided}`,
    `${strings.summaryStage.ageLabel}: ${
      patientInfo.ageYears !== null
        ? `${patientInfo.ageYears} (${patientInfo.ageGroup})`
        : patientInfo.ageGroup
    }`,
    `${strings.summaryStage.symptomsLabel}: ${symptomText}`,
    `${strings.summaryStage.durationLabel}: ${symptomDuration || strings.summaryStage.notProvided}`,
    `${strings.summaryStage.answersLabel}:`,
    ...answerLines,
    `${strings.summaryStage.triageLabel}: ${outcomeTitle}`,
    `${strings.summaryStage.disclaimerLabel}: ${strings.mandatoryDisclaimer}`,
  ].join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy fallback
    }
  }

  if (typeof document === 'undefined') return false;
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand?.('copy') ?? false;
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function shareSummaryText(
  title: string,
  text: string
): Promise<'shared' | 'copied' | 'failed'> {
  if (
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function'
  ) {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch {
      // Fall back to clipboard copy if share was cancelled or unsupported
    }
  }

  const copied = await copyTextToClipboard(text);
  return copied ? 'copied' : 'failed';
}
