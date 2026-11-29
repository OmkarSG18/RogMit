# RogMit Version 2 — Architecture & Gap Analysis

**Project:** RogMit — Voice-First Health Triage Companion for Rural India  
**Repository / Directory:** `D:\EDU\Other\RogMit`  
**Deployment Target:** Render Free Static Site (`$0` / `₹0` budget)  
**Document Type:** Audit & Architecture Plan (No source code modified)

---

## 1. Actual Existing Functionality Audit

Based on direct inspection of `src/`, `public/`, `package.json`, `render.yaml`, `Dockerfile`, and `src/__tests__/rogmit.test.tsx`:

### Verified Working Capabilities
- **Framework & Build:** React 19 + Vite 6 + TypeScript 5.8 + Tailwind CSS v4 (`@tailwindcss/vite`), building to static `dist/` assets with `npm test` (13 Vitest tests passing) and `npm run build` (`tsc -b && vite build`).
- **Seven-Language Support (`kn` Default):**
  - Languages: Kannada (`kn`, `kn-IN`, default), Indian English (`en`, `en-IN`), Hindi (`hi`, `hi-IN`), Marathi (`mr`, `mr-IN`), Tamil (`ta`, `ta-IN`), Telugu (`te`, `te-IN`), and Bengali (`bn`, `bn-IN`).
  - Complete native translations across all 7 locales (`src/config/locales/*.ts`), including safety disclaimers, browser speech notices, sex/pregnancy labels, follow-up questions, triage outcomes, and doctor summary labels.
  - Non-destructive mid-flow language switching (`src/App.tsx`): preserves `symptomText`, `symptomDuration`, `patientInfo`, `followUpAnswers`, and recomputes `decision` dynamically in the active language.
- **7-Stage Consultation State Machine (`src/types/triage.ts`, `src/App.tsx`):**
  1. `welcome` — Branded home screen, spoken greeting, prominent mic button, typed fallback button, how-it-works cards, disclaimer, saved summaries modal.
  2. `symptom_description` — Up to 60s browser `SpeechRecognition`, spoken confirmation playback, re-record/edit, duration presets + custom input.
  3. `patient_info` — Voice/typed relationship & age, age-group buttons, sex assigned at birth (`male`, `female`, `intersex`, `not_sure`, `prefer_not_to_say`), and conditional pregnancy/postpartum question (`shouldAskPregnancyQuestion` skips `male` and invalidates stale answers).
  4. `follow_up` — Sequential one-at-a-time safety questions (breathing difficulty, chest pain, unconsciousness/seizures, existing conditions like diabetes/BP) with voice (`parseSpokenAnswer`) + `YES`/`NO`/`UNKNOWN` buttons.
  5. `triage_outcome` — Color-coded `GREEN` / `YELLOW` / `RED` card with localized reasons, conservative action, and `108` / `112` emergency call hint for `RED`.
  6. `doctor_summary` — Structured summary with timestamp, relationship, localized age-group label, sex assigned at birth, conditional pregnancy status, symptoms, duration, follow-up answers, outcome + reasons, disclaimer, Replay (TTS), Copy (with `textarea` fallback), Print (`@media print`), Web Share API (with clipboard fallback), and `localStorage` save.
  7. `closing_disclaimer` — Spoken and displayed closing message + mandatory disclaimer.
- **Deterministic Triage Engine (`src/services/triageEngine.ts`):**
  - Pure rule-based `evaluateTriage` checking explicit critical `yes` answers, multilingual `RED_FLAG_KEYWORDS`, missing or `unsure` critical answers (never `GREEN`), `<5` / `>=65` age groups, relevant pregnancy (`yes`/`unsure`/`null`), and existing conditions.
- **Speech & Offline/PWA (`src/services/speechRecognition.ts`, `src/services/tts.ts`, `public/sw.js`):**
  - Push-to-talk `SpeechRecognition` with 2-failure automatic fallback notice and Retry button; `speechSynthesis` at `rate = 0.92`.
  - Network-first HTML + cache-first static asset Service Worker (`rogmit-shell-v3`), `manifest.webmanifest`, `localStorage` persistence (`rogmit_saved_summaries_v1`), and live `online`/`offline` banner noting speech recognition requires internet while typed input and saved summaries work offline.

