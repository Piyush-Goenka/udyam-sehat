#!/usr/bin/env python3
"""Populate the IDBI Innovate prototype submission template with Udyam Sehat content."""
import os
from pptx import Presentation
from pptx.util import Inches, Pt, Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE

ROOT = "/Users/piyushgoenka/Desktop/New-Plans/Hackathons/IDBI-Innovate"
SHOTS = os.path.join(ROOT, "udyam-sehat", "shots")
SRC = os.path.join(ROOT, "Prototype Submission Deck _ IDBI Innovate.pptx")
OUT = os.path.join(ROOT, "Udyam Sehat - IDBI Innovate - Prototype Submission.pptx")

NAVY = RGBColor(0x1B, 0x24, 0x40)
TEAL = RGBColor(0x00, 0x83, 0x92)
BLUE = RGBColor(0x2B, 0x56, 0xC4)
MUTED = RGBColor(0x5A, 0x63, 0x73)
GREEN = RGBColor(0x0E, 0x8A, 0x5F)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)

prs = Presentation(SRC)
slides = list(prs.slides)


def add_para(tf, text, size, color, prefix="", bold_all=False, italic=False,
             space_after=5, space_before=0, first=False, align=None):
    if first and len(tf.paragraphs) == 1 and not tf.paragraphs[0].runs:
        p = tf.paragraphs[0]
    else:
        p = tf.add_paragraph()
    if prefix:
        r = p.add_run(); r.text = prefix
        r.font.size = Pt(size); r.font.color.rgb = color; r.font.bold = bold_all
    for i, part in enumerate(text.split("**")):
        if part == "":
            continue
        r = p.add_run(); r.text = part
        r.font.size = Pt(size); r.font.color.rgb = color
        r.font.bold = bold_all or (i % 2 == 1); r.font.italic = italic
    p.space_after = Pt(space_after); p.space_before = Pt(space_before)
    if align is not None:
        p.alignment = align
    return p


def body_box(slide, top=1.6, left=0.4, width=9.2, height=3.7):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame; tf.word_wrap = True
    return tf


def render(tf, items, size):
    first = True
    for kind, text in items:
        if kind == "h":
            add_para(tf, text, size + 1, TEAL, bold_all=True, space_before=4, space_after=2, first=first)
        elif kind == "b":
            add_para(tf, text, size, NAVY, prefix="•  ", first=first)
        elif kind == "s":
            add_para(tf, text, size - 0.5, MUTED, prefix="     -  ", first=first)
        elif kind == "n":
            add_para(tf, text, size - 1, MUTED, italic=True, space_before=3, first=first)
        elif kind == "big":
            add_para(tf, text, size + 2, BLUE, bold_all=True, first=first)
        first = False


def caption(slide, text, left, top, width):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(0.25))
    tf = tb.text_frame; tf.word_wrap = True
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    r = p.add_run(); r.text = text; r.font.size = Pt(8.5); r.font.color.rgb = MUTED; r.font.bold = True


def add_title(slide, text, top=0.85):
    tb = slide.shapes.add_textbox(Inches(0.4), Inches(top), Inches(9.2), Inches(0.6))
    p = tb.text_frame.paragraphs[0]
    r = p.add_run(); r.text = text; r.font.size = Pt(22); r.font.bold = True; r.font.color.rgb = NAVY


def img(slide, path, left, top, width):
    return slide.shapes.add_picture(path, Inches(left), Inches(top), width=Inches(width))


def box(slide, shape_type, left, top, width, height, fill, text, tsize=10, tcolor=WHITE, bold=True):
    sp = slide.shapes.add_shape(shape_type, Inches(left), Inches(top), Inches(width), Inches(height))
    sp.fill.solid(); sp.fill.fore_color.rgb = fill
    sp.line.fill.background()
    sp.shadow.inherit = False
    tf = sp.text_frame; tf.word_wrap = True
    tf.vertical_anchor = MSO_ANCHOR.MIDDLE
    tf.margin_left = Inches(0.05); tf.margin_right = Inches(0.05)
    tf.margin_top = Inches(0.02); tf.margin_bottom = Inches(0.02)
    p = tf.paragraphs[0]; p.alignment = PP_ALIGN.CENTER
    for i, part in enumerate(text.split("**")):
        if part == "":
            continue
        r = p.add_run(); r.text = part
        r.font.size = Pt(tsize); r.font.color.rgb = tcolor; r.font.bold = bold or (i % 2 == 1)
    return sp


