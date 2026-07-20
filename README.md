# Drishti — Rural Cash-Flow Foresight & Early-Warning

**AI-driven cash-flow prediction & risk-flagging for rural micro-enterprises**
NABARD Hackathon · Global Fintech Fest 2026

> *Drishti* (दृष्टि, "foresight") predicts the next **3–6 months** of cash flow for
> SHGs, FPOs and individual rural entrepreneurs, flags financial stress **before**
> it happens, and turns each unit's cash flow into a **bank-ready credit signal**.

---

## Why this matters (NABARD's own framing)

- India's MSME credit gap is **₹20–25 lakh crore**; the RBI **U.K. Sinha Committee**
  blames one root cause — *banks cannot assess risk without historical cash-flow data*.
- **46%** of savings-linked SHGs are still **not credit-linked** (NABARD *Status of
  Microfinance in India 2023-24*), despite a 44% jump in disbursements.
- NABARD has already built and pilot-tested its **own centralised Account Aggregator
  platform** for RRBs & cooperative banks, and runs **e-Shakti** to digitise SHG books
  and build members' credit history.

Drishti is the **predictive-intelligence + early-warning layer** that sits on top of
these rails — closing the gap between grant support and formal credit.
See [`docs/NABARD-alignment.md`](docs/NABARD-alignment.md) for the full, cited mapping.

---

## Quickstart

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build (static, fully offline-capable):

```bash
npm run build      # outputs dist/
npm run preview    # serves dist/ at http://localhost:4173
```

The built app is a **PWA** — after the first load it works with **no network**
(service-worker precache). All data is simulated and lives on-device.

---

## What's inside

### Two interfaces, one engine

**Field-officer / bank dashboard** (`/officer`)
- Portfolio of ~54 enterprises across 5 sectors & many districts
- KPI row: high-risk count, loan exposure at risk, credit-ready capacity
- **Early-warning queue** — who needs intervention *this month*
- Risk-ranked, filterable table (sector, risk band, search)
- Per-enterprise deep dive: forecast chart, risk gauge + drivers, flags,
  credit-readiness, and recommended actions

**Micro-entrepreneur app** (`/me`)
- Plain-language, **multilingual (11 Indian languages)** cash-flow health
- 6-month forecast, upcoming risky months, alerts, and clear actions
- "How much credit could I qualify for?"
- **Data entry** (`/me/entry`) — enter savings/loans, income & expenses → instant analysis

### The engine (`src/engine/`)

| Module | What it does |
|---|---|
| `forecast.ts` | **Explainable** cash-flow forecast: deseasonalise → level + trend → re-apply sector seasonality with **market** (input-cost drift) & **climate** adjustments, plus a 90% confidence band. Chosen over a black box so field officers can *trust and explain* the number. |
| `risk.ts` | Composite **early-warning score** (0–100) from six weighted signals: liquidity, repayment (**DSCR**), sales trend, income volatility, market/input-cost, and climate exposure — plus human-readable flags. |
| `credit.ts` | **Credit-readiness**: turns cash-flow strength into "can service ~₹X more credit" — the bridge to NABARD's *enhanced credit flow* goal. |
| `suggestions.ts` | Plain-language, sector-aware recommended actions mapped from the triggered risk drivers. |

Sector seasonality, market & climate profiles live in `src/data/sectors.ts`; the
deterministic (seeded) synthetic dataset is in `src/data/generate.ts`.

---

## Constraints from the problem statement — and how we meet them

| Constraint | How Drishti handles it |
|---|---|
| **Works offline / low-network** | 100% client-side; PWA service-worker precache; zero runtime network calls |
| **Mock / simulated datasets** | Seeded generator produces stable, realistic multi-sector data |
| **No sensitive personal data** | Uses only enterprise-level aggregate signals (e.g. UPI *transaction counts* as a proxy), never personal transaction detail |
| **Multilingual (optional)** | English + the top 10 Indian languages, one-tap selector |
| **Sector-specific risk** | Dairy, poultry, food processing, handicrafts, rural retail — each with its own seasonality, market & climate profile |
| **Climate & market risk** | Modelled as first-class risk drivers and forecast adjustments |

---

## Tech stack

React + TypeScript · Vite · Tailwind CSS · Recharts · vite-plugin-pwa.
No backend, no external API calls at runtime — everything runs on-device.

## Architecture as a Digital Public Good

Designed to plug into India's public rails: **Account Aggregator** + **GSTN** for
consent-based cash-flow data, **OCEN** for in-context credit, **Agmarknet** for mandi
prices and **IMD** for climate — with an open enterprise-profiling schema any RRB,
cooperative bank or SHG federation can reuse.

## Docs

- [`docs/NABARD-alignment.md`](docs/NABARD-alignment.md) — cited mapping to NABARD's goals & programs
- [`docs/pitch-deck.md`](docs/pitch-deck.md) — the pitch, slide by slide
- [`docs/demo-script.md`](docs/demo-script.md) — 3-minute demo walkthrough
- [`docs/judging-map.md`](docs/judging-map.md) — how every deliverable is covered
- [`docs/backlog.md`](docs/backlog.md) — known gaps / next steps
