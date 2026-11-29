# RogMit V2 — Stage 2.1 Data-Quality & Provenance Audit

**Repository:** `D:\EDU\Other\RogMit`  
**Dataset Audited:** `src/data/karnatakaFacilities.json` (`26` records)  
**Retrieval / Verification Date:** `2026-11-29`  
**Overall Audit Status:** **PASS** (after 6 evidence-backed record corrections + 1 empty-state UX improvement)

---

## 1. Summary Counts

- **Total Records Audited:** `26`
- **Records Verified Against Official `.nic.in` District Portals:** `26`
- **Records Corrected During Audit:** `6` (removed inferred taluk/street fields or corrected facility type; zero fabricated data retained)
- **Records Removed:** `0`
- **Records With Verified Phone Numbers:** `8` (`18` set to `null`)
- **Records With Verified GPS Coordinates:** `0` (`26` set to `null` — not published on the `.nic.in` directory pages)

---

## 2. Record-by-Record Verification Outcome

| ID | Facility Name | District | Type | Phone | Coords | Source URL | Audit Outcome |
|---|---|---|---|---|---|---|---|
| `ka-blr-kc-general` | K.C. General Hospital | Bengaluru Urban | `Other Public Hospital` | `null` | `null` | `https://bengaluruurban.nic.in/` | **Corrected:** Changed inferred `District Hospital` / `Bengaluru North` to `Other Public Hospital` / `null` taluk. |
| `ka-blr-bowring` | Bowring Hospital | Bengaluru Urban | `Other Public Hospital` | `null` | `null` | `https://bengaluruurban.nic.in/` | **Corrected:** Aligned name to `Bowring Hospital`, set `taluk: null`. |
| `ka-blr-rgicd` | Rajiv Gandhi Institute of Chest Diseases | Bengaluru Urban | `Specialty / Teaching Hospital` | `null` | `null` | `https://bengaluruurban.nic.in/` | **Corrected:** Set inferred `taluk: null`. |
| `ka-blr-nimhans` | National Institute of Mental Health and Neurosciences (NIMHANS) | Bengaluru Urban | `Specialty / Teaching Hospital` | `null` | `null` | `https://bengaluruurban.nic.in/` | **Corrected:** Set inferred `taluk: null` and `address: "Bengaluru"`. |
| `ka-mys-phc-adaguru` | Adaguru Primary Health Centre | Mysuru | `PHC` | `null` | `null` | `https://mysore.nic.in/` | **Verified** (taluk `K.R. Nagara` directly in source). |
| `ka-mys-phc-hosurgate` | Hosuru Gate Primary Health Centre | Mysuru | `PHC` | `08222-211022` | `null` | `https://mysore.nic.in/` | **Verified** (taluk `Hunsur` + phone in source). |
| `ka-mys-phc-tattekere` | Tattekere Primary Health Centre | Mysuru | `PHC` | `08222-247283` | `null` | `https://mysore.nic.in/` | **Verified** (taluk `Hunsur` + phone in source). |
| `ka-mys-phc-haradanahalli` | Haradanahalli Primary Health Centre | Mysuru | `PHC` | `08223-286155` | `null` | `https://mysore.nic.in/` | **Verified** (taluk `K.R. Nagara` + phone in source). |
| `ka-mys-phc-kupya` | Kupya Primary Health Centre | Mysuru | `PHC` | `null` | `null` | `https://mysore.nic.in/` | **Verified** (taluk `T. Narasipura` in source). |
| `ka-mys-phc-hadinaru` | Hadinaru Primary Health Centre | Mysuru | `PHC` | `null` | `null` | `https://mysore.nic.in/` | **Verified** (taluk `Nanjangud` in source). |
| `ka-dwd-civil` | Civil Hospital (District Hospital), Dharwad | Dharwad | `District Hospital` | `0836-2448111` | `null` | `https://dharwad.nic.in/` | **Verified** (address & phone in source). |
| `ka-dwd-kims` | Karnataka Institute of Medical Sciences (KIMS), Hubballi | Dharwad | `Specialty / Teaching Hospital` | `0836-2372222` | `null` | `https://dharwad.nic.in/` | **Verified** (address & phone in source). |
| `ka-dwd-esi` | ESI Hospital, Dharwad | Dharwad | `Other Public Hospital` | `0836-2440316` | `null` | `https://dharwad.nic.in/` | **Corrected:** Changed misclassified `Taluk Hospital` to `Other Public Hospital`. |
| `ka-bgm-bims` | District Hospital (Civil Hospital / BIMS), Belagavi | Belagavi | `District Hospital` | `0831-2403126` | `null` | `https://belagavi.nic.in/` | **Verified** (address & phone in source). |
| `ka-bgm-gokak` | General Hospital, Gokak | Belagavi | `Taluk Hospital` | `null` | `null` | `https://belagavi.nic.in/` | **Verified** (listed on `belagavi.nic.in`). |
| `ka-klb-gims` | District Government Hospital / GIMS, Kalaburagi | Kalaburagi | `District Hospital` | `null` | `null` | `https://kalaburagi.nic.in/` | **Verified** (address in source). |
| `ka-klb-esic` | ESIC Hospital & Medical College, Kalaburagi | Kalaburagi | `Specialty / Teaching Hospital` | `null` | `null` | `https://kalaburagi.nic.in/` | **Verified** (address in source). |
| `ka-dk-wenlock` | Wenlock District Government Hospital, Mangaluru | Dakshina Kannada | `District Hospital` | `null` | `null` | `https://dk.nic.in/` | **Verified** (listed on `dk.nic.in`). |
| `ka-dk-ladygoschen` | Lady Goschen Government Hospital, Mangaluru | Dakshina Kannada | `Specialty / Teaching Hospital` | `null` | `null` | `https://dk.nic.in/` | **Verified** (specialized maternity & children's hospital on `dk.nic.in`). |
| `ka-ckb-dh` | District Hospital, Chikkaballapur | Chikkaballapur | `District Hospital` | `08156-272388` | `null` | `https://chikkaballapur.nic.in/` | **Verified** (address & District Surgeon phone in source). |
| `ka-ckb-chc-hosur` | Community Health Centre, Hosur | Chikkaballapur | `CHC` | `null` | `null` | `https://chikkaballapur.nic.in/` | **Corrected:** Set inferred `taluk: null`. |
| `ka-kpl-kims` | District Teaching Hospital (KIMS), Koppal | Koppal | `District Hospital` | `null` | `null` | `https://koppal.nic.in/en/hospitals/` | **Verified** (address & pincode in source). |
| `ka-kpl-chc-kukanoor` | Community Health Centre, Kukanoor | Koppal | `CHC` | `null` | `null` | `https://koppal.nic.in/en/hospitals/` | **Verified** (listed on `koppal.nic.in`). |
| `ka-kpl-chc-karatagi` | Community Health Centre, Karatagi | Koppal | `CHC` | `null` | `null` | `https://koppal.nic.in/en/hospitals/` | **Verified** (listed on `koppal.nic.in`). |
| `ka-kpl-phc-kinnal` | Primary Health Centre, Kinnal | Koppal | `PHC` | `null` | `null` | `https://koppal.nic.in/en/hospitals/` | **Verified** (pincode `583231` in source). |
| `ka-kpl-phc-anegundi` | Primary Health Centre, Anegundi | Koppal | `PHC` | `null` | `null` | `https://koppal.nic.in/en/hospitals/` | **Verified** (taluk `Gangavathi`, pincode `583229` in source). |

---

## 3. Geographic Coverage & Limitations

- **Districts Covered (`8` of `31` Karnataka districts):** Mysuru (`6`), Koppal (`5`), Bengaluru Urban (`4`), Dharwad (`3`), Belagavi (`2`), Kalaburagi (`2`), Dakshina Kannada (`2`), Chikkaballapur (`2`).
- **Districts Not Yet Covered (`23`):** Bagalkote, Ballari, Bengaluru Rural, Bidar, Chamarajanagara, Chikkamagaluru, Chitradurga, Davanagere, Gadag, Hassan, Haveri, Kodagu, Kolar, Mandya, Raichur, Ramanagara (Bengaluru South), Shivamogga, Tumakuru, Udupi, Uttara Kannada, Vijayanagara, Vijayapura, Yadgir.
- **Classification:** This is an **initial curated directory**, not a comprehensive Karnataka directory.
- **Operational Status Limitation:** `.nic.in` district pages confirm institutional listing as of `2026-11-29`, **not** live operational hours, current doctor staffing, or real-time bed capacity.

---

## 4. Discovery Experience Audit

- **Missing Coordinates:** Facilities with `latitude: null` / `longitude: null` appear normally in district/taluk/type/name searches and use Maps text queries without implying GPS precision. Distance sorting places coordinate-verified facilities first and does not fabricate distances for `null` coordinates.
- **Missing Phone Numbers:** Facilities with `phone: null` render localized *"Phone number not available"* text with **no** `tel:` link.
- **Empty Results UX Improvement:** Added a 1-tap reset button (`allDistricts`) inside the empty-results box in `FacilityFinderPanel.tsx` so users can immediately clear filters and browse again.

---

## 5. Test & Build Evidence

- `npm test` (`vitest run`): **PASS** — `3` test files, `30 passed (30)` tests.
- `npm run build` (`tsc -b && vite build`): **PASS** — exited with code `0`.