### Minor Existing Observations (Non-Breaking)
- `SavedSummariesModal.tsx` still displays raw `item.decision.level` (`green`/`yellow`/`red`) and `'Patient'` fallback string when `nameOrRelation` is empty, rather than localized labels.
- `SavedSummary` in `localStorage` stores a snapshot of the session without a schema version number, follow-up reassessment history, or ASHA/ANM metadata.

---

## 2. Missing Functionality (Gap Analysis for Version 2)

| Vision / V2 Requirement | Current V1 State | Gap in V2 |
|---|---|---|
| **1. What might be happening? (Personalized Health Guidance)** | Only shows generic `GREEN`/`YELLOW`/`RED` action text and raw rule reasons. | No symptom-cluster explanation, no non-diagnostic "possible general causes", no tailored precautions, no specific red-flag watchouts, no "when to seek care" timeline. |
| **2. What should I do now? (Actionable Next Steps)** | Generic 1-sentence instruction per triage color. | No structured home-care / hydration / monitoring steps (within non-prescriptive safety bounds) or condition-specific escalation triggers. |
| **3. Where can I get help? (Healthcare Facility Discovery)** | Only mentions `108` / `112` for `RED` and generic "nearest PHC" for `YELLOW`. | No Karnataka facility directory, no PHC/CHC/Taluk/District Hospital lookup, no department recommendation (e.g., Pediatrics, OBG, Emergency, General Medicine), no distance/taluk filtering. |
| **C. Improved Medical Report** | Basic plain-text & UI summary of answers. | Missing structured clinical sections (chief complaint, risk flags, medical history summary, recommended department/facility level, next steps), no QR/structured handoff format or PDF-ready clinical layout. |
| **D. Follow-Up & Reassessment** | Single-pass session; saved summaries are read-only. | No mechanism to reopen a saved consultation, report `improved` / `same` / `worsening` / `new symptoms`, or safely reassess urgency (ensuring `GREEN` never overrides new `RED` signs). |
| **E. ASHA/ANM Assistance Mode** | Patient/family self-service flow only. | No dedicated healthcare-worker mode, no consent capture, no household/patient roster or rapid assisted entry, no ASHA referral/follow-up log, no privacy lock/clear-after-handoff workflow. |

---

## 3. Proposed Version 2 Architecture

To preserve the zero-cost Render Static Site deployment and strict medical safety, Version 2 separates responsibilities into six pure, modular browser services with clear boundaries:

```text
+-------------------------------------------------------------------+
|                        RogMit V2 UI Layer                         |
|  Mode: Patient / Family Mode    |    Mode: ASHA / ANM Worker Mode |
+-------------------------------------------------------------------+
        |                   |                   |               |
        v                   v                   v               v
+---------------+   +---------------+   +---------------+   +---------------+
| 1. Symptom    |   | 2. Determin-  |   | 3. Health     |   | 4. Facility   |
| Collection    |-->| istic Triage  |-->| Guidance      |   | Discovery     |
| (Voice/Text + |   | Engine        |   | Engine        |   | (Karnataka    |
|  7-Lang i18n) |   | (RED/YEL/GRN) |   | (Curated KB)  |   |  Static Index)|
+---------------+   +---------------+   +---------------+   +---------------+
                            |                   |               |
                            v                   v               v
                    +-----------------------------------------------+
                    | 5. Medical Report Generator (UI / Print /     |
                    |    Text / Web Share / ASHA Handoff)           |
                    +-----------------------------------------------+
                                            |
                                            v
                    +-----------------------------------------------+
                    | 6. Follow-Up & Reassessment Engine            |
                    |    (localStorage / IndexedDB + Re-Triage)     |
                    +-----------------------------------------------+
```

