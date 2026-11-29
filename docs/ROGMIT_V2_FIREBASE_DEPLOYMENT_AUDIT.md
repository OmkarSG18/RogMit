# RogMit V2 — Firebase Hosting Deployment Audit Report

**Date:** 2026-11-29  
**Project:** `D:\EDU\Other\RogMit`  
**GitHub Repository:** `https://github.com/OmkarSG18/RogMit` (`main`, commit `763ee045289ea92c17f00b04ad970dbe65ba53e4` — unchanged; no commit/push performed)  
**Firebase Project ID:** `rogmit-31cb1` (Project Number: `77218710605`, Alias: `production`)  
**Hosting Plan:** Spark (No-cost, manually verified by user; no billing account or paid services enabled)  
**Live Website URL:** `https://rogmit-31cb1.web.app`  
**Project Console:** `https://console.firebase.google.com/project/rogmit-31cb1/overview`  
**Overall Deployment Status:** **PASS**

---

## 1. Pre-Deployment Checks

| Check | Result | Details |
|-------|--------|---------|
| Active Firebase Project & Auth | **PASS** | `firebase use` returned `rogmit-31cb1`; `firebase login:list` showed `omkarsg1802@gmail.com`; `firebase projects:list` listed `RogMit (rogmit-31cb1 (current))`. |
| Firebase Configuration | **PASS** | Verified `firebase.json` (`public: "dist"`, SPA rewrite `** -> /index.html`, `/sw.js` `no-cache, no-store, must-revalidate`, `/manifest.webmanifest` `no-cache` + `application/manifest+json`, `/assets/**` immutable cache, security headers) and `.firebaserc` (`"production": "rogmit-31cb1"`). |
| Billing / Plan Guardrail | **PASS** | Hosting-only deployment; no Cloud Functions, Cloud Run, Firestore, Storage, paid APIs, or Blaze upgrades triggered or requested. |
| Automated Tests (`npm test`) | **PASS** | `vitest run` passed **5 test files / 40 tests (`40 passed (40)`)** in `4.69s` (`guidanceAndReport.test.tsx`: 11, `reassessment.test.tsx`: 8, `ashaMode.test.tsx`: 2, `facilityDiscovery.test.tsx`: 6, `rogmit.test.tsx`: 13). |
| Production Build (`npm run build`) | **PASS** | `tsc -b && vite build` succeeded in `3.50s`, generating `dist/` (`index.html`, `manifest.webmanifest`, `sw.js`, `icons/`, `assets/`). |

---

## 2. Firebase Hosting Deployment Output

Command executed (using process-scoped Node `v22.23.5` from `C:\Users\Renuk\tools\node-v22.23.5-win-x64` without modifying global `PATH` or Node `v26.13.0`):

```powershell
firebase deploy --only hosting --project rogmit-31cb1
```

Observed CLI result (`Firebase CLI 15.37.0`):
- `hosting[rogmit-31cb1]: beginning deploy...`
- `hosting[rogmit-31cb1]: found 10 files in dist`
- `hosting[rogmit-31cb1]: file upload complete`
- `hosting[rogmit-31cb1]: finalizing version...`
- `hosting[rogmit-31cb1]: version finalized`
- `hosting[rogmit-31cb1]: releasing new version...`
- `hosting[rogmit-31cb1]: release complete`
- `Deploy complete!`
- `Hosting URL: https://rogmit-31cb1.web.app`

---

## 3. Live Website Verification (`https://rogmit-31cb1.web.app`)

| Verification Area | Status | Observed Evidence |
|-------------------|--------|-------------------|
| Homepage & Console/Network | **PASS** | Loaded `https://rogmit-31cb1.web.app/` at `1280x800` with HTTP `200`, title `"RogMit — Health Triage Companion"`, default Kannada UI (`ರೋಗಮಿತ್ರ (RogMit)`), zero `ConsoleErrors`, and zero failed HTTP requests (`>= 400`). |
| PWA Assets (`manifest.webmanifest` & `sw.js`) | **WARN** (Assets PASS; runtime SW registration unverified) | `/manifest.webmanifest` returned HTTP `200`, `content-type: application/manifest+json`, `cache-control: no-cache` with valid JSON manifest. `/sw.js` returned HTTP `200`, `content-type: text/javascript; charset=utf-8`, `cache-control: no-cache, no-store, must-revalidate` serving `rogmit-shell-v4`. See Limitations below regarding runtime SW registration check. |
| SPA Routing & Page Refresh | **PASS** | Navigating to `https://rogmit-31cb1.web.app/consult/test-route` and reloading (`page.reload()`) returned HTTP `200` and rendered the RogMit SPA without a 404 page. |
| Seven Language Options | **PASS** | All 7 language options (`kn`, `en`, `hi`, `mr`, `ta`, `te`, `bn`) were present in the switcher and dynamically translated UI text when selected. |
| Responsive Layout (Desktop & Mobile) | **PASS** | Verified at `1280x800` (desktop) and `390x844` (mobile) with zero horizontal overflow, clean wrapping/stacking, and unclipped primary controls. |
| Patient Mode Workflow | **PASS** | Completed full 7-step flow in English (`Self`, age `28`, `Male`, mild fever & cough, `No` to safety questions) → `Green — Home Care and Monitoring` → `Summary for Doctor` → `Save Summary` (incremented `Saved Summaries` from `0` to `1`) → `Session Complete`. |
| ASHA / ANM Assisted Mode Workflow | **PASS** | Selected `ASHA / ANM Assisted Mode` (`aria-pressed="true"`), observed persistent worker banner, completed intake (`Mother`, `55`, `Female`, mild headache/body ache), verified ASHA answer review/edit screen → `Yellow — Consult a Healthcare Professional Promptly` → opened Facility Discovery (`karnatakaFacilities-D0DcO9fu.js` HTTP `200`, 8 districts + filters) → verified `Privacy & Verbal Consent` checkbox gated `Save Summary` → saved (`Saved Summaries` incremented to `2`). |

---

## 4. Documented Limitations

1. **Runtime Service Worker Registration (`navigator.serviceWorker`):** `manifest.webmanifest` and `sw.js` were directly verified over HTTPS (`200` + expected headers), but `page.evaluate` is disabled in the browser verification sandbox, so `navigator.serviceWorker` registration state could not be queried at runtime and `sw.js` was not observed in `page.networkRequests()` on initial load.
2. **Non-error Console Output:** Browser HUD `ConsoleErrors` was empty across all test steps, though full `console.log`/`console.warn` streams were not inspectable without `page.evaluate`.
3. **Node/npm Invocation:** `npm test` and `npm run build` executed under the system default `node v26.13.0` / `npm 11.20.0` (because `npm.ps1` inside the portable `C:\Users\Renuk\tools\node-v22.23.5-win-x64` folder was blocked by PowerShell execution policy), while `firebase deploy --only hosting --project rogmit-31cb1` executed under `node v22.23.5` and `firebase-tools 15.37.0`.
4. **Spark Plan CLI Visibility:** `firebase projects:list` does not display billing plan/account status; Spark (No-cost) status relies on the user's manual verification in Firebase Console (`Usage and billing`).
