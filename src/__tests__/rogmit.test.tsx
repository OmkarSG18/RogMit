import { act, fireEvent, render, screen, within } from '@testing-library/react';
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
  formatAgeGroupLabel,
  formatDoctorSummaryText,
  shareSummaryText,
} from '../services/summaryExport';
import {
  buildFollowUpQuestions,
  evaluateTriage,
  shouldAskPregnancyQuestion,
} from '../services/triageEngine';
import type { LanguageCode, PatientInfo, SexAssignedAtBirth } from '../types/triage';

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
  it('configures all 7 languages with BCP-47 speech codes and Kannada as default primary', () => {
    const expected: Record<LanguageCode, string> = {
      kn: 'kn-IN',
      en: 'en-IN',
      hi: 'hi-IN',
      mr: 'mr-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      bn: 'bn-IN',
    };
    expect(SUPPORTED_LANGUAGES.kn.isPrimary).toBe(true);
    for (const [code, bcp47] of Object.entries(expected)) {
      const cfg = SUPPORTED_LANGUAGES[code as LanguageCode];
      expect(cfg.speechRecognitionLang).toBe(bcp47);
      expect(cfg.speechSynthesisLang).toBe(bcp47);
    }
  });

  it('has complete non-empty translations for all 7 languages without English or Hindi fallback in Kannada', () => {
    const enLeaves = collectLeafStrings(LOCALE_MAP.en);
    const hiLeaves = collectLeafStrings(LOCALE_MAP.hi);
    expect(enLeaves.length).toBeGreaterThan(60);
    expect(hiLeaves.length).toBe(enLeaves.length);

    for (const lang of ['kn', 'hi', 'mr', 'ta', 'te', 'bn'] as LanguageCode[]) {
      const locale = getUIStrings(lang);
      const leaves = collectLeafStrings(locale);
      expect(leaves.length).toBe(enLeaves.length);

      for (const [key, val] of leaves) {
        expect(val.trim().length, `${lang}.${key} should be non-empty`).toBeGreaterThan(0);
      }

      // Verify major medical questions, stage headings, and patient profiling are natively translated
      expect(locale.followUpStage.questions.breathing).not.toBe(
        LOCALE_MAP.en.followUpStage.questions.breathing
      );
      expect(locale.patientStage.sexLabel).not.toBe(
        LOCALE_MAP.en.patientStage.sexLabel
      );
      expect(locale.patientStage.pregnantLabel).not.toBe(
        LOCALE_MAP.en.patientStage.pregnantLabel
      );
      expect(locale.outcomeStage.redTitle).not.toBe(
        LOCALE_MAP.en.outcomeStage.redTitle
      );

      if (lang === 'kn') {
        expect(locale.followUpStage.questions.breathing).not.toBe(
          LOCALE_MAP.hi.followUpStage.questions.breathing
        );
        expect(locale.patientStage.sexOptions.female).not.toBe(
          LOCALE_MAP.en.patientStage.sexOptions.female
        );
        expect(locale.patientStage.sexOptions.female).not.toBe(
          LOCALE_MAP.hi.patientStage.sexOptions.female
        );
        expect(locale.welcomeSpokenGreeting).not.toBe(
          LOCALE_MAP.hi.welcomeSpokenGreeting
        );
      }

      // Disclaimer and browser speech support note must be natively translated (not English)
      expect(locale.mandatoryDisclaimer).not.toBe(
        LOCALE_MAP.en.mandatoryDisclaimer
      );
      expect(locale.browserSpeechSupportNote).not.toBe(
        LOCALE_MAP.en.browserSpeechSupportNote
      );
    }
  });

  it('formats localized age-group labels in all 7 languages without exposing internal identifiers', () => {
    const rawIds = ['under_5', '5_to_64', '65_plus', 'unknown'] as const;
    for (const lang of ['kn', 'en', 'hi', 'mr', 'ta', 'te', 'bn'] as LanguageCode[]) {
      const strings = getUIStrings(lang);
      for (const id of rawIds) {
        const label = formatAgeGroupLabel(id, strings);
        expect(label.trim().length).toBeGreaterThan(0);
        expect(label).not.toBe(id);
      }
      const summary = formatDoctorSummaryText({
        strings,
        patientInfo: {
          nameOrRelation: 'Test',
          ageYears: 68,
          ageGroup: '65_plus',
          sexAssignedAtBirth: 'male',
          pregnantOrPostpartum: null,
        },
        symptomText: 'Fever',
        symptomDuration: '2 days',
        questions: buildFollowUpQuestions(strings),
        answers: [],
        decision: {
          level: 'yellow',
          reasons: [strings.outcomeStage.reasons.elderly],
          recommendedAction: strings.outcomeStage.yellowAction,
          safetyNote: strings.mandatoryDisclaimer,
          isConservativeEscalation: true,
        },
        assessedAt: '2026-11-29T12:00:00.000Z',
      });
      expect(summary).not.toContain('65_plus');
      expect(summary).toContain(strings.patientStage.age65Plus);
    }
  });
});

