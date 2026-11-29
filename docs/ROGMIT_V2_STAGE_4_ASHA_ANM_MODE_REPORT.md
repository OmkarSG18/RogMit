# RogMit Version 2 — Stage 4: ASHA / ANM Assisted Mode Report

**Repository:** `D:\EDU\Other\RogMit`  
**Hosting Target:** Render Free Static Site (`$0` / no login / no backend)  
**Default Mode & Language:** Patient Mode (`'patient'`), Kannada (`kn`)

---

## 1. Mode Selection & User Workflow

- **Mode Selection (`WelcomeScreen.tsx`):** Users choose between **Patient Mode** (default) and **ASHA / ANM Assisted Mode** (`consultationMode: 'patient' | 'asha_anm'`). No login, password, Aadhaar, or backend is required.
- **Persistent Mode Banner (`App.tsx`):** When ASHA / ANM Assisted Mode is active, a clear banner indicates that a community healthcare worker is entering information with or on behalf of the patient, with a 1-tap **Return to Patient Mode** button that preserves consultation data.
- **Same Deterministic Triage Engine:** Both modes share the exact same `evaluateTriage`, `generateHealthGuidance`, `FacilityFinderPanel`, and `evaluateReassessment` pipelines—zero duplicate rules.
- **Review & Correct Answers (`FollowUpScreen`):** In ASHA / ANM Assisted Mode, after answering the 4 safety follow-up questions, the worker sees a **Review Patient Answers Before Assessment** screen with 1-tap **Edit** buttons to correct any response before viewing the assessment.

---

## 2. Worker-Entered vs. Patient-Reported Information

- `DoctorSummaryScreen` and `reportFormatter.ts` tag assisted consultations with **`ASHA / ANM Assisted Consultation`** and explicitly separate:
  1. **Patient-Reported Information** (symptoms in the patient's own words, duration)
  2. **Information Entered by Healthcare Worker** (patient profile and follow-up answers recorded with the patient)
  3. **System-Generated Triage & Guidance** (`GREEN`/`YELLOW`/`RED`, reasons, timeframe, next steps)

---

## 3. Privacy & Consent Safeguards

- **Local-Only Storage:** Consultation and follow-up records remain in browser `localStorage` only (`rogmit_saved_summaries_v1`); they are never automatically sent to any hospital, doctor, or government registry.
- **Verbal Consent Gate:** In ASHA / ANM Assisted Mode, saving a consultation on `DoctorSummaryScreen` requires checking the **Privacy & Verbal Consent** acknowledgement (`workerConsentConfirmed`).
- **Minimal Identifiers:** No Aadhaar numbers, phone numbers, or sensitive unnecessary fields are collected.

---

## 4. Safety & Seven-Language Support

- For `RED` outcomes in ASHA / ANM Assisted Mode, the `108` / `112` emergency call banner and warning signs remain **first and prominent**; a non-blocking notice states RogMit does not replace clinical judgment.
- All `ashaMode` strings are natively translated across all 7 languages (`kn`, `en`, `hi`, `mr`, `ta`, `te`, `bn`) with zero English fallback in Kannada.

---

## 5. Test & Build Results

- `npm test` (`vitest run`): **PASS** — `5` test files (`ashaMode.test.tsx`, `reassessment.test.tsx`, `facilityDiscovery.test.tsx`, `guidanceAndReport.test.tsx`, `rogmit.test.tsx`), **`39 passed (39)`** tests.
- `npm run build` (`tsc -b && vite build`): **PASS** — exited with code `0`.

---

## 6. Limitations Requiring Healthcare-Worker Feedback

- **Shared-Device Workflows:** Field testing with real ASHA/ANM workers is needed to validate whether a 1-tap *"Clear & Next Patient"* shortcut is helpful after sharing/printing a handover report.
- **No Cloud Sync / HMIS Integration:** Records remain on a single device's browser `localStorage` and are not synced across health sub-centres or ABDM/HMIS.
