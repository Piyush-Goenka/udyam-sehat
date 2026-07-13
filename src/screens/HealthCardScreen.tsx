import type { MsmeProfile, ScoreResult } from '@/data/types'
import { Card, ScoreDial, LabeledBar, Chip, StatTile, ScreenHeader } from '@/components/ui'
import { DimensionRadar, TurnoverTrend } from '@/components/charts'
import { DIMENSION_COLOR, STATUS, scoreColor } from '@/lib/theme'
import { inr, pct, round } from '@/lib/format'
import { TrendingUp, Wallet, CalendarClock, ShieldCheck, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react'

export default function HealthCardScreen({ profile, score }: { profile: MsmeProfile; score: ScoreResult }) {
  const f = score.features
  const color = scoreColor(score.composite)
  const strengths = score.reasons.filter((r) => r.type === 'strength')
  const risks = score.reasons.filter((r) => r.type === 'risk')

  return (
    <div>
      <ScreenHeader
        title="Financial Health Card"
        subtitle={`${profile.name} · ${profile.category} ${profile.sector} · ${profile.city}, ${profile.state}`}
        right={
          <div className="flex items-center gap-2">
            {profile.ntc && <Chip color={STATUS.warn}>New-to-Credit</Chip>}
            {profile.ntb && <Chip color={STATUS.warn}>New-to-Bank</Chip>}
            <Chip color={STATUS.good} icon={<ShieldCheck size={12} />}>
              {score.confidence}% data confidence
            </Chip>
          </div>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        {/* Score + key stats */}
        <Card className="col-span-12 lg:col-span-4" title="Udyam Sehat Score">
          <div className="flex flex-col items-center">
            <ScoreDial value={score.composite} grade={score.grade} band={score.riskBand} />
            <div className="mt-4 grid w-full grid-cols-2 gap-2 text-center">
              <div className="rounded-lg bg-white/[0.03] py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">On 300-900</div>
                <div className="text-lg font-bold tabular-nums" style={{ color }}>{score.score900}</div>
              </div>
              <div className="rounded-lg bg-white/[0.03] py-2">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">CMR-equivalent</div>
                <div className="text-lg font-bold tabular-nums" style={{ color }}>{score.cmrEquivalent} / 10</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Radar */}
        <Card className="col-span-12 lg:col-span-4" title="Six-dimension profile" subtitle="Each axis scored 0-100">
          <DimensionRadar score={score} />
        </Card>

        {/* Quick metrics */}
        <div className="col-span-12 grid grid-cols-2 gap-3 lg:col-span-4">
          <StatTile label="Annual turnover" value={inr(f.annualTurnover)} sub="GST-declared, last 12m" accent="#5b8def" icon={<TrendingUp size={13} />} />
          <StatTile label="Net cash flow" value={`${inr(f.netMonthlyCF)}/mo`} sub={`DSCR ${round(f.dscr, 1)}x`} accent={STATUS.good} icon={<Wallet size={13} />} />
          <StatTile label="Vintage" value={`${round(profile.vintageMonths / 12, 1)} yrs`} sub={`${profile.employees} employees`} accent="#a78bfa" icon={<CalendarClock size={13} />} />
          <StatTile label="Cash runway" value={`${round(f.monthsRunway, 1)} mo`} sub={`GST on-time ${pct(f.gstOnTimeRate)}`} accent={STATUS.warn} icon={<ShieldCheck size={13} />} />
        </div>

        {/* Dimension breakdown with EXACT contributions */}
        <Card
          className="col-span-12 lg:col-span-7"
          title="Why this score - exact dimension contributions"
          subtitle="Transparent additive model: contribution = weight × sub-score (sums to the composite)"
        >
          <div className="space-y-3.5">
            {score.dimensions.map((d) => (
              <LabeledBar
                key={d.key}
                label={
                  <span className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: DIMENSION_COLOR[d.key] }} />
                    {d.label}
                    <span className="text-slate-500">· wt {pct(d.weight)}</span>
                  </span>
                }
                value={d.score}
                color={DIMENSION_COLOR[d.key]}
                right={`${Math.round(d.score)} → +${round(d.contribution, 1)} pts`}
                sub={d.summary}
              />
            ))}
          </div>
          {/* Composite stacked bar */}
          <div className="mt-5 border-t border-white/8 pt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>Composite build-up</span>
              <span className="font-bold" style={{ color }}>{round(score.composite, 1)} / 100</span>
            </div>
            <div className="flex h-4 w-full gap-[2px] overflow-hidden rounded-full bg-white/5">
              {score.dimensions.map((d) => (
                <div
                  key={d.key}
                  title={`${d.label}: +${round(d.contribution, 1)}`}
                  style={{ width: `${d.contribution}%`, background: DIMENSION_COLOR[d.key] }}
                />
              ))}
            </div>
          </div>
        </Card>

        {/* Strengths / risks */}
        <Card className="col-span-12 lg:col-span-5" title="Reason codes" subtitle="Ranked plain-language drivers (RBI FREE-AI aligned)">
          <div className="space-y-4">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-400">
                <ArrowUpRight size={14} /> STRENGTHS
              </div>
              <div className="space-y-2">
                {strengths.length ? strengths.map((r, i) => (
                  <ReasonRow key={i} text={r.text} impact={r.impact} good />
                )) : <div className="text-xs text-slate-500">No strong positive drivers.</div>}
              </div>
            </div>
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-rose-400">
                <ArrowDownRight size={14} /> WATCH-ITEMS
              </div>
              <div className="space-y-2">
                {risks.length ? risks.map((r, i) => (
                  <ReasonRow key={i} text={r.text} impact={r.impact} />
                )) : <div className="text-xs text-slate-500">No material risk flags.</div>}
              </div>
            </div>
          </div>
        </Card>

        {/* Trend */}
        <Card className="col-span-12" title="GST turnover vs banking inflow" subtitle="Trailing 12 months - cash-flow lens (the 'ability to pay' signal)">
          <TurnoverTrend profile={profile} />
          <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-500">
            <Sparkles size={12} className="text-brand-300" />
            {pct(f.inflowCaptureRatio)} of declared turnover is captured in the bank/UPI account - a strong verifiability signal.
          </div>
        </Card>
      </div>
    </div>
  )
}

function ReasonRow({ text, impact, good }: { text: string; impact: number; good?: boolean }) {
  const color = good ? STATUS.strength : STATUS.risk
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-white/[0.02] px-3 py-2">
      <span className="text-[13px] text-slate-300">{text}</span>
      <span className="shrink-0 tabular-nums text-xs font-semibold" style={{ color }}>
        {impact > 0 ? '+' : ''}{impact}
      </span>
    </div>
  )
}
