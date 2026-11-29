# RogMit V2 — Render Free Static Site Deployment Guide

**Target Platform:** Render — **Free Static Site** (`$0` / `₹0`, no backend, no database, no paid APIs)  
**GitHub Repository:** `https://github.com/OmkarSG18/RogMit`  
**Branch:** `main`

> **Important Safety Notice:** Deploying RogMit to Render makes the educational prototype publicly accessible over HTTPS, **but it does NOT make RogMit clinically validated**. All guidance content remains `educational-prototype-unreviewed`.

---

## 1. Exact Render Free Static Site Configuration

These settings match `render.yaml` in the repository root:

- **Service Type:** `Static Site` (`type: web`, `runtime: static`)
- **Plan:** `Free` (`$0/month`)
- **Branch:** `main`
- **Build Command:**
  - Recommended (runs automated tests before building): `npm ci && npm test && npm run build`
  - Minimal build-only alternative: `npm ci && npm run build`
- **Publish Directory:** `dist`
- **Environment Variables:** None required.
- **Response Headers (`render.yaml`):**
  - `/sw.js` → `Cache-Control: no-cache, no-store, must-revalidate`
  - `/manifest.webmanifest` → `Cache-Control: no-cache`
- **SPA Rewrite Rule (`render.yaml`):**
  - **Source:** `/*`
  - **Destination:** `/index.html`
  - **Action:** `Rewrite`

---

## 2. Step-by-Step Deployment Instructions

1. **Create a Free Render Account:**
   - Sign up at `https://render.com` using your GitHub account (`OmkarSG18`). No credit card or payment method is required for Free Static Sites.
2. **Push Approved Changes to GitHub (After User Approval):**
   - Commit and push your local V2 changes on `main` to `https://github.com/OmkarSG18/RogMit.git`.
3. **Create the Static Site on Render:**
   - **Option A (Blueprint — Recommended):** In Render Dashboard, click **New → Blueprint**, select the `OmkarSG18/RogMit` repository, and confirm `render.yaml` (creates the `rogmit` Free Static Site automatically with headers and rewrite rules).
   - **Option B (Manual Static Site):** Click **New → Static Site**, connect `OmkarSG18/RogMit`, select branch `main`, set **Build Command** to `npm ci && npm test && npm run build`, set **Publish Directory** to `dist`, and add the `/* -> /index.html` **Rewrite** rule under **Redirects/Rewrites**.
4. **Deploy:** Click **Create Static Site** and wait for the build logs to show `40 passed (40)` and `vite build` output in `dist/`.

---

## 3. Post-Deployment Verification Checklist

Once Render assigns your `https://*.onrender.com` URL:
1. **Direct Load & Refresh:** Open the root URL and refresh (`Ctrl+R` / `F5`) — verify no blank screen or 404.
2. **PWA & Service Worker:** Open Chrome DevTools → **Application → Manifest** and **Service Workers** — verify `/manifest.webmanifest` loads and `/sw.js` (`rogmit-shell-v4`) activates.
3. **Asset & Lazy-Chunk Loading:** Verify `/assets/index-*.js`, `/assets/vendor-react-*.js`, `/assets/vendor-icons-*.js`, `/assets/index-*.css`, and `/assets/karnatakaFacilities-*.js` (when opening Facility Discovery) return HTTP `200`.
4. **Offline App Shell Test:** In DevTools **Network**, toggle **Offline** and reload — verify the app shell loads from `rogmit-shell-v4`, typed symptom entry works, saved summaries in `localStorage` remain accessible, and the offline notice states speech recognition requires internet.

---

## 4. Updating the Deployment After Future GitHub Pushes

Render auto-deploys whenever new commits are pushed to `main` on GitHub:
- `render.yaml` ensures `npm ci && npm test && npm run build` runs cleanly on every push.
- `/sw.js` is served with `no-cache, no-store, must-revalidate`, uses **network-first** for HTML navigation (`index.html`), and **cache-first** for immutable hashed `/assets/*` bundles—preventing mixed-version breakages after a new deployment.

---

## 5. Known Limitations

- **Voice Recognition Online-Only:** Browser `SpeechRecognition` in Chrome/Edge requires an active internet connection; typed input always works offline.
- **Static Facility Data:** Karnataka facility records (`26` facilities across `8` districts) are static snapshots from `.nic.in` portals (`2026-11-29`) and do not provide live bed counts or doctor availability.
- **No Cloud Sync:** Consultations and reassessments are stored locally in the user's browser `localStorage` only.
- **Not Clinically Validated:** RogMit V2 is an educational prototype and must not be represented as clinically validated medical software.
