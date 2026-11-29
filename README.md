# RogMit V2 — Voice-First Health Triage Companion

**Live Demo:** https://rogmit-31cb1.web.app/

> **Educational Prototype Notice:** RogMit is an educational and community-health workflow prototype. It is **not** a certified medical device, has **not** undergone clinical validation, does **not** provide medical diagnoses, does **not** have live hospital-bed or real-time hospital integration, and does **not** contact emergency responders automatically.

---

## Abstract

**RogMit (ರೋಗಮಿತ್ರ)** is a multilingual, voice-first Progressive Web App (PWA) designed to help rural and semi-urban patients—and community healthcare workers such as ASHAs and ANMs—navigate initial symptom intake, structured safety screening, deterministic urgency guidance, and doctor handover preparation entirely on the client side.

Built with React, TypeScript, Vite, and Tailwind CSS, RogMit V2 runs without a paid backend or external clinical APIs. All triage logic, guidance generation, facility lookup, and consultation history persistence run deterministically in the browser.

---

## Problem Statement & Objectives

In rural and semi-urban settings, patients often face language barriers, low digital literacy, and uncertainty about whether symptoms can be monitored at home, require a prompt clinic visit, or represent an emergency. Community health workers (ASHAs/ANMs) also need a fast, structured way to record patient-reported symptoms and prepare clear summaries for receiving clinicians.

**Objectives of RogMit V2:**
- Provide an accessible, **voice-first** interface with a **typed fallback** so users are never blocked if browser speech APIs are unavailable.
- Support **seven Indian/regional languages** with **Kannada** as the default and instant mid-session switching without losing answers.
- Deliver **deterministic, rule-based triage** (`GREEN`, `YELLOW`, `RED`) with transparent safety questions rather than opaque or unverified AI guesses.
- Generate **symptom-aware non-prescriptive guidance** and a **structured Doctor Handover Summary** (copy, print, share, or save locally).
- Help users locate **Karnataka public healthcare facilities** from a static, source-attributed directory, revisit past consultations for **follow-up and reassessment**, and support **ASHA/ANM Assisted Mode**.

---

## Key Features & Modules

| Module | Purpose | Implementation |
|--------|---------|----------------|
| **Voice-First Intake & TTS** | Browser speech recognition with typed fallback and text-to-speech playback | `src/services/speechRecognition.ts`, `src/services/tts.ts`, `src/components/MicrophoneButton.tsx` |
| **Seven-Language Localization** | Instant switching across 7 languages with state preservation | `src/config/i18n.ts`, `src/config/languages.ts`, `src/config/locales/*.ts` |
| **Patient & ASHA/ANM Modes** | Default Patient Mode plus assisted worker mode with answer review & verbal consent | `src/components/WelcomeScreen.tsx`, `src/components/TriageFlowScreens.tsx` |
| **Deterministic Triage Engine** | Rule-based `GREEN` / `YELLOW` / `RED` urgency classification | `src/services/triageEngine.ts` |
| **Symptom Classifier & Guidance** | Category-aware home care, precautions, and warning signs (non-prescriptive) | `src/services/symptomClassifier.ts`, `src/services/guidanceEngine.ts` |
| **Doctor Handover Report** | Structured summary with Copy, Print, Share, and local Save actions | `src/services/reportFormatter.ts`, `src/services/summaryExport.ts` |
| **Karnataka Facility Discovery** | Lazy-loaded static public facility directory across 8 Karnataka districts | `src/data/karnatakaFacilities.json`, `src/services/facilityDirectory.ts`, `src/components/FacilityFinderPanel.tsx` |
| **Follow-Up & Reassessment** | Revisit saved consultations, report symptom progression, and re-evaluate urgency | `src/services/reassessmentEngine.ts`, `src/components/ReassessmentPanel.tsx` |
| **Local Persistence & PWA** | Browser `localStorage` history, `manifest.webmanifest`, and service worker shell | `src/services/sessionStorage.ts`, `public/manifest.webmanifest`, `public/sw.js` |

---

## Supported Languages (7)

RogMit defaults to **Kannada** and supports instant switching at any stage of the consultation without losing entered data:

1. **Kannada** (`kn`) — default (`ಕನ್ನಡ`)
2. **English (India)** (`en`) — Beta
3. **Hindi** (`hi`) — Beta (`हिन्दी`)
4. **Marathi** (`mr`) — Beta (`मराठी`)
5. **Tamil** (`ta`) — Beta (`தமிழ்`)
6. **Telugu** (`te`) — Beta (`తెలుగు`)
7. **Bengali** (`bn`) — Beta (`বাংলা`)

---

## Consultation Modes

