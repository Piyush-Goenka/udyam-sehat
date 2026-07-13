import { PERSONAS } from '@/data/personas'
import { scoreMsme } from '@/lib/scoring'
import { assess } from '@/lib/decision'
import { generateDataset } from '@/data/generate'
import { computeMetrics } from '@/lib/metrics'

console.log('=== PERSONAS ===')
for (const p of PERSONAS) {
  const s = scoreMsme(p)
  const d = assess(s, p, { type: 'Working Capital', amount: 2_000_000, tenureMonths: 36 })
  const dims = s.dimensions.map((x) => `${x.short.slice(0, 4)}:${Math.round(x.score)}`).join(' ')
  console.log(
    `${p.name.padEnd(26)} comp=${s.composite.toFixed(1).padStart(5)} ${s.grade.padEnd(2)} cmr=${s.cmrEquivalent} conf=${s.confidence}% | ${dims} | ${d.decision} elig=₹${(d.eligibleAmount / 1e5).toFixed(1)}L`,
  )
}

console.log('\n=== BENCHMARK ===')
const ds = generateDataset()
const m = computeMetrics(ds)
console.log(`n=${m.n}  defaultRate=${m.defaultRate.toFixed(1)}%`)
console.log(`AUC=${m.auc.toFixed(3)}  Gini=${m.gini.toFixed(3)}  KS=${m.ks.toFixed(1)} @score<${m.ksScore}`)
console.log(
  `traditionalApproval=${m.traditionalApprovalRate.toFixed(1)}%  udyamApproval=${m.udyamApprovalRate.toFixed(1)}%  uplift=+${m.approvalUplift.toFixed(1)}pp`,
)
console.log(
  `NTC scored=${m.ntcScored}  NTC approved=${m.ntcApproved}  incrementalDefaultRate=${m.incrementalDefaultRate.toFixed(1)}%`,
)
console.log('\ncalibration (band -> default%):')
console.log(m.calibration.filter((c) => c.count > 0).map((c) => `${c.band}:${c.defaultRate.toFixed(0)}%(n${c.count})`).join('  '))
