# Drishti — Idea & Architecture Brief
NABARD Hackathon @ Global Fintech Fest 2026 · Team 5 Idiots

## 1. Brief description of the idea
- **Drishti** = a **Rural Enterprise Intelligence Platform** that gives credit *foresight* to
  rural micro-enterprises which keep **no books, no ITR, no GST**.
- A non-literate entrepreneur sets up **by voice, in their own language** (or by tapping
  pictures), and instantly gets a **3–6 month cash-flow forecast, early-warning risk score,
  and a bank-ready "you qualify for ₹X" credit signal**.
- One **explainable** AI engine serves **three users**: the entrepreneur, the field officer,
  and NABARD HQ — turning invisible rural businesses into assessable, bankable ones.

## 2. Proposed solution & business model
- **Solution:** offline-first PWA + real backend. Voice/icon onboarding → daily cash-flow
  diary → explainable engine (forecast → risk → credit-readiness → advice) → three dashboards
  (entrepreneur app, officer portfolio, NABARD-HQ heatmap), enriched with **live weather &
  mandi prices**. Explainable, not a black box.
- **Who pays / value:**
  - **Digital Public Good core** — grant/NABARD-funded; free to SHG federations & FPOs (drives adoption).
  - **SaaS to lenders** — per-portfolio / per-officer-seat licence for RRBs, cooperative & rural banks (risk + early-warning dashboard).
  - **Per-assessment credit-decision fee** — lenders pay for each credit-readiness signal that lets them lend without audited financials.
  - **Impact-linked** — a share of the NPA reduction from early warning + the incremental interest income from newly-bankable borrowers.
- **Why it sells:** cuts NPAs (early warning), **expands rural credit** (more assessable borrowers), and slashes assessment cost (no documents needed).

## 3. Technological stack
- **Frontend:** React 18 · TypeScript · Vite 5 · Tailwind CSS · Recharts · React Router (HashRouter).
- **Offline/PWA:** vite-plugin-pwa (Workbox precache) — full offline use.
- **Voice & language:** Web Speech API (STT+TTS, offline) + optional Hugging Face Indic models; i18n in **11 Indian languages** (RTL for Urdu).
- **Intelligence:** on-device explainable TypeScript engine (deterministic, auditable).
- **Backend:** Supabase (Postgres + PostgREST + RLS), local-first with sync.
- **Live data:** Open-Meteo (weather) · data.gov.in Agmarknet (mandi prices).
- **Deploy:** GitHub Pages. **Roadmap rails:** Account Aggregator, GSTN, OCEN, IMD.

## 4. Detailed architecture
- **A. Presentation (React PWA, offline-first):** 3 role-based UIs — Entrepreneur (`/onboard`,`/me`), Officer (`/officer`), NABARD-HQ (`/hq`); voice/icon input layer; 11-language i18n.
- **B. Intelligence layer (on-device, explainable):** `forecast.ts` (deseasonalise → level+trend → re-seasonalise + climate/market drift + 90% band) → `risk.ts` (6-driver 0–100 early-warning score, DSCR) → `credit.ts` (credit-readiness + ₹ headroom) → `suggestions.ts` (plain-language actions). Runs fully offline; every output is auditable.
- **C. Services:** speech (Web Speech + optional HF), weather (Open-Meteo), market (Agmarknet), supabase (REST). Spoken-number parser for vernacular amounts.
- **D. Data & backend:** Supabase Postgres (`enterprises`, `kyc`) with Row-Level Security; **local-first** — writes cache in the browser and sync to Postgres when online; a deterministic seeded sample portfolio is the always-present demo floor.
- **E. External data:** Open-Meteo + Agmarknet enrich the climate & market risk drivers live; graceful cached fallback offline.
- **Data flow:** *voice/icon input → daily-figures → 15-month history synthesis → `assess()` → UI + Supabase sync; external APIs feed the risk drivers.* Officer & HQ read the same live portfolio.

## 5. Flow-diagram image prompt (for Nano Banana / Gemini)
> Paste into Nano Banana (Google Gemini image generation). Keep on-image label text short —
> the labels below are already trimmed for legibility. Aspect ratio 16:9.

```
A clean, modern flat-vector architecture flow diagram infographic for a rural fintech app
called "Drishti", left-to-right flow, on a soft off-white background, teal-and-emerald primary
palette with warm earthy-orange accents, rounded-rectangle nodes with subtle soft shadows,
bold directional arrows, thin sans-serif labels, generous spacing, professional and minimal.

Left column, three stacked user nodes with simple line icons:
- "Rural Entrepreneur" (smartphone + microphone + speech-bubble icon)
- "Field Officer" (clipboard + map-pin icon)
- "NABARD HQ" (bank building icon)

Arrow from Entrepreneur into a top input block:
- "Voice + Icon Onboarding" and "Daily Cash Diary" (mic and tap-hand icons)

Center: a large rounded panel titled "Drishti — Offline-first PWA" containing an inner
pipeline of four connected chips left-to-right: "Forecast" -> "Risk Score" -> "Credit-Ready"
-> "Advice" (each a small icon: chart line, warning triangle, rupee-check, lightbulb).
Label the panel "Explainable AI Engine (on-device)".

Top-right, two small cloud API nodes feeding arrows DOWN into the engine:
- "Weather - Open-Meteo" (cloud-rain icon)
- "Mandi Prices - Agmarknet" (price-tag icon)

Bottom-center: a database cylinder node "Supabase Postgres" with a two-way sync arrow to the
engine, labeled "Local-first Sync".

Right column: three output dashboard cards fanning out from the engine with arrows:
- "Entrepreneur App - health, forecast, loan-ready" (mobile card)
- "Officer Dashboard - portfolio, early-warning queue" (table icon)
- "NABARD-HQ - district heatmap, credit demand" (map/heatmap icon)

Small footer ribbon reading "Offline · 11 Indian languages · Explainable". Subtle rural motifs
(a tiny cow, a wheat sheaf) as light background accents. High detail, crisp, presentation-ready.
```
