# RogMit Version 2 — Stage 3: Follow-Up & Reassessment Report

**Repository:** `D:\EDU\Other\RogMit`  
**Hosting Target:** Render Free Static Site (`$0` / local browser storage only)  
**Default Language:** Kannada (`kn`) across 7 supported languages (`kn`, `en`, `hi`, `mr`, `ta`, `te`, `bn`)

---

## 1. Architecture & Data Flow

- **Versioned Consultation History (`src/types/triage.ts`, `src/services/sessionStorage.ts`):**
  - `SavedSummary` now includes `schemaVersion: 2` and `reassessments: ReassessmentRecord[]` while remaining backward-compatible with V1 records in `localStorage` (`rogmit_saved_summaries_v1`).
  - `appendReassessment(summaryId, record)` appends follow-up records chronologically without ever overwriting the original `symptomText`, `patientInfo`, `followUpAnswers`, `decision`, or `createdAt`.
- **Deterministic Reassessment Engine (`src/services/reassessmentEngine.ts`):**
  - Combines `original.symptomText` and `newSymptoms`, preserves `existingConditions` from the original consultation, and calls the existing `evaluateTriage(...)` with the patient's updated critical answers (`breathing`, `chestPain`, `unconsciousOrSeizures`).
  - Calls `generateHealthGuidance(...)` using the final protected `TriageDecision`.

---

## 2. Follow-Up User Journey

1. **Entry Points:** Accessible from both the **Doctor Summary** screen (`DoctorSummaryScreen` auto-saves if needed) and any record in **Saved Summaries** (`SavedSummariesModal`).
2. **No Duplicate Registration:** Original age, relationship, sex assigned at birth, pregnancy profile, and baseline symptoms are displayed in a snapshot banner without asking the user to re-enter them.
3. **Short Focused Questions (`ReassessmentPanel.tsx`):**
   - Current symptom trend (`Improved` / `Unchanged` / `Worsened`)
   - Newly developed symptoms (voice mic + typed input)
   - Whether a doctor has already been consulted (`Yes` / `No` / `Not sure`)
   - Critical safety check (`breathing`, `chestPain`, `unconsciousOrSeizures` — `Yes` / `No` / `Not sure`)
   - Pregnancy warning signs (shown only when `shouldAskPregnancyQuestion(sex)` and `pregnantOrPostpartum === 'yes'`)

---

## 3. Reassessment & RED-Result Protection Rules

- **RED Protection:** If `original.decision.level === 'red'`, `ReassessmentPanel` displays the `108` / `112` emergency banner immediately at the top before any questions, and `evaluateReassessment` **never** downgrades `RED`—even if the patient reports improvement.
- **YELLOW Protection:** An existing `YELLOW` result can escalate to `RED` on new emergency signs, and is **not** automatically downgraded to `GREEN` based on an isolated `"Improved"` response.
- **GREEN Reassessment:** Escalates to `YELLOW` on worsened symptoms, new symptoms, pregnancy warning signs, or unknown/missing critical answers, and escalates to `RED` on new emergency warning signs.
- **Unknowns / Incomplete Answers:** Missing or `'unsure'` critical answers are never treated as `'no'` and always prevent a `GREEN` outcome.

---

## 4. Updated Medical Report (`reportFormatter.ts`)

- Preserves the original consultation's **Patient-Reported Information** and **System-Generated Triage & Guidance** untouched.
- Adds a dedicated **Follow-Up & Reassessment History** section listing each chronological follow-up (timestamp, trend, new symptoms, doctor consultation status, reassessment outcome, reasons, and updated guidance).

---

## 5. Seven-Language Support & Persistence

- All `reassessment` keys are natively translated across `kn`, `en`, `hi`, `mr`, `ta`, `te`, and `bn` with zero English fallback in Kannada.
- Language switching preserves all in-progress follow-up inputs and re-renders saved history in the selected language.
- UI explicitly informs users that consultation history is stored locally on the device only and is not automatically sent to a doctor or hospital.

---

## 6. Test & Build Results

- `npm test` (`vitest run`): **PASS** — `4` test files (`reassessment.test.tsx`, `facilityDiscovery.test.tsx`, `guidanceAndReport.test.tsx`, `rogmit.test.tsx`), **`37 passed (37)`** tests (covering Scenarios A–L).
- `npm run build` (`tsc -b && vite build`): **PASS** — exited with code `0`.

---

## 7. Known Clinical Limitations & Review Requirements

- **Manual Clinical Review Required:** Determining when a `YELLOW` patient who has been evaluated by a doctor and reports sustained recovery can safely return to `GREEN` requires clinician judgment; RogMit conservatively keeps `YELLOW` rather than auto-downgrading.
- **Local-Only Persistence:** `localStorage` is browser/device-scoped (capped at 30 consultations) and clears if browser site data is wiped.
