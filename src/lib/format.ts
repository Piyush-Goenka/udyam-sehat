// Formatting + small numeric helpers (India-first: lakh/crore, en-IN grouping)

export function inr(n: number): string {
  if (n == null || isNaN(n)) return '₹0'
  const abs = Math.abs(n)
  const sign = n < 0 ? '-' : ''
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`
  return `${sign}₹${Math.round(abs)}`
}

export function inrFull(n: number): string {
  return '₹' + Math.round(n).toLocaleString('en-IN')
}

export function pct(n: number, digits = 0): string {
  return `${(n * 100).toFixed(digits)}%`
}

export function clamp(n: number, lo = 0, hi = 100): number {
  return Math.max(lo, Math.min(hi, n))
}

export function mean(xs: number[]): number {
  if (!xs.length) return 0
  return xs.reduce((a, b) => a + b, 0) / xs.length
}

export function std(xs: number[]): number {
  if (xs.length < 2) return 0
  const m = mean(xs)
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)))
}

/** Linear ramp: returns 0..100 as x moves from `at0` to `at100`. Supports reversed (at0 > at100). */
export function ramp(x: number, at0: number, at100: number): number {
  if (at100 === at0) return 50
  return clamp(((x - at0) / (at100 - at0)) * 100, 0, 100)
}

export function round(n: number, d = 0): number {
  const f = 10 ** d
  return Math.round(n * f) / f
}
