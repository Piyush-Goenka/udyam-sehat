import type { LabeledRecord } from '@/data/types'

// ---------------------------------------------------------------------------
// Discriminatory-power metrics for the benchmarking page.
// For imbalanced default data, raw "accuracy" is misleading (predicting
// "nobody defaults" scores ~97% while catching zero defaulters). We therefore
// report the metrics a bank risk team actually uses: AUC-ROC, Gini, and the
// KS statistic, plus calibration and the financial-inclusion uplift.
// ---------------------------------------------------------------------------

export interface Histogram {
  bin: string
  good: number // % of good borrowers in this score bin
  bad: number // % of defaulters in this score bin
}

export interface CalibrationPoint {
  band: string
  defaultRate: number // observed 12-month default rate (%)
  count: number
}

export interface RocPoint {
  fpr: number
  tpr: number
}

export interface MetricsResult {
  auc: number
  gini: number
  ks: number
  ksScore: number // score at which KS is maximised
  histogram: Histogram[]
  calibration: CalibrationPoint[]
  roc: RocPoint[]
  n: number
  defaultRate: number
  // Business / inclusion impact
  traditionalApprovalRate: number
  udyamApprovalRate: number
  approvalUplift: number
  ntcScored: number
  ntcApproved: number
  incrementalDefaultRate: number // default rate among borrowers we approve that a bureau-only model rejects
}

/** AUC where a HIGHER score should mean a LOWER probability of default. */
export function auc(records: LabeledRecord[]): number {
  const good = records.filter((r) => !r.defaulted).map((r) => r.composite)
  const bad = records.filter((r) => r.defaulted).map((r) => r.composite)
  if (!good.length || !bad.length) return 0.5
  let wins = 0
  for (const g of good) for (const b of bad) wins += g > b ? 1 : g === b ? 0.5 : 0
  return wins / (good.length * bad.length)
}

export function computeMetrics(records: LabeledRecord[]): MetricsResult {
  const n = records.length
  const bads = records.filter((r) => r.defaulted)
  const goods = records.filter((r) => !r.defaulted)
  const a = auc(records)

  // KS + ROC via score thresholds 0..100
  let ks = 0
  let ksScore = 50
  const roc: RocPoint[] = []
  for (let t = 100; t >= 0; t -= 2) {
    // "flag as risky" when score < t
    const tp = bads.filter((r) => r.composite < t).length
    const fp = goods.filter((r) => r.composite < t).length
    const tpr = bads.length ? tp / bads.length : 0
    const fpr = goods.length ? fp / goods.length : 0
    roc.push({ fpr, tpr })
    const diff = tpr - fpr
    if (diff > ks) {
      ks = diff
      ksScore = t
    }
  }

  // Histograms (10-point bins), normalised within each class
  const histogram: Histogram[] = []
  for (let lo = 0; lo < 100; lo += 10) {
    const hi = lo + 10
    const inBin = (r: LabeledRecord) => r.composite >= lo && r.composite < (hi === 100 ? 101 : hi)
    histogram.push({
      bin: `${lo}-${hi}`,
      good: goods.length ? (goods.filter(inBin).length / goods.length) * 100 : 0,
      bad: bads.length ? (bads.filter(inBin).length / bads.length) * 100 : 0,
    })
  }

  // Calibration: observed default rate per score band
  const calibration: CalibrationPoint[] = []
  for (let lo = 0; lo < 100; lo += 10) {
    const hi = lo + 10
    const inBand = records.filter((r) => r.composite >= lo && r.composite < (hi === 100 ? 101 : hi))
    calibration.push({
      band: `${lo}-${hi}`,
      count: inBand.length,
      defaultRate: inBand.length ? (inBand.filter((r) => r.defaulted).length / inBand.length) * 100 : 0,
    })
  }

  // Business / inclusion impact
  const traditionalApproved = records.filter((r) => r.approvedTraditional)
  const udyamApproved = records.filter((r) => r.composite >= 60) // our Approve threshold
  const ntc = records.filter((r) => r.ntc)
  const ntcApprovedByUs = ntc.filter((r) => r.composite >= 60)
  const incremental = udyamApproved.filter((r) => !r.approvedTraditional)

  return {
    auc: a,
    gini: 2 * a - 1,
    ks: ks * 100,
    ksScore,
    histogram,
    calibration,
    roc,
    n,
    defaultRate: (bads.length / n) * 100,
    traditionalApprovalRate: (traditionalApproved.length / n) * 100,
    udyamApprovalRate: (udyamApproved.length / n) * 100,
    approvalUplift: ((udyamApproved.length - traditionalApproved.length) / n) * 100,
    ntcScored: ntc.length,
    ntcApproved: ntcApprovedByUs.length,
    incrementalDefaultRate: incremental.length
      ? (incremental.filter((r) => r.defaulted).length / incremental.length) * 100
      : 0,
  }
}
