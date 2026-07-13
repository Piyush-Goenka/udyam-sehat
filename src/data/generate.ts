import type { MsmeProfile, MonthlyPoint, LabeledRecord, DataSourceStatus, Sector, MsmeCategory } from './types'
import { makeRng, type Rng } from '@/lib/rng'
import { computeFeatures, scoreFromFeatures } from '@/lib/scoring'

// Shared synthetic-data generator. The SAME builder produces both the hero
// personas and the labelled benchmarking dataset, so the numbers are coherent
// and fully reproducible (seeded PRNG).

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export interface Archetype {
  baseTurnover: number // monthly (₹)
  growth: number // YoY fraction
  volatility: number // monthly turnover CV
  margin: number // net cash flow as fraction of turnover
  capture: number // (bank + upi) inflow / turnover
  upiIntensity: number // share of inflow via UPI
  runway: number // avg balance / monthly outflow (months)
  gstDiscipline: number // P(filed on time)
  filingProb: number // P(filed at all)
  bounceProp: number // P(a bounce in a month)
  leverageRatio: number // existing debt / annual turnover
  ntc: boolean
  ntb: boolean
  epfoMonths: number
  employees: number
  cmr?: number
  vintageMonths: number
}

export function buildMonths(rng: Rng, ar: Archetype): MonthlyPoint[] {
  const out: MonthlyPoint[] = []
  // last month is 'Jul' (index 6); walk back 24 months
  const startIdx = (6 - 23 + 24 * 3) % 12
  for (let m = 0; m < 24; m++) {
    const yearBase = m < 12 ? ar.baseTurnover : ar.baseTurnover * (1 + ar.growth)
    const seasonal = 1 + 0.08 * Math.sin((2 * Math.PI * (m % 12)) / 12)
    const noise = 1 + rng.normal(0, ar.volatility)
    const turnover = Math.max(ar.baseTurnover * 0.2, yearBase * seasonal * noise)

    const totalInflow = Math.max(0, turnover * ar.capture * (1 + rng.normal(0, ar.volatility * 0.4)))
    const upiInflow = totalInflow * ar.upiIntensity
    const bankInflow = totalInflow - upiInflow
    const bankOutflow = Math.max(turnover * 0.05, totalInflow - ar.margin * turnover)
    const avgBalance = Math.max(0, ar.runway * bankOutflow * (1 + rng.normal(0, 0.25)))

    const filed = rng.bool(ar.filingProb)
    out.push({
      month: MONTHS[(startIdx + m) % 12],
      turnover: Math.round(turnover),
      bankInflow: Math.round(bankInflow),
      bankOutflow: Math.round(bankOutflow),
      upiInflow: Math.round(upiInflow),
      avgBalance: Math.round(avgBalance),
      gstFiled: filed,
      gstFiledOnTime: filed && rng.bool(ar.gstDiscipline),
      bounces: rng.bool(ar.bounceProp) ? rng.int(1, 2) : 0,
    })
  }
  return out
}

function makeSources(ar: Archetype): DataSourceStatus[] {
  return [
    { key: 'gst', label: 'GST Returns', connected: true, via: 'GSTN (FIP) via ULI', detail: '24 months of GSTR-1 / GSTR-3B' },
    { key: 'aa_bank', label: 'Bank Statements', connected: true, via: 'Account Aggregator', detail: '24 months current-account flows' },
    { key: 'upi', label: 'UPI Transactions', connected: true, via: 'UPI / merchant PSP', detail: `${Math.round(ar.upiIntensity * 100)}% of inflow via UPI` },
    { key: 'udyam', label: 'Udyam Registration', connected: true, via: 'Udyam Portal', detail: `Registered · ${Math.round(ar.vintageMonths / 12)} yr vintage` },
    { key: 'epfo', label: 'EPFO / Payroll', connected: ar.epfoMonths > 0, via: 'EPFO (where available)', detail: ar.epfoMonths > 0 ? `${ar.employees} employees · ${ar.epfoMonths} mo contributions` : 'No formal payroll on record' },
    { key: 'bureau', label: 'Credit Bureau', connected: true, via: 'CIBIL / CRIF', detail: ar.ntc ? 'New-to-Credit - no active tradelines' : `CIBIL MSME Rank (CMR): ${ar.cmr}` },
  ]
}

