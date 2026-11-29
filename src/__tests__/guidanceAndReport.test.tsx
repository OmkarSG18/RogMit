import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { getUIStrings, LOCALE_MAP } from '../config/i18n';
import { generateHealthGuidance } from '../services/guidanceEngine';
import {
  buildStructuredDoctorReport,
  formatStructuredReportText,
} from '../services/reportFormatter';
import { classifySymptoms } from '../services/symptomClassifier';
import { buildFollowUpQuestions, evaluateTriage } from '../services/triageEngine';
import type { LanguageCode, PatientInfo } from '../types/triage';

const ALL_LANGS: LanguageCode[] = ['kn', 'en', 'hi', 'mr', 'ta', 'te', 'bn'];

describe('RogMit V2 Stage 1 — Guidance Engine & Symptom Classifier', () => {
  const basePatient: PatientInfo = {
    nameOrRelation: 'Self',
    ageYears: 30,
    ageGroup: '5_to_64',
    sexAssignedAtBirth: 'male',
    pregnantOrPostpartum: null,
  };

  it('classifies symptom clusters across languages and handles vague/missing info safely', () => {
    expect(classifySymptoms('ತೀವ್ರ ಜ್ವರ ಮತ್ತು ಕೆಮ್ಮು')).toBe('fever_respiratory');
    expect(classifySymptoms('vomiting and diarrhea')).toBe('gastrointestinal');
    expect(classifySymptoms('सीने में दर्द')).toBe('cardiorespiratory_alert');
    expect(classifySymptoms('a')).toBe('general_other');
  });

  it('generates GREEN guidance without ruling out serious illness', () => {
    const en = getUIStrings('en');
    const questions = buildFollowUpQuestions(en);
    const answers = questions.map((q) => ({
      questionId: q.id,
      questionText: q.prompt,
      answer: 'no' as const,
      isCriticalRedFlag: q.isCriticalRedFlag,
    }));
    const decision = evaluateTriage('Mild cough', basePatient, answers, en);
    expect(decision.level).toBe('green');

    const guidance = generateHealthGuidance(
      'Mild cough',
      basePatient,
      answers,
      decision,
      en
    );
    expect(guidance.cluster).toBe('fever_respiratory');
    expect(guidance.nonDiagnosticNotice).toContain(
      en.guidance.greenNotRuledOutNotice
    );
    expect(guidance.timeframe).toBe(en.guidance.timeframes.green);
  });

  it('generates YELLOW guidance with recommended 24-hour timeframe and handles insufficient info', () => {
    const kn = getUIStrings('kn');
    const questions = buildFollowUpQuestions(kn);
    const answers = questions.map((q) => ({
      questionId: q.id,
      questionText: q.prompt,
      answer: 'no' as const,
      isCriticalRedFlag: q.isCriticalRedFlag,
    }));
    const elderlyPatient: PatientInfo = {
      ...basePatient,
      ageYears: 70,
      ageGroup: '65_plus',
    };
    const decision = evaluateTriage('ok', elderlyPatient, answers, kn);
    expect(decision.level).toBe('yellow');

    const guidance = generateHealthGuidance(
      'ok',
      elderlyPatient,
      answers,
      decision,
      kn
    );
    expect(guidance.hasSpecificPattern).toBe(false);
    expect(guidance.assessmentSummary).toContain(
      kn.guidance.insufficientInfoNotice
    );
    expect(guidance.timeframe).toBe(kn.guidance.timeframes.yellow);
  });

  it('generates RED guidance consistently without downgrading emergency triage', () => {
    const hi = getUIStrings('hi');
    const questions = buildFollowUpQuestions(hi);
    const answers = questions.map((q) => ({
      questionId: q.id,
      questionText: q.prompt,
      answer: q.id === 'breathing' ? ('yes' as const) : ('no' as const),
      isCriticalRedFlag: q.isCriticalRedFlag,
    }));
    const decision = evaluateTriage('हल्का बुखार', basePatient, answers, hi);
    expect(decision.level).toBe('red');

    const guidance = generateHealthGuidance(
      'हल्का बुखार',
      basePatient,
      answers,
      decision,
      hi
    );
    expect(guidance.cluster).toBe('cardiorespiratory_alert');
    expect(guidance.timeframe).toBe(hi.guidance.timeframes.red);
    expect(guidance.nextSteps[0]).toBe(hi.outcomeStage.redAction);
  });
});