### Architectural Rules
1. **Deterministic Triage Remains Sovereign:** Module 2 (`triageEngine`) is the sole authority for `GREEN` / `YELLOW` / `RED`. No LLM or external API may override or downgrade a deterministic triage decision.
2. **Curated, Approved Guidance Content:** Module 3 (`guidanceEngine`) maps `(symptomCluster, triageLevel, patientRiskProfile)` to **pre-authored, clinically reviewed, 7-language static content**—never open-ended AI-generated medical advice.
3. **Browser-Only vs. Server-Required Capabilities:**
   - **100% Browser-Capable (Zero-Cost Static Site):** Symptom collection (typed + Web Speech API where supported), deterministic triage, curated 7-language health guidance, static Karnataka PHC/CHC/District Hospital directory search (by District/Taluk or optional browser Geolocation distance), structured clinical report generation & printing, follow-up reassessment stored in `localStorage`/IndexedDB, and ASHA/ANM assisted workflow on the worker's device.
   - **Genuinely Requires a Backend (Out of Scope for Free Static-Only):** Live hospital bed availability, real-time doctor duty rosters, multi-device cloud sync across ASHA workers, ABDM/HMIS EHR push, SMS/WhatsApp automated reminders, and server-side offline ASR. RogMit V2 will **not** fabricate or simulate these.

---

## 4. Required New Components and Services

### New Services (`src/services/`)
1. `symptomClassifier.ts` — Deterministic keyword/tag mapper across all 7 languages mapping free-text symptoms into safe non-diagnostic symptom clusters (e.g., `fever_respiratory`, `gastrointestinal`, `chest_cardiac`, `neurological`, `maternal_obstetric`, `pediatric_general`, `injury_bleeding`, `general_other`).
2. `guidanceEngine.ts` — Takes `(symptomCluster, triageDecision, patientInfo)` and returns structured 7-language guidance: plain-language explanation, general non-diagnostic possibilities ("may be related to..."), practical safe next steps, precautions, specific red-flag watchouts, and recommended specialist department + care level (Home / PHC / CHC / District Hospital / Emergency).
3. `facilityDirectory.ts` — Queries a bundled, versioned, static JSON dataset (`src/data/karnatakaFacilities.json`) sourced from verified government open data. Supports filtering by District, Taluk, facility tier (`PHC`, `CHC`, `Taluk Hospital`, `District Hospital`, `Medical College`), and optional browser `navigator.geolocation` Haversine sorting (with zero fake timings or bed counts).
4. `reassessmentEngine.ts` — Compares baseline `SavedSummary` with follow-up status (`improved`, `unchanged`, `worsening`, `new_symptoms`) + fresh red-flag check. Enforces: **any new red-flag keyword or `yes` critical answer forces `RED`; worsening or new symptoms escalate `GREEN` -> `YELLOW`**.
5. `reportFormatter.ts` — Extends `summaryExport.ts` into a structured clinical/ASHA referral report (Chief Complaint, Risk Indicators, Medical History, Follow-Up Answers, Triage & Reasons, Guidance Summary, Recommended Facility Tier/Department, Assessment & Follow-Up Timestamps).

### New Components (`src/components/`)
1. `GuidancePanel.tsx` — Renders the post-triage "What might be happening / What to do now / Watchout signs" cards with TTS Listen/Replay.
2. `FacilityFinderModal.tsx` / `FacilityFinderCard.tsx` — Karnataka District/Taluk selector + optional GPS "Sort by nearest" + official facility cards showing verified name, tier, district/taluk, and `108`/`112` emergency banner.
3. `ReassessmentFlow.tsx` — Accessible follow-up screen launched from a saved consultation in `SavedSummariesModal`.
4. `AshaModeShell.tsx` & `ConsentBanner.tsx` — Dedicated ASHA/ANM assisted mode toggle with verbal-consent confirmation, quick patient intake, referral summary, and 1-tap "Clear patient session from shared device" privacy button.

---

## 5. Karnataka Healthcare Data Sources

To avoid inventing facility data, RogMit V2 should build its static Karnataka facility dataset **exclusively** from verifiable public government sources (ingested at build time via a reproducible script into `src/data/karnatakaFacilities.json` with source attribution and `lastVerifiedDate`):

