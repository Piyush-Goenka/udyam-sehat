import type { ScoreResult, MsmeProfile, LoanRequest, CreditDecision, LoanType } from '@/data/types'
import { clamp, ramp, round, pct, inr } from './format'

// ---------------------------------------------------------------------------
// Near-real-time credit decision layer.
// Combines the multidimensional health score (intent + ability to pay) with a
// cash-flow affordability check (FOIR-style) and simple RBI-aligned policy
// caps. Every output carries reason codes + conditions; borderline files are
// routed to a human (Refer) rather than auto-declined.
// ---------------------------------------------------------------------------

const FOIR = 0.55 // max share of net monthly cash flow that can service total EMIs

// Type-based policy ceilings and turnover multiples
const POLICY: Record<LoanType, { cap: number; turnoverMultiple: number; secured: boolean }> = {
  'Working Capital': { cap: 5_00_00_000, turnoverMultiple: 0.3, secured: true },
  'Term Loan': { cap: 5_00_00_000, turnoverMultiple: 0.35, secured: true },
  'Business Loan (Unsecured)': { cap: 20_00_000, turnoverMultiple: 0.2, secured: false }, // RBI collateral-free cap ₹20L
  'Equipment Finance': { cap: 3_00_00_000, turnoverMultiple: 0.4, secured: true },
}

function monthlyRate(annualPct: number) {
  return annualPct / 100 / 12
}

export function emiFor(principal: number, annualPct: number, n: number): number {
  const r = monthlyRate(annualPct)
  if (r === 0) return principal / n
  const f = Math.pow(1 + r, n)
  return (principal * r * f) / (f - 1)
}

function principalFor(emi: number, annualPct: number, n: number): number {
  const r = monthlyRate(annualPct)
  if (r === 0) return emi * n
  const f = Math.pow(1 + r, n)
  return (emi * (f - 1)) / (r * f)
}

function rateBandFor(composite: number): [number, number] {
  if (composite >= 80) return [10.5, 12.0]
  if (composite >= 70) return [12.0, 13.5]
  if (composite >= 60) return [13.5, 15.5]
  if (composite >= 50) return [16.0, 19.0]
  return [19.0, 24.0]
}

export function assess(result: ScoreResult, p: MsmeProfile, req: LoanRequest): CreditDecision {
  const f = result.features
  const composite = result.composite
  const band = rateBandFor(composite)
  const midRate = (band[0] + band[1]) / 2
  const policy = POLICY[req.type]

  // 1. Limit sizing: turnover-based (Nayak-style) ceiling, scaled by the score.
  const scoreFactor = 0.4 + 0.6 * (ramp(composite, 45, 85) / 100) // 0.4 .. 1.0
  const baseLimit =
    Math.round((Math.min(policy.turnoverMultiple * f.annualTurnover, policy.cap) * scoreFactor) / 10000) * 10000

  // 2. Cash-flow affordability (FOIR on verified net cash flow)
  const affordableEmi = FOIR * Math.max(0, f.netMonthlyCF) - p.existingEmi
  const affordablePrincipal = affordableEmi > 0 ? principalFor(affordableEmi, midRate, req.tenureMonths) : 0
  const eligibleAmount = Math.max(0, Math.round(Math.min(baseLimit, affordablePrincipal) / 10000) * 10000)
  const reviewLimit = Math.max(eligibleAmount, Math.round(Math.min(baseLimit, req.amount) / 10000) * 10000)

  const sanctioned = Math.min(req.amount, eligibleAmount)
  const emi = sanctioned > 0 ? emiFor(sanctioned, midRate, req.tenureMonths) : 0
  const affordabilityRatio = f.netMonthlyCF > 0 ? (emi + p.existingEmi) / f.netMonthlyCF : 1
  const affordabilityOk = eligibleAmount > 0

  // 3. Decision routing (human-in-the-loop for the middle / affordability-constrained band)
  let decision: CreditDecision['decision']
  if (composite >= 60 && eligibleAmount > 0) decision = 'Approve'
  else if (composite >= 50) decision = 'Refer'
  else decision = 'Decline'

  const reasons: string[] = []
  const conditions: string[] = []

  reasons.push(`Financial Health Score ${round(composite)}/100 - Grade ${result.grade} (${result.riskBand})`)
  reasons.push(`DSCR ${round(f.dscr, 1)}x on verified cash flow of ${inr(f.netMonthlyCF)}/month`)
  reasons.push(`Data verified via Account Aggregator, GSTN & UPI over ${p.months.length} months`)
  if (f.ntc) reasons.push('New-to-Credit - assessed on alternate data (no reliance on collateral / thick bureau file)')

  if (decision === 'Approve') {
    if (sanctioned < req.amount)
      conditions.push(`Counter-offer: ${inr(sanctioned)} against requested ${inr(req.amount)} (capacity-bound)`)
    conditions.push(`Indicative rate ${band[0]}-${band[1]}% p.a. over ${req.tenureMonths} months`)
    conditions.push(
      policy.secured
        ? 'Standard security / hypothecation as per product policy'
        : 'Collateral-free under RBI limit; CGTMSE cover recommended',
    )
    conditions.push('Final sanction subject to KYC, fraud & policy checks')
  } else if (decision === 'Refer') {
    reasons.push('Score in the review band - routed to a credit officer (human-in-the-loop)')
    conditions.push('Manual review: recent cash-flow trend, GST filing gaps and end-use')
    conditions.push(`Indicative limit up to ${inr(reviewLimit)} if review is positive`)
  } else {
    reasons.push(
      composite < 50
        ? 'Health score below the risk-appetite threshold for this product'
        : 'Insufficient assessed repayment capacity for a viable limit',
    )
    conditions.push('Re-assess after 3-6 months of improved GST filing & banking conduct')
    conditions.push('Eligible for a smaller secured / CGTMSE-backed facility on review')
  }

  const tatSeconds = round(1.2 + p.sources.filter((s) => s.connected).length * 0.11, 1)

  return {
    decision,
    eligibleAmount,
    requestedAmount: req.amount,
    rateBand: band,
    tenureMonths: req.tenureMonths,
    emi,
    affordabilityRatio: clamp(affordabilityRatio, 0, 2),
    affordabilityOk,
    reasons,
    conditions,
    tatSeconds,
  }
}
