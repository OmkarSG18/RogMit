# RogMit Version 2 — Stage 1 Quality & Safety Audit

**Project Directory:** `D:\EDU\Other\RogMit`  
**Audit Scope:** `symptomClassifier.ts`, `guidanceEngine.ts`, `reportFormatter.ts`, `triageEngine.ts`, all 7 locale files (`kn`, `en`, `hi`, `mr`, `ta`, `te`, `bn`), and `TriageOutcomeScreen` / `DoctorSummaryScreen`.  
**Overall Audit Status:** **PASS** (with 1 Stage-1 defect fixed during audit and 2 clinical/V2 observations documented for future stages)

---

## 1. Scenario-by-Scenario Audit Results (Scenarios A–G)

| Scenario | Symptom Cluster | Triage Result | Assessment, Next Steps, Precautions & Warning Signs | Doctor Report |
|---|---|---|---|---|
| **A. Mild Symptoms** (Short-duration fever, mild cough, no emergency signs) | `fever_respiratory` | `GREEN` | Advises rest, clean fluids, and seeing a doctor if >2–3 days; `nonDiagnosticNotice` + `greenNotRuledOutNotice` explicitly state serious illness is not ruled out. No medication dosages. | Separates Patient-Reported & System Assessment; no raw IDs. |
| **B. Persistent Symptoms** (Fever lasting several days, weakness, no critical red flags) | `fever_respiratory` | `GREEN` (per unchanged V1 triage rules) | Guidance advises consulting a doctor if fever/cough lasts >2–3 days or worsens. **Clinical observation:** `triageEngine.ts` does not yet escalate based on `symptomDuration` alone (see Section 5). | Captures duration (`1 week or more`) clearly for clinician review. |
| **C. Respiratory Emergency** (Severe breathing difficulty = `yes`) | `cardiorespiratory_alert` | `RED` | `108` / `112` emergency banner and `redAction` appear **first** at top of screen before explanations; `timeframe` is immediate; warning signs placed above general assessment. | Reports positive breathing finding, `RED` outcome, and immediate next steps. |
| **D. Neurological Emergency** (Unconsciousness or seizures = `yes`) | `neurological_alert` | `RED` | `108` / `112` emergency banner appears **first**; lateral recovery position & seizure safety precautions (never put objects/water in mouth); no diagnosis claimed. | Reports positive neurological finding, `RED` outcome, and emergency steps. |
| **E. Maternal Risk** (Pregnant/postpartum = `yes` with fever or warning signs) | `maternal_obstetric` (or `fever_respiratory` + appended maternal warning signs) | `YELLOW` | **Defect fixed during audit:** Previously, a pregnant patient reporting fever/cough received `fever_respiratory` without maternal warning signs. Now `guidanceEngine.ts` appends `maternal_obstetric.warningSigns` whenever `pregnantOrPostpartum === 'yes'`. | Shows pregnancy status (relevant only), positive risk finding, and maternal warning signs. |
| **F. Incomplete Information** (Unknown critical answer, missing duration, unclear text `"ok"`) | `general_other` | `YELLOW` | `hasSpecificPattern: false`; displays `insufficientInfoNotice`; unknown critical answer never produces `GREEN`; `timeframe` is `yellow` (within 24 hours). | Displays `Not provided` (localized) for missing duration; lists `Not sure` under positive/risk findings. |
| **G. Older Patient** (Age 65+, mild cough) | `fever_respiratory` | `YELLOW` | Conservative escalation to `YELLOW` (`today or within 24 hours`); `nextSteps[0]` directs prompt doctor/PHC visit. | Displays localized age-group label (`65 years or older`, never `65_plus`). |

---

## 2. Safety Audit Findings

- **Triage Authority Preserved:** `guidanceEngine.ts` consumes `TriageDecision` and never overrides or downgrades `GREEN`/`YELLOW`/`RED`.
- **RED Priority Layout:** `TriageOutcomeScreen` renders the `108`/`112` emergency banner, `redAction`, and `warningSigns` before `assessmentSummary` and `precautions`.
- **Non-Diagnostic & Non-Prescriptive:** All 7 locales explicitly state symptoms alone cannot establish a diagnosis, `GREEN` does not rule out serious illness, and **zero** medication names or dosages (e.g., `mg`, `ml`, `paracetamol`, `antibiotic`) appear in any cluster.
- **Unknowns & High-Risk Groups:** Unknown or missing critical answers escalate to `YELLOW`; `<5`, `>=65`, relevant pregnancy, and existing conditions escalate conservatively.

---

## 3. Seven-Language Semantic Verification

Inspected `kn.ts`, `en.ts`, `hi.ts`, `mr.ts`, `ta.ts`, `te.ts`, and `bn.ts`:
- **Emergency Urgency:** Every language includes `108` / `112` (with localized Devanagari numerals `१०८ / ११२` in Marathi and Bengali numerals `১০৮ / ১১২` in Bengali) and immediate transfer instructions for `RED`.
- **Semantic Alignment:** All 6 symptom clusters, timeframes (`2–3 days` for Green, `today / within 24 hours` for Yellow, `immediate` for Red), non-diagnostic notices, and report headers retain consistent meaning without contradictory advice.
- **Kannada Completeness:** No unintended English fallback appears in `kn.ts`.

---

## 4. Medical Reference & Review Status

- **Metadata (`GUIDANCE_CONTENT_METADATA`):** Version `2.1.0`, `reviewStatus: 'educational-prototype-unreviewed'`.
- **Status:** Guidance is aligned with general WHO/ICMR primary-care red-flag triage principles for educational prototyping, **not** clinically validated or reviewed by a medical board. It is never labeled as medically validated.

---

## 5. Issues Requiring Correction / Future Clinical Review

1. **Fixed in Stage 1 (`src/services/guidanceEngine.ts`):** Pregnant patients presenting with non-obstetric symptoms (e.g., fever or stomach pain) now also receive `maternal_obstetric.warningSigns` alongside their primary cluster's warning signs.
2. **Documented for Clinical Review / V2-Stage 3 (Triage Rules Unchanged):** `triageEngine.ts` does not currently escalate `GREEN` to `YELLOW` when `symptomDuration` is `1 week or more` if all 4 follow-up answers are `no`. Any rule change to escalate prolonged fever/cough duration should be reviewed clinically before modifying `triageEngine.ts`.
3. **Documented for Future Refinement:** Symptom classification uses deterministic keyword matching (`symptomClassifier.ts`), so uncommon phrasing falls back to `general_other` with `insufficientInfoNotice`.

---

## 6. Test & Build Evidence

- `npm test` (`vitest run`): **PASS** — `2` test files (`guidanceAndReport.test.tsx` 11/11 + `rogmit.test.tsx` 13/13), **`24 passed (24)`** tests.
- `npm run build` (`tsc -b && vite build`): **PASS** (verified after final edits).
