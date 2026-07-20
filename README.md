# Drishti — Rural Enterprise Intelligence Platform

**AI-driven cash-flow prediction & risk-flagging for rural micro-enterprises**
NABARD Hackathon · Global Fintech Fest 2026 · *Team 5 Idiots*

> *Drishti* (दृष्टि — "foresight") lets a non-literate rural entrepreneur set up their
> business **by voice, in their own language**, then forecasts the next **3–6 months** of
> cash flow, flags financial stress **before** it happens, and turns each unit's cash flow
> into a **bank-ready credit signal** — for the entrepreneur, the field officer, and NABARD HQ.

**Live demo:** https://jiteeshghodke456-del.github.io/ruraldrushtiteam5idiots/

---

## 1. Problem statement

Rural micro-enterprises — dairies, poultry units, kirana shops, SHGs, FPOs, handloom
weavers, goat farmers and a dozen more — are the backbone of the rural economy, yet they
are **invisible to formal credit**:

- They keep **no audited books, no ITR, no GST** — so banks *cannot assess their risk*.
- India's MSME credit gap is **₹20–25 lakh crore** (RBI **U.K. Sinha Committee**), rooted
  in exactly this absence of historical cash-flow data.
- **46%** of savings-linked SHGs are still **not credit-linked** (NABARD *Status of
  Microfinance in India 2023-24*).
- When a business starts to fail, **nobody sees it coming**. There is no cash-flow
  visibility, so early warning signs are missed, interventions arrive too late, liquidity
  dries up, and a viable enterprise slides into default — raising credit risk for the
  whole rural lending system.

**The NABARD problem:** build an AI-driven system that predicts cash flow and flags risk
for rural micro-enterprises **that have no traditional financial documents** — usable
offline, in local languages, and explainable enough for a bank to act on.

---

## 2. Proposed solution

**Drishti is a three-stakeholder Rural Enterprise Intelligence Platform**, not just a
prediction model. One explainable engine powers three tailored experiences:

- **For the micro-entrepreneur** — a **voice-first, icon-based** app. Pick your business
  from pictures, answer a short KYC and your *daily* earnings **by speaking or tapping**
  (no reading or typing required), and instantly get a spoken, plain-language cash-flow
  health status, a 6-month forecast, early-warning alerts, and *"you could qualify for
  ₹X credit."*
- **For the field officer** — a **portfolio risk dashboard**: KPIs, an early-warning queue
  of who needs help *this month*, a filterable risk-ranked table across **15 sectors**, and
  a per-enterprise deep dive with forecast, risk drivers, live weather/market signals and
  recommended actions.
- **For NABARD HQ** — a **rural economic intelligence** view: district-level risk heatmap,
  sector-wise trends, aggregated **credit-demand** the portfolio can absorb, and
  early-warning **clusters** (sector × district pockets of concentrated stress).

**Design principles that make it winnable and real:**
- **Explainable, not black-box** — every risk/credit number shows *why* (drivers, DSCR,
  thresholds). A bank can trust and defend it.
- **Offline-first PWA** — works with the network off (rural reality); syncs to a real
  **Supabase** backend when online.
- **No sensitive personal data** — only enterprise-level aggregate signals.
- **Alternative data over documents** — daily income/expense, assets, UPI-proxy activity,
  live weather and mandi prices replace audited statements.

---

## 3. How Drishti breaks the failure chain

The rural-credit failure chain is: **no cash-flow visibility → missed early warning signs
→ delayed intervention → liquidity crunch → default & rising credit risk.** Drishti breaks
every link:

| Failure link | How Drishti addresses it |
|---|---|
| **No cash-flow visibility** | The voice/icon onboarding + daily "money-in / money-out" diary build a real monthly cash-flow time-series from people who keep no books. `forecast.ts` deseasonalises it, fits level + trend, re-applies sector seasonality and live climate/market adjustments, and projects **3–6 months forward with a 90% confidence band.** |
| **Missed early warning signs** | `risk.ts` computes a composite **0–100 early-warning score** from six weighted signals — liquidity (projected min balance), repayment (**DSCR**), sales trend, income volatility, market/input-cost, and climate exposure — and emits human-readable flags (*"cash may run low in Nov", "EMI stress likely", "feed price ↑18%"*). |
| **Delayed intervention** | The officer's **early-warning queue** and NABARD HQ's **clusters** surface exactly who/where needs help *this month*, turning reactive field visits into targeted, proactive intervention. |
| **Liquidity issues** | The forecast reports the **lowest projected cash balance and the month it hits**, and `suggestions.ts` gives concrete actions (delay a purchase, build a one-month reserve, apply for working capital) before the crunch. |
| **Increased credit risk** | `credit.ts` converts cash-flow strength into an auditable **credit-readiness score + "can service ~₹X more"**, so lenders extend credit to the genuinely capable and hold back where DSCR is thin — lowering portfolio default risk. |

---

## 4. How Drishti helps NABARD find rural businesses ready to *scale*

Risk flagging protects the downside; Drishti also surfaces the **upside** — the enterprises
worth backing:

- **Credit-readiness score + headroom** (`credit.ts`) identifies units that can *safely
  service more credit* ("eligible for ₹X"), i.e. ready to grow.
- **Improving-trend detection** — the forecast classifies each unit as improving / stable /
  declining; **improving + credit-ready + healthy DSCR** = a scalable candidate.
- **NABARD-HQ intelligence view** aggregates this: **credit-demand supportable** per
  district/sector, sector-wise growth trends, and where high-potential enterprises
  concentrate — so NABARD can move from *reactive support* to *proactive, data-backed
  refinance and capacity-building* exactly where it will compound.
- **Sector coverage (15)** — dairy, poultry, goat & sheep, fish, food processing, kirana
  retail, handloom/handicrafts, SHG enterprises, farm-machinery rental, nursery &
  horticulture, mills, rural transport, beekeeping, bamboo/forest produce, and FPO
  aggregation — matching NABARD's development mandate.

---

## 5. Who benefits — rural locals *and* field officers

**Rural micro-entrepreneurs (incl. non-literate users)**
- Set up and use the app **by voice, in their own language** (11 Indian languages) or by
  tapping pictures — **no literacy barrier**.
- See their business health in plain words, hear it read aloud, and know *"can I pay next
  month's EMI?"* and *"am I loan-ready?"*
- Get **actionable, sector-aware advice**, not just a score — financial guidance previously
  available only to formal businesses.
- Build a portable, consent-based **credit history** that unlocks fair, formal credit.

**Field officers & banks**
- Stop visiting villages **blind** — a prioritised **early-warning queue** shows who needs
  help this month across the whole portfolio.
- **Explainable numbers** (drivers, DSCR, flags) they can put in front of a credit
  committee to justify lending or intervention.
- Cover **more enterprises with less effort** — triage by risk, sector and district.
- A shared, real backend so officers and HQ see the **same live portfolio**.

---

## 6. Tech stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 · TypeScript · Vite 5 · Tailwind CSS · Recharts · React Router (HashRouter) |
| **Offline / PWA** | `vite-plugin-pwa` (Workbox service-worker precache) — full offline use |
| **Voice & language** | Web Speech API (STT + TTS, offline-capable) with optional **Hugging Face** Indic speech/translation as an online upgrade · i18n across **11 Indian languages** (RTL for Urdu) |
| **Intelligence (on-device)** | Explainable forecast / risk / credit / suggestions engine in TypeScript (deterministic, auditable) |
| **Backend** | **Supabase** (Postgres + PostgREST + Row-Level Security) via a dependency-free REST client; **local-first** with sync |
| **Live external data** | **Open-Meteo** (weather/climate, keyless) · **data.gov.in Agmarknet** (mandi/commodity prices) |
| **Deploy** | GitHub Pages (static PWA) |
| **Roadmap rails** | Account Aggregator + GSTN (consent-based cash flow), OCEN (in-context credit), IMD |