# ---------------- Slide 1: Team details ----------------
s1 = slides[0]
for sh in s1.shapes:
    if sh.has_text_frame and "Team" in sh.text_frame.text:
        tf = sh.text_frame; tf.clear()
        add_para(tf, "Team name:  ______________     Team leader:  ______________", 12, NAVY, first=True, space_after=6)
        add_para(tf, "Team members:  ____________________________________", 12, NAVY, space_after=8)
        add_para(tf, "Track 03 : Financial Health Score  (MSME Financial Health Card)", 12, TEAL, bold_all=True, space_after=6)
        add_para(tf, "**Solution: Udyam Sehat**", 15, BLUE, space_after=2)
        add_para(tf, "An AI Financial Health Card for Bharat's credit-invisible MSMEs", 11.5, MUTED, italic=True)
        break

# ---------------- Slide 2: Brief ----------------
render(body_box(slides[1], top=1.6, height=3.8), [
    ("h", "What it is"),
    ("b", "Udyam Sehat is an AI-driven **MSME Financial Health Card**. One consent pulls alternate data (GST, UPI, bank via AA, EPFO, Udyam, bureau) and returns a **multidimensional 0-100 health score** plus an instant, fully explained credit decision."),
    ("h", "Who it serves"),
    ("b", "The **credit-invisible** New-to-Credit (NTC) and New-to-Bank (NTB) micro and small enterprises that lack audited financials but generate rich digital exhaust every day."),
    ("h", "The core insight"),
    ("b", "These MSMEs are not un-creditworthy, they are **un-measured**. We convert consented cash-flow, compliance and bureau signals into a unified, explainable, bankable score."),
    ("h", "How it shows up"),
    ("b", "As the **in-app bank experience**: ULI / Account Aggregator / OCEN-native, explainable by design, and vernacular-ready."),
], size=12)

# ---------------- Slide 3: Opportunities ----------------
render(body_box(slides[2], top=2.05, height=3.4), [
    ("h", "How it is different"),
    ("b", "**vs document-based underwriting:** no balance sheets or ITRs that NTC MSMEs lack; we underwrite on live cash-flow and compliance."),
    ("b", "**vs a single bureau score:** a lone opaque number cannot score a thin-file borrower; we give a 6-dimension profile that scores even the credit-invisible."),
    ("b", "**vs black-box ML:** a transparent additive model whose contributions are **exact, not post-hoc approximations**. RBI FREE-AI aligned."),
    ("b", "**vs generic dashboards:** India-Stack-native (ULI / OCEN / AA / GSTN), engineered to plug into a bank, not sit beside it."),
    ("h", "How it solves the problem"),
    ("b", "Unifies fragmented alternate data, scores thin-file borrowers, delivers auditable decisions in seconds, and expands onboarding while improving portfolio quality."),
    ("h", "USP"),
    ("b", "Unified multidimensional score, exact explainability, India-Stack-native and deployable, inclusion-first and conversational."),
], size=10)

# ---------------- Slide 4: Features ----------------
render(body_box(slides[3], top=1.6, height=3.8), [
    ("b", "**Consent & Connect:** one ULI / AA consent pulls GST, UPI, bank, EPFO, Udyam and bureau, with a full audit trail."),
    ("b", "**Health Card:** composite 0-100 score, grade A+ to D, a 6-dimension radar, trend line and strength / risk flags."),
    ("b", "**Six dimensions:** Liquidity, Solvency, Cash-flow Stability, Growth, GST Compliance, Banking Behaviour."),
    ("b", "**Exact explainability:** contribution bars from a transparent additive model plus plain-language reason codes."),
    ("b", "**Real-time decision:** eligibility, limit, indicative rate and Approve / Refer / Decline in about 1.8 seconds."),
    ("b", "**What-if simulator:** sliders recompute the score live, turning a rejection into a roadmap."),
    ("b", "**AI Credit Analyst:** grounded chat and offline voice explaining why the score is what it is, and how to improve it."),
    ("b", "**Benchmarking:** real AUC / Gini / KS, good-vs-bad distributions and thin-file coverage."),
    ("n", "Stretch: OCEN lender-offer marketplace and a bank-side portfolio view (NTC onboarded, approval uplift, expected NPA reduction)."),
], size=10.5)

