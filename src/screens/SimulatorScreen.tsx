import { useEffect, useState } from 'react'
import type { MsmeProfile, ScoreResult, Features } from '@/data/types'
import { scoreFromFeatures } from '@/lib/scoring'
import { Card, ScreenHeader, LabeledBar, Chip, Button } from '@/components/ui'
import { DimensionRadar } from '@/components/charts'
import { DIMENSION_COLOR, scoreColor, STATUS } from '@/lib/theme'
import { pct, round } from '@/lib/format'
import { RotateCcw, TrendingUp, ArrowRight } from 'lucide-react'

interface Lever {
  key: keyof Features
  label: string
  min: number
  max: number
  step: number
  fmt: (v: number) => string
  higherIsBetter: boolean
}

const LEVERS: Lever[] = [
  { key: 'gstOnTimeRate', label: 'GST filed on time', min: 0, max: 1, step: 0.05, fmt: (v) => pct(v), higherIsBetter: true },
  { key: 'bounces12m', label: 'Cheque/NACH bounces (12m)', min: 0, max: 8, step: 1, fmt: (v) => String(Math.round(v)), higherIsBetter: false },
  { key: 'monthsRunway', label: 'Cash runway', min: 0, max: 3, step: 0.1, fmt: (v) => `${round(v, 1)} mo`, higherIsBetter: true },
  { key: 'turnoverGrowthYoY', label: 'Turnover growth (YoY)', min: -0.15, max: 0.35, step: 0.01, fmt: (v) => pct(v), higherIsBetter: true },
  { key: 'leverage', label: 'Debt / annual turnover', min: 0, max: 0.6, step: 0.02, fmt: (v) => pct(v), higherIsBetter: false },
  { key: 'turnoverCV', label: 'Cash-flow volatility', min: 0.05, max: 0.6, step: 0.02, fmt: (v) => `±${pct(v)}`, higherIsBetter: false },
]

export default function SimulatorScreen({ profile, score }: { profile: MsmeProfile; score: ScoreResult }) {
  const base = score.features
  const [feat, setFeat] = useState<Features>(base)
  useEffect(() => setFeat(score.features), [profile.id]) // reset on persona switch

  const sim = scoreFromFeatures({ ...feat, bounceRate: feat.bounces12m / 12 })
  const delta = round(sim.composite - score.composite, 1)
  const simColor = scoreColor(sim.composite)

  return (
    <div>
      <ScreenHeader
        title="What-if Simulator"
        subtitle="Move the levers an MSME can actually control and watch the score respond live"
        right={
          <Button variant="ghost" onClick={() => setFeat(score.features)}>
            <RotateCcw size={14} /> Reset
          </Button>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-7" title="Improvement levers">
          <div className="space-y-5">
            {LEVERS.map((l) => {
              const val = feat[l.key] as number
              return (
                <div key={l.key}>
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">{l.label}</span>
                    <span className="tabular-nums font-semibold text-white">{l.fmt(val)}</span>
                  </div>
                  <input
                    type="range"
                    min={l.min}
                    max={l.max}
                    step={l.step}
                    value={val}
                    onChange={(e) => setFeat({ ...feat, [l.key]: +e.target.value })}
                    className="w-full accent-brand-500"
                  />
                </div>
              )
            })}
          </div>
        </Card>

        <div className="col-span-12 space-y-4 lg:col-span-5">
          <Card title="Projected score">
            <div className="flex items-center justify-center gap-5 py-2">
              <div className="text-center">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Current</div>
                <div className="text-3xl font-black tabular-nums" style={{ color: scoreColor(score.composite) }}>
                  {round(score.composite)}
                </div>
                <div className="text-xs text-slate-500">{score.grade}</div>
              </div>
              <ArrowRight className="text-slate-600" />
              <div className="text-center">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Projected</div>
                <div className="text-4xl font-black tabular-nums" style={{ color: simColor }}>
                  {round(sim.composite)}
                </div>
                <div className="text-xs" style={{ color: simColor }}>{sim.grade}</div>
              </div>
            </div>
            <div className="mt-2 flex justify-center">
              <Chip color={delta >= 0 ? STATUS.good : STATUS.bad} icon={<TrendingUp size={12} />}>
                {delta >= 0 ? '+' : ''}{delta} points · CMR {sim.cmrEquivalent}
              </Chip>
            </div>
          </Card>

          <Card title="Projected profile">
            <DimensionRadar score={sim} height={220} />
          </Card>
        </div>

        <Card className="col-span-12" title="Dimension impact">
          <div className="grid grid-cols-1 gap-x-8 gap-y-3.5 md:grid-cols-2">
            {sim.dimensions.map((d, i) => {
              const before = score.dimensions[i].score
              return (
                <LabeledBar
                  key={d.key}
                  label={d.label}
                  value={d.score}
                  color={DIMENSION_COLOR[d.key]}
                  right={`${Math.round(before)} → ${Math.round(d.score)}`}
                />
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
