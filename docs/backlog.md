# Drishti — backlog (deferred work / known gaps)

One line per item: `[severity][area] what's wrong — pointer`.

- [med][data] Sector seasonality profiles are plausible but illustrative, not sourced from a NABARD/ICAR study — calibrate against Agmarknet arrivals + sector reports. (src/data/sectors.ts)
- [med][integration] AA / GSTN / OCEN / Agmarknet / IMD are architectural targets, not live-wired — build real connectors behind the current data layer. (src/data/*)
- [low][ml] Forecast is a transparent level+trend+seasonal model; add an optional gradient-boosted / Prophet backend trained on real AA data, keeping the explainable model as the on-device fallback. (src/engine/forecast.ts)
- [low][verify] No browser screenshots produced in this env (WSL lacks chromium graphics libs: libnspr4/libnss3); rendering verified via SSR mount of all routes. Run `npm run dev` for visuals.
- [med][i18n] UI chrome is translated to English + top 10 Indian languages; machine-drafted translations need native-speaker review before production, and dynamically generated engine text (risk flags, suggestions, credit rationale) is still English. (src/i18n/i18n.tsx)
- [low][a11y] Add ARIA labels to the risk gauge/charts and keyboard focus states for the table rows.
- [low][ux] Data-entry synthesises a history from averages; allow entering the last 3–6 real monthly figures for a sharper forecast. (src/data/entry.ts)