### 1. Patient Mode (Default)
Designed for direct use by a patient or family member, guiding them step by step from symptom intake through triage guidance, facility lookup, and summary export.

### 2. ASHA / ANM Assisted Mode
An optional mode selectable on the welcome screen for community healthcare workers assisting a patient:
- Displays a persistent assisted-mode banner throughout the consultation.
- Includes a **Review Patient Answers Before Assessment** step with per-question **Edit** controls before viewing the triage result.
- Displays a worker-specific disclaimer noting that RogMit assists workflow and does not replace a healthcare worker's or doctor's clinical judgment.
- Marks the Doctor Summary as an **ASHA / ANM Assisted Consultation** and requires checking the **Privacy & Verbal Consent** confirmation before saving locally on the device.

---

## Voice-First Consultation Workflow (7 Stages)

1. **1/7 Welcome & Mode Selection:** Choose Patient Mode (default) or ASHA/ANM Assisted Mode, select language, and start via voice or typed input.
2. **2/7 Symptom Description:** Record symptoms via microphone (Web Speech API) or type them directly, and select symptom duration.
3. **3/7 Patient Information:** Enter relationship/label (e.g., Self, Mother), age, and sex.
4. **4/7 Safety Questions:** Answer targeted red-flag and risk-factor questions (e.g., breathing difficulty, chest pain, unconsciousness/seizures, chronic conditions). In ASHA/ANM Mode, an answer review/edit screen follows.
5. **5/7 Triage Outcome & Guidance:** View deterministic urgency (`GREEN`, `YELLOW`, or `RED`), personalized non-prescriptive guidance, warning signs, and optional **Karnataka Facility Discovery**.
6. **6/7 Doctor Summary:** View and export (`Copy Summary`, `Print Summary`, `Share`, `Save Summary`) or launch **Follow-Up / Reassess**.
7. **7/7 Closing Notice:** Session completion screen with disclaimer replay and return to home.

---

## Deterministic Triage Approach

`src/services/triageEngine.ts` uses transparent, deterministic rules (rather than probabilistic AI generation) to classify urgency into three tiers:
- **RED — Urgent / Emergency Attention:** Triggered when emergency red-flag symptoms (such as severe breathing difficulty, chest pain, unconsciousness, or seizures) are reported. Displays prominent emergency guidance and advises immediate medical care / contacting local emergency services (e.g., 108/112) manually.
- **YELLOW — Consult a Healthcare Professional Promptly:** Triggered by persistent symptoms, vulnerable age groups, or risk-factor combinations that warrant timely medical evaluation.
- **GREEN — Home Care and Monitoring:** Assigned when no red flags or elevated-risk triggers are present, paired with supportive home-care instructions and clear escalation warning signs.

---

## Health Guidance & Doctor Handover Report

- **Guidance Engine (`symptomClassifier.ts` + `guidanceEngine.ts`):** Classifies reported symptoms into supportive categories to tailor *What You Should Do Now*, *Precautions*, and *Warning Signs* in the active language without prescribing medications or diagnosing conditions.
- **Doctor Handover Report (`reportFormatter.ts` + `summaryExport.ts`):** Formats patient-reported information, safety answers, triage outcome, guidance, reassessment history (if any), and safety disclaimers into a structured handover summary that can be copied, printed, shared via Web Share API, or saved to `localStorage`.

---

## Karnataka Facility Discovery

- Uses a curated, static JSON directory (`src/data/karnatakaFacilities.json`, typed via `src/types/facility.ts`, queried via `src/services/facilityDirectory.ts`) lazy-loaded on demand in `src/components/FacilityFinderPanel.tsx`.
- Covers public healthcare facilities (PHCs, CHCs, Taluk Hospitals, District Hospitals) across **8 Karnataka districts**, with filtering by district, taluk, and facility type, plus optional browser geolocation distance sorting.
- **Important:** Facility records are static reference data. RogMit does **not** provide real-time doctor schedules, live bed availability, or hospital integration.

---

## Follow-Up & Reassessment

- Saved consultations persist locally in browser `localStorage` (`src/services/sessionStorage.ts`) and can be accessed from **Saved Summaries** (`src/components/SavedSummariesModal.tsx`).
- `src/services/reassessmentEngine.ts` and `src/components/ReassessmentPanel.tsx` allow patients or healthcare workers to revisit a saved consultation, report whether symptoms improved, stayed the same, or worsened (or if new warning signs appeared), and receive an updated urgency assessment and next steps.

---

## Technology Stack

