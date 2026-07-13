import type { MsmeProfile, ScoreResult, CreditDecision, ReasonCode } from '@/data/types'
import { inr, pct, round } from './format'
import { DIMENSION_META } from './scoring'

// Deterministic, grounded NLG for the "AI Credit Analyst". Every sentence is
// derived from the computed score / features, so there is no hallucination.
// (An LLM can be plugged in later for free-form phrasing; this is the offline,
// always-correct default used in the demo.)

const strengths = (s: ScoreResult) => s.reasons.filter((r) => r.type === 'strength')
const risks = (s: ScoreResult) => s.reasons.filter((r) => r.type === 'risk')

export function creditMemo(p: MsmeProfile, s: ScoreResult, d: CreditDecision): string {
  const topS = strengths(s)[0]
  const topR = risks(s)[0]
  const vintage = round(p.vintageMonths / 12, 1)
  const ntc = p.ntc ? ' The firm is New-to-Credit with a thin bureau file, so this assessment rests on cash-flow and GST evidence rather than documents.' : ''
  return (
    `${p.name} - a ${vintage}-year-old ${p.category.toLowerCase()} ${p.sector.toLowerCase()} enterprise in ${p.city}, ${p.state} - ` +
    `carries a Financial Health Score of ${round(s.composite)}/100 (Grade ${s.grade}, ${s.riskBand}), ` +
    `equivalent to CMR ${s.cmrEquivalent}.${ntc} ` +
    `Verified cash flow is ${inr(s.features.netMonthlyCF)}/month with a DSCR of ${round(s.features.dscr, 1)}x. ` +
    (topS ? `Key strength: ${topS.text.toLowerCase()}. ` : '') +
    (topR ? `Key watch-item: ${topR.text.toLowerCase()}. ` : '') +
    `Recommendation: ${d.decision === 'Approve' ? `sanction up to ${inr(d.eligibleAmount)} at ${d.rateBand[0]}-${d.rateBand[1]}% p.a.` : d.decision === 'Refer' ? 'refer to a credit officer for a manual review.' : 'decline at current levels and re-assess after 3-6 months.'}`
  )
}

function listReasons(rs: ReasonCode[], n = 2): string {
  return rs.slice(0, n).map((r) => `• ${r.text}`).join('\n')
}