describe('RogMit V2 Stage 1 — Structured Doctor Report & 7-Language Completeness', () => {
  it('has complete guidance and report translations in all 7 languages with no English fallback in Kannada', () => {
    const enGuidance = LOCALE_MAP.en.guidance;
    for (const lang of ALL_LANGS) {
      const s = getUIStrings(lang);
      expect(s.guidance.assessmentTitle.trim().length).toBeGreaterThan(0);
      expect(s.report.patientReportedSection.trim().length).toBeGreaterThan(0);
      expect(s.report.notOfficialRecordNotice.trim().length).toBeGreaterThan(0);

      if (lang !== 'en') {
        expect(s.guidance.assessmentTitle).not.toBe(enGuidance.assessmentTitle);
        expect(s.guidance.nonDiagnosticNotice).not.toBe(
          enGuidance.nonDiagnosticNotice
        );
        expect(s.report.notOfficialRecordNotice).not.toBe(
          LOCALE_MAP.en.report.notOfficialRecordNotice
        );
      }
    }
  });

  it('builds a complete localized structured doctor report separating patient-reported and system assessment', () => {
    for (const lang of ALL_LANGS) {
      const strings = getUIStrings(lang);
      const questions = buildFollowUpQuestions(strings);
      const answers = questions.map((q) => ({
        questionId: q.id,
        questionText: q.prompt,
        answer: q.id === 'existingConditions' ? ('yes' as const) : ('no' as const),
        isCriticalRedFlag: q.isCriticalRedFlag,
      }));
      const patient: PatientInfo = {
        nameOrRelation: 'Amma',
        ageYears: 58,
        ageGroup: '5_to_64',
        sexAssignedAtBirth: 'female',
        pregnantOrPostpartum: 'no',
      };
      const decision = evaluateTriage('Fever and cough', patient, answers, strings);
      const guidance = generateHealthGuidance(
        'Fever and cough',
        patient,
        answers,
        decision,
        strings
      );
      const report = buildStructuredDoctorReport({
        strings,
        patientInfo: patient,
        symptomText: 'Fever and cough',
        symptomDuration: '2 days',
        questions,
        answers,
        decision,
        guidance,
        assessedAt: '2026-11-29T12:00:00.000Z',
      });

      expect(report.patientReported.ageDisplay).not.toContain('5_to_64');
      expect(report.systemAssessment.positiveFindings.length).toBeGreaterThan(0);
      expect(report.systemAssessment.negativeFindings.length).toBeGreaterThan(0);
      expect(report.disclaimers.notOfficialRecord).toBe(
        strings.report.notOfficialRecordNotice
      );

      const plainText = formatStructuredReportText({
        strings,
        patientInfo: patient,
        symptomText: 'Fever and cough',
        symptomDuration: '2 days',
        questions,
        answers,
        decision,
        guidance,
        assessedAt: '2026-11-29T12:00:00.000Z',
      });
      expect(plainText).toContain(strings.report.patientReportedSection);
      expect(plainText).toContain(strings.report.systemAssessmentSection);
      expect(plainText).not.toContain('5_to_64');
    }
  });

  it('displays prominent RED emergency instructions and preserves data when switching languages on Guidance & Report screens', () => {
    render(<App />);
    const kn = getUIStrings('kn');
    const en = getUIStrings('en');

    fireEvent.click(screen.getByRole('button', { name: kn.orTypeInstead }));
    fireEvent.change(screen.getByLabelText(kn.symptomStage.title), {
      target: { value: 'ತೀವ್ರ ಎದೆ ನೋವು' },
    });
    fireEvent.click(screen.getByRole('button', { name: kn.continueButton }));
    fireEvent.click(screen.getByRole('button', { name: kn.continueButton }));

    // Answer No to all 4 (keyword 'ಎದೆ ನೋವು' triggers RED)
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: kn.followUpStage.no }));
    }

    // Prominent RED emergency call banner + all guidance sections visible in Kannada
    expect(
      screen.getByText(kn.outcomeStage.emergencyCallHint)
    ).toBeInTheDocument();
    expect(
      screen.getByText(kn.guidance.assessmentTitle)
    ).toBeInTheDocument();
    expect(
      screen.getByText(kn.guidance.nextStepsTitle)
    ).toBeInTheDocument();
    expect(
      screen.getByText(kn.guidance.precautionsTitle)
    ).toBeInTheDocument();

    // Switch to English on Assessment/Guidance screen -> preserves RED and updates guidance
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'en' },
    });
    expect(screen.getByText(en.outcomeStage.redTitle)).toBeInTheDocument();
    expect(
      screen.getByText(en.guidance.assessmentTitle)
    ).toBeInTheDocument();

    // Proceed to Doctor Summary and verify structured sections
    fireEvent.click(
      screen.getByRole('button', { name: en.outcomeStage.viewSummaryButton })
    );
    expect(
      screen.getByText(en.report.patientReportedSection)
    ).toBeInTheDocument();
    expect(
      screen.getByText(en.report.systemAssessmentSection)
    ).toBeInTheDocument();
    expect(
      screen.getByText(en.report.notOfficialRecordNotice)
    ).toBeInTheDocument();
  });
});

