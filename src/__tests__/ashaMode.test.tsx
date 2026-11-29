import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { getUIStrings, LOCALE_MAP } from '../config/i18n';
import type { LanguageCode } from '../types/triage';

const ALL_LANGS: LanguageCode[] = ['kn', 'en', 'hi', 'mr', 'ta', 'te', 'bn'];

describe('RogMit V2 Stage 4 — ASHA / ANM Assisted Mode', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('has complete 7-language translations for ashaMode with zero English fallback in Kannada', () => {
    for (const lang of ALL_LANGS) {
      const s = getUIStrings(lang);
      expect(s.ashaMode.ashaModeLabel.trim().length).toBeGreaterThan(0);
      expect(s.ashaMode.consentBody.trim().length).toBeGreaterThan(0);
      if (lang !== 'en') {
        expect(s.ashaMode.ashaModeLabel).not.toBe(
          LOCALE_MAP.en.ashaMode.ashaModeLabel
        );
        expect(s.ashaMode.consentTitle).not.toBe(
          LOCALE_MAP.en.ashaMode.consentTitle
        );
      }
    }
  });

  it('defaults to Patient Mode, allows switching to ASHA/ANM Mode, preserves data on mode & language switch, and supports answer review/edit + privacy consent', () => {
    render(<App />);
    const kn = getUIStrings('kn');
    const en = getUIStrings('en');

    // Patient Mode is default
    expect(
      screen.getByRole('button', { name: new RegExp(kn.ashaMode.patientModeLabel) })
    ).toHaveAttribute('aria-pressed', 'true');

    // Switch to ASHA / ANM Assisted Mode
    fireEvent.click(
      screen.getByRole('button', { name: new RegExp(kn.ashaMode.ashaModeLabel) })
    );
    expect(screen.getByText(kn.ashaMode.activeBanner)).toBeInTheDocument();

    // Enter symptom in Kannada
    fireEvent.click(screen.getByRole('button', { name: kn.orTypeInstead }));
    fireEvent.change(screen.getByLabelText(kn.symptomStage.title), {
      target: { value: 'ತೀವ್ರ ಜ್ವರ' },
    });
    fireEvent.click(screen.getByRole('button', { name: kn.continueButton }));

    // Language switch preserves ASHA mode and data
    fireEvent.change(screen.getByLabelText(kn.languageLabel), {
      target: { value: 'en' },
    });
    expect(screen.getByText(en.ashaMode.activeBanner)).toBeInTheDocument();

    // Enter patient info
    fireEvent.change(screen.getByLabelText(en.patientStage.relationLabel), {
      target: { value: 'Ramesh' },
    });
    fireEvent.click(screen.getByRole('button', { name: en.continueButton }));

    // Answer all 4 follow-up questions as NO -> opens ASHA Review screen
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: en.followUpStage.no }));
    }
    expect(
      screen.getByRole('heading', { name: en.ashaMode.reviewAnswersTitle })
    ).toBeInTheDocument();

    // Edit Question 1 to YES (triggers RED via same deterministic triageEngine)
    fireEvent.click(
      screen.getAllByRole('button', { name: en.ashaMode.editAnswerButton })[0]
    );
    fireEvent.click(screen.getByRole('button', { name: en.followUpStage.yes }));
    // Answer remaining or return to review: since index is now 1, answer remaining 3 to reach review
    for (let i = 0; i < 3; i += 1) {
      fireEvent.click(screen.getByRole('button', { name: en.followUpStage.no }));
    }
    fireEvent.click(
      screen.getByRole('button', { name: en.ashaMode.submitAssessmentButton })
    );

    // RED emergency guidance remains prominent & first
    expect(
      screen.getByText(en.outcomeStage.emergencyCallHint)
    ).toBeInTheDocument();
    expect(screen.getByText(en.outcomeStage.redTitle)).toBeInTheDocument();
    expect(
      screen.getByText(en.ashaMode.clinicalJudgmentNotice)
    ).toBeInTheDocument();

    // Proceed to Doctor Summary -> worker tag + privacy consent required before Save
    fireEvent.click(
      screen.getByRole('button', { name: en.outcomeStage.viewSummaryButton })
    );
    expect(
      screen.getByText(en.ashaMode.workerAssistedTag)
    ).toBeInTheDocument();
    expect(screen.getByText(en.ashaMode.consentBody)).toBeInTheDocument();

    const saveBtn = screen.getByRole('button', {
      name: en.summaryStage.saveButton,
    });
    expect(saveBtn).toBeDisabled();

    fireEvent.click(
      screen.getByRole('checkbox', {
        name: en.ashaMode.consentCheckboxLabel,
      })
    );
    expect(saveBtn).toBeEnabled();
    fireEvent.click(saveBtn);

    // Saved consultation & follow-up remain accessible, and Return to Patient Mode preserves screen/data
    fireEvent.click(
      screen.getByRole('button', { name: en.ashaMode.returnToPatientMode })
    );
    expect(
      screen.queryByText(en.ashaMode.activeBanner)
    ).not.toBeInTheDocument();
    expect(screen.getByText('Ramesh')).toBeInTheDocument();
  });
});
