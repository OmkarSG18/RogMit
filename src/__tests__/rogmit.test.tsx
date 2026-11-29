import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { getUIStrings, LOCALE_MAP } from '../config/i18n';
import { SUPPORTED_LANGUAGES } from '../config/languages';
import {
  parseSpokenAnswer,
  parseSpokenPatientInfo,
} from '../services/speechRecognition';
import { sessionStorageService } from '../services/sessionStorage';
import {
  copyTextToClipboard,
  formatDoctorSummaryText,
  shareSummaryText,
} from '../services/summaryExport';
import { buildFollowUpQuestions, evaluateTriage } from '../services/triageEngine';
import type { LanguageCode, PatientInfo } from '../types/triage';

function collectLeafStrings(obj: unknown, prefix = ''): Array<[string, string]> {
  if (typeof obj === 'string') return [[prefix, obj]];
  if (Array.isArray(obj)) {
    return obj.flatMap((item, idx) =>
      collectLeafStrings(item, `${prefix}[${idx}]`)
    );
  }
  if (obj && typeof obj === 'object') {
    return Object.entries(obj).flatMap(([k, v]) =>
      collectLeafStrings(v, prefix ? `${prefix}.${k}` : k)
    );
  }
  return [];
}

class MockSpeechRecognition {
  static latestInstance: MockSpeechRecognition | null = null;
  lang = 'hi-IN';
  continuous = true;
  interimResults = true;
  maxAlternatives = 1;
  onresult: ((event: unknown) => void) | null = null;
  onerror: ((event: { error: string; message?: string }) => void) | null = null;
  onend: (() => void) | null = null;

  constructor() {
    MockSpeechRecognition.latestInstance = this;
  }

  start = vi.fn();
  stop = vi.fn(() => {
    this.onend?.();
  });
  abort = vi.fn();

  emitFinal(transcript: string) {
    this.onresult?.({
      resultIndex: 0,
      results: {
        length: 1,
        0: {
          isFinal: true,
          0: { transcript },
        },
      },
    });
    this.onend?.();
  }

  emitError(error: string) {
    this.onerror?.({ error, message: error });
    this.onend?.();
  }
}

describe('RogMit Language & Translation Completeness', () => {
  it('configures all 5 languages with BCP-47 speech codes', () => {
    const expected: Record<LanguageCode, string> = {
      hi: 'hi-IN',
      mr: 'mr-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      bn: 'bn-IN',
    };
    for (const [code, bcp47] of Object.entries(expected)) {
      const cfg = SUPPORTED_LANGUAGES[code as LanguageCode];
      expect(cfg.speechRecognitionLang).toBe(bcp47);
      expect(cfg.speechSynthesisLang).toBe(bcp47);
    }
  });

  it('has complete non-empty translations for all 5 languages without silent Hindi fallback', () => {
    const hiLeaves = collectLeafStrings(LOCALE_MAP.hi);
    expect(hiLeaves.length).toBeGreaterThan(50);

    for (const lang of ['mr', 'ta', 'te', 'bn'] as LanguageCode[]) {
      const locale = getUIStrings(lang);
      const leaves = collectLeafStrings(locale);
      expect(leaves.length).toBe(hiLeaves.length);

      for (const [key, val] of leaves) {
        expect(val.trim().length, `${lang}.${key} should be non-empty`).toBeGreaterThan(0);
      }

      // Verify major medical questions & stage headings are natively translated, not Hindi
      expect(locale.followUpStage.questions.breathing).not.toBe(
        LOCALE_MAP.hi.followUpStage.questions.breathing
      );
      expect(locale.followUpStage.questions.chestPain).not.toBe(
        LOCALE_MAP.hi.followUpStage.questions.chestPain
      );
      expect(locale.outcomeStage.redTitle).not.toBe(
        LOCALE_MAP.hi.outcomeStage.redTitle
      );
      expect(locale.welcomeSpokenGreeting).not.toBe(
        LOCALE_MAP.hi.welcomeSpokenGreeting
      );
    }
  });
});

