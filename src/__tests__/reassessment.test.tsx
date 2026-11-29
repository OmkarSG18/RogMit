import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { getUIStrings, LOCALE_MAP } from '../config/i18n';
import { generateHealthGuidance } from '../services/guidanceEngine';
import { evaluateReassessment } from '../services/reassessmentEngine';
import { formatStructuredReportText } from '../services/reportFormatter';
import { sessionStorageService } from '../services/sessionStorage';
import { buildFollowUpQuestions, evaluateTriage } from '../services/triageEngine';
import type {
  FollowUpAnswer,
  LanguageCode,
  PatientInfo,
  SavedSummary,
} from '../types/triage';

const ALL_LANGS: LanguageCode[] = ['kn', 'en', 'hi', 'mr', 'ta', 'te', 'bn'];

function makeSavedSummary(
  level: 'green' | 'yellow' | 'red',
  overrides: Partial<SavedSummary> = {}
): SavedSummary {
  const en = getUIStrings('en');
  const questions = buildFollowUpQuestions(en);
  const patient: PatientInfo = {
    nameOrRelation: 'Self',
    ageYears: level === 'yellow' ? 70 : 30,
    ageGroup: level === 'yellow' ? '65_plus' : '5_to_64',
    sexAssignedAtBirth: 'male',
    pregnantOrPostpartum: null,
  };
  const answers: FollowUpAnswer[] = questions.map((q) => ({
    questionId: q.id,
    questionText: q.prompt,
    answer:
      level === 'red' && q.id === 'breathing' ? ('yes' as const) : ('no' as const),
    isCriticalRedFlag: q.isCriticalRedFlag,
  }));
  const decision = evaluateTriage('Fever and cough', patient, answers, en);
  expect(decision.level).toBe(level);

  return {
    schemaVersion: 2,
    id: `summary-${level}`,
    createdAt: '2026-11-29T10:00:00.000Z',
    language: 'en',
    patientInfo: patient,
    symptomText: 'Fever and cough',
    symptomDuration: '2 days',
    followUpAnswers: answers,
    decision,
    reassessments: [],
    ...overrides,
  };
}

function makeCriticalAnswers(
  strings: ReturnType<typeof getUIStrings>,
  override: Partial<Record<string, 'yes' | 'no' | 'unsure'>> = {}
): FollowUpAnswer[] {
  return buildFollowUpQuestions(strings)
    .filter((q) => q.isCriticalRedFlag)
    .map((q) => ({
      questionId: q.id,
      questionText: q.prompt,
      answer: override[q.id] ?? 'no',
      isCriticalRedFlag: true,
    }));
}

