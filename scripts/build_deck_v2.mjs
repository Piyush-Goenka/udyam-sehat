import { chromium } from 'playwright'
import fs from 'fs'
import path from 'path'

const ROOT = '/Users/piyushgoenka/Desktop/New-Plans/Hackathons/IDBI-Innovate'
const APP = path.join(ROOT, 'udyam-sehat')
const A = path.join(APP, 'deck-assets')
const S = path.join(APP, 'shots')
const DECK = path.join(S, 'deck')
const HTML = path.join(APP, 'slides.html')
const PDF = path.join(ROOT, 'Udyam Sehat - IDBI Innovate - Prototype Submission.pdf')

const fu = (p) => 'file://' + p.split(path.sep).map(encodeURIComponent).join('/')
const BG_CONTENT = fu(path.join(A, 'tpl-content.png'))
const BG_COVER = fu(path.join(A, 'tpl-cover.png'))
const BG_THANKS = fu(path.join(A, 'tpl-thankyou.png'))
const shot = (n) => fu(path.join(S, n + '.png'))
const md = (t) => t.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')

// ---- tiny inline icons (24x24 stroke) ----
const ICONS = {
  link: 'M9 15l6-6M8.5 12.5l-2 2a3 3 0 004.2 4.2l2-2M15.5 11.5l2-2a3 3 0 00-4.2-4.2l-2 2',
  activity: 'M3 12h4l3 8 4-16 3 8h4',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  list: 'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  bolt: 'M13 2L4 14h7l-1 8 10-12h-7l1-8z',
  sliders: 'M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6',
  chat: 'M21 15a2 2 0 01-2 2H8l-5 4V5a2 2 0 012-2h14a2 2 0 012 2z',
  chart: 'M4 4v16h16M8 16v-5M12 16V8M16 16v-8M20 16v-3',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  check: 'M20 6L9 17l-5-5',
  building: 'M4 21V4h16v17M9 8h.01M15 8h.01M9 12h.01M15 12h.01M9 21v-4h6v4',
  users: 'M17 20v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9.5 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7M22 20v-2a4 4 0 00-3-3.9M16 3.1a4 4 0 010 7.8',
  rupee: 'M6 4h12M6 9h12M13 4c3 0 5 2 5 5s-2 5-5 5H6l7 6',
  rocket: 'M5 15c-1 1-2 5-2 5s4-1 5-2M9 11a10 10 0 018-8 10 10 0 01-8 8zM9 11l4 4M9 11l-4 1M13 15l-1 4',
  layers: 'M12 2l9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5',
}
const icon = (name, color = '#0e7d74', size = 20) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name].split('M').filter(Boolean).map((d) => `<path d="M${d}"/>`).join('')}</svg>`

// ---- components ----
const tile = (v, l, c = '#0e7d74') =>
  `<div class="tile" style="border-top:3px solid ${c}"><div class="tv" style="color:${c}">${v}</div><div class="tl">${l}</div></div>`
const chip = (t, c = '#0e7d74') => `<span class="chip" style="color:${c};border-color:${c}55;background:${c}12">${t}</span>`
const donut = (pct, label) => {
  const r = 54, c = 2 * Math.PI * r, off = c * (1 - pct / 100)
  return `<svg width="150" height="150" viewBox="0 0 150 150">
    <circle cx="75" cy="75" r="${r}" fill="none" stroke="#e6eef2" stroke-width="15"/>
    <circle cx="75" cy="75" r="${r}" fill="none" stroke="#0e7d74" stroke-width="15" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 75 75)"/>
    <text x="75" y="72" text-anchor="middle" font-size="34" font-weight="800" fill="#0e7d74">${pct}%</text>
    <text x="75" y="95" text-anchor="middle" font-size="11" fill="#5c6b7a">${label}</text></svg>`
}
const hbar = (label, frac, valLabel, color) =>
  `<div class="hb"><div class="hbl">${label}</div><div class="hbt"><div class="hbf" style="width:${frac * 100}%;background:${color}"></div></div><div class="hbv">${valLabel}</div></div>`

function bodyItems(items) {
  return items.map(([k, t]) => {
    if (k === 'h') return `<div class="h">${md(t)}</div>`
    if (k === 'b') return `<div class="b"><span class="d"></span><span>${md(t)}</span></div>`
    if (k === 'n') return `<div class="n">${md(t)}</div>`
    return ''
  }).join('')
}
const content = (title, inner) =>
  `<section class="slide content"><div class="wrap"><div class="stitle">${title}</div><div class="rule"></div>${inner}</div></section>`

// ---------- SLIDES ----------
const slides = []

// 1 - Cover
slides.push(`<section class="slide cover">
  <div class="cwrap">
    <div class="cname">Udyam Sehat</div>
    <div class="ctag">An AI Financial Health Card for Bharat's credit-invisible MSMEs</div>
    <div class="ctrack">Track 03 &nbsp;:&nbsp; Financial Health Score &nbsp;&bull;&nbsp; MSME Financial Health Card</div>
    <div class="cstats">${tile('₹30L Cr', 'MSME credit gap', '#ef7b1f')}${tile('~14%', 'MSMEs with formal credit', '#0e7d74')}${tile('6 signals', 'fused into 1 score', '#2b7bd1')}</div>
    <div class="cfields"><b>Team:</b> ToWin &nbsp;&middot;&nbsp; single-member team</div>
  </div></section>`)

// 2 - Brief
slides.push(content('Brief about the idea', `<div class="two2">
  <div class="col">
    ${[['activity', 'What it is', 'An AI-driven MSME Financial Health Card. One consent pulls GST, UPI, bank (AA), EPFO, Udyam and bureau data and returns a 0-100 health score plus an instant, explained credit decision.'],
       ['users', 'Who it serves', 'The credit-invisible New-to-Credit and New-to-Bank micro and small enterprises that lack audited financials but generate rich digital data daily.'],
       ['bolt', 'The core insight', 'These MSMEs are not un-creditworthy, they are un-measured. We turn consented cash-flow, compliance and bureau signals into one bankable, explainable score.'],
       ['building', 'How it shows up', 'As the in-app bank experience: ULI / Account Aggregator / OCEN-native, explainable by design and vernacular-ready.']]
      .map(([ic, h, t]) => `<div class="mc"><div class="mci">${icon(ic)}</div><div><div class="mch">${h}</div><div class="mct">${t}</div></div></div>`).join('')}
  </div>
  <div class="side">
    <div class="donutwrap">${donut(14, 'access formal credit')}</div>
    <div class="sidenote"><b>Credit-invisible &ne; un-creditworthy.</b> The data to underwrite them already exists. What is missing is a unified way to read it.</div>
    ${tile('₹30 Lakh Cr', 'MSME credit gap (SIDBI, 2025)', '#ef7b1f')}
  </div></div>`))

// 3 - Opportunities
slides.push(content('Opportunities', `
  <table class="cmp"><tr><th></th><th>Traditional underwriting</th><th class="us">Udyam Sehat</th></tr>
    <tr><td>Basis</td><td>Balance sheets, ITRs, audited docs</td><td class="us">Live cash-flow + GST + banking conduct</td></tr>
    <tr><td>Thin-file / NTC</td><td>Rejected (no bureau hit)</td><td class="us">Scored on alternate data</td></tr>
    <tr><td>Explainability</td><td>Opaque score or manual notes</td><td class="us">Exact per-dimension contributions</td></tr>
    <tr><td>Integration</td><td>Sits beside the bank</td><td class="us">ULI / OCEN / AA / GSTN native</td></tr>
    <tr><td>Turnaround</td><td>Days</td><td class="us">About 1.8 seconds</td></tr>
  </table>
  <div class="uspstrip"><span class="uspt">USP</span>${chip('Unified multidimensional score')}${chip('Exact explainability', '#ef7b1f')}${chip('India-Stack-native & deployable', '#2b7bd1')}${chip('Inclusion-first & conversational', '#0e7d74')}</div>`))

// 4 - Features
const FEAT = [
  ['link', 'Consent & Connect', 'One ULI / AA consent pulls GST, UPI, bank, EPFO, Udyam & bureau.'],
  ['activity', 'Health Card', '0-100 score, grade A+ to D, 6-dimension radar, trend & flags.'],
  ['grid', 'Six dimensions', 'Liquidity, Solvency, Stability, Growth, Compliance, Banking.'],
  ['list', 'Exact explainability', 'Contribution bars from a transparent model + reason codes.'],
  ['bolt', 'Real-time decision', 'Eligibility, limit, rate & Approve / Refer / Decline in ~1.8s.'],
  ['sliders', 'What-if simulator', 'Sliders recompute the score live: a rejection becomes a roadmap.'],
  ['chat', 'AI Credit Analyst', 'Grounded chat + offline voice explaining the score, no hallucination.'],
  ['chart', 'Benchmarking', 'Real AUC / Gini / KS, distributions and thin-file coverage.'],
]
slides.push(content('List of features', `<div class="fgrid">${FEAT.map(([ic, h, t]) =>
  `<div class="fcard"><div class="fci">${icon(ic, '#0e7d74', 22)}</div><div class="fch">${h}</div><div class="fct">${t}</div></div>`).join('')}</div>
  <div class="n">Stretch: OCEN lender-offer marketplace and a bank-side portfolio view (NTC onboarded, approval uplift, expected NPA reduction).</div>`))

// 5 - Process flow
const CHEV = [['1. Consent', 'ULI / AA', '#0b5f59'], ['2. Aggregate', 'GST·UPI·Bank·EPFO', '#0e7d74'], ['3. Score', '6 dimensions', '#1f88c4'], ['4. Explain & Decide', 'reason codes', '#2b7bd1'], ['5. Offer & Re-score', 'OCEN · monitor', '#ef7b1f']]
slides.push(content('Process flow', `
  <div class="chevrow">${CHEV.map((c, i) => `<div class="chev${i === 0 ? ' first' : ''}" style="background:${c[2]}"><div>${c[0]}</div><div class="cs">${c[1]}</div></div>`).join('')}</div>
  <div class="two2" style="margin-top:26px">
    <div class="pcard"><div class="pch">${icon('users', '#0e7d74')} MSME owner</div><div class="pct">Sees health, understands why, simulates improvements and talks to the AI Credit Analyst.</div></div>
    <div class="pcard"><div class="pch">${icon('building', '#ef7b1f')} Bank underwriter</div><div class="pct">Sees the decision, reason codes and audit trail, refers edge cases and monitors portfolio quality.</div></div>
  </div>
  <div class="n" style="margin-top:18px">As fresh GST filings and bank data arrive, the score re-computes for limit reviews and early-warning.</div>`))

// 6 - Wireframes
slides.push(content('Wireframes / key screens', `<div class="two">
  <div><img src="${shot('g-health')}"/><div class="cap">Health Card: score, radar, explainability</div></div>
  <div><img src="${shot('g-decision')}"/><div class="cap">Near-real-time credit decision</div></div></div>
  <div class="n" style="margin-top:14px">Real, working product screens (not mock-ups). Full set of six on the Snapshots slide.</div>`))

// 7 - Architecture
const LAYERS = [
  ['Bank Systems', 'LOS / LMS · portfolio analytics · early-warning hooks', '#37476b'],
  ['Experience', 'Health Card · What-if Simulator · AI Credit Analyst (vernacular TTS)', '#2b7bd1'],
  ['Decision & Explainability', 'exact contribution decomposition · reason codes · Approve / Refer / Decline', '#1f88c4'],
  ['Scoring Engine', 'transparent additive model · 6 dimensions · versioned weights', '#0e7d74'],
  ['Feature Store', 'normalized, versioned cash-flow & compliance features', '#12917f'],
  ['Consent & Ingestion', 'ULI orchestration · Account Aggregator (FIU) · OCEN origination', '#0b7a63'],
  ['Data Sources', 'GSTN (FIP) · Bank (AA) · UPI · EPFO · Udyam · CIBIL MSME Rank', '#5c6b7a'],
]
slides.push(content('Architecture', `<div class="arch"><div class="layers">${LAYERS.map((l) =>
  `<div class="layer" style="background:${l[2]}"><span class="ln">${l[0]}</span><span class="ls">${l[1]}</span></div>`).join('')}</div>
  <div class="sec">${icon('shield', '#ef9d3c', 26)}<div class="sech">Security & Compliance</div><div class="secb">Consent trail · encryption · DPDP · RBI FREE-AI · audit log · human-in-the-loop</div></div></div>`))

// 8 - Technologies
const TECH = [
  ['Frontend & experience', ['React 18', 'Vite', 'TypeScript', 'Tailwind CSS', 'Recharts', 'Framer Motion'], '#2b7bd1'],
  ['Scoring & explainability', ['Transparent additive model', 'Exact contribution decomposition', 'Rule-based reason codes'], '#0e7d74'],
  ['GenAI / NLG', ['Grounded deterministic NLG', 'Web Speech API TTS', 'Optional pluggable LLM (RAG)'], '#ef7b1f'],
  ['India-Stack integration', ['ULI', 'Account Aggregator (FIP/FIU)', 'OCEN', 'GSTN (GSTR-1/3B)'], '#12917f'],
  ['Deployment & sandbox', ['Static build, no keys', 'Containerized scoring microservice', 'Feeds LOS / LMS'], '#37476b'],
]
slides.push(content('Technologies used', `<div class="techwrap">${TECH.map(([h, arr, c]) =>
  `<div class="techrow"><div class="techh" style="color:${c}">${h}</div><div class="techchips">${arr.map((x) => chip(x, c)).join('')}</div></div>`).join('')}</div>`))

// 9 - Cost
slides.push(content('Estimated implementation cost', `<div class="two2">
  <div class="col">
    <div class="h">One-time (PoC to production pilot)</div>
    ${hbar('Frontend + engine + AA/ULI/OCEN/LOS adapters', 0.85, 'Rs 20-35 L', '#0e7d74')}
    ${hbar('Security review + independent model validation', 0.35, 'Rs 5-10 L', '#2b7bd1')}
    <div class="bigstat">Indicative pilot: <b>Rs 30-55 Lakh</b> one-time</div>
    <div class="n">Reuses IDBI existing AA / bureau / ULI contracts, so marginal cost stays low.</div>
  </div>
  <div class="side">
    <div class="h">Per-assessment (variable)</div>
    ${tile('Rs 5-15', 'Account Aggregator fetch', '#0e7d74')}
    ${tile('Rs 50-100', 'CIBIL MSME Rank pull', '#2b7bd1')}
    ${tile('Bundled', 'GST via AA fetch', '#12917f')}
    ${tile('~ Rs 0', 'Static UI cloud cost', '#ef7b1f')}
    <div class="n">Tariffs are placeholders, to be confirmed against IDBI vendor contracts.</div>
  </div></div>`))

// 10 - Snapshots
const GRID = [['g-health', 'Health Card'], ['g-connect', 'Consent & Connect'], ['g-decision', 'Credit Decision'], ['g-simulator', 'What-if Simulator'], ['g-analyst', 'AI Credit Analyst'], ['g-benchmark', 'Benchmarking']]
slides.push(content('Snapshots of the prototype', `<div class="grid">${GRID.map(([n, c]) => `<div class="gc"><img src="${shot(n)}"/><div class="cap">${c}</div></div>`).join('')}</div>`))

// 11 - Benchmarking
slides.push(content('Prototype performance & benchmarking', `<div class="two">
  <div style="flex:1.15"><img src="${shot('g-benchmark')}"/><div class="cap">Reproducible backtest on 420 labelled synthetic MSMEs</div></div>
  <div style="flex:1" class="col">
    <div class="tilerow">${tile('0.80', 'AUC-ROC', '#2b7bd1')}${tile('0.59', 'Gini', '#0e7d74')}${tile('51', 'KS statistic', '#12917f')}</div>
    <div class="tilerow">${tile('+41pp', 'approval uplift', '#ef7b1f')}${tile('4.1%', 'incremental default', '#0e7d74')}${tile('1.8s', 'assessment TAT', '#2b7bd1')}</div>
    <div class="callout"><b>Why not "accuracy"?</b> At a 12.1% default rate, "approve everyone" scores ~88% accuracy but catches zero defaulters. We report AUC / Gini / KS, the separation metrics a bank risk team trusts, and expand approvals <b>+41pp without importing risk</b>.</div>
  </div></div>`))

// 12 - Future (phased)
const PHASES = [
  ['Now', '#0e7d74', ['Live ULI / OCEN / AA connections', 'More data: ITR, e-invoicing, utilities']],
  ['Next', '#2b7bd1', ['Full vernacular voice analyst', 'Model-risk governance + RBI FREE-AI pack', 'Champion-challenger vs ML']],
  ['Later', '#ef7b1f', ['Bank-portfolio analytics & EWS', 'Mobile SDK in the IDBI app & BC channels']],
]
slides.push(content('Additional details / future development', `<div class="phases">${PHASES.map(([h, c, items]) =>
  `<div class="phase"><div class="phh" style="background:${c}">${h}</div><div class="phb">${items.map((x) => `<div class="phi">${icon('check', c, 16)}<span>${x}</span></div>`).join('')}</div></div>`).join('')}</div>`))

// 13 - Links
slides.push(content('Links', `<div class="linkrows">
  <div class="linkrow">${icon('layers', '#0e7d74', 26)}<div class="lr"><div class="lct">GitHub public repository</div><div class="lcl">github.com/Piyush-Goenka/udyam-sehat</div></div></div>
  <div class="linkrow">${icon('rocket', '#2b7bd1', 26)}<div class="lr"><div class="lct">Live product (Vercel)</div><div class="lcl">udyam-sehat.vercel.app</div></div></div>
  <div class="linkrow">${icon('chat', '#ef7b1f', 26)}<div class="lr"><div class="lct">Demo video (3 minutes)</div><div class="lcl">drive.google.com/drive/folders/1sKdMchH8XdDEOvuuATrRSIo4vvUZDzri</div></div></div>
