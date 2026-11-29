# RogMit Version 2 — Stage 2: Karnataka Healthcare Facility Discovery Report

**Project Directory:** `D:\EDU\Other\RogMit`  
**Hosting Target:** Render Free Static Site (`$0` / zero backend / zero paid APIs)  
**Default Language:** Kannada (`kn`) across all 7 languages (`kn`, `en`, `hi`, `mr`, `ta`, `te`, `bn`)

---

## 1. Official Data Sources & Provenance

Every facility record in `src/data/karnatakaFacilities.json` was retrieved on **`2026-11-29`** from official Karnataka District Administration (`.nic.in`) public utility / hospital directories:

1. **Bengaluru Urban District Official Portal (NIC):** `https://bengaluruurban.nic.in/`
2. **Mysuru District Official Portal (NIC):** `https://mysore.nic.in/`
3. **Dharwad District Official Portal (NIC):** `https://dharwad.nic.in/`
4. **Belagavi District Official Portal (NIC):** `https://belagavi.nic.in/`
5. **Kalaburagi District Official Portal (NIC):** `https://kalaburagi.nic.in/`
6. **Dakshina Kannada District Official Portal (NIC):** `https://dk.nic.in/`
7. **Chikkaballapur District Official Portal (NIC):** `https://chikkaballapur.nic.in/`
8. **Koppal District Official Portal (NIC):** `https://koppal.nic.in/en/hospitals/`

---

## 2. Geographic Coverage & Missing / Unverified Fields

- **Total Facilities Included:** `26` verified public government facilities (`PHC`, `CHC`, `Taluk Hospital`, `District Hospital`, and `Specialty / Teaching Hospital`).
- **Geographic Coverage:** `8` Karnataka districts (`Bengaluru Urban`, `Mysuru`, `Dharwad`, `Belagavi`, `Kalaburagi`, `Dakshina Kannada`, `Chikkaballapur`, `Koppal`). This is an initial curated subset—**not** a complete directory of all Karnataka districts or all PHCs.
- **Unverified Fields Left `null` (Never Fabricated):**
  - `latitude` and `longitude`: Set to `null` because exact GPS coordinates were not published on these `.nic.in` directory pages. Directions links fall back safely to Google Maps query URLs (`name, taluk, district, Karnataka`).
  - `phone`: Included only where explicitly published on the district portal (e.g., Hosuru Gate PHC, Tattekere PHC, Haradanahalli PHC, Civil Hospital Dharwad, KIMS Hubballi, ESI Dharwad, BIMS Belagavi, District Hospital Chikkaballapur); set to `null` elsewhere and rendered as *"Phone number not available"* without a `tel:` link.
  - Real-time bed availability, doctor schedules, and OPD timings are **not** included or claimed.

---

## 3. Architecture & User Flow

- **Lazy-Loaded Dataset (`src/services/facilityDirectory.ts`):** `loadKarnatakaFacilities()` dynamically imports `src/data/karnatakaFacilities.json` only when the user opens the Facility Discovery panel, keeping the initial Vite bundle compact.
- **Filtering & Geolocation:** Supports District, Taluk, Facility Type, and Name search. Optional browser geolocation (`requestBrowserLocation()`) is requested **only** on explicit button tap, never persisted, and falls back smoothly to manual district selection if denied or unavailable.
- **Safety-First Outcome Integration (`TriageOutcomeScreen` & `FacilityFinderPanel.tsx`):**
  - On `RED` outcomes, the `108` / `112` emergency call banner, immediate action, and warning signs appear first; the facility panel stays collapsed by default and displays a prominent emergency warning when opened.
  - On `YELLOW` and `GREEN` outcomes, facility discovery is available as an optional next step without claiming every patient must visit a hospital.
  - Language switching preserves `selectedDistrict` and all consultation state.

---

## 4. Privacy Considerations

- Geolocation is strictly opt-in via button tap (`useLocationButton`) and held in ephemeral component memory only (never written to `localStorage`).
- No backend or third-party tracking/analytics APIs are called.

---

## 5. Test & Build Results

- `npm test` (`vitest run`): **PASS** — `3` test files (`facilityDiscovery.test.tsx`, `guidanceAndReport.test.tsx`, `rogmit.test.tsx`), **`30 passed (30)`** tests.
- `npm run build` (`tsc -b && vite build`): **PASS** — `karnatakaFacilities.json` emitted as a separate lazy-loaded chunk (`dist/assets/karnatakaFacilities-*.js`).

---

## 6. Known Limitations

- Coverage currently spans 8 districts (26 sample verified facilities) rather than all 31 districts of Karnataka.
- Distance sorting (`~X.X km`) activates only for records that have verified `latitude` and `longitude`; current `.nic.in` records have `null` coordinates and open Maps search directions by facility name and district.