# ---------------- Slide 5: Process flow (chevron pipeline) ----------------
s5 = slides[4]
steps = [
    ("1", "Consent", "ULI / AA artefact"),
    ("2", "Aggregate", "GST·UPI·Bank·EPFO"),
    ("3", "Score", "6 dimensions"),
    ("4", "Explain & Decide", "reason codes"),
    ("5", "Offer & Re-score", "OCEN · monitor"),
]
shades = [RGBColor(0x0E, 0x7C, 0x86), RGBColor(0x1F, 0x6F, 0xB2), RGBColor(0x2B, 0x56, 0xC4),
          RGBColor(0x0E, 0x8A, 0x5F), RGBColor(0x00, 0x83, 0x92)]
cw, gap, top = 1.94, -0.12, 2.25
x = 0.35
for i, (n, t, sub) in enumerate(steps):
    box(s5, MSO_SHAPE.CHEVRON, x, top, cw, 0.85, shades[i], f"{n}. {t}", tsize=10.5)
    caption(s5, sub, x + 0.25, top + 0.9, cw - 0.3)
    x += cw + gap
render(body_box(s5, top=3.55, height=1.75), [
    ("b", "**MSME owner** sees health, understands why, simulates improvements and converses with the AI Credit Analyst."),
    ("b", "**Bank underwriter** sees the decision, reason codes and audit trail, refers edge cases and monitors portfolio quality."),
    ("n", "As fresh GST filings and bank data arrive, the score re-computes for limit reviews and early-warning."),
], size=11)

# ---------------- Slide 6: Wireframes / key screens ----------------
s6 = slides[5]
w6 = 4.45
img(s6, os.path.join(SHOTS, "g-health.png"), 0.35, 1.85, w6)
img(s6, os.path.join(SHOTS, "g-decision.png"), 0.35 + w6 + 0.2, 1.85, w6)
caption(s6, "Health Card - score, radar, explainability", 0.35, 1.85 + w6 * 0.563 + 0.05, w6)
caption(s6, "Near-real-time credit decision", 0.35 + w6 + 0.2, 1.85 + w6 * 0.563 + 0.05, w6)
render(body_box(s6, top=4.55, height=0.9), [
    ("n", "Real, working product screens (not mock-ups). Full set of six screens on Slide 10."),
], size=10)

# ---------------- Slide 7: Architecture (layered stack) ----------------
s7 = slides[6]
layers = [
    ("Bank Systems", "LOS / LMS · portfolio analytics · early-warning hooks", RGBColor(0x37, 0x47, 0x6B)),
    ("Experience", "Health Card · What-if Simulator · AI Credit Analyst (vernacular TTS)", RGBColor(0x2B, 0x56, 0xC4)),
    ("Decision & Explainability", "exact contribution decomposition · reason codes · Approve / Refer / Decline", RGBColor(0x1F, 0x6F, 0xB2)),
    ("Scoring Engine", "transparent additive model · 6 dimensions · versioned weights", RGBColor(0x0E, 0x7C, 0x86)),
    ("Feature Store", "normalized, versioned cash-flow & compliance features", RGBColor(0x0E, 0x8A, 0x5F)),
    ("Consent & Ingestion", "ULI orchestration · Account Aggregator (FIU) · OCEN origination", RGBColor(0x12, 0x8A, 0x74)),
    ("Data Sources", "GSTN (FIP) · Bank (AA) · UPI · EPFO · Udyam · CIBIL MSME Rank", RGBColor(0x5A, 0x63, 0x73)),
]
lt, lh, lgap, lw, lx = 1.6, 0.44, 0.075, 6.9, 0.4
y = lt
for name, sub, col in layers:
    sp = box(s7, MSO_SHAPE.ROUNDED_RECTANGLE, lx, y, lw, lh, col, "", tsize=10)
    tf = sp.text_frame; p = tf.paragraphs[0]; p.alignment = PP_ALIGN.LEFT
    tf.margin_left = Inches(0.12)
    r = p.add_run(); r.text = name + "   "; r.font.size = Pt(10.5); r.font.bold = True; r.font.color.rgb = WHITE
    r2 = p.add_run(); r2.text = sub; r2.font.size = Pt(8.5); r2.font.color.rgb = RGBColor(0xE6, 0xEC, 0xF7)
    y += lh + lgap