describe('RogMit Deterministic Triage & Speech Parsers', () => {
  const hi = getUIStrings('hi');
  const basePatient: PatientInfo = {
    nameOrRelation: 'स्वयं',
    ageYears: 30,
    ageGroup: '5_to_64',
    pregnantOrPostpartum: 'no',
  };

  it('triggers RED on critical warning signs and never returns GREEN on unknown critical answers', () => {
    const questions = buildFollowUpQuestions(hi);

    const redDecision = evaluateTriage(
      'तेज बुखार',
      basePatient,
      questions.map((q) => ({
        questionId: q.id,
        questionText: q.prompt,
        answer: q.id === 'breathing' ? 'yes' : 'no',
        isCriticalRedFlag: q.isCriticalRedFlag,
      })),
      hi
    );
    expect(redDecision.level).toBe('red');

    const unknownCriticalDecision = evaluateTriage(
      'हल्का बुखार',
      basePatient,
      questions.map((q) => ({
        questionId: q.id,
        questionText: q.prompt,
        answer: q.id === 'chestPain' ? 'unsure' : 'no',
        isCriticalRedFlag: q.isCriticalRedFlag,
      })),
      hi
    );
    expect(unknownCriticalDecision.level).toBe('yellow');
    expect(unknownCriticalDecision.level).not.toBe('green');
  });

  it('escalates high-risk patients (under 5, 65+, pregnant, existing conditions) conservatively', () => {
    const questions = buildFollowUpQuestions(hi);
    const allNo = questions.map((q) => ({
      questionId: q.id,
      questionText: q.prompt,
      answer: 'no' as const,
      isCriticalRedFlag: q.isCriticalRedFlag,
    }));

    const childDecision = evaluateTriage(
      'बुखार',
      { ...basePatient, ageYears: 3, ageGroup: 'under_5' },
      allNo,
      hi
    );
    expect(childDecision.level).toBe('yellow');

    const greenDecision = evaluateTriage('हल्की खांसी', basePatient, allNo, hi);
    expect(greenDecision.level).toBe('green');
  });

  it('parses spoken YES / NO / UNKNOWN and patient age + relation', () => {
    expect(parseSpokenAnswer('हाँ')).toBe('yes');
    expect(parseSpokenAnswer('नहीं')).toBe('no');
    expect(parseSpokenAnswer('पता नहीं')).toBe('unsure');
    expect(parseSpokenAnswer('ஆம்')).toBe('yes');
    expect(parseSpokenAnswer('లేదు')).toBe('no');

    const parsed = parseSpokenPatientInfo('माँ 58 साल', 'hi');
    expect(parsed.ageYears).toBe(58);
    expect(parsed.relation).toBe('माँ');
  });
});