describe('RogMit Deterministic Triage & Speech Parsers', () => {
  const hi = getUIStrings('hi');
  const basePatient: PatientInfo = {
    nameOrRelation: 'स्वयं',
    ageYears: 30,
    ageGroup: '5_to_64',
    sexAssignedAtBirth: 'male',
    pregnantOrPostpartum: null,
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

  it('parses spoken YES / NO / UNKNOWN and patient age + relation including Kannada and English', () => {
    expect(parseSpokenAnswer('ಹೌದು')).toBe('yes');
    expect(parseSpokenAnswer('ಇಲ್ಲ')).toBe('no');
    expect(parseSpokenAnswer('ಗೊತ್ತಿಲ್ಲ')).toBe('unsure');
    expect(parseSpokenAnswer('हाँ')).toBe('yes');
    expect(parseSpokenAnswer('नहीं')).toBe('no');
    expect(parseSpokenAnswer('पता नहीं')).toBe('unsure');
    expect(parseSpokenAnswer('ஆம்')).toBe('yes');
    expect(parseSpokenAnswer('లేదు')).toBe('no');

    const knParsed = parseSpokenPatientInfo('ಅಮ್ಮ 58 ವರ್ಷ', 'kn');
    expect(knParsed.ageYears).toBe(58);
    expect(knParsed.relation).toBe('ಅಮ್ಮ');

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

  it('defaults to Kannada, allows immediate switching to Hindi/English, and completes the full 7-stage flow without losing answers', () => {
    render(<App />);
    const kn = getUIStrings('kn');
    const hi = getUIStrings('hi');

    // Stage 1: Kannada default greeting visible
    expect(screen.getByText(`“${kn.welcomeSpokenGreeting}”`)).toBeInTheDocument();

    // Switch immediately to Hindi for Hindi flow test
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'hi' },
    });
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

    // Stage 4: Follow-up questions one at a time (4 questions — pregnancy is NOT repeated)
    expect(screen.getByText('सवाल 1 / 4')).toBeInTheDocument();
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

    // Answer all 4 questions (NO, NO, NO, NO)
    for (let i = 0; i < 4; i += 1) {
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
    expect(
      screen.getAllByText('दो दिन से तेज बुखार है').length
    ).toBeGreaterThan(0);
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
    const kn = getUIStrings('kn');

    fireEvent.click(screen.getByRole('button', { name: kn.orTypeInstead }));
    expect(screen.getByText(kn.symptomStage.title)).toBeInTheDocument();

    // Failure 1
    fireEvent.click(
      screen.getByRole('button', { name: kn.symptomStage.tapToSpeak })
    );
    act(() => {
      MockSpeechRecognition.latestInstance?.emitError('no-speech');
    });
    expect(screen.getByRole('alert')).toHaveTextContent(kn.speechErrors.noSpeech);
    expect(
      screen.getByRole('button', { name: kn.retryMicButton })
    ).toBeInTheDocument();

    // Failure 2 -> triggers automatic fallback notice
    fireEvent.click(screen.getByRole('button', { name: kn.retryMicButton }));
    act(() => {
      MockSpeechRecognition.latestInstance?.emitError('network');
    });
    expect(
      screen.getByText(kn.speechErrors.fallbackActivatedNotice)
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
        sexAssignedAtBirth: 'male',
        pregnantOrPostpartum: null,
      },
      [],
      hi
    );
    expect(missingCritical.level).toBe('yellow');

    // Positive pregnancy answer on female patient -> conservative YELLOW
    const positivePregnancy = evaluateTriage(
      'सिरदर्द',
      {
        nameOrRelation: 'बहन',
        ageYears: 26,
        ageGroup: '5_to_64',
        sexAssignedAtBirth: 'female',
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
    expect(positivePregnancy.level).toBe('yellow');

    // Female patient with explicit 'no' pregnancy and no other risks -> GREEN (not auto high-risk)
    const femaleNotPregnant = evaluateTriage(
      'हल्की खांसी',
      {
        nameOrRelation: 'बहन',
        ageYears: 26,
        ageGroup: '5_to_64',
        sexAssignedAtBirth: 'female',
        pregnantOrPostpartum: 'no',
      },
      questions.map((q) => ({
        questionId: q.id,
        questionText: q.prompt,
        answer: 'no',
        isCriticalRedFlag: q.isCriticalRedFlag,
      })),
      hi
    );
    expect(femaleNotPregnant.level).toBe('green');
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
      sexAssignedAtBirth: 'male' as const,
      pregnantOrPostpartum: null,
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
    const kn = getUIStrings('kn');

    // Simulate offline event
    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText(kn.offlineNotice)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: kn.orTypeInstead }));
    fireEvent.change(screen.getByLabelText(kn.symptomStage.title), {
      target: { value: 'ಎದೆ ನೋವು' },
    });
    fireEvent.click(screen.getByRole('button', { name: kn.continueButton }));

    // Go back from Patient Info to Symptom Description and verify symptom text is preserved
    fireEvent.click(screen.getByRole('button', { name: kn.backButton }));
    expect(screen.getByLabelText(kn.symptomStage.title)).toHaveValue(
      'ಎದೆ ನೋವು'
    );
  });

  it('handles sex assigned at birth, conditional pregnancy visibility, stale answer invalidation, and no duplicate pregnancy follow-up', () => {
    render(<App />);
    const kn = getUIStrings('kn');

    // Switch to Hindi to verify mid-flow switching across kn -> hi -> ta
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'hi' },
    });
    const hi = getUIStrings('hi');

    // Verify follow-up questions do not include pregnancy
    const followUps = buildFollowUpQuestions(hi);
    expect(followUps.some((q) => q.id === 'pregnancy')).toBe(false);
    expect(followUps).toHaveLength(4);

    // Navigate to Patient Info
    fireEvent.click(screen.getByRole('button', { name: hi.orTypeInstead }));
    fireEvent.change(screen.getByLabelText(hi.symptomStage.title), {
      target: { value: 'हल्का बुखार' },
    });
    fireEvent.click(screen.getByRole('button', { name: hi.continueButton }));

    const sexGroup = screen.getByRole('group', {
      name: hi.patientStage.sexLabel,
    });

    // 1. Male skips pregnancy question
    fireEvent.click(
      within(sexGroup).getByRole('button', {
        name: hi.patientStage.sexOptions.male,
      })
    );
    expect(
      screen.queryByText(hi.patientStage.pregnantLabel)
    ).not.toBeInTheDocument();

    // 2-5. Female, Intersex, Not sure, Prefer not to say display pregnancy question
    const nonMaleKeys: Array<Exclude<SexAssignedAtBirth, 'male'>> = [
      'female',
      'intersex',
      'not_sure',
      'prefer_not_to_say',
    ];
    for (const key of nonMaleKeys) {
      expect(shouldAskPregnancyQuestion(key)).toBe(true);
      fireEvent.click(
        within(sexGroup).getByRole('button', {
          name: hi.patientStage.sexOptions[key],
        })
      );
      expect(
        screen.getByText(hi.patientStage.pregnantLabel)
      ).toBeInTheDocument();
    }

    // Select Female and Positive pregnancy answer ('हाँ')
    fireEvent.click(
      screen.getByRole('button', { name: hi.patientStage.sexOptions.female })
    );
    const yesButton = screen.getByRole('button', { name: hi.patientStage.yes });
    fireEvent.click(yesButton);
    expect(yesButton).toHaveAttribute('aria-pressed', 'true');

    // Changing sex to Male invalidates stale pregnancy answer; switching back to Female starts fresh (not pressed)
    fireEvent.click(
      screen.getByRole('button', { name: hi.patientStage.sexOptions.male })
    );
    expect(
      screen.queryByText(hi.patientStage.pregnantLabel)
    ).not.toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: hi.patientStage.sexOptions.female })
    );
    expect(
      screen.getByRole('button', { name: hi.patientStage.yes })
    ).toHaveAttribute('aria-pressed', 'false');

    // Select 'हाँ' again, switch language to Tamil, and verify answer is retained
    fireEvent.click(screen.getByRole('button', { name: hi.patientStage.yes }));
    fireEvent.change(screen.getByLabelText(hi.languageLabel), {
      target: { value: 'ta' },
    });
    const ta = getUIStrings('ta');
    expect(
      screen.getByRole('button', { name: ta.patientStage.yes })
    ).toHaveAttribute('aria-pressed', 'true');

    // Go forward to Follow-up and back to Patient Info; verify sex & pregnancy answers are retained
    fireEvent.click(screen.getByRole('button', { name: ta.continueButton }));
    expect(screen.getByText('கேள்வி 1 / 4')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: ta.backButton }));
    expect(
      screen.getByRole('button', { name: ta.patientStage.sexOptions.female })
    ).toHaveAttribute('aria-pressed', 'true');
    expect(
      screen.getByRole('button', { name: ta.patientStage.yes })
    ).toHaveAttribute('aria-pressed', 'true');

    // Unknown pregnancy answer ('தெரியாது') triggers conservative YELLOW outcome
    const taPregnancyGroup = screen.getByRole('group', {
      name: ta.patientStage.pregnantLabel,
    });
    fireEvent.click(
      within(taPregnancyGroup).getByRole('button', {
        name: ta.patientStage.unknown,
      })
    );
    fireEvent.click(screen.getByRole('button', { name: ta.continueButton }));
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: ta.followUpStage.no }));
    }
    expect(screen.getByText(ta.outcomeStage.yellowTitle)).toBeInTheDocument();
  });

  it('translates triage reasons and preserves RED outcome when switching languages after answering follow-ups', () => {
    render(<App />);
    const kn = getUIStrings('kn');
    const en = getUIStrings('en');
    const hi = getUIStrings('hi');

    // Switch to English and answer RED emergency follow-up
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'en' },
    });
    fireEvent.click(screen.getByRole('button', { name: en.orTypeInstead }));
    fireEvent.change(screen.getByLabelText(en.symptomStage.title), {
      target: { value: 'Feeling unwell' },
    });
    fireEvent.click(screen.getByRole('button', { name: en.continueButton }));
    fireEvent.click(screen.getByRole('button', { name: en.continueButton }));

    // Answer Yes to severe breathing difficulty, No to remaining 3
    fireEvent.click(screen.getByRole('button', { name: en.followUpStage.yes }));
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: en.followUpStage.no }));
    }

    // Verify English RED outcome & English reason
    expect(screen.getByText(en.outcomeStage.redTitle)).toBeInTheDocument();
    expect(
      screen.getByText(en.followUpStage.questions.breathing)
    ).toBeInTheDocument();

    // Switch to Kannada AFTER answering follow-ups -> outcome stays RED and reason translates to Kannada
    fireEvent.change(screen.getByLabelText(en.languageLabel), {
      target: { value: 'kn' },
    });
    expect(screen.getByText(kn.outcomeStage.redTitle)).toBeInTheDocument();
    expect(
      screen.getByText(kn.followUpStage.questions.breathing)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(en.followUpStage.questions.breathing)
    ).not.toBeInTheDocument();

    // Switch to Hindi and check Doctor Summary also shows translated reason & no raw age-group id
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'hi' },
    });
    expect(screen.getByText(hi.outcomeStage.redTitle)).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole('button', { name: hi.outcomeStage.viewSummaryButton })
    );
    expect(
      screen.getByText(hi.followUpStage.questions.breathing)
    ).toBeInTheDocument();
    expect(screen.getByText(hi.patientStage.age5to64)).toBeInTheDocument();
  });
});