# cross-cutting security bar
sec = box(s7, MSO_SHAPE.ROUNDED_RECTANGLE, lx + lw + 0.2, lt, 1.9, y - lt - lgap,
          RGBColor(0x21, 0x21, 0x21), "", tsize=9)
tfs = sec.text_frame; tfs.word_wrap = True; ps = tfs.paragraphs[0]; ps.alignment = PP_ALIGN.CENTER
r = ps.add_run(); r.text = "Security & Compliance"; r.font.bold = True; r.font.size = Pt(10); r.font.color.rgb = RGBColor(0xFF, 0xAB, 0x40)
add_para(tfs, "Consent trail · encryption · DPDP · RBI FREE-AI · audit log · human-in-the-loop", 8.5, RGBColor(0xE6, 0xEC, 0xF7), align=PP_ALIGN.CENTER)

# ---------------- Slide 8: Technologies ----------------
render(body_box(slides[7], top=1.6, height=3.8), [
    ("h", "Frontend & experience"),
    ("b", "React 18 + Vite + TypeScript + Tailwind CSS, Recharts (radar, trend, distributions), Framer Motion."),
    ("h", "Scoring & explainability"),
    ("b", "Pure-TypeScript **transparent additive scoring engine** (deterministic, versioned weights) with **exact** additive contribution decomposition and rule-based reason codes."),
    ("h", "GenAI / NLG"),
    ("b", "Deterministic grounded NLG (no hallucination), offline Web Speech API TTS (vernacular-ready), optional pluggable LLM (RAG over the card's own numbers) for a later phase."),
    ("h", "India-Stack integration"),
    ("b", "ULI (consent pull), Account Aggregator (FIP / FIU), OCEN (origination), GSTN (GSTR-1 / 3B)."),
    ("h", "Deployment & IDBI sandbox"),
    ("b", "Static build, no server, no API keys. Scoring logic containerizes as an **LSP / underwriting microservice** feeding LOS / LMS."),
], size=10.5)

# ---------------- Slide 9: Cost ----------------
render(body_box(slides[8], top=1.6, height=3.8), [
    ("h", "One-time (PoC to production pilot)"),
    ("b", "Frontend + scoring-engine hardening + AA / ULI / OCEN / LOS adapters: ~Rs 20-35 lakh."),
    ("b", "Security & compliance review + independent model validation: ~Rs 5-10 lakh."),
    ("h", "Per-assessment (variable, assumptions flagged)"),
    ("b", "AA data fetch ~Rs 5-15; CIBIL MSME Rank ~Rs 50-100; GST bundled within the AA fetch; static UI cloud cost near-zero."),
    ("h", "Indicative pilot"),
    ("b", "Roughly **Rs 30-55 lakh one-time** plus a low per-assessment marginal cost, since IDBI's existing AA / bureau / ULI contracts are reused."),
    ("n", "All external tariffs are placeholders, to be confirmed against IDBI's live vendor contracts. Kept deliberately modest and honest."),
], size=11)

# ---------------- Slide 10: Prototype snapshots (6-grid) ----------------
s10 = slides[9]
grid = [("g-health", "Health Card"), ("g-connect", "Consent & Connect"), ("g-decision", "Credit Decision"),
        ("g-simulator", "What-if Simulator"), ("g-analyst", "AI Credit Analyst"), ("g-benchmark", "Benchmarking")]
gw, ggap, gtop, gleft = 2.97, 0.14, 1.62, 0.35
ih = gw * 0.563
for i, (name, cap) in enumerate(grid):
    col = i % 3; row = i // 3
    gx = gleft + col * (gw + ggap)
    gy = gtop + row * (ih + 0.32)
    img(s10, os.path.join(SHOTS, name + ".png"), gx, gy, gw)
    caption(s10, cap, gx, gy + ih + 0.02, gw)