describe('RogMit V2 Stage 1 — Realistic Quality & Safety Audit Scenarios (A–G)', () => {
  const en = getUIStrings('en');
  const baseQuestions = buildFollowUpQuestions(en);
  const allNo = baseQuestions.map((q) => ({
    questionId: q.id,
    questionText: q.prompt,
    answer: 'no' as const,
    isCriticalRedFlag: q.isCriticalRedFlag,
  }));

  it('Scenario A & B: handles mild short-duration fever and persistent fever without inventing diagnoses or dosages', () => {
    const adult: PatientInfo = {
      nameOrRelation: 'Self',
      ageYears: 28,
      ageGroup: '5_to_64',
      sexAssignedAtBirth: 'male',
      pregnantOrPostpartum: null,
    };

    // Scenario A: Mild short-duration fever & cough
    const decA = evaluateTriage('Mild fever and cough', adult, allNo, en);
    const guidA = generateHealthGuidance('Mild fever and cough', adult, allNo, decA, en);
    expect(decA.level).toBe('green');
    expect(guidA.cluster).toBe('fever_respiratory');
    expect(guidA.nonDiagnosticNotice).toContain(en.guidance.greenNotRuledOutNotice);
    expect(guidA.precautions.join(' ')).not.toMatch(/\b(mg|ml|paracetamol|ibuprofen|antibiotic)\b/i);

    // Scenario B: Persistent fever & weakness (triage rules unchanged -> GREEN, guidance warns 2–3 day limit)
    const decB = evaluateTriage('Fever for 5 days and weakness', adult, allNo, en);
    const guidB = generateHealthGuidance(
      'Fever for 5 days and weakness',
      adult,
      allNo,
      decB,
      en
    );
    expect(guidB.cluster).toBe('fever_respiratory');
    expect(guidB.nextSteps.join(' ')).toContain('2–3 days');
  });

  it('Scenario C & D: respiratory and neurological emergencies trigger RED with immediate instructions', () => {
    const adult: PatientInfo = {
      nameOrRelation: 'Father',
      ageYears: 50,
      ageGroup: '5_to_64',
      sexAssignedAtBirth: 'male',
      pregnantOrPostpartum: null,
    };

    // Scenario C: Severe breathing difficulty
    const respAnswers = allNo.map((a) =>
      a.questionId === 'breathing' ? { ...a, answer: 'yes' as const } : a
    );
    const decC = evaluateTriage('Fever', adult, respAnswers, en);
    const guidC = generateHealthGuidance('Fever', adult, respAnswers, decC, en);
    expect(decC.level).toBe('red');
    expect(guidC.cluster).toBe('cardiorespiratory_alert');
    expect(guidC.timeframe).toBe(en.guidance.timeframes.red);

    // Scenario D: Unconsciousness or seizures
    const neuroAnswers = allNo.map((a) =>
      a.questionId === 'unconsciousOrSeizures' ? { ...a, answer: 'yes' as const } : a
    );
    const decD = evaluateTriage('Fainted suddenly', adult, neuroAnswers, en);
    const guidD = generateHealthGuidance('Fainted suddenly', adult, neuroAnswers, decD, en);
    expect(decD.level).toBe('red');
    expect(guidD.cluster).toBe('neurological_alert');
    expect(guidD.nextSteps.join(' ')).toContain('108');
  });

  it('Scenario E, F & G: maternal risk includes maternal warning signs, incomplete info stays conservative, and 65+ escalates to YELLOW', () => {
    // Scenario E: Pregnant patient with fever still receives maternal warning signs
    const pregnantPatient: PatientInfo = {
      nameOrRelation: 'Sister',
      ageYears: 26,
      ageGroup: '5_to_64',
      sexAssignedAtBirth: 'female',
      pregnantOrPostpartum: 'yes',
    };
    const decE = evaluateTriage('Mild fever', pregnantPatient, allNo, en);
    const guidE = generateHealthGuidance('Mild fever', pregnantPatient, allNo, decE, en);
    expect(decE.level).toBe('yellow');
    expect(guidE.warningSigns).toEqual(
      expect.arrayContaining(en.guidance.clusters.maternal_obstetric.warningSigns)
    );

    // Scenario F: Incomplete info (unknown critical answer + missing duration + unclear text)
    const unknownAnswers = allNo.map((a) =>
      a.questionId === 'chestPain' ? { ...a, answer: 'unsure' as const } : a
    );
    const adult: PatientInfo = {
      nameOrRelation: '',
      ageYears: null,
      ageGroup: 'unknown',
      sexAssignedAtBirth: 'not_sure',
      pregnantOrPostpartum: 'unsure',
    };
    const decF = evaluateTriage('ok', adult, unknownAnswers, en);
    const guidF = generateHealthGuidance('ok', adult, unknownAnswers, decF, en);
    expect(decF.level).toBe('yellow');
    expect(guidF.hasSpecificPattern).toBe(false);
    expect(guidF.assessmentSummary).toContain(en.guidance.insufficientInfoNotice);
    const reportF = buildStructuredDoctorReport({
      strings: en,
      patientInfo: adult,
      symptomText: 'ok',
      symptomDuration: '',
      questions: baseQuestions,
      answers: unknownAnswers,
      decision: decF,
      guidance: guidF,
      assessedAt: '2026-11-29T12:00:00.000Z',
    });
    expect(reportF.patientReported.duration).toBe(en.summaryStage.notProvided);

    // Scenario G: Patient aged 65+
    const elderly: PatientInfo = {
      nameOrRelation: 'Grandfather',
      ageYears: 72,
      ageGroup: '65_plus',
      sexAssignedAtBirth: 'male',
      pregnantOrPostpartum: null,
    };
    const decG = evaluateTriage('Mild cough', elderly, allNo, en);
    const guidG = generateHealthGuidance('Mild cough', elderly, allNo, decG, en);
    expect(decG.level).toBe('yellow');
    expect(guidG.timeframe).toBe(en.guidance.timeframes.yellow);
  });

  it('verifies all 7 languages retain 108/112 emergency guidance and contain no medication dosages', () => {
    for (const lang of ALL_LANGS) {
      const s = getUIStrings(lang);
      expect(s.outcomeStage.redAction).toMatch(/108|112|१०८|११२|১০৮|১১২/);
      expect(s.outcomeStage.emergencyCallHint).toMatch(
        /108|112|१०८|११२|১০৮|১১২/
      );
      const allClusterText = Object.values(s.guidance.clusters)
        .flatMap((c) => [c.assessment, ...c.nextSteps, ...c.precautions, ...c.warningSigns])
        .join(' ');
      expect(allClusterText).not.toMatch(/\b(mg|ml|tablet|paracetamol|ibuprofen|amoxicillin)\b/i);
    }
  });
});