1. **Open Government Data (OGD) Platform India (`data.gov.in`)** — Public Health Facility / Hospital Directory datasets (includes State, District, Taluk/Sub-district, Facility Name, Category such as PHC/CHC/SDH/DH, and coordinates where published).
2. **National Health Mission (NHM) / Health Management Information System (HMIS) Facility Directory** — Official list of Sub-Centres, PHCs, CHCs, Sub-District Hospitals, and District Hospitals in Karnataka.
3. **Karnataka State Department of Health and Family Welfare (`karunadu.karnataka.gov.in` / `health.karnataka.gov.in`)** — District-wise lists of District Hospitals, Taluk Hospitals, CHCs, and PHCs (prioritizing Bengaluru Rural/Urban, Mysuru, Belagavi, Kalaburagi, Dharwad, Mangaluru, and rural districts).
4. **ABDM Health Facility Registry (HFR) Public Search** — For cross-checking official facility names and public/government ownership status.

**Strict Rule:** Only include fields actually present in the verified source (e.g., Name, Type, District, Taluk, and Coordinates if present). Do **not** invent phone numbers, OPD timings, doctor names, or bed availability.

---

## 6. Free Integration Options (Render Free Static Site Compatible)

| Capability | Zero-Cost Approach | Notes / Limitations |
|---|---|---|
| **Hosting & HTTPS** | Render Free Static Site (`render.yaml`) | `$0`, automatic HTTPS (required for Web Speech API & Geolocation). |
| **Facility Lookup** | Bundled static JSON (`karnatakaFacilities.json`) | Works 100% offline in the PWA; zero API quota limits. |
| **Maps / Directions Link** | Outbound `https://www.google.com/maps/search/?api=1&query=<lat>,<lng>` or `<facility+district>` link | Zero API key, zero cost; opens user's native Maps app when online. |
| **Nearest Sorting** | Browser `navigator.geolocation` + local Haversine math | Runs in browser, no backend or paid Maps API required; falls back to District/Taluk dropdown if denied. |
| **Report Sharing** | Web Share API (`navigator.share`), Clipboard API, `@media print` (Save as PDF) | Already proven in V1; works on Android Chrome for WhatsApp/SMS handoff. |
| **Optional Offline Storage** | `localStorage` (V1) or `IndexedDB` (lightweight wrapper) | Keeps consultation & reassessment history on device for `$0`. |
| **Browser Voice** | Web Speech API (`SpeechRecognition` + `speechSynthesis`) | Free, browser-dependent; online-only for Chrome ASR; typed fallback always available. |

---

## 7. Medical Safety Considerations

1. **No Autonomous LLM Triage:** `GREEN`/`YELLOW`/`RED` must remain 100% deterministic. Guidance must be pulled from curated, non-diagnostic templates tied to the triage outcome.
2. **No Diagnoses or Prescriptions:** Explanations must use cautious framing (e.g., *"Symptoms like fever and cough are commonly seen in viral infections or respiratory illnesses, which a doctor can evaluate"*) and **never** name a confirmed disease or recommend drug dosages.
3. **Strict Reassessment Escalation Guardrail:** A prior `GREEN` result must **never** prevent escalation. Reassessment always runs emergency red-flag screening first (`new_symptoms` or `worsening` + red-flag keyword/answer -> immediate `RED`; `worsening` or `new_symptoms` without red flags -> minimum `YELLOW`).
4. **Guidance Consistency:** If `triageDecision.level === 'RED'`, guidance must suppress home-care tips and prominently display immediate emergency transfer (`108` / `112` + District/Taluk emergency department).
5. **No Fabricated Facility Metadata:** Never display unverified OPD hours, ambulance arrival times, or specialist availability.

---

## 8. Privacy and Consent Considerations

1. **Local-Only Storage:** All consultation and reassessment records stay on the user's device (`localStorage` / `IndexedDB`). No third-party analytics or health telemetry.
2. **ASHA/ANM Shared-Device Privacy:**
   - Explicit **verbal consent acknowledgement** checkbox/button at the start of an ASHA-assisted consultation.
   - Optional **auto-clear / "End & Clear from Device"** action after sharing or printing the referral report so the next patient's data is not exposed on a shared worker phone.
   - Avoid storing unnecessary PII (e.g., Aadhaar numbers, full home addresses, or phone numbers).
3. **Geolocation Consent:** Only request `navigator.geolocation` on explicit user tap ("Use my location"), never on page load, with immediate District/Taluk manual fallback.

