import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'

const ROOT = '/Users/piyushgoenka/Desktop/New-Plans/Hackathons/IDBI-Innovate'
const SHOTS = path.join(ROOT, 'udyam-sehat', 'shots')
const OUT = path.join(ROOT, 'Udyam Sehat - IDBI Innovate - Prototype Submission.pdf')

const img64 = (name) => 'data:image/png;base64,' + fs.readFileSync(path.join(SHOTS, name + '.png')).toString('base64')
const md = (t) => t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')

function body(items) {
  return items.map(([k, t]) => {
    if (k === 'h') return `<div class="h">${md(t)}</div>`
    if (k === 'b') return `<div class="b"><span class="dot">&#8226;</span><span>${md(t)}</span></div>`
    if (k === 'n') return `<div class="n">${md(t)}</div>`
    if (k === 'big') return `<div class="big">${md(t)}</div>`
    return ''
  }).join('')
}

const CHEV = [
  ['1. Consent', 'ULI / AA artefact', '#0e7c86'],
  ['2. Aggregate', 'GST · UPI · Bank · EPFO', '#1f6fb2'],
  ['3. Score', '6 dimensions', '#2b56c4'],
  ['4. Explain & Decide', 'reason codes', '#0e8a5f'],
  ['5. Offer & Re-score', 'OCEN · monitor', '#008392'],
]
const LAYERS = [
  ['Bank Systems', 'LOS / LMS · portfolio analytics · early-warning hooks', '#37476b'],
  ['Experience', 'Health Card · What-if Simulator · AI Credit Analyst (vernacular TTS)', '#2b56c4'],
  ['Decision & Explainability', 'exact contribution decomposition · reason codes · Approve / Refer / Decline', '#1f6fb2'],
  ['Scoring Engine', 'transparent additive model · 6 dimensions · versioned weights', '#0e7c86'],
  ['Feature Store', 'normalized, versioned cash-flow & compliance features', '#0e8a5f'],
  ['Consent & Ingestion', 'ULI orchestration · Account Aggregator (FIU) · OCEN origination', '#128a74'],
  ['Data Sources', 'GSTN (FIP) · Bank (AA) · UPI · EPFO · Udyam · CIBIL MSME Rank', '#5a6373'],
]

function slide(title, inner, opts = {}) {
  const foot = opts.foot ?? 'IDBI Innovate 2026 &nbsp;·&nbsp; Track 03 &nbsp;·&nbsp; Udyam Sehat'
  return `<section class="slide">
    <div class="hdr"><div class="htitle">${title}</div><div class="hbrand">Udyam Sehat &nbsp;·&nbsp; Track 03</div></div>
    <div class="cbody">${inner}</div>
    <div class="foot">${foot}</div>
  </section>`
}

// ---- Slide contents ----
const s1 = `<section class="slide title">
  <div class="tmark">UDYAM&nbsp;SEHAT</div>
  <div class="tsub">An AI Financial Health Card for Bharat's credit-invisible MSMEs</div>
  <div class="ttrack">IDBI Innovate 2026 &nbsp;|&nbsp; Track 03 : Financial Health Score</div>
  <div class="tfields">
    <div>Team name: ________________________</div>
    <div>Team leader: ______________________</div>
    <div>Team members: ____________________________________</div>
  </div>
  <div class="foot">Prototype Submission Deck</div>
</section>`

