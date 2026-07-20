# Drishti — backlog (deferred work / known gaps)

One line per item: `[severity][area] what's wrong — pointer`.

- [med][data] Sector seasonality profiles are plausible but illustrative, not sourced from a NABARD/ICAR study — calibrate against Agmarknet arrivals + sector reports. (src/data/sectors.ts)
- [med][integration] AA / GSTN / OCEN / Agmarknet / IMD are architectural targets, not live-wired — build real connectors behind the current data layer. (src/data/*)
- [low][ml] Forecast is a transparent level+trend+seasonal model; add an optional gradient-boosted / Prophet backend trained on real AA data, keeping the explainable model as the on-device fallback. (src/engine/forecast.ts)
- [low][verify] No browser screenshots produced in this env (WSL lacks chromium graphics libs: libnspr4/libnss3); rendering verified via SSR mount of all routes. Run `npm run dev` for visuals.
- [med][i18n] UI chrome is translated to English + top 10 Indian languages; machine-drafted translations need native-speaker review before production, and dynamically generated engine text (risk flags, suggestions, credit rationale) is still English. (src/i18n/i18n.tsx)
- [low][a11y] Add ARIA labels to the risk gauge/charts and keyboard focus states for the table rows.
- [low][ux] Data-entry synthesises a history from averages; allow entering the last 3–6 real monthly figures for a sharper forecast. (src/data/entry.ts)

## Phase 1–3 build (15 sectors + voice/icon onboarding)
- [med][data] 9 of 15 sectors use a generic `template:true` profile — field-calibrate seasonality/sensitivities for fish_farming, farm_machinery_rental, nursery_horticulture, mills, rural_transport, beekeeping, bamboo_forest, shg_enterprise, fpo_aggregation. (src/data/sectors.ts)
- [high][voice] STT/TTS uses the browser Web Speech API (offline, Chromium/Edge only) — wire Hugging Face Indic STT/TTS over HTTPS (VITE_HF_TOKEN) as the online upgrade, Web Speech as fallback. (src/services/speech.ts)
- [med][i18n] Wizard strings translated for en/hi/mr only; add bn/te/ta/gu/ur/kn/or/ml (English fallback works meanwhile). (src/i18n/wizard.ts)
- [med][data] Onboarding KYC extras (age/gender/family/mobile/years/assets) are stashed in localStorage (drishti.kyc.*), not yet in the Enterprise model or credit scoring — migrate to Supabase and factor asset value into headroom. (src/views/entrepreneur/Onboarding.tsx)
- [low][ux] Spoken-number parser covers English + common Hindi words; extend to more Indic number words. (src/lib/numberParse.ts)
- [med][arch] Remaining phases pending: Supabase backend+sync (needs dedicated project), live external data (Open-Meteo/Agmarknet), full officer/landing i18n, deploy automation, pitch refresh.
- [med][i18n] NABARD-HQ view (src/views/HQView.tsx) and officer dashboard are English-only — extend i18n coverage. (Phase 6)

## Phase 4 (external data — weather live)
- [med][integration] Live weather is wired (Open-Meteo, keyless) but the fetch path is unverified in this headless env — QA in a browser (online + airplane-mode). (src/services/weather.ts)
- [med][integration] Mandi/commodity prices (Agmarknet / data.gov.in) not yet wired — add a market signal (bundled snapshot + optional VITE_DATA_GOV_KEY) mirroring LiveWeather. (src/services/market.ts — to build)
- [low][engine] Weather is shown as an additive advisory; optionally feed live climate stress into risk.ts as a small, clearly-labelled adjustment (kept off by default to preserve deterministic demo).
- [med][integration] Market signal pulls live Agmarknet prices (data.gov.in) for 6 sectors that map to a mandi commodity (maize/paddy/wheat/tomato/onion); the other 9 use a labelled snapshot — extend the commodity map + verify live path with a real VITE_DATA_GOV_KEY. (src/services/market.ts)

## Phase 5 (backend — Supabase REST, activates on keys)
- [med][backend] Backend (persist + sync + KYC) activates only when VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are set and 0001_init.sql is run — verify the live path once a dedicated project is connected. (src/services/supabase.ts)
- [high][security] RLS in 0001_init.sql is demo-grade (anon read/write) — add auth (magic-link / officer login) + per-owner & per-officer row scoping before any real deployment. (supabase/migrations/0001_init.sql)
- [med][i18n] Officer dashboard + HQ titles/KPIs/headers now translate for hi/mr; other languages + table cells/engine text still English (native review pending). (src/i18n/wizard.ts)
