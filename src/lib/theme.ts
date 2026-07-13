import type { DimensionKey, Grade } from '@/data/types'

// Categorical palette for the six score dimensions - validated CVD-safe
// (Okabe-Ito derived, worst adjacent ΔE 21). Always shown WITH direct labels
// / legend as secondary encoding. Fixed order, never cycled.
export const DIMENSION_COLOR: Record<DimensionKey, string> = {
  stability: '#3f9bd4',
  liquidity: '#cf8f06',
  banking: '#009e73',
  compliance: '#d98cb8',
  solvency: '#d55e00',
  growth: '#0072b2',
}

// Reserved status colors (never reused as a categorical series).
export const STATUS = {
  good: '#10b981',
  warn: '#f59e0b',
  serious: '#f97316',
  bad: '#ef4444',
  strength: '#34d399',
  risk: '#fb7185',
  neutral: '#64748b',
}

export const GRADE_COLOR: Record<Grade, string> = {
  'A+': '#10b981',
  A: '#34d399',
  B: '#f59e0b',
  C: '#f97316',
  D: '#ef4444',
}

// Chart / text ink tokens (text wears these, never a series color).
export const INK = {
  primary: '#e8edf7',
  secondary: '#aab6cc',
  muted: '#6b7690',
  grid: '#22304d',
  surface: '#141b2d',
  surfaceAlt: '#1a2440',
  border: '#243154',
}

export function decisionColor(d: 'Approve' | 'Refer' | 'Decline'): string {
  return d === 'Approve' ? STATUS.good : d === 'Refer' ? STATUS.warn : STATUS.bad
}

export function scoreColor(v: number): string {
  if (v >= 80) return GRADE_COLOR['A+']
  if (v >= 70) return GRADE_COLOR.A
  if (v >= 60) return GRADE_COLOR.B
  if (v >= 50) return GRADE_COLOR.C
  return GRADE_COLOR.D
}
