# Coverage map — every deliverable in the problem statement

## Expected deliverables

| Problem-statement requirement | Where it lives in Drishti |
|---|---|
| Working prototype (web/mobile) | React PWA — desktop dashboard + mobile entrepreneur app |
| **Micro-enterprise:** data entry on savings/loans | `/me/entry` (`DataEntry.tsx`) |
| **Micro-enterprise:** income & expenses | `/me/entry` + forecast income/cost breakdown |
| **Micro-enterprise:** risk alerts | `/me` early-warning flags |
| **Micro-enterprise:** actionable suggestions | `/me` recommended actions (`suggestions.ts`) |
| **Field officer:** list of enterprises + risk status | `/officer` risk-ranked table |
| **Field officer:** detailed enterprise profiles | `/officer/:id` (`EnterpriseDetail.tsx`) |
| **Field officer:** cash-flow forecast view | `CashFlowChart` (forecast + confidence band) |
| **Field officer:** risk panel | Risk gauge + 6 drivers + flags |
| AI/ML model, 3–6 month horizon | `forecast.ts` — 6-month explainable forecast |
| Multi-source data (financials, UPI proxy, market, climate) | `sectors.ts` + `generate.ts` + forecast exogenous factors |
| Early-warning system | `risk.ts` composite score + `/officer` early-warning queue |
| Sector-specific risk (dairy, poultry, food processing, handicrafts, rural retail) | `sectors.ts` per-sector seasonality/market/climate profiles |
| Climate & market risk integration | Forecast adjustments + dedicated risk drivers |
| Dashboard (cash-flow trends, key indicators) | `/officer` KPIs, distribution, table |
| Risk-alert system with clear visualisations | Risk pills, gauge, driver bars, flags, traffic-light health |

## Constraints

| Constraint | Status |
|---|---|
| Works offline / low-network | ✅ 100% client-side + PWA precache |
| Mock / simulated datasets | ✅ Seeded generator, 54 enterprises |
| No sensitive personal data | ✅ Enterprise-level aggregate signals only |
| Multilingual (optional) | ✅ English + top 10 Indian languages |

## Beyond the brief (why we win)

- **Credit-Readiness score** — converts monitoring into *credit enablement* (NABARD value #1/#2).
- **Explainable model** — field officers can trust & explain every number.
- **Built on NABARD's AA platform + e-Shakti** — not a greenfield idea; extends what NABARD already runs.
- **Digital-Public-Good architecture** — AA/GSTN/OCEN/Agmarknet/IMD-ready, reusable schema.