# ---------------- Slide 11: Benchmarking (real numbers) ----------------
render(body_box(slides[10], top=1.6, height=3.8), [
    ("h", "Why these metrics, not raw accuracy"),
    ("b", "Default data is heavily imbalanced: a model that approves everyone can show ~88% accuracy while catching zero defaulters. Credit models are judged on **rank-ordering and separation**."),
    ("h", "Measured on a labelled synthetic backtest (420 MSMEs, reproducible)"),
    ("b", "**Discriminatory power: AUC 0.80, Gini 0.59, KS 51** (max separation at score 60)."),
    ("b", "Book default rate 12.1%; calibration is **monotonic** (higher score, lower realised default)."),
    ("b", "**Thin-file coverage: 100%** of NTC / NTB files rendered scorable (0 rejected for lack of documents)."),
    ("b", "Assessment TAT: **about 1.8 seconds** per MSME."),
    ("b", "**Inclusion uplift: +41 percentage points** more approvals than a bureau-only baseline, and the incremental borrowers default just **4.1%**, we widen access without importing risk."),
    ("n", "All figures reproducible from the shipped scoring engine (seeded). Production would validate on the bank's out-of-time sample with PSI drift monitoring and champion-challenger."),
], size=10.5)

# ---------------- Slide 12: Future development ----------------
render(body_box(slides[11], top=1.6, height=3.8), [
    ("b", "**Live integrations:** production ULI / OCEN / AA connections replacing the synthetic feed."),
    ("b", "**More data sources:** ITR, e-invoicing, utility and telecom payments, e-commerce settlement data."),
    ("b", "**Full vernacular voice:** end-to-end multilingual speech in the AI Credit Analyst."),
    ("b", "**Model-risk governance:** model cards, drift monitoring, periodic revalidation, RBI FREE-AI compliance pack."),
    ("b", "**Champion-challenger:** shadow the transparent model against ML challengers while keeping the deployed model explainable."),
    ("b", "**Bank-portfolio analytics:** NTC onboarded, approval-rate uplift, expected NPA reduction, early-warning signals."),
    ("b", "**Mobile SDK:** embed the Health Card and consent flow inside the IDBI mobile app and business-correspondent channels."),
], size=11)

# ---------------- Slide 13: Links ----------------
render(body_box(slides[12], top=1.7, height=3.5), [
    ("b", "**GitHub public repository:**   __________________________________________"),
    ("b", "**Demo video (3 minutes):**   ______________________________________"),
    ("b", "**Final product link (Vercel):**   ___________________________________"),
    ("n", "Prototype runs fully client-side and offline: `npm install` then `npm run dev`, or open the deployed link. No API keys required."),
], size=12)

# ---------------- Slide 14: Closing ----------------
s14 = slides[13]
add_title(s14, "Closing", top=0.7)
render(body_box(s14, top=1.5, height=3.9), [
    ("h", "The opportunity, in one frame"),
    ("b", "India's MSME credit gap is about **Rs 30 lakh crore** (SIDBI, 2025); only **~14%** of MSMEs access formal credit."),
    ("b", "The data to close it already exists (GST, UPI, AA, bureau). What is missing is a **unified, explainable framework** to read it. That is Udyam Sehat."),
    ("b", "**Built** as a working prototype, **integrates** with ULI / OCEN / AA / GSTN, and **transforms** credit-invisible MSMEs into bankable customers."),
    ("h", "Vision"),
    ("big", "Turning India's Rs 30 lakh crore credit gap into its next lending frontier, a financial health score every MSME can see, understand and improve."),
    ("n", "Thank you. We look forward to a PoC in the IDBI sandbox."),
], size=11)

# ---------------- Slide 15: Compliance appendix ----------------
s15 = slides[14]
add_title(s15, "Appendix: Compliance & Responsible-AI safeguards", top=0.7)
render(body_box(s15, top=1.5, height=3.9), [
    ("b", "**Consent-driven (DEPA):** every pull is on an explicit ULI / AA consent artefact with purpose limitation and a full consent trail."),
    ("b", "**DPDP Act:** data-principal rights honoured (purpose limitation, data minimization, right to withdraw); the AA is data-blind by design."),
    ("b", "**RBI FREE-AI alignment:** transparent, auditable, fair-by-design model with documented weights and reason codes."),
    ("b", "**Exact explainability:** contributions are exact, not post-hoc approximations, so decisions are defensible to customer and regulator."),
    ("b", "**Human-in-the-loop:** 'Refer' decisions route to an underwriter; the model advises, it does not auto-decline blindly."),
    ("b", "**Security:** encryption in transit and at rest, immutable audit log, no third-party data leakage (client-side demo needs no keys)."),
    ("b", "**Regulatory tailwind:** RBI raised the collateral-free MSME lending cap from Rs 10 lakh to Rs 20 lakh."),
], size=10.5)

prs.save(OUT)
print("Saved:", OUT)
print("Slides:", len(list(prs.slides)))