describe('RogMit Full Voice-First UI Flow & Fallback', () => {
  beforeEach(() => {
    localStorage.clear();
    MockSpeechRecognition.latestInstance = null;
    Object.defineProperty(window, 'SpeechRecognition', {
      writable: true,
      configurable: true,
      value: MockSpeechRecognition,
    });
  });

  it('completes the full 7-stage Hindi flow with voice input, confirmation, one-by-one follow-ups, and language switching without losing answers', () => {
    render(<App />);
    const hi = getUIStrings('hi');

    // Stage 1: Welcome greeting visible
    expect(screen.getByText(`“${hi.welcomeSpokenGreeting}”`)).toBeInTheDocument();

    // Start voice triage from Welcome
    fireEvent.click(screen.getByRole('button', { name: hi.micStartButton }));

    // Stage 2: Symptom description — emit voice transcript & confirm
    act(() => {
      MockSpeechRecognition.latestInstance?.emitFinal('दो दिन से तेज बुखार है');
    });
    expect(screen.getByText(hi.symptomStage.heardPrefix)).toBeInTheDocument();
    expect(screen.getByText(hi.symptomStage.confirmPrompt)).toBeInTheDocument();

    // Select duration and confirm
    fireEvent.click(
      screen.getByRole('button', { name: hi.symptomStage.durationOptions.fewDays })
    );
    fireEvent.click(
      screen.getByRole('button', { name: hi.symptomStage.confirmButton })
    );

    // Stage 3: Patient info
    expect(
      screen.getByRole('heading', { name: hi.patientStage.title })
    ).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText(hi.patientStage.relationLabel), {
      target: { value: 'माँ' },
    });
    fireEvent.change(screen.getByLabelText(hi.patientStage.ageLabel), {
      target: { value: '58' },
    });
    fireEvent.click(screen.getByRole('button', { name: hi.continueButton }));

    // Stage 4: Follow-up questions one at a time (5 questions)
    expect(screen.getByText('सवाल 1 / 5')).toBeInTheDocument();
    expect(
      screen.getByText(hi.followUpStage.questions.breathing)
    ).toBeInTheDocument();

    // Switch language to Marathi mid-flow and verify symptoms & patient info are preserved
    fireEvent.change(screen.getByLabelText(hi.languageLabel), {
      target: { value: 'mr' },
    });
    const mr = getUIStrings('mr');
    expect(
      screen.getByText(mr.followUpStage.questions.breathing)
    ).toBeInTheDocument();

    // Answer all 5 questions (NO, NO, NO, NO, NO)
    for (let i = 0; i < 5; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: mr.followUpStage.no }));
    }

    // Stage 5: Triage Outcome (Green)
    expect(screen.getByText(mr.outcomeStage.greenTitle)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: mr.outcomeStage.viewSummaryButton })
    );

    // Stage 6: Doctor Summary preserves symptom, duration, and patient info
    expect(
      screen.getByRole('heading', { name: mr.summaryStage.title })
    ).toBeInTheDocument();
    expect(screen.getByText('दो दिन से तेज बुखार है')).toBeInTheDocument();
    expect(screen.getByText('माँ')).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: mr.summaryStage.finishButton })
    );

    // Stage 7: Closing Disclaimer
    expect(screen.getByText(mr.closingStage.title)).toBeInTheDocument();
    expect(screen.getAllByText(mr.mandatoryDisclaimer).length).toBeGreaterThan(0);
  });

  it('shows retry and automatically displays fallback notice after two speech recognition failures', () => {
    render(<App />);
    const hi = getUIStrings('hi');

    fireEvent.click(screen.getByRole('button', { name: hi.orTypeInstead }));
    expect(screen.getByText(hi.symptomStage.title)).toBeInTheDocument();

    // Failure 1
    fireEvent.click(
      screen.getByRole('button', { name: hi.symptomStage.tapToSpeak })
    );
    act(() => {
      MockSpeechRecognition.latestInstance?.emitError('no-speech');
    });
    expect(screen.getByRole('alert')).toHaveTextContent(hi.speechErrors.noSpeech);
    expect(
      screen.getByRole('button', { name: hi.retryMicButton })
    ).toBeInTheDocument();

    // Failure 2 -> triggers automatic fallback notice
    fireEvent.click(screen.getByRole('button', { name: hi.retryMicButton }));
    act(() => {
      MockSpeechRecognition.latestInstance?.emitError('network');
    });
    expect(
      screen.getByText(hi.speechErrors.fallbackActivatedNotice)
    ).toBeInTheDocument();
  });

  it('prevents GREEN on missing critical answers and handles contradictory pregnancy answers conservatively', () => {
    const hi = getUIStrings('hi');
    const questions = buildFollowUpQuestions(hi);

    // Missing critical answers -> must not be GREEN
    const missingCritical = evaluateTriage(
      'हल्की खांसी',
      {
        nameOrRelation: 'स्वयं',
        ageYears: 28,
        ageGroup: '5_to_64',
        pregnantOrPostpartum: 'no',
      },
      [],
      hi
    );
    expect(missingCritical.level).toBe('yellow');

    // Contradictory pregnancy answers (Stage 3: yes, Stage 4: no) -> conservative YELLOW
    const contradictoryPregnancy = evaluateTriage(
      'सिरदर्द',
      {
        nameOrRelation: 'बहन',
        ageYears: 26,
        ageGroup: '5_to_64',
        pregnantOrPostpartum: 'yes',
      },
      questions.map((q) => ({
        questionId: q.id,
        questionText: q.prompt,
        answer: 'no',
        isCriticalRedFlag: q.isCriticalRedFlag,
      })),
      hi
    );
    expect(contradictoryPregnancy.level).toBe('yellow');
  });

  it('persists summaries to LocalStorage, formats Doctor Summary, and handles clipboard/share fallback', async () => {
    localStorage.clear();
    const hi = getUIStrings('hi');
    const questions = buildFollowUpQuestions(hi);
    const answers = questions.map((q) => ({
      questionId: q.id,
      questionText: q.prompt,
      answer: 'no' as const,
      isCriticalRedFlag: q.isCriticalRedFlag,
    }));
    const patient = {
      nameOrRelation: 'पिताजी',
      ageYears: 68,
      ageGroup: '65_plus' as const,
      pregnantOrPostpartum: 'no' as const,
    };
    const decision = evaluateTriage('हल्का बुखार', patient, answers, hi);
    expect(decision.level).toBe('yellow');

    const assessedAt = '2026-11-29T12:00:00.000Z';
    const summaryText = formatDoctorSummaryText({
      strings: hi,
      patientInfo: patient,
      symptomText: 'हल्का बुखार',
      symptomDuration: '2–3 दिन से',
      questions,
      answers,
      decision,
      assessedAt,
    });
    expect(summaryText).toContain('पिताजी');
    expect(summaryText).toContain('हल्का बुखार');
    expect(summaryText).toContain('2–3 दिन से');
    expect(summaryText).toContain(hi.mandatoryDisclaimer);

    sessionStorageService.saveSummary({
      id: 'test-1',
      createdAt: assessedAt,
      language: 'hi',
      patientInfo: patient,
      symptomText: 'हल्का बुखार',
      symptomDuration: '2–3 दिन से',
      followUpAnswers: answers,
      decision,
    });
    expect(sessionStorageService.listSummaries()).toHaveLength(1);

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: undefined,
    });

    expect(await copyTextToClipboard(summaryText)).toBe(true);
    expect(writeText).toHaveBeenCalledWith(summaryText);

    const shareResult = await shareSummaryText(hi.summaryStage.title, summaryText);
    expect(shareResult).toBe('copied');
  });

  it('preserves data on backward navigation and displays offline notice when offline', () => {
    render(<App />);
    const hi = getUIStrings('hi');

    // Simulate offline event
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText(hi.offlineNotice)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: hi.orTypeInstead }));
    fireEvent.change(screen.getByLabelText(hi.symptomStage.title), {
      target: { value: 'सीने में दर्द' },
    });
    fireEvent.click(screen.getByRole('button', { name: hi.continueButton }));

    // Go back from Patient Info to Symptom Description and verify symptom text is preserved
    fireEvent.click(screen.getByRole('button', { name: hi.backButton }));
    expect(screen.getByLabelText(hi.symptomStage.title)).toHaveValue(
      'सीने में दर्द'
    );
  });
});
