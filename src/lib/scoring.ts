import type {
  MsmeProfile,
  Features,
  DimensionScore,
  DimensionKey,
  Grade,
  ReasonCode,
  ScoreResult,
} from '@/data/types'
import { mean, std, ramp, clamp, pct, round } from './format'

// ---------------------------------------------------------------------------
// Udyam Sehat scoring engine
//
// Design principle: a TRANSPARENT ADDITIVE model. The composite score is a
// weighted sum of six dimension sub-scores, so every dimension's contribution
// is EXACT (not a post-hoc SHAP approximation). Each sub-score is itself a
// transparent blend of a few engineered features via monotonic linear ramps.
// This gives regulator-grade explainability (RBI FREE-AI aligned) while still
// separating good from bad borrowers well (see lib/metrics + Benchmark page).
// ---------------------------------------------------------------------------

export const DIMENSION_META: Record<
  DimensionKey,
  { label: string; short: string; weight: number }
> = {
  stability: { label: 'Cash-flow Stability', short: 'Stability', weight: 0.22 },
  liquidity: { label: 'Liquidity', short: 'Liquidity', weight: 0.18 },
  banking: { label: 'Banking Behaviour', short: 'Banking', weight: 0.18 },
  compliance: { label: 'GST Compliance', short: 'Compliance', weight: 0.16 },
  solvency: { label: 'Solvency & Leverage', short: 'Solvency', weight: 0.14 },
  growth: { label: 'Growth Momentum', short: 'Growth', weight: 0.12 },
}

const DIM_ORDER: DimensionKey[] = [
  'stability',
  'liquidity',
  'banking',
  'compliance',
  'solvency',
  'growth',
]

/** Derive engineered features from a profile's trailing months. */
export function computeFeatures(p: MsmeProfile): Features {
  const m = p.months
  const last12 = m.slice(-12)
  const prev12 = m.slice(-24, -12)

  const turn12 = last12.map((x) => x.turnover)
  const turnPrev = prev12.map((x) => x.turnover)
  const annualTurnover = turn12.reduce((a, b) => a + b, 0)
  const avgMonthlyTurnover = mean(turn12)

  const prevAvg = mean(turnPrev)
  const turnoverGrowthYoY = prevAvg > 0 ? avgMonthlyTurnover / prevAvg - 1 : 0
  const turnoverCV = avgMonthlyTurnover > 0 ? std(turn12) / avgMonthlyTurnover : 0

  const filed = last12.filter((x) => x.gstFiled)
  const onTime = last12.filter((x) => x.gstFiledOnTime)
  const gstOnTimeRate = onTime.length / 12
  const gstMissed = 12 - filed.length

  const bal = last12.map((x) => x.avgBalance)
  const avgBalance = mean(bal)
  const balanceCV = avgBalance > 0 ? std(bal) / avgBalance : 0

  const avgOutflow = mean(last12.map((x) => x.bankOutflow))
  const monthsRunway = avgOutflow > 0 ? avgBalance / avgOutflow : 0

  const bounces12m = last12.reduce((a, b) => a + b.bounces, 0)
  const bounceRate = bounces12m / 12

  const totalInflow = mean(last12.map((x) => x.bankInflow + x.upiInflow))
  const inflowCaptureRatio =
    avgMonthlyTurnover > 0 ? clamp(totalInflow / avgMonthlyTurnover, 0, 1.5) : 0
  const upiIntensity = totalInflow > 0 ? mean(last12.map((x) => x.upiInflow)) / totalInflow : 0

  const leverage = annualTurnover > 0 ? p.existingDebt / annualTurnover : 1
  const netMonthlyCF = mean(last12.map((x) => x.bankInflow + x.upiInflow - x.bankOutflow))
  const dscr =
    p.existingEmi > 0 ? clamp(netMonthlyCF / p.existingEmi, 0, 4) : netMonthlyCF > 0 ? 3.5 : 0.4

  return {
    vintageMonths: p.vintageMonths,
    avgMonthlyTurnover,
    annualTurnover,
    turnoverGrowthYoY,
    turnoverCV,
    gstOnTimeRate,
    gstMissed,
    avgBalance,
    balanceCV,
    monthsRunway,
    bounces12m,
    bounceRate,
    inflowCaptureRatio,
    leverage,
    dscr,
    netMonthlyCF,
    upiIntensity,
    epfoMonths: p.epfoMonths,
    employees: p.employees,
    ntc: p.ntc,
    ntb: p.ntb,
  }
}

// --- Per-dimension sub-scores (each 0..100, transparent blends) -------------

function subScores(f: Features): Record<DimensionKey, number> {
  const liquidity = clamp(0.7 * ramp(f.monthsRunway, 0.25, 2.5) + 0.3 * ramp(f.inflowCaptureRatio, 0.3, 1.0))
  const solvency = clamp(0.6 * ramp(f.leverage, 0.6, 0.0) + 0.4 * ramp(f.dscr, 0.8, 3.0))
  const stability = clamp(0.55 * ramp(f.turnoverCV, 0.6, 0.08) + 0.45 * ramp(f.balanceCV, 0.8, 0.1))
  const growth = clamp(ramp(f.turnoverGrowthYoY, -0.15, 0.35))
  const compliance = clamp(0.8 * (f.gstOnTimeRate * 100) + 0.2 * ramp(f.gstMissed, 6, 0))
  const banking = clamp(0.7 * ramp(f.bounces12m, 8, 0) + 0.3 * ramp(f.bounceRate, 0.6, 0.0))
  return { liquidity, solvency, stability, growth, compliance, banking }
}

