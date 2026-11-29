import type { UIStrings } from '../config/languages';
import type {
  ConsultationMode,
  FollowUpAnswer,
  FollowUpQuestion,
  PatientInfo,
  ReassessmentRecord,
  TriageDecision,
} from '../types/triage';
import { generateHealthGuidance } from './guidanceEngine';
import {
  formatAgeGroupLabel,
  formatStructuredReportText,
  sexLabel,
} from './reportFormatter';

export { formatAgeGroupLabel, sexLabel };

export interface DoctorSummaryPayload {
  strings: UIStrings;
  consultationMode?: ConsultationMode;
  patientInfo: PatientInfo;
  symptomText: string;
  symptomDuration: string;
  questions: FollowUpQuestion[];
  answers: FollowUpAnswer[];
  decision: TriageDecision;
  assessedAt: string;
  reassessments?: ReassessmentRecord[];
}

export function formatDoctorSummaryText(payload: DoctorSummaryPayload): string {
  const guidance = generateHealthGuidance(
    payload.symptomText,
    payload.patientInfo,
    payload.answers,
    payload.decision,
    payload.strings
  );
  return formatStructuredReportText({
    ...payload,
    guidance,
  });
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