---

## 9. Testing and Validation Plan

- **Unit Tests (Vitest):**
  - `symptomClassifier.test.ts`: Test keyword classification across all 7 languages (`kn`, `en`, `hi`, `mr`, `ta`, `te`, `bn`).
  - `guidanceEngine.test.ts`: Verify `RED` never outputs home-care-only guidance, no medication dosages appear, and all 7 languages have complete guidance entries.
  - `facilityDirectory.test.ts`: Verify District/Taluk filtering, tier filtering, Haversine sorting, and zero missing/fabricated fields.
  - `reassessmentEngine.test.ts`: Verify `GREEN` -> `RED` escalation on new emergency signs, `GREEN` -> `YELLOW` on worsening, and preservation of original baseline.
- **Integration & UI Tests (React Testing Library):**
  - Complete V2 flow in Kannada (`kn`) and English (`en`), mid-flow language switching preserving guidance/facility state, ASHA mode consent + clear-device flow, and follow-up reassessment flow.
- **Live Browser & PWA QA:**
  - Verify `npm run build` bundle size (keep static facility JSON compact or lazy-loaded via `import()` so initial load stays fast on rural 3G/4G), offline PWA shell, and print/share output.

---

## 10. Recommended Development Stages

| Stage | Scope | Key Deliverables |
|---|---|---|
| **V2-Stage 1** | **Personalized Health Guidance & Improved Medical Report** | `symptomClassifier.ts`, `guidanceEngine.ts`, curated 7-language guidance JSON/TS, `GuidancePanel.tsx`, enhanced `DoctorSummaryScreen` & `reportFormatter.ts`. |
| **V2-Stage 2** | **Karnataka Healthcare Facility Discovery** | Verified OGD/NHM Karnataka facility dataset (`karnatakaFacilities.json`, lazy-loaded), `facilityDirectory.ts`, `FacilityFinderModal.tsx`, District/Taluk + optional GPS sorting + Maps link. |
| **V2-Stage 3** | **Follow-Up & Reassessment Flow** | `reassessmentEngine.ts`, versioned `SavedSummary` migration, `ReassessmentFlow.tsx` accessible from Saved Summaries. |
| **V2-Stage 4** | **ASHA/ANM Assistance Mode & Privacy Controls** | `AshaModeShell.tsx`, `ConsentBanner.tsx`, shared-device session clear, ASHA referral export format. |

---

## 11. Dependencies and Estimated Complexity

- **New Runtime Dependencies:** **0** required (or optionally `idb-keyval` ~1 kB if migrating beyond `localStorage`, though `localStorage` with a 50-record cap suffices initially). Keeping zero new dependencies preserves fast `npm ci` builds on Render.
- **Complexity Breakdown:**
  - *Personalized Guidance (V2-Stage 1):* **Medium** — high translation volume across 7 languages, straightforward deterministic logic.
  - *Karnataka Facility Discovery (V2-Stage 2):* **Medium** — main effort is curating and validating clean government data from `data.gov.in` / NHM into a compact JSON index.
  - *Follow-Up & Reassessment (V2-Stage 3):* **Low–Medium** — clean state-machine extension + backward-compatible `localStorage` schema.
  - *ASHA/ANM Mode (V2-Stage 4):* **Medium** — UI mode toggle, consent step, and rapid intake ergonomics.

---

## 12. Recommended First Implementation Stage

**Start with V2-Stage 1: Personalized Health Guidance & Improved Medical Report.**

### Why First?
1. **Highest Immediate Patient Value:** Directly answers *"What might be happening?"* and *"What should I do now?"* right after triage, transforming RogMit from a color-code screen into an actionable companion.
2. **Zero External Data Dependencies:** Requires no external dataset curation or browser permission prompts—only curated, clinically safe 7-language content and pure TypeScript modules.
3. **Strengthens Doctor/ASHA Handoff Immediately:** Upgrading the medical report with structured chief complaint, risk flags, and next steps makes every consultation immediately useful to clinicians before facility discovery or ASHA mode is added.
4. **Safe & Testable:** Easily unit-tested across all 7 languages while keeping Render Free Static Site deployment (`dist/`) fast and lightweight.