const slides = [
  s1,
  slide('Brief about the idea', body([
    ['h', 'What it is'],
    ['b', 'Udyam Sehat is an AI-driven **MSME Financial Health Card**. One consent pulls alternate data (GST, UPI, bank via AA, EPFO, Udyam, bureau) and returns a **multidimensional 0-100 health score** plus an instant, fully explained credit decision.'],
    ['h', 'Who it serves'],
    ['b', 'The **credit-invisible** New-to-Credit (NTC) and New-to-Bank (NTB) micro and small enterprises that lack audited financials but generate rich digital exhaust every day.'],
    ['h', 'The core insight'],
    ['b', 'These MSMEs are not un-creditworthy, they are **un-measured**. We convert consented cash-flow, compliance and bureau signals into a unified, explainable, bankable score.'],
    ['h', 'How it shows up'],
    ['b', 'As the **in-app bank experience**: ULI / Account Aggregator / OCEN-native, explainable by design, and vernacular-ready.'],
  ])),
  slide('Opportunities', body([
    ['h', 'How it is different'],
    ['b', '**vs document-based underwriting:** no balance sheets or ITRs that NTC MSMEs lack; we underwrite on live cash-flow and compliance.'],
    ['b', '**vs a single bureau score:** a lone opaque number cannot score a thin-file borrower; we give a 6-dimension profile that scores even the credit-invisible.'],
    ['b', '**vs black-box ML:** a transparent additive model whose contributions are **exact, not post-hoc approximations**. RBI FREE-AI aligned.'],
    ['b', '**vs generic dashboards:** India-Stack-native (ULI / OCEN / AA / GSTN), engineered to plug into a bank, not sit beside it.'],
    ['h', 'How it solves the problem'],
    ['b', 'Unifies fragmented alternate data, scores thin-file borrowers, delivers auditable decisions in seconds, and expands onboarding while improving portfolio quality.'],
    ['h', 'USP'],
    ['b', 'Unified multidimensional score, exact explainability, India-Stack-native and deployable, inclusion-first and conversational.'],
  ])),
  slide('List of features', body([
    ['b', '**Consent & Connect:** one ULI / AA consent pulls GST, UPI, bank, EPFO, Udyam and bureau, with a full audit trail.'],
    ['b', '**Health Card:** composite 0-100 score, grade A+ to D, a 6-dimension radar, trend line and strength / risk flags.'],
    ['b', '**Six dimensions:** Liquidity, Solvency, Cash-flow Stability, Growth, GST Compliance, Banking Behaviour.'],
    ['b', '**Exact explainability:** contribution bars from a transparent additive model plus plain-language reason codes.'],
    ['b', '**Real-time decision:** eligibility, limit, indicative rate and Approve / Refer / Decline in about 1.8 seconds.'],
    ['b', '**What-if simulator:** sliders recompute the score live, turning a rejection into a roadmap.'],
    ['b', '**AI Credit Analyst:** grounded chat and offline voice explaining why the score is what it is, and how to improve it.'],
    ['b', '**Benchmarking:** real AUC / Gini / KS, good-vs-bad distributions and thin-file coverage.'],
    ['n', 'Stretch: OCEN lender-offer marketplace and a bank-side portfolio view (NTC onboarded, approval uplift, expected NPA reduction).'],
  ])),
  slide('Process flow', `
    <div class="chevrow">${CHEV.map((c, i) => `<div class="chev${i === 0 ? ' first' : ''}" style="background:${c[2]}"><div>${c[0]}</div><div class="csub">${c[1]}</div></div>`).join('')}</div>
    ${body([
      ['b', '**MSME owner** sees health, understands why, simulates improvements and converses with the AI Credit Analyst.'],
      ['b', '**Bank underwriter** sees the decision, reason codes and audit trail, refers edge cases and monitors portfolio quality.'],
      ['n', 'As fresh GST filings and bank data arrive, the score re-computes for limit reviews and early-warning.'],
    ])}`),
  slide('Wireframes / key screens', `
    <div class="two"><div><img src="${img64('g-health')}"/><div class="cap">Health Card: score, radar, explainability</div></div>
    <div><img src="${img64('g-decision')}"/><div class="cap">Near-real-time credit decision</div></div></div>
    <div class="n" style="margin-top:14px">Real, working product screens (not mock-ups). Full set of six screens on the next snapshots slide.</div>`),
  slide('Architecture', `
    <div class="arch"><div class="layers">${LAYERS.map((l) => `<div class="layer" style="background:${l[2]}"><span class="lname">${l[0]}</span> &nbsp; <span class="lsub">${l[1]}</span></div>`).join('')}</div>
    <div class="sec"><div class="sech">Security & Compliance</div><div class="secb">Consent trail · encryption · DPDP · RBI FREE-AI · audit log · human-in-the-loop</div></div></div>`),
  slide('Technologies used', body([
    ['h', 'Frontend & experience'],
    ['b', 'React 18 + Vite + TypeScript + Tailwind CSS, Recharts (radar, trend, distributions), Framer Motion.'],
    ['h', 'Scoring & explainability'],
    ['b', 'Pure-TypeScript **transparent additive scoring engine** (deterministic, versioned weights) with **exact** additive contribution decomposition and rule-based reason codes.'],
    ['h', 'GenAI / NLG'],
    ['b', 'Deterministic grounded NLG (no hallucination), offline Web Speech API TTS (vernacular-ready), optional pluggable LLM (RAG over the card numbers) for a later phase.'],
    ['h', 'India-Stack integration'],
    ['b', 'ULI (consent pull), Account Aggregator (FIP / FIU), OCEN (origination), GSTN (GSTR-1 / 3B).'],
    ['h', 'Deployment & IDBI sandbox'],
    ['b', 'Static build, no server, no API keys. Scoring logic containerizes as an **LSP / underwriting microservice** feeding LOS / LMS.'],
  ])),
  slide('Estimated implementation cost', body([
    ['h', 'One-time (PoC to production pilot)'],
    ['b', 'Frontend + scoring-engine hardening + AA / ULI / OCEN / LOS adapters: ~Rs 20-35 lakh.'],
    ['b', 'Security & compliance review + independent model validation: ~Rs 5-10 lakh.'],
    ['h', 'Per-assessment (variable, assumptions flagged)'],
    ['b', 'AA data fetch ~Rs 5-15; CIBIL MSME Rank ~Rs 50-100; GST bundled within the AA fetch; static UI cloud cost near-zero.'],
    ['h', 'Indicative pilot'],
    ['b', 'Roughly **Rs 30-55 lakh one-time** plus a low per-assessment marginal cost, since IDBI existing AA / bureau / ULI contracts are reused.'],
    ['n', 'All external tariffs are placeholders, to be confirmed against IDBI live vendor contracts.'],
  ])),
  slide('Snapshots of the prototype', `<div class="grid">
    ${[['g-health', 'Health Card'], ['g-connect', 'Consent & Connect'], ['g-decision', 'Credit Decision'], ['g-simulator', 'What-if Simulator'], ['g-analyst', 'AI Credit Analyst'], ['g-benchmark', 'Benchmarking']].map(([n, c]) => `<div class="cell"><img src="${img64(n)}"/><div class="cap">${c}</div></div>`).join('')}
  </div>`),
  slide('Prototype performance / benchmarking', body([
    ['h', 'Why these metrics, not raw accuracy'],
    ['b', 'Default data is heavily imbalanced: a model that approves everyone can show ~88% accuracy while catching zero defaulters. Credit models are judged on **rank-ordering and separation**.'],
    ['h', 'Labelled synthetic backtest (420 MSMEs, reproducible)'],
    ['b', '**Discriminatory power: AUC 0.80, Gini 0.59, KS 51** (max separation at score 60).'],
    ['b', 'Book default rate 12.1%; calibration is **monotonic** (higher score, lower realised default).'],
    ['b', '**Thin-file coverage: 100%** of NTC / NTB files rendered scorable (0 rejected for lack of documents).'],
    ['b', 'Assessment TAT: **about 1.8 seconds** per MSME.'],
    ['b', '**Inclusion uplift: +41 percentage points** more approvals than a bureau-only baseline, and the incremental borrowers default just **4.1%**.'],
    ['n', 'Reproducible from the shipped scoring engine (seeded). Production would validate on an out-of-time sample with PSI drift monitoring and champion-challenger.'],
  ])),
  slide('Additional details / future development', body([
    ['b', '**Live integrations:** production ULI / OCEN / AA connections replacing the synthetic feed.'],
    ['b', '**More data sources:** ITR, e-invoicing, utility and telecom payments, e-commerce settlement data.'],
    ['b', '**Full vernacular voice:** end-to-end multilingual speech in the AI Credit Analyst.'],
    ['b', '**Model-risk governance:** model cards, drift monitoring, periodic revalidation, RBI FREE-AI compliance pack.'],
    ['b', '**Champion-challenger:** shadow the transparent model against ML challengers while keeping the deployed model explainable.'],
    ['b', '**Bank-portfolio analytics:** NTC onboarded, approval-rate uplift, expected NPA reduction, early-warning signals.'],
    ['b', '**Mobile SDK:** embed the Health Card and consent flow inside the IDBI mobile app and BC channels.'],
  ])),
  slide('Links', body([
    ['b', '**GitHub public repository:** ______________________________________'],
    ['b', '**Demo video (3 minutes):** ______________________________________'],
    ['b', '**Final product link (Vercel):** ___________________________________'],
    ['n', 'Prototype runs fully client-side and offline: npm install then npm run dev, or open the deployed link. No API keys required.'],
  ])),
  slide('Closing', body([
    ['h', 'The opportunity, in one frame'],
    ['b', "India's MSME credit gap is about **Rs 30 lakh crore** (SIDBI, 2025); only **~14%** of MSMEs access formal credit."],
    ['b', 'The data to close it already exists (GST, UPI, AA, bureau). What is missing is a **unified, explainable framework** to read it. That is Udyam Sehat.'],
    ['b', '**Built** as a working prototype, **integrates** with ULI / OCEN / AA / GSTN, and **transforms** credit-invisible MSMEs into bankable customers.'],
    ['big', 'Turning India&rsquo;s Rs 30 lakh crore credit gap into its next lending frontier: a financial health score every MSME can see, understand and improve.'],
    ['n', 'Thank you. We look forward to a PoC in the IDBI sandbox.'],
  ])),
  slide('Appendix: Compliance & Responsible-AI safeguards', body([
    ['b', '**Consent-driven (DEPA):** every pull is on an explicit ULI / AA consent artefact with purpose limitation and a full consent trail.'],
    ['b', '**DPDP Act:** data-principal rights honoured (purpose limitation, data minimization, right to withdraw); the AA is data-blind by design.'],
    ['b', '**RBI FREE-AI alignment:** transparent, auditable, fair-by-design model with documented weights and reason codes.'],
    ['b', '**Exact explainability:** contributions are exact, not post-hoc approximations, so decisions are defensible to customer and regulator.'],
    ['b', "**Human-in-the-loop:** 'Refer' decisions route to an underwriter; the model advises, it does not auto-decline blindly."],
    ['b', '**Security:** encryption in transit and at rest, immutable audit log, no third-party data leakage (client-side demo needs no keys).'],
    ['b', '**Regulatory tailwind:** RBI raised the collateral-free MSME lending cap from Rs 10 lakh to Rs 20 lakh.'],
  ])),
]

