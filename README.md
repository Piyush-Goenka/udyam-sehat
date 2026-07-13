# Udyam Sehat

**An AI Financial Health Card for Bharat's credit-invisible MSMEs.**

> One consent. A 0-100 Financial Health Score with a letter grade, exact reasons, and an instant credit decision, built entirely from alternate data.

Built for **IDBI Innovate 2026** (IDBI Bank, on hack2skill) - Track 03: *Financial Health Score*. Theme: *Build. Integrate. Transform.*

**Live demo:** [udyam-sehat.vercel.app](https://udyam-sehat.vercel.app) &nbsp;·&nbsp; **3-minute demo video:** [Google Drive](https://drive.google.com/drive/folders/1sKdMchH8XdDEOvuuATrRSIo4vvUZDzri?usp=sharing) &nbsp;·&nbsp; **Team:** ToWin (solo)

---

## The Problem

India's MSMEs power the economy, yet most cannot borrow from it.

- The MSME credit gap is roughly **Rs 30 lakh crore** (SIDBI, 2025).
- Only about **14% of MSMEs** access formal credit.
- Banks routinely reject **New-to-Credit (NTC)** and **New-to-Bank (NTB)** firms because they have no audited financials and no bureau file, even when the business is healthy.

The irony: these firms already generate rich, verifiable digital exhaust every day. GST returns, UPI settlements, Account Aggregator bank statements, EPFO contributions. What is missing is a unified, transparent framework to read that data and turn it into a lending decision a bank can trust.

## The Solution

**Udyam Sehat** is a Financial Health Card for MSMEs. A single consent pulls alternate data via **ULI / Account Aggregator**, and the app returns:

- a **multidimensional 0-100 score** with a letter grade,
- **exact, per-dimension explainability** (not post-hoc approximation),
- and an **instant credit decision** with eligibility, rate, and EMI.

It fuses the rigor of a scoring model (PS3-style MSME assessment) with a conversational, vernacular-ready, fully explainable interface that a relationship manager or a borrower can both understand.

## Key Features

Six focused product screens:

1. **Consent & Connect** - ULI / Account Aggregator consent flow with data-source cards (GST, UPI, bank, EPFO).
2. **Health Card** - score dial, six-dimension radar, exact contribution bars, reason codes, and a turnover trend.
3. **Credit Decision** - loan controls, an Approve / Refer / Decline verdict, eligibility, indicative rate, EMI, FOIR affordability, and a roughly **1.8 second** turnaround.
4. **What-if Simulator** - live re-scoring sliders that turn a rejection into an improvement roadmap.
5. **AI Credit Analyst** - grounded conversational chat with offline Web Speech text-to-speech (vernacular-ready, no hallucination).
6. **Benchmarking** - AUC / Gini / KS, score distributions, ROC, calibration, and inclusion impact.

## Screenshots

![Health Card - score dial, radar, and exact contributions](./shots/01-health.png)

![Credit Decision - instant Approve with EMI and FOIR](./shots/03-decision.png)

![Benchmarking - AUC, Gini, KS, and inclusion impact](./shots/06-benchmark.png)

## How the Score Works

The score is a **transparent additive model**. The composite is a weighted sum of six dimensions, so each dimension's contribution to the final number is **exact**, computed directly from the model rather than approximated after the fact (no post-hoc SHAP required).

| Dimension | Weight |
|---|---|
| Cash-flow Stability | 22% |
| Liquidity | 18% |
| Banking Behaviour | 18% |
| GST Compliance | 16% |
| Solvency & Leverage | 14% |
| Growth Momentum | 12% |

**Composite = weighted sum of the six dimensions.**

The 0-100 composite maps to a grade, and is also expressed on a familiar 300-900 scale and a CMR-equivalent (1-10) for banker comfort:

| Grade | Composite |
|---|---|
| A+ | >= 80 |
| A | >= 70 |
| B | >= 60 |
| C | >= 50 |
| D | < 50 |

Because the math is additive and open, every score comes with plain-language reason codes that state exactly which dimensions helped or hurt, and by how much.

## Benchmark Results

Evaluated on a **labelled synthetic dataset of 420 MSMEs**, reproducible via a seeded PRNG.

| Metric | Value |
|---|---|
| AUC | 0.80 |
| Gini | 0.59 |
| KS | 51 |
| Book default rate | 12.1% |
| Calibration | Monotonic |
| Thin-file coverage | 100% |
| Assessment TAT | ~1.8s |
| Approval uplift vs bureau-only baseline | +41 percentage points |
| Default rate of incremental borrowers | 4.1% |

The headline result: we approve **41 percentage points more** applicants than a bureau-only model, and the incremental borrowers (the ones a bureau-only model would reject) default at just **4.1%**. That is profitable inclusion, not loosened standards.

**Why not "accuracy"?** Credit portfolios are imbalanced, so raw accuracy is misleading (a model that rejects everyone can look accurate). We report **AUC, Gini, and KS** because they measure a model's ability to rank good borrowers above bad ones across the whole cutoff range, which is what actually governs a lending book's profit and loss.

## Tech Stack

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS v4
- **Charts & Motion:** Recharts, Framer Motion, lucide-react
- **Scoring engine:** pure-TypeScript transparent additive model in `src/lib/scoring.ts`
- **Decision engine:** `src/lib/decision.ts`
- **Metrics (AUC / Gini / KS):** `src/lib/metrics.ts`
- **Analyst NLG:** deterministic, grounded generator in `src/lib/analyst.ts`
- **Data:** synthetic personas and seeded generator in `src/data/`

Fully client-side. No backend, no API keys, deploys as a static site (Vercel).

## Run Locally

```bash
npm install
npm run dev      # opens on http://localhost:5173
```

Production build:

```bash
npm run build
```

Verify the engine and benchmark numbers:

```bash
npx tsx scripts/verify.ts
```

**Repository layout**

- `src/data` - types, personas, generator
- `src/lib` - scoring, decision, metrics, analyst, speech, theme, format, rng
- `src/components` - ui, charts
- `src/screens` - the six product screens
- `scripts` - verify, shots, gridshots, build_deck

## India-Stack Integration & Deployability

Udyam Sehat is designed to slot into the public digital credit rails:

- **ULI** - consent-based alternate-data pull.
- **Account Aggregator** - FIP / FIU flows for bank-statement data.
- **OCEN** - loan origination and disbursal handoff.
- **GSTN** - GSTR-1 / GSTR-3B compliance and turnover signals.

Because the app is static and client-side, a bank can host it inside its own sandbox with zero infrastructure risk, then wire the consent stubs to live ULI / AA endpoints for a pilot.

## Responsible AI & Compliance

- **Explainability first:** exact per-dimension contributions and reason codes for every decision.
- **Grounded AI:** the credit analyst answers only from the computed score and data, with no hallucinated numbers.
- **Consent trail:** every data pull is consent-anchored and auditable.
- **DPDP aligned:** purpose-limited, consent-driven data handling.
- **RBI FREE-AI aligned:** transparent, fair, and accountable model design.
- **Human-in-the-loop:** every *Refer* verdict routes to a human officer rather than an automatic decline.

## Roadmap

- Live ULI / Account Aggregator connectors replacing the consent stubs.
- Full vernacular coverage across the analyst and reason codes (Hindi, Gujarati, Tamil, and more).
- Sector-specific model calibration (manufacturing, retail, services).
- Bureau-plus fusion: blend alternate data with a thin bureau file when one exists.
- Portfolio monitoring: early-warning re-scoring on fresh GST and UPI signals.

## Team & Data Note

**Team:** ToWin (single-member team) &middot; IDBI Innovate 2026, Track 03 (Financial Health Score).

All data in this prototype is **synthetic** and generated by a seeded PRNG, so the benchmark numbers are fully reproducible and no real MSME data is used. Personas span the full grade range (A+ to D), including a *Refer* case and a risk-catching *Decline* case. The hero persona, **Sharma Handlooms** (a New-to-Credit micro weaver co-op in Surat with strong GST and UPI but no bureau file), scores **A+ (89)** and is approved for roughly **Rs 8.3 lakh**.