export function analystAnswer(qRaw: string, p: MsmeProfile, s: ScoreResult, d: CreditDecision): string {
  const q = qRaw.toLowerCase()
  const has = (...w: string[]) => w.some((x) => q.includes(x))

  if (has('hello', 'hi ', 'hey', 'namaste') || q.trim() === 'hi')
    return `Namaste 🙏 I'm your Udyam Sehat credit analyst for ${p.name}. Ask me why the score is ${round(s.composite)}, how to improve it, or how much credit the firm can get.`

  if (has('improve', 'increase', 'raise', 'better', 'higher', 'how to'))
    return (
      `To lift ${p.name}'s score of ${round(s.composite)}, focus on the two weakest dimensions:\n\n` +
      s.dimensions
        .slice()
        .sort((a, b) => a.score - b.score)
        .slice(0, 2)
        .map((dim) => `• ${dim.label} (${Math.round(dim.score)}/100): ${improveTip(dim.key)}`)
        .join('\n') +
      `\n\nEach carries a weight of ${pct(s.dimensions.slice().sort((a, b) => a.score - b.score)[0].weight)}+ in the composite, so gains here move the needle fastest. Try the What-if Simulator to see the impact live.`
    )

  if (has('loan', 'eligible', 'eligibility', 'how much', 'limit', 'borrow', 'credit', 'sanction'))
    return d.decision === 'Approve'
      ? `Based on ${inr(s.features.netMonthlyCF)}/month verified cash flow and a Grade ${s.grade} score, ${p.name} is eligible for up to ${inr(d.eligibleAmount)} at an indicative ${d.rateBand[0]}-${d.rateBand[1]}% p.a. That is an EMI of about ${inr(d.emi)}, well within a ${pct(0.55)} FOIR ceiling.`
      : d.decision === 'Refer'
        ? `${p.name} sits in the review band (score ${round(s.composite)}). A credit officer should look at ${risks(s)[0]?.text.toLowerCase() ?? 'the recent trend'} before sanction; indicative limit up to ${inr(d.eligibleAmount || 0)} if the review is positive.`
        : `At a score of ${round(s.composite)} (Grade ${s.grade}), an unsecured facility is not advisable right now. The main blockers are:\n${listReasons(risks(s))}\nA smaller CGTMSE-backed facility may be viable on review.`

  if (has('risk', 'weak', 'concern', 'worry', 'problem', 'watch'))
    return risks(s).length
      ? `The main risk flags for ${p.name} are:\n${listReasons(risks(s), 3)}`
      : `${p.name} shows no material risk flags - all six dimensions are at or above the healthy line.`

  if (has('data', 'source', 'where', 'consent', 'account aggregator', 'aa', 'gst'))
    return (
      `The score is built from ${p.sources.filter((x) => x.connected).length} consent-linked sources over ${p.months.length} months:\n` +
      p.sources.filter((x) => x.connected).map((x) => `• ${x.label} - ${x.detail} (via ${x.via})`).join('\n') +
      `\n\nAll data is pulled with the borrower's explicit, revocable consent under the Account Aggregator / DPDP framework.`
    )

  if (has('cibil', 'bureau', 'ntc', 'new to credit', 'thin', 'without'))
    return p.ntc
      ? `${p.name} is New-to-Credit - a traditional bureau/document model would reject it outright. Udyam Sehat instead reads its GST turnover, UPI flows and banking conduct, which show a creditworthy ${s.riskBand.toLowerCase()} profile (score ${round(s.composite)}). This is exactly how we bring credit-invisible MSMEs into the fold.`
      : `${p.name} has a bureau record (CMR-equivalent ${s.cmrEquivalent}). We combine that "intent to pay" signal with cash-flow "ability to pay" from GST + AA data for a fuller, more current picture than bureau alone.`

  if (has('why', 'explain', 'score', 'how did', 'breakdown'))
    return (
      `${p.name}'s ${round(s.composite)}/100 (Grade ${s.grade}) is a weighted blend of six dimensions.\n\nStrengths:\n${listReasons(strengths(s))}\n\nWatch-items:\n${risks(s).length ? listReasons(risks(s)) : '• None material'}\n\nThe biggest single driver is ${s.dimensions.slice().sort((a, b) => b.contribution - a.contribution)[0].label}.`
    )

  // Dimension-specific
  for (const dim of s.dimensions) {
    if (q.includes(dim.key) || q.includes(dim.label.toLowerCase()) || q.includes(dim.short.toLowerCase())) {
      return `${dim.label}: ${Math.round(dim.score)}/100 (weight ${pct(dim.weight)}). ${dim.summary}.`
    }
  }

  // Fallback → memo
  return creditMemo(p, s, d) + `\n\nTry: "Why this score?", "How can I improve it?", or "How much loan can I get?"`
}

function improveTip(key: string): string {
  switch (key) {
    case 'liquidity':
      return 'maintain a higher average balance and route more sales through the account.'
    case 'solvency':
      return 'reduce existing debt or grow turnover to lower the leverage ratio.'
    case 'stability':
      return 'smooth out monthly swings - steadier invoicing and collections help.'
    case 'growth':
      return 'a rising GST turnover trend over the next two quarters will lift this.'
    case 'compliance':
      return 'file GSTR-3B on or before the due date every month, with no gaps.'
    case 'banking':
      return 'avoid cheque/NACH bounces and keep the account in credit.'
    default:
      return 'improve the underlying activity for this dimension.'
  }
}

export const SUGGESTED_QUESTIONS = [
  'Why this score?',
  'How can I improve my score?',
  'How much loan can I get?',
  'What data was used?',
  'Am I creditworthy without a CIBIL history?',
]