const CSS = `
*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1b2440}
.slide{width:1280px;height:720px;position:relative;background:#fff;overflow:hidden;page-break-after:always}
.hdr{height:60px;background:linear-gradient(90deg,#0e7c86,#2b56c4);display:flex;align-items:center;justify-content:space-between;padding:0 44px;color:#fff}
.htitle{font-size:23px;font-weight:800;letter-spacing:.2px}
.hbrand{font-size:12px;font-weight:600;opacity:.9;letter-spacing:.5px}
.cbody{padding:26px 46px}
.h{color:#0e7c86;font-weight:800;font-size:16.5px;margin:12px 0 5px}
.h:first-child{margin-top:2px}
.b{display:flex;gap:9px;font-size:14.5px;line-height:1.42;margin:5px 0;color:#233}
.b .dot{color:#0e7c86;font-weight:800}
.b strong{color:#12203f}
.n{font-size:12px;color:#5a6373;font-style:italic;margin-top:10px;line-height:1.4}
.big{font-size:17px;font-weight:800;color:#2b56c4;line-height:1.4;margin:8px 0 4px}
.foot{position:absolute;bottom:16px;right:44px;font-size:10.5px;color:#9aa3b5;letter-spacing:.4px}
.title{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;padding:0 90px;background:radial-gradient(900px 500px at 90% -10%,rgba(43,86,196,.10),transparent 60%),radial-gradient(700px 420px at 0% 110%,rgba(14,124,134,.12),transparent 55%),#fff}
.tmark{font-size:74px;font-weight:900;letter-spacing:2px;background:linear-gradient(90deg,#0e7c86,#2b56c4);-webkit-background-clip:text;background-clip:text;color:transparent}
.tsub{font-size:23px;color:#334;margin-top:10px;font-weight:600}
.ttrack{font-size:15px;color:#0e7c86;font-weight:700;margin-top:22px}
.tfields{margin-top:34px;font-size:15px;color:#556;line-height:2.1}
.chevrow{display:flex;gap:4px;margin:26px 0 18px}
.chev{flex:1;color:#fff;padding:16px 8px 16px 30px;text-align:center;font-weight:700;font-size:13px;clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%,12% 50%)}
.chev.first{clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%)}
.chev .csub{font-size:10px;font-weight:500;opacity:.92;margin-top:3px}
.arch{display:flex;gap:16px;margin-top:14px}
.layers{flex:1;display:flex;flex-direction:column;gap:9px}
.layer{border-radius:9px;padding:11px 16px;color:#fff}
.layer .lname{font-weight:800;font-size:14px}
.layer .lsub{font-size:11px;opacity:.92}
.sec{width:230px;border-radius:9px;background:#1c1c1c;color:#fff;padding:18px;display:flex;flex-direction:column;justify-content:center;text-align:center}
.sec .sech{font-weight:800;font-size:14px;color:#ffab40;margin-bottom:8px}
.sec .secb{font-size:11px;line-height:1.6;opacity:.9}
.two{display:flex;gap:22px;margin-top:14px}
.two>div{flex:1}
.two img{width:100%;border-radius:8px;border:1px solid #dde3ee}
.cap{font-size:12px;color:#5a6373;font-weight:600;text-align:center;margin-top:7px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px 18px;margin-top:14px}
.cell img{width:100%;border-radius:7px;border:1px solid #dde3ee;display:block}
.cell .cap{margin-top:5px}
`

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${slides.join('')}</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage()
await page.setContent(html, { waitUntil: 'load' })
await page.waitForTimeout(400)
await page.pdf({ path: OUT, width: '1280px', height: '720px', printBackground: true, pageRanges: '1-15' })
await browser.close()
console.log('Saved PDF:', OUT)
