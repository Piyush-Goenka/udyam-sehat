// Deterministic, seeded PRNG (mulberry32) so synthetic data and the benchmark
// metrics are 100% reproducible across reloads and machines.

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface Rng {
  next: () => number
  range: (min: number, max: number) => number
  int: (min: number, max: number) => number
  pick: <T>(arr: T[]) => T
  normal: (mean: number, sd: number) => number
  bool: (p: number) => boolean
}

export function makeRng(seed: number): Rng {
  const r = mulberry32(seed)
  return {
    next: r,
    range: (min, max) => min + (max - min) * r(),
    int: (min, max) => Math.floor(min + (max - min + 1) * r()),
    pick: (arr) => arr[Math.floor(r() * arr.length)],
    // Irwin-Hall approximation of a normal distribution
    normal: (m, sd) => {
      let s = 0
      for (let i = 0; i < 6; i++) s += r()
      return m + ((s - 3) / 3) * sd
    },
    bool: (p) => r() < p,
  }
}