- **Frontend:** React `^19.1.0`, TypeScript `^5.8.3`, Vite `^6.3.5`
- **Styling & Icons:** Tailwind CSS `^4.1.4` (`@tailwindcss/vite`), Lucide React `^0.511.0`
- **Testing:** Vitest `^5.1.2`, Testing Library (`@testing-library/react` `^16.3.3`, `@testing-library/jest-dom` `^8.0.0`), `jsdom` `^31.0.1`
- **PWA & Hosting:** Web App Manifest (`public/manifest.webmanifest`), Service Worker (`public/sw.js`), Firebase Hosting (Spark no-cost plan)

---

## Architecture & Project Structure

```text
RogMit/
├── public/                     # Static PWA manifest, service worker (sw.js), SVG icons
├── src/
│   ├── __tests__/              # Vitest + RTL test suites (5 files, 40 tests)
│   ├── components/             # UI screens, stepper, facility finder, reassessment, modals
│   ├── config/                 # i18n setup, language metadata, and 7 locale files
│   ├── data/                   # Static Karnataka public healthcare facility dataset
│   ├── services/               # Triage, symptom classifier, guidance, report, speech, storage
│   ├── test/                   # Vitest test setup
│   ├── types/                  # TypeScript types for triage, consultations, and facilities
│   ├── App.tsx                 # Main application state and stage orchestration
│   └── main.tsx                # Application entry point
├── docs/                       # Stage 1–4 implementation, quality, integration & deploy audits
├── firebase.json               # Firebase Hosting config (dist/, SPA rewrite, cache/security headers)
├── .firebaserc                 # Firebase project alias mapping (production -> rogmit-31cb1)
├── package.json                # Dependencies and npm scripts
└── vite.config.ts              # Vite build configuration
```

---

## Installation & Local Development

### Prerequisites
- **Node.js:** Node 20, 22 LTS, or 24 LTS recommended (Node `22.23.5` was used for Firebase Hosting deployment; `npm` `10.x` / `11.x`).
- **Git**

### Setup & Run
```bash
git clone https://github.com/OmkarSG18/RogMit.git
cd RogMit
npm install
npm run dev
```

### Other Useful Scripts
```bash
npm run typecheck   # TypeScript check (tsc --noEmit)
npm run build       # TypeScript build + Vite production bundle into dist/
npm run preview     # Preview production build locally
```

---

## Testing

Run the automated test suite with:

```bash
npm test
```

This runs `vitest run` across all 5 test suites (40 tests total):
- `src/__tests__/rogmit.test.tsx` — Voice-first UI flow, Kannada default, language switching, typed fallback
- `src/__tests__/guidanceAndReport.test.tsx` — Personalized guidance, RED emergency prominence, doctor report & 7-language completeness
- `src/__tests__/facilityDiscovery.test.tsx` — Karnataka facility discovery, filters, location permission fallback
- `src/__tests__/reassessment.test.tsx` — Follow-up reassessment engine & `localStorage` persistence
- `src/__tests__/ashaMode.test.tsx` — ASHA/ANM Assisted Mode, answer review/edit, verbal consent gating

---

## Firebase Deployment

RogMit V2 is configured for static **Firebase Hosting** on the free **Spark** plan (no backend, Cloud Functions, Firestore, or billing required):

- **Project ID:** `rogmit-31cb1` (alias `production` in `.firebaserc`)
- **Hosting Config:** `firebase.json` serves `dist/`, applies SPA fallback rewrite (`** -> /index.html`), sets `no-cache` headers on `/sw.js` and `/manifest.webmanifest`, long-lived immutable caching on `/assets/**`, and standard security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`).

To build and deploy Hosting only:

```bash
npm run build
firebase deploy --only hosting --project rogmit-31cb1
```

See [docs/ROGMIT_V2_FIREBASE_DEPLOYMENT_AUDIT.md](docs/ROGMIT_V2_FIREBASE_DEPLOYMENT_AUDIT.md) for the live deployment verification record.

---

## Clinical Safety Disclaimer & Current Limitations

- **Educational Prototype Only:** RogMit V2 is an educational prototype built for workflow demonstration and community-health UX exploration. It has **not** been clinically validated or approved by any medical or regulatory authority.
- **Not Medical Advice or Diagnosis:** Outputs are deterministic, non-prescriptive triage guidance and must not replace evaluation by a qualified doctor or healthcare professional.
- **No Automatic Emergency Dispatch:** In a `RED` urgency scenario, RogMit displays emergency instructions only—it does **not** automatically call ambulances, emergency numbers (108/112), or clinics.
- **Static Facility Data Only:** The Karnataka facility directory is a curated static JSON dataset; it does **not** show real-time doctor availability, live bed capacity, wait times, or hospital system status.
- **Browser & Device Dependencies:** Voice recognition (`Web Speech API`) and spoken playback (`speechSynthesis`) depend on browser and OS support; typed input is always available as a fallback. Consultation history is stored solely in the user's browser `localStorage` and is not synced across devices.
