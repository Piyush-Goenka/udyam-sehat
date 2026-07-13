import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  AreaChart, Area, LineChart, Line, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine,
} from 'recharts'
import type { ScoreResult, MsmeProfile } from '@/data/types'
import type { MetricsResult } from '@/lib/metrics'
import { INK, STATUS, scoreColor } from '@/lib/theme'
import { inr } from '@/lib/format'

const axisTick = { fill: INK.muted, fontSize: 11 }

function Tip({ active, payload, label, unit = '', fmt }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-lg border border-white/10 bg-[#0d1424]/95 px-3 py-2 text-xs shadow-xl backdrop-blur">
      {label != null && <div className="mb-1 font-semibold text-slate-200">{label}</div>}
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-slate-400">{p.name}:</span>
          <span className="font-semibold tabular-nums text-slate-100">{fmt ? fmt(p.value) : `${p.value}${unit}`}</span>
        </div>
      ))}
    </div>
  )
}

export function DimensionRadar({ score, height = 260 }: { score: ScoreResult; height?: number }) {
  const color = scoreColor(score.composite)
  const data = score.dimensions.map((d) => ({ dim: d.short, score: Math.round(d.score) }))
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke={INK.grid} />
        <PolarAngleAxis dataKey="dim" tick={{ fill: INK.secondary, fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar name="Score" dataKey="score" stroke={color} fill={color} fillOpacity={0.28} strokeWidth={2} />
        <Tooltip content={<Tip unit="/100" />} />
      </RadarChart>
    </ResponsiveContainer>
  )
}

export function TurnoverTrend({ profile, height = 200 }: { profile: MsmeProfile; height?: number }) {
  const data = profile.months.slice(-12).map((m) => ({
    month: m.month,
    turnover: m.turnover,
    inflow: m.bankInflow + m.upiInflow,
  }))
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gTurn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#5b8def" stopOpacity={0.5} />
            <stop offset="100%" stopColor="#5b8def" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={INK.grid} vertical={false} />
        <XAxis dataKey="month" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} tickFormatter={(v) => inr(v)} width={56} />
        <Tooltip content={<Tip fmt={(v: number) => inr(v)} />} />
        <Area type="monotone" dataKey="turnover" name="GST Turnover" stroke="#5b8def" strokeWidth={2} fill="url(#gTurn)" />
        <Line type="monotone" dataKey="inflow" name="Bank+UPI Inflow" stroke={STATUS.strength} strokeWidth={2} dot={false} />
        <Legend wrapperStyle={{ fontSize: 11, color: INK.secondary }} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function ScoreHistogram({ metrics, height = 240 }: { metrics: MetricsResult; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={metrics.histogram} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke={INK.grid} vertical={false} />
        <XAxis dataKey="bin" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} unit="%" width={36} />
        <Tooltip content={<Tip fmt={(v: number) => `${v.toFixed(1)}%`} />} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="good" name="Repaid (good)" fill={STATUS.good} radius={[3, 3, 0, 0]} />
        <Bar dataKey="bad" name="Defaulted" fill={STATUS.bad} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function RocCurve({ metrics, height = 240 }: { metrics: MetricsResult; height?: number }) {
  const data = metrics.roc.map((p) => ({ fpr: +(p.fpr * 100).toFixed(1), tpr: +(p.tpr * 100).toFixed(1), diag: +(p.fpr * 100).toFixed(1) }))
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={INK.grid} />
        <XAxis dataKey="fpr" type="number" domain={[0, 100]} tick={axisTick} axisLine={false} tickLine={false} unit="%" label={{ value: 'False positive rate', position: 'insideBottom', offset: -2, fill: INK.muted, fontSize: 10 }} />
        <YAxis type="number" domain={[0, 100]} tick={axisTick} axisLine={false} tickLine={false} unit="%" width={40} />
        <Tooltip content={<Tip fmt={(v: number) => `${v}%`} />} />
        <Line type="monotone" dataKey="tpr" name="Udyam Sehat model" data={data} stroke="#5b8def" strokeWidth={2.5} dot={false} />
        <Line type="linear" dataKey="diag" name="Random" stroke={INK.muted} strokeWidth={1} strokeDasharray="4 4" dot={false} />
        <Legend wrapperStyle={{ fontSize: 11 }} />
      </LineChart>
    </ResponsiveContainer>
  )
}

export function CalibrationBars({ metrics, height = 240 }: { metrics: MetricsResult; height?: number }) {
  const data = metrics.calibration.filter((c) => c.count > 0)
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={INK.grid} vertical={false} />
        <XAxis dataKey="band" tick={axisTick} axisLine={false} tickLine={false} />
        <YAxis tick={axisTick} axisLine={false} tickLine={false} unit="%" width={36} />
        <Tooltip content={<Tip fmt={(v: number) => `${v.toFixed(1)}% default`} />} />
        <Bar dataKey="defaultRate" name="Observed 12-mo default rate" radius={[3, 3, 0, 0]}>
          {data.map((c, i) => (
            <Cell key={i} fill={c.defaultRate > 25 ? STATUS.bad : c.defaultRate > 10 ? STATUS.warn : STATUS.good} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
