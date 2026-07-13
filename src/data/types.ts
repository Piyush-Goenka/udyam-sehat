// ===== Core domain types for Udyam Sehat =====

export type Sector =
  | 'Trading'
  | 'Manufacturing'
  | 'Services'
  | 'Agri & Allied'
  | 'Food & Beverage'
  | 'Textiles'
  | 'Auto Components'

export type MsmeCategory = 'Micro' | 'Small' | 'Medium'

/** One month of consent-fetched activity (GST + AA bank + UPI). */
export interface MonthlyPoint {
  month: string // 'Aug', 'Sep', ... display label
  turnover: number // GST-declared turnover (₹)
  bankInflow: number // bank credits (₹) via Account Aggregator
  bankOutflow: number // bank debits (₹)
  upiInflow: number // UPI credits (₹)
  avgBalance: number // average monthly balance (₹)
  gstFiled: boolean // GSTR-3B filed
  gstFiledOnTime: boolean // filed on/before due date
  bounces: number // cheque / NACH bounces
}

export type SourceKey = 'gst' | 'aa_bank' | 'upi' | 'epfo' | 'udyam' | 'bureau'

export interface DataSourceStatus {
  key: SourceKey
  label: string
  connected: boolean
  detail: string // "24 months of GSTR-3B", "NTC - no bureau history"
  via: string // "GSTN (FIP)", "Account Aggregator", "ULI", ...
}

export interface MsmeProfile {
  id: string
  name: string
  owner: string
  sector: Sector
  category: MsmeCategory
  state: string
  city: string
  udyamRegistered: boolean
  vintageMonths: number
  ntc: boolean // New-to-Credit (no / thin bureau file)
  ntb: boolean // New-to-Bank
  cmr?: number // CIBIL MSME Rank 1..10 (if available)
  employees: number
  epfoMonths: number // months of EPFO contributions (0 = none / unavailable)
  existingDebt: number // outstanding (₹)
  existingEmi: number // monthly obligation (₹)
  months: MonthlyPoint[] // trailing 24 months (oldest first)
  sources: DataSourceStatus[]
  tagline: string
}

/** Engineered features consumed by the scoring engine. */
export interface Features {
  vintageMonths: number
  avgMonthlyTurnover: number
  annualTurnover: number
  turnoverGrowthYoY: number // fraction: 0.18 = +18%
  turnoverCV: number // coefficient of variation (volatility)
  gstOnTimeRate: number // 0..1 (last 12m)
  gstMissed: number // count (last 12m)
  avgBalance: number
  balanceCV: number
  monthsRunway: number // avgBalance / avg monthly outflow
  bounces12m: number
  bounceRate: number // bounces per month
  inflowCaptureRatio: number // (bank + upi inflow) / declared turnover
  leverage: number // existingDebt / annualTurnover
  dscr: number // net monthly cashflow / existing EMI (capped)
  netMonthlyCF: number // average monthly net cash flow (inflow - outflow)
  upiIntensity: number // upi inflow / total inflow
  epfoMonths: number
  employees: number
  ntc: boolean
  ntb: boolean
}

export type DimensionKey =
  | 'liquidity'
  | 'solvency'
  | 'stability'
  | 'growth'
  | 'compliance'
  | 'banking'

export interface DimensionScore {
  key: DimensionKey
  label: string
  short: string
  score: number // 0..100
  weight: number // 0..1
  contribution: number // weight * score (points toward composite)
  summary: string
}

export type Grade = 'A+' | 'A' | 'B' | 'C' | 'D'

export interface ReasonCode {
  type: 'strength' | 'risk'
  dimension: DimensionKey
  text: string
  impact: number // approx points vs a neutral baseline (+/-)
}

export interface ScoreResult {
  composite: number // 0..100
  score900: number // 300..900 (familiar consumer scale)
  cmrEquivalent: number // 1..10 (1 = best), CIBIL MSME Rank analogue
  grade: Grade
  riskBand: string
  confidence: number // 0..100, data-coverage confidence
  dimensions: DimensionScore[]
  reasons: ReasonCode[]
  features: Features
}

export type LoanType =
  | 'Working Capital'
  | 'Term Loan'
  | 'Business Loan (Unsecured)'
  | 'Equipment Finance'

export interface LoanRequest {
  type: LoanType
  amount: number
  tenureMonths: number
}

export interface CreditDecision {
  decision: 'Approve' | 'Refer' | 'Decline'
  eligibleAmount: number
  requestedAmount: number
  rateBand: [number, number] // % p.a.
  tenureMonths: number
  emi: number
  affordabilityRatio: number // EMI / net monthly cashflow
  affordabilityOk: boolean
  reasons: string[]
  conditions: string[]
  tatSeconds: number
}

/** A labelled synthetic record used only for the benchmarking page. */
export interface LabeledRecord {
  composite: number
  defaulted: boolean // ground-truth 12-month outcome (synthetic)
  ntc: boolean
  approvedTraditional: boolean // would a document/bureau-only model have approved?
}