```bash
npm install
npm run dev        # http://localhost:5173
npm run build && npm run preview   # production PWA
```
Backend activates when `.env.local` has `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`;
otherwise the app runs local-first on-device.

---

## 7. Admin interface — Field Officer & NABARD HQ

Two admin surfaces share one engine and one live backend.

### Field-officer dashboard (`/officer`)
- **KPI row** — enterprises monitored, high-risk count, loan **exposure at risk**, and
  **credit-ready** capacity (≈ new lending supportable).
- **Portfolio risk distribution** bar (low / medium / high).
- **Early-warning queue** — the top high-risk units that need intervention *this month*,
  each with its primary flag.
- **Filterable, risk-ranked table** — search by name/district, filter by **any of the 15
  sectors** and risk band; columns for risk score, **DSCR**, trend, next-month net, and a
  credit-readiness meter.
- **Per-enterprise deep dive** (`/officer/:id`) — cash-on-hand forecast chart with
  confidence band, a **risk gauge + weighted drivers**, early-warning flags, **live weather
  & market signals** for that district/commodity, a **credit-readiness** card
  ("supportable new credit ₹X"), and auto-generated **recommended actions**.

### NABARD-HQ intelligence (`/hq`)
- Portfolio **risk index**, predicted stress, exposure at risk, and **credit demand
  supportable** across all districts & states.
- **District risk heatmap** — per-district risk mix, average risk, trend, credit-ready
  count and credit demand.
- **Sector-wise trend cards** — average risk, dominant trend and DSCR per sector.
- **Early-warning clusters** — sector × district pockets of concentrated high risk, for
  targeted programme intervention.

Multi-user and live: enterprises created by entrepreneurs sync to **Supabase Postgres**
and appear in the admin views; the header shows a **Cloud** badge when the backend is
connected.

---

## 8. User interface — Micro Business Owner app

A **literacy-first, voice-and-icon** experience (`/onboard` → `/me`) designed for users who
may not read or type.

### Onboarding wizard (`/onboard`)
Every field is answerable by **speaking or tapping a picture**, and every prompt is **read
aloud** (TTS):
1. **Language + input mode** — tap your language (hear a spoken sample).
2. **Pick your business** — an icon grid of all 15 sectors, each spoken on tap.
3. **KYC** — name, village/district, age, gender (icon), family size (tap-to-count),
   SHG/FPO membership, mobile. Aadhaar/PAN optional & consent-based.
4. **Business details** — years running; **assets** (tap what you own — cow, machine,
   shop…); **average daily earning & expense** (say *"about ₹1,500 a day"* or drag a
   note-stack slider); loan/EMI; savings. *Daily* numbers, never annual turnover.
5. **Confirm** — every captured value is **read back aloud** with ✓/✗ to correct.

Spoken numbers are parsed intelligently (*"chalis hazaar" / "forty thousand" / "2 lakh"*).

### Personal dashboard (`/me`)
- **Cash-flow health** status hero — Healthy / Watch / Needs attention — with a plain,
  spoken one-liner.
- **6-month forecast** chart with income / cost / projected low-point tiles.
- **Live climate & market signals** for the user's district and commodity.
- **Plain-language alerts** and **"what you can do"** suggestion cards.
- **Credit readiness** — score and *"possible additional credit: ₹X"* with the reason.
- **Daily diary** — one-tap "money in / money out" (voice + icon) that keeps the forecast
  learning over time.

Works **fully offline**, in **11 Indian languages** (RTL for Urdu), and syncs to the
backend when online.

---

## Docs
- [`docs/IDEA-SUBMISSION.md`](docs/IDEA-SUBMISSION.md) — one-page idea, business model, architecture & flow-diagram prompt
- [`docs/NABARD-alignment.md`](docs/NABARD-alignment.md) — cited mapping to NABARD's goals & programmes
- [`docs/backlog.md`](docs/backlog.md) — known gaps / next steps

*Prototype for the NABARD Hackathon @ Global Fintech Fest 2026. Sample portfolio data is
synthetic (a demo needs data); all user-entered data, the AI math, live weather/market, and
the Supabase backend are real.*