interface Identity {
  id: string
  name: string
  owner: string
  sector: Sector
  category: MsmeCategory
  state: string
  city: string
  tagline: string
  seed: number
}

export function buildProfile(identity: Identity, ar: Archetype): MsmeProfile {
  const rng = makeRng(identity.seed)
  const months = buildMonths(rng, ar)
  const annual = months.slice(-12).reduce((a, b) => a + b.turnover, 0)
  const existingDebt = Math.round(ar.leverageRatio * annual)
  const existingEmi = existingDebt > 0 ? Math.round(existingDebt * 0.022) : 0
  return {
    ...identity,
    udyamRegistered: true,
    vintageMonths: ar.vintageMonths,
    ntc: ar.ntc,
    ntb: ar.ntb,
    cmr: ar.cmr,
    employees: ar.employees,
    epfoMonths: ar.epfoMonths,
    existingDebt,
    existingEmi,
    months,
    sources: makeSources(ar),
  }
}

// --------- Benchmarking dataset (labelled, reproducible) -------------------

function randomArchetype(rng: Rng): Archetype {
  const quality = rng.next() // latent creditworthiness 0..1
  const ntc = rng.bool(0.45)
  return {
    baseTurnover: rng.range(4, 40) * 1e5,
    growth: rng.normal(0.05 + quality * 0.15, 0.12),
    volatility: 0.35 - quality * 0.25 + rng.range(-0.05, 0.08),
    margin: 0.05 + quality * 0.12 + rng.range(-0.02, 0.02),
    capture: 0.6 + quality * 0.35,
    upiIntensity: rng.range(0.2, 0.65),
    runway: 0.4 + quality * 2.2 + rng.range(-0.2, 0.3),
    gstDiscipline: 0.5 + quality * 0.48,
    filingProb: 0.8 + quality * 0.2,
    bounceProp: Math.max(0, 0.3 - quality * 0.29 + rng.range(-0.03, 0.05)),
    leverageRatio: Math.max(0.02, 0.55 - quality * 0.45 + rng.range(-0.05, 0.1)),
    ntc,
    ntb: rng.bool(0.3),
    epfoMonths: rng.bool(0.5) ? rng.int(6, 36) : 0,
    employees: rng.int(2, 40),
    cmr: ntc ? undefined : Math.max(1, Math.round(1 + (1 - quality) * 9 + rng.range(-1, 1))),
    vintageMonths: rng.int(14, 96),
  }
}

/** Probability of 12-month default, decreasing in the health score. */
function pdFromScore(composite: number): number {
  const z = 0.12 * (44 - composite)
  return 0.82 * (1 / (1 + Math.exp(-z)))
}

export function generateDataset(seed = 20260713, n = 420): LabeledRecord[] {
  const rng = makeRng(seed)
  const records: LabeledRecord[] = []
  for (let i = 0; i < n; i++) {
    const ar = randomArchetype(rng)
    const months = buildMonths(rng, ar)
    const annual = months.slice(-12).reduce((a, b) => a + b.turnover, 0)
    const existingDebt = Math.round(ar.leverageRatio * annual)
    const mini = {
      months,
      existingDebt,
      existingEmi: existingDebt > 0 ? Math.round(existingDebt * 0.022) : 0,
      vintageMonths: ar.vintageMonths,
      epfoMonths: ar.epfoMonths,
      employees: ar.employees,
      ntc: ar.ntc,
      ntb: ar.ntb,
    } as MsmeProfile
    const composite = scoreFromFeatures(computeFeatures(mini)).composite
    const defaulted = rng.bool(pdFromScore(composite))
    // A bureau/document-only model: approves only thick-file firms with a good rank.
    const approvedTraditional = !ar.ntc && ar.cmr !== undefined && ar.cmr <= 4 && ar.leverageRatio < 0.5
    records.push({ composite, defaulted, ntc: ar.ntc, approvedTraditional })
  }
  return records
}
