import type { MsmeProfile } from './types'
import { buildProfile, type Archetype } from './generate'

// Six hand-tuned MSME personas spanning the risk spectrum, including the
// flagship "credit-invisible but creditworthy" NTC case and a risk-catch case.

interface Spec {
  id: string
  name: string
  owner: string
  sector: MsmeProfile['sector']
  category: MsmeProfile['category']
  state: string
  city: string
  tagline: string
  seed: number
  ar: Archetype
}

const SPECS: Spec[] = [
  {
    id: 'sharma-handlooms',
    name: 'Sharma Handlooms',
    owner: 'Meena Sharma',
    sector: 'Textiles',
    category: 'Micro',
    state: 'Gujarat',
    city: 'Surat',
    tagline: 'Credit-invisible weaver co-op - strong GST & UPI, no bureau file',
    seed: 101,
    ar: {
      baseTurnover: 9_00_000, growth: 0.16, volatility: 0.1, margin: 0.12, capture: 0.92,
      upiIntensity: 0.55, runway: 1.8, gstDiscipline: 0.92, filingProb: 1.0, bounceProp: 0.03,
      leverageRatio: 0.15, ntc: true, ntb: false, epfoMonths: 0, employees: 6, vintageMonths: 40,
    },
  },
  {
    id: 'annapurna-foods',
    name: 'Annapurna Foods Pvt Ltd',
    owner: 'Rohan Kulkarni',
    sector: 'Food & Beverage',
    category: 'Small',
    state: 'Maharashtra',
    city: 'Pune',
    tagline: 'Established, fast-growing food processor - textbook A+ profile',
    seed: 202,
    ar: {
      baseTurnover: 22_00_000, growth: 0.22, volatility: 0.08, margin: 0.14, capture: 0.9,
      upiIntensity: 0.35, runway: 2.2, gstDiscipline: 0.98, filingProb: 1.0, bounceProp: 0.0,
      leverageRatio: 0.2, ntc: false, ntb: false, cmr: 3, epfoMonths: 30, employees: 22, vintageMonths: 78,
    },
  },
  {
    id: 'kisan-dairy',
    name: 'Kisan Dairy Collective',
    owner: 'Sunita Patil',
    sector: 'Agri & Allied',
    category: 'Small',
    state: 'Maharashtra',
    city: 'Nashik',
    tagline: 'Seasonal dairy FPO - volatile cash flows, decent discipline',
    seed: 303,
    ar: {
      baseTurnover: 14_00_000, growth: 0.06, volatility: 0.42, margin: 0.09, capture: 0.85,
      upiIntensity: 0.6, runway: 1.0, gstDiscipline: 0.83, filingProb: 0.95, bounceProp: 0.08,
      leverageRatio: 0.35, ntc: false, ntb: false, cmr: 6, epfoMonths: 12, employees: 14, vintageMonths: 54,
    },
  },
  {
    id: 'metrobuild-traders',
    name: 'MetroBuild Traders',
    owner: 'Vikram Anand',
    sector: 'Trading',
    category: 'Small',
    state: 'Delhi',
    city: 'New Delhi',
    tagline: 'Declining hardware trader - bounces & high leverage (risk-catch case)',
    seed: 404,
    ar: {
      baseTurnover: 30_00_000, growth: -0.14, volatility: 0.3, margin: 0.05, capture: 0.7,
      upiIntensity: 0.2, runway: 0.5, gstDiscipline: 0.6, filingProb: 0.8, bounceProp: 0.3,
      leverageRatio: 0.55, ntc: false, ntb: false, cmr: 8, epfoMonths: 8, employees: 18, vintageMonths: 60,
    },
  },
  {
    id: 'techserve',
    name: 'TechServe Solutions LLP',
    owner: 'Aditya Rao',
    sector: 'Services',
    category: 'Small',
    state: 'Karnataka',
    city: 'Bengaluru',
    tagline: 'New-to-Bank IT services firm - strong EPFO payroll signal',
    seed: 505,
    ar: {
      baseTurnover: 18_00_000, growth: 0.28, volatility: 0.12, margin: 0.18, capture: 0.95,
      upiIntensity: 0.25, runway: 2.5, gstDiscipline: 0.95, filingProb: 1.0, bounceProp: 0.02,
      leverageRatio: 0.1, ntc: false, ntb: true, cmr: 4, epfoMonths: 20, employees: 15, vintageMonths: 28,
    },
  },
  {
    id: 'gupta-auto',
    name: 'Gupta Auto Spares',
    owner: 'Harish Gupta',
    sector: 'Auto Components',
    category: 'Micro',
    state: 'Punjab',
    city: 'Ludhiana',
    tagline: 'Flat-growth spares dealer - borderline profile (Refer case)',
    seed: 606,
    ar: {
      baseTurnover: 11_00_000, growth: 0.03, volatility: 0.22, margin: 0.08, capture: 0.8,
      upiIntensity: 0.4, runway: 0.9, gstDiscipline: 0.78, filingProb: 0.9, bounceProp: 0.12,
      leverageRatio: 0.4, ntc: false, ntb: false, cmr: 6, epfoMonths: 0, employees: 5, vintageMonths: 44,
    },
  },
]

export const PERSONAS: MsmeProfile[] = SPECS.map(({ ar, ...identity }) => buildProfile(identity, ar))

export function getPersona(id: string): MsmeProfile {
  return PERSONAS.find((p) => p.id === id) ?? PERSONAS[0]
}