</div>
<div class="n" style="margin-top:18px">Prototype runs fully client-side and offline: <b>npm install</b> then <b>npm run dev</b>, or open the deployed link. No API keys required.</div>`))

// 14 - Closing (thank-you bg + vision overlay)
slides.push(`<section class="slide thanks">
  <div class="vision"><div class="vh">Vision</div>Turning India's ₹30 lakh crore credit gap into its next lending frontier: a financial health score every MSME can <b>see, understand and improve</b>.<div class="vsub">We look forward to a PoC in the IDBI sandbox.</div></div></section>`)

// 15 - Appendix
slides.push(content('Appendix: Compliance & Responsible-AI safeguards', `<div class="fgrid appx">${[
  ['shield', 'Consent-driven (DEPA)', 'Every pull on an explicit ULI / AA consent artefact with purpose limitation and a full consent trail.'],
  ['check', 'DPDP Act', 'Data-principal rights honoured; the Account Aggregator is data-blind by design.'],
  ['activity', 'RBI FREE-AI aligned', 'Transparent, auditable, fair-by-design model with documented weights and reason codes.'],
  ['list', 'Exact explainability', 'Contributions are exact, not post-hoc approximations, defensible to customer and regulator.'],
  ['users', 'Human-in-the-loop', '"Refer" decisions route to an underwriter; the model advises, it does not auto-decline blindly.'],
  ['bolt', 'Regulatory tailwind', 'RBI raised the collateral-free MSME lending cap from Rs 10 lakh to Rs 20 lakh.'],
].map(([ic, h, t]) => `<div class="fcard"><div class="fci">${icon(ic, '#0e7d74', 22)}</div><div class="fch">${h}</div><div class="fct">${t}</div></div>`).join('')}</div>`))