describe('RogMit V2 Stage 3 — Follow-Up & Reassessment Engine', () => {
  const en = getUIStrings('en');

  beforeEach(() => {
    localStorage.clear();
  });

  it('A & B: handles GREEN followed by unchanged (GREEN) and GREEN followed by new emergency sign (RED)', () => {
    const greenOrig = makeSavedSummary('green');

    const unchanged = evaluateReassessment(
      greenOrig,
      {
        trend: 'unchanged',
        newSymptoms: '',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en),
        pregnancyWarning: null,
      },
      en
    );
    expect(unchanged.record.decision.level).toBe('green');

    const newEmergency = evaluateReassessment(
      greenOrig,
      {
        trend: 'worsened',
        newSymptoms: 'Severe chest pain',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en, { chestPain: 'yes' }),
        pregnancyWarning: null,
      },
      en
    );
    expect(newEmergency.record.decision.level).toBe('red');
  });

  it('C & D: handles YELLOW followed by worsening (YELLOW), improvement (protected YELLOW), and new emergency sign (RED)', () => {
    const yellowOrig = makeSavedSummary('yellow');

    const worsened = evaluateReassessment(
      yellowOrig,
      {
        trend: 'worsened',
        newSymptoms: 'More weakness',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en),
        pregnancyWarning: null,
      },
      en
    );
    expect(worsened.record.decision.level).toBe('yellow');

    const improved = evaluateReassessment(
      yellowOrig,
      {
        trend: 'improved',
        newSymptoms: '',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en),
        pregnancyWarning: null,
      },
      en
    );
    expect(improved.record.decision.level).toBe('yellow');
    expect(improved.record.decision.reasons).toContain(
      en.reassessment.yellowProtectedReason
    );

    const emergency = evaluateReassessment(
      yellowOrig,
      {
        trend: 'worsened',
        newSymptoms: '',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en, {
          unconsciousOrSeizures: 'yes',
        }),
        pregnancyWarning: null,
      },
      en
    );
    expect(emergency.record.decision.level).toBe('red');
  });

  it('E & F: protects existing RED result even when patient reports improvement, and keeps RED on worsening', () => {
    const redOrig = makeSavedSummary('red');

    const improvedRed = evaluateReassessment(
      redOrig,
      {
        trend: 'improved',
        newSymptoms: '',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en),
        pregnancyWarning: null,
      },
      en
    );
    expect(improvedRed.record.decision.level).toBe('red');
    expect(improvedRed.record.decision.reasons).toContain(
      en.reassessment.redProtectedReason
    );

    const worsenedRed = evaluateReassessment(
      redOrig,
      {
        trend: 'worsened',
        newSymptoms: 'Cannot breathe',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en, { breathing: 'yes' }),
        pregnancyWarning: null,
      },
      en
    );
    expect(worsenedRed.record.decision.level).toBe('red');
  });

  it('G: treats unknown or incomplete critical answers conservatively (never GREEN)', () => {
    const greenOrig = makeSavedSummary('green');

    const incomplete = evaluateReassessment(
      greenOrig,
      {
        trend: 'improved',
        newSymptoms: '',
        consultedDoctor: 'no',
        criticalAnswers: [], // incomplete critical answers
        pregnancyWarning: null,
      },
      en
    );
    expect(incomplete.record.decision.level).toBe('yellow');
  });

  it('H, I & K: preserves original consultation unchanged, retains multiple follow-ups chronologically, and includes both in report', () => {
    const greenOrig = makeSavedSummary('green');
    sessionStorageService.saveSummary(greenOrig);

    const first = evaluateReassessment(
      greenOrig,
      {
        trend: 'unchanged',
        newSymptoms: '',
        consultedDoctor: 'no',
        criticalAnswers: makeCriticalAnswers(en),
        pregnancyWarning: null,
      },
      en,
      '2026-11-29T12:00:00.000Z'
    );
    sessionStorageService.appendReassessment(greenOrig.id, first.record);

    const second = evaluateReassessment(
      greenOrig,
      {
        trend: 'worsened',
        newSymptoms: 'High fever returned',
        consultedDoctor: 'yes',
        criticalAnswers: makeCriticalAnswers(en),
        pregnancyWarning: null,
      },
      en,
      '2026-11-29T15:00:00.000Z'
    );
    const updatedList = sessionStorageService.appendReassessment(
      greenOrig.id,
      second.record
    );

    const stored = updatedList.find((s) => s.id === greenOrig.id)!;
    // Original consultation unchanged
    expect(stored.decision.level).toBe('green');
    expect(stored.symptomText).toBe('Fever and cough');
    // Multiple follow-ups retained in chronological order
    expect(stored.reassessments).toHaveLength(2);
    expect(stored.reassessments![0].assessedAt).toBe('2026-11-29T12:00:00.000Z');
    expect(stored.reassessments![1].assessedAt).toBe('2026-11-29T15:00:00.000Z');

    // Report includes both original and follow-up info
    const guidance = generateHealthGuidance(
      stored.symptomText,
      stored.patientInfo,
      stored.followUpAnswers,
      stored.decision,
      en
    );
    const reportText = formatStructuredReportText({
      strings: en,
      patientInfo: stored.patientInfo,
      symptomText: stored.symptomText,
      symptomDuration: stored.symptomDuration,
      questions: buildFollowUpQuestions(en),
      answers: stored.followUpAnswers,
      decision: stored.decision,
      guidance,
      assessedAt: stored.createdAt,
      reassessments: stored.reassessments,
    });
    expect(reportText).toContain(en.reassessment.historySectionTitle);
    expect(reportText).toContain('High fever returned');
    expect(reportText).toContain('Fever and cough');
  });

  it('has complete 7-language reassessment translations with zero English fallback in Kannada', () => {
    for (const lang of ALL_LANGS) {
      const s = getUIStrings(lang);
      expect(s.reassessment.title.trim().length).toBeGreaterThan(0);
      expect(s.reassessment.redProtectedReason.trim().length).toBeGreaterThan(0);
      if (lang !== 'en') {
        expect(s.reassessment.title).not.toBe(LOCALE_MAP.en.reassessment.title);
        expect(s.reassessment.trendImproved).not.toBe(
          LOCALE_MAP.en.reassessment.trendImproved
        );
      }
    }
  });
});

describe('RogMit V2 Stage 3 — UI Persistence & Language Switching', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('J & L: preserves follow-up answers across language switches and persists consultation history across app reload', () => {
    const orig = makeSavedSummary('green');
    sessionStorageService.saveSummary(orig);

    const { unmount } = render(<App />);
    const kn = getUIStrings('kn');
    const en = getUIStrings('en');

    // Open Saved Summaries -> Follow-Up / Reassess
    fireEvent.click(
      screen.getAllByRole('button', {
        name: new RegExp(kn.savedSummariesButton),
      })[0]
    );
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(kn.reassessment.buttonLabel) })
    );

    // Fill follow-up in Kannada
    fireEvent.click(
      screen.getByRole('button', { name: kn.reassessment.trendWorsened })
    );
    fireEvent.change(
      screen.getByLabelText(kn.reassessment.newSymptomsLabel),
      { target: { value: 'ತಲೆಸುತ್ತು' } }
    );

    // Switch language to English -> entered follow-up answers are preserved
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'en' },
    });
    expect(
      screen.getByRole('button', { name: en.reassessment.trendWorsened })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByLabelText(en.reassessment.newSymptomsLabel)
    ).toHaveValue('ತಲೆಸುತ್ತು');

    // Submit reassessment
    fireEvent.click(
      screen.getByRole('button', { name: en.reassessment.submitButton })
    );
    expect(
      screen.getByText(en.reassessment.resultTitle)
    ).toBeInTheDocument();

    // Simulate app reload (unmount and re-render) -> saved history & reassessment persist
    unmount();
    cleanup();
    render(<App />);
    fireEvent.click(
      screen.getAllByRole('button', {
        name: new RegExp(kn.savedSummariesButton),
      })[0]
    );
    expect(screen.getByText('Fever and cough')).toBeInTheDocument();
    expect(
      within(screen.getByRole('dialog')).getByText('1')
    ).toBeInTheDocument();
  });

  it('enforces the 30-consultation storage limit and deletes single records without affecting others', () => {
    for (let i = 1; i <= 32; i += 1) {
      sessionStorageService.saveSummary(
        makeSavedSummary('green', { id: `cap-${i}`, symptomText: `Symptom ${i}` })
      );
    }
    const stored = sessionStorageService.listSummaries();
    expect(stored).toHaveLength(30);
    expect(stored[0].id).toBe('cap-32');

    const afterDelete = sessionStorageService.deleteSummary('cap-32');
    expect(afterDelete).toHaveLength(29);
    expect(afterDelete.some((s) => s.id === 'cap-31')).toBe(true);
  });
});