function summaryFor(key: DimensionKey, f: Features): string {
  switch (key) {
    case 'liquidity':
      return `${round(f.monthsRunway, 1)} months of cash runway; ${pct(f.inflowCaptureRatio)} of turnover flows through the account`
    case 'solvency':
      return `Debt is ${pct(f.leverage)} of annual turnover; DSCR ${round(f.dscr, 1)}x`
    case 'stability':
      return `Monthly turnover varies ±${pct(f.turnoverCV)}; balance ±${pct(f.balanceCV)}`
    case 'growth':
      return f.turnoverGrowthYoY >= 0
        ? `Turnover up ${pct(f.turnoverGrowthYoY)} year-on-year`
        : `Turnover down ${pct(Math.abs(f.turnoverGrowthYoY))} year-on-year`
    case 'compliance':
      return `GST filed on time ${pct(f.gstOnTimeRate)} of months; ${f.gstMissed} missed`
    case 'banking':
      return `${f.bounces12m} cheque/NACH bounce${f.bounces12m === 1 ? '' : 's'} in the last 12 months`
  }
}

const GRADE_BANDS: { min: number; grade: Grade; band: string }[] = [
  { min: 80, grade: 'A+', band: 'Very Low Risk' },
  { min: 70, grade: 'A', band: 'Low Risk' },
  { min: 60, grade: 'B', band: 'Moderate Risk' },
  { min: 50, grade: 'C', band: 'Elevated Risk' },
  { min: 0, grade: 'D', band: 'High Risk' },
]

function gradeFor(composite: number) {
  return GRADE_BANDS.find((g) => composite >= g.min)!
}

function dataConfidence(p: MsmeProfile): number {
  const connected = p.sources.filter((s) => s.connected).length
  const monthsFactor = clamp((p.months.length / 24) * 100)
  const sourceFactor = clamp((connected / 6) * 100)
  return Math.round(0.55 * sourceFactor + 0.45 * monthsFactor)
}

// --- Reason codes (human-readable drivers, ranked by impact) ----------------

function buildReasons(dims: DimensionScore[], f: Features): ReasonCode[] {
  const out: ReasonCode[] = []
  for (const d of dims) {
    const impact = round(d.weight * (d.score - 50)) // points vs neutral baseline
    if (Math.abs(impact) < 2) continue
    const strong = d.score >= 50
    out.push({
      type: strong ? 'strength' : 'risk',
      dimension: d.key,
      impact,
      text: reasonText(d.key, f, strong),
    })
  }
  // Inclusion signal: creditworthy despite thin bureau file
  if (f.ntc && dims.reduce((a, b) => a + b.contribution, 0) >= 60) {
    out.push({
      type: 'strength',
      dimension: 'compliance',
      impact: 3,
      text: 'Creditworthy despite being New-to-Credit - scored on GST + cash-flow, not documents',
    })
  }
  return out.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact))
}

function reasonText(key: DimensionKey, f: Features, strong: boolean): string {
  switch (key) {
    case 'liquidity':
      return strong
        ? `Healthy ${round(f.monthsRunway, 1)}-month cash buffer`
        : `Thin cash buffer (${round(f.monthsRunway, 1)} months of runway)`
    case 'solvency':
      return strong
        ? `Low leverage - debt is only ${pct(f.leverage)} of annual turnover`
        : `High leverage - debt is ${pct(f.leverage)} of annual turnover`
    case 'stability':
      return strong
        ? `Consistent cash flows (turnover varies just ±${pct(f.turnoverCV)})`
        : `Volatile cash flows (turnover swings ±${pct(f.turnoverCV)})`
    case 'growth':
      return f.turnoverGrowthYoY >= 0
        ? `Growing business - turnover up ${pct(f.turnoverGrowthYoY)} YoY`
        : `Declining turnover - down ${pct(Math.abs(f.turnoverGrowthYoY))} YoY`
    case 'compliance':
      return strong
        ? `Disciplined GST filing (${pct(f.gstOnTimeRate)} on time)`
        : `GST filing gaps - ${f.gstMissed} missed, ${pct(1 - f.gstOnTimeRate)} filed late`
    case 'banking':
      return strong
        ? `Clean banking conduct - ${f.bounces12m} bounces in 12 months`
        : `${f.bounces12m} cheque/NACH bounces in the last 12 months`
  }
}

// --- Public API -------------------------------------------------------------

export function scoreFromFeatures(f: Features): ScoreResult {
  const subs = subScores(f)
  const dimensions: DimensionScore[] = DIM_ORDER.map((key) => {
    const meta = DIMENSION_META[key]
    const score = subs[key]
    return {
      key,
      label: meta.label,
      short: meta.short,
      weight: meta.weight,
      score,
      contribution: meta.weight * score,
      summary: summaryFor(key, f),
    }
  })

  const composite = clamp(dimensions.reduce((a, d) => a + d.contribution, 0))
  const g = gradeFor(composite)

  return {
    composite: round(composite, 1),
    score900: Math.round(300 + (composite / 100) * 600),
    cmrEquivalent: clamp(Math.round(1 + ((100 - composite) / 100) * 9), 1, 10),
    grade: g.grade,
    riskBand: g.band,
    confidence: 100,
    dimensions,
    reasons: buildReasons(dimensions, f),
    features: f,
  }
}

export function scoreMsme(p: MsmeProfile): ScoreResult {
  const r = scoreFromFeatures(computeFeatures(p))
  r.confidence = dataConfidence(p)
  return r
}