const CSS = `
*{margin:0;padding:0;box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;color:#1e2a3a}
.slide{width:1280px;height:720px;position:relative;overflow:hidden;background-size:cover;background-position:center;page-break-after:always}
.content{background-image:url('${BG_CONTENT}')}
.cover{background-image:url('${BG_COVER}');background-color:#0e7d74}
.thanks{background-image:url('${BG_THANKS}');background-color:#0e7d74}
.wrap{position:absolute;top:90px;left:0;right:0;bottom:22px;padding:8px 56px 0}
.stitle{font-size:26px;font-weight:800;color:#0b6f66;letter-spacing:.2px}
.rule{width:64px;height:4px;border-radius:3px;background:#ef7b1f;margin:8px 0 18px}
.h{color:#0b6f66;font-weight:800;font-size:16px;margin:10px 0 8px}
.h:first-child{margin-top:0}
.b{display:flex;gap:9px;font-size:14.5px;line-height:1.45;margin:6px 0;color:#26374a}
.b .d{margin-top:8px;flex:none;width:7px;height:7px;border-radius:2px;background:#0e7d74;transform:rotate(45deg)}
.b b,.mct b,.sidenote b,.callout b,.n b{color:#0b3a5e}
.n{font-size:12px;color:#5c6b7a;font-style:italic;margin-top:12px;line-height:1.45}
/* cover */
.cover .cwrap{position:absolute;left:56px;right:56px;top:448px}
.cname{font-size:58px;font-weight:900;color:#0b6f66;letter-spacing:.5px;line-height:1}
.ctag{font-size:20px;color:#2a4152;font-weight:600;margin-top:10px}
.ctrack{font-size:14px;color:#ef7b1f;font-weight:700;margin-top:12px}
.cstats{display:flex;gap:14px;margin-top:20px}
.cfields{font-size:13px;color:#556;margin-top:20px;letter-spacing:.2px}
/* tiles */
.tile{background:#f6f9fb;border:1px solid #e4edf2;border-radius:10px;padding:12px 14px;min-width:120px}
.tv{font-size:24px;font-weight:800}
.tl{font-size:11.5px;color:#5c6b7a;margin-top:2px}
.tilerow{display:flex;gap:12px;margin-bottom:12px}
.tilerow .tile{flex:1}
/* chips */
.chip{display:inline-block;border:1px solid;border-radius:999px;padding:5px 12px;font-size:12.5px;font-weight:600;margin:3px 5px 3px 0}
/* two columns */
.two2{display:flex;gap:30px}
.two2 .col{flex:1.25}.two2 .side{flex:1}
.mc{display:flex;gap:12px;margin-bottom:14px}
.mci{flex:none;width:38px;height:38px;border-radius:10px;background:#e7f4f1;display:flex;align-items:center;justify-content:center}
.mch{font-weight:800;font-size:14.5px;color:#0b6f66}
.mct{font-size:13px;color:#33465a;line-height:1.4;margin-top:2px}
.side{display:flex;flex-direction:column;gap:12px;align-items:stretch}
.donutwrap{display:flex;justify-content:center}
.sidenote{font-size:13px;color:#33465a;background:#f6f9fb;border:1px solid #e4edf2;border-radius:10px;padding:12px 14px;line-height:1.45}
/* comparison table */
.cmp{width:100%;border-collapse:separate;border-spacing:0 0;font-size:13.5px}
.cmp th,.cmp td{padding:9px 14px;text-align:left;border-bottom:1px solid #e4edf2}
.cmp th{font-size:13px;color:#5c6b7a;font-weight:700}
.cmp th.us,.cmp td.us{background:#eef7f4;color:#0b5f59}
.cmp th.us{color:#0b6f66;font-weight:800}
.cmp td:first-child{font-weight:700;color:#33465a;width:150px}
.cmp td.us{font-weight:600}
.uspstrip{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:16px}
.uspt{background:#ef7b1f;color:#fff;font-weight:800;font-size:12px;border-radius:6px;padding:5px 10px;margin-right:6px}
/* feature grid */
.fgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.fgrid.appx{grid-template-columns:repeat(3,1fr)}
.fcard{background:#f6f9fb;border:1px solid #e4edf2;border-radius:12px;padding:14px}
.fci{width:40px;height:40px;border-radius:10px;background:#e7f4f1;display:flex;align-items:center;justify-content:center;margin-bottom:9px}
.fch{font-weight:800;font-size:14px;color:#0b6f66}
.fct{font-size:12px;color:#3a4a5c;line-height:1.4;margin-top:4px}
/* chevrons */
.chevrow{display:flex;gap:4px;margin-top:6px}
.chev{flex:1;color:#fff;padding:16px 8px 16px 30px;text-align:center;font-weight:800;font-size:13.5px;clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%,12% 50%)}
.chev.first{clip-path:polygon(0 0,88% 0,100% 50%,88% 100%,0 100%)}
.chev .cs{font-size:10.5px;font-weight:500;opacity:.92;margin-top:3px}
.pcard{flex:1;background:#f6f9fb;border:1px solid #e4edf2;border-radius:12px;padding:14px 16px}
.pch{display:flex;align-items:center;gap:8px;font-weight:800;color:#0b3a5e;font-size:15px}
.pct{font-size:13px;color:#33465a;margin-top:6px;line-height:1.45}
/* images */
.two{display:flex;gap:22px;margin-top:4px}.two>div{flex:1}
.two img{width:100%;border-radius:9px;border:1px solid #d7e2ea;box-shadow:0 8px 24px -14px rgba(0,0,0,.5)}
.cap{font-size:12px;color:#5c6b7a;font-weight:600;text-align:center;margin-top:7px}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:15px 18px;margin-top:4px}
.gc img{width:100%;border-radius:8px;border:1px solid #d7e2ea;display:block}
.gc .cap{margin-top:5px}
/* architecture */
.arch{display:flex;gap:16px;margin-top:2px}
.layers{flex:1;display:flex;flex-direction:column;gap:8px}
.layer{border-radius:9px;padding:10px 16px;color:#fff;display:flex;align-items:baseline;gap:10px}
.layer .ln{font-weight:800;font-size:14px;min-width:190px}
.layer .ls{font-size:11px;opacity:.92}
.sec{width:232px;border-radius:9px;background:#141c26;color:#fff;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:8px}
.sec .sech{font-weight:800;font-size:14px;color:#ef9d3c}
.sec .secb{font-size:11px;line-height:1.6;opacity:.92}
/* tech */
.techwrap{display:flex;flex-direction:column;gap:14px}
.techrow{display:flex;align-items:center;gap:16px}
.techh{width:210px;flex:none;font-weight:800;font-size:14px;text-align:right}
.techchips{flex:1}
/* cost */
.hb{display:flex;align-items:center;gap:12px;margin:10px 0}
.hbl{width:270px;font-size:12.5px;color:#33465a}
.hbt{flex:1;height:14px;background:#eef2f5;border-radius:7px;overflow:hidden}
.hbf{height:100%;border-radius:7px}
.hbv{width:80px;font-weight:800;font-size:13px;color:#0b3a5e}
.bigstat{font-size:18px;margin-top:14px;color:#33465a}.bigstat b{color:#ef7b1f;font-size:22px}
/* phases */
.phases{display:flex;gap:16px;margin-top:6px}
.phase{flex:1;background:#f6f9fb;border:1px solid #e4edf2;border-radius:12px;overflow:hidden}
.phh{color:#fff;font-weight:800;font-size:16px;padding:10px 16px}
.phb{padding:14px 16px;display:flex;flex-direction:column;gap:12px}
.phi{display:flex;gap:9px;align-items:flex-start;font-size:13px;color:#33465a;line-height:1.35}
.phi svg{flex:none;margin-top:1px}
/* links */
.linkrows{display:flex;flex-direction:column;gap:14px;margin-top:8px}
.linkrow{display:flex;align-items:center;gap:16px;background:#f6f9fb;border:1px solid #e4edf2;border-radius:12px;padding:16px 22px}
.linkrow .lr{flex:1}
.linkrow .lct{font-weight:800;color:#0b3a5e;font-size:16px}
.linkrow .lcl{color:#2b6fb0;margin-top:3px;font-size:15px;word-break:break-all}
.callout{font-size:12.5px;color:#33465a;background:#eef7f4;border:1px solid #cfe6df;border-radius:10px;padding:12px 14px;line-height:1.5}
/* thanks */
.thanks .vision{position:absolute;left:56px;bottom:70px;max-width:640px;background:rgba(6,40,38,.62);border:1px solid rgba(255,255,255,.18);border-radius:14px;padding:18px 22px;color:#eafcf7;font-size:17px;line-height:1.5;font-weight:600}
.thanks .vh{color:#ef9d3c;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;margin-bottom:6px}
.thanks .vision b{color:#fff}
.thanks .vsub{font-size:13px;color:#bfeee5;margin-top:10px;font-weight:500}
`

const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head><body>${slides.join('')}</body></html>`
fs.writeFileSync(HTML, html)

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 3 })
await page.goto(fu(HTML), { waitUntil: 'networkidle' })
await page.waitForTimeout(500)
await page.pdf({ path: PDF, width: '1280px', height: '720px', printBackground: true, pageRanges: '1-15' })
const secs = await page.$$('.slide')
fs.mkdirSync(DECK, { recursive: true })
for (let i = 0; i < secs.length; i++) {
  await secs[i].screenshot({ path: path.join(DECK, `slide-${String(i + 1).padStart(2, '0')}.png`) })
}
console.log('PDF + ' + secs.length + ' slide PNGs written')
await browser.close()
