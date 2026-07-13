import { useMemo, useState } from 'react'
import { PERSONAS, getPersona } from '@/data/personas'
import { scoreMsme } from '@/lib/scoring'
import { assess } from '@/lib/decision'
import type { LoanRequest } from '@/data/types'
import { scoreColor } from '@/lib/theme'
import { cn } from '@/components/ui'
import ConnectScreen from '@/screens/ConnectScreen'
import HealthCardScreen from '@/screens/HealthCardScreen'
import DecisionScreen from '@/screens/DecisionScreen'
import SimulatorScreen from '@/screens/SimulatorScreen'
import AnalystScreen from '@/screens/AnalystScreen'
import BenchmarkScreen from '@/screens/BenchmarkScreen'
import { Link2, Activity, ScrollText, SlidersHorizontal, Bot, BarChart3, ChevronDown, Building2 } from 'lucide-react'

type Screen = 'connect' | 'health' | 'decision' | 'simulator' | 'analyst' | 'benchmark'

const NAV: { key: Screen; label: string; icon: any }[] = [
  { key: 'connect', label: 'Consent & Connect', icon: Link2 },
  { key: 'health', label: 'Health Card', icon: Activity },
  { key: 'decision', label: 'Credit Decision', icon: ScrollText },
  { key: 'simulator', label: 'What-if Simulator', icon: SlidersHorizontal },
  { key: 'analyst', label: 'AI Credit Analyst', icon: Bot },
  { key: 'benchmark', label: 'Benchmarking', icon: BarChart3 },
]

export default function App() {
  const [personaId, setPersonaId] = useState(PERSONAS[0].id)
  const [screen, setScreen] = useState<Screen>('health')
  const [loanReq, setLoanReq] = useState<LoanRequest>({ type: 'Working Capital', amount: 1_000_000, tenureMonths: 36 })

  const profile = getPersona(personaId)
  const score = useMemo(() => scoreMsme(profile), [personaId])
  const decision = useMemo(() => assess(score, profile, loanReq), [score, loanReq, personaId])
  const personaScores = useMemo(() => Object.fromEntries(PERSONAS.map((p) => [p.id, scoreMsme(p)])), [])

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 flex h-screen w-64 flex-col border-r border-white/8 bg-[#0c1120]/80 backdrop-blur">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-teal-500">
            <Activity size={18} className="text-white" />
          </div>
          <div>
            <div className="text-[15px] font-bold leading-none text-white">Udyam Sehat</div>
            <div className="mt-1 text-[10px] uppercase tracking-wider text-slate-500">Financial Health Card</div>
          </div>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {NAV.map((n) => {
            const active = screen === n.key
            return (
              <button
                key={n.key}
                onClick={() => setScreen(n.key)}
                className={cn(
                  'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  active ? 'bg-brand-500/15 text-white ring-1 ring-brand-400/30' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200',
                )}
              >
                <n.icon size={17} className={active ? 'text-brand-300' : ''} />
                {n.label}
              </button>
            )
          })}
        </nav>

        <div className="p-4">
          <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-500">Submission</div>
            <div className="mt-1 text-xs font-semibold text-slate-300">IDBI Innovate 2026</div>
            <div className="text-[11px] text-slate-500">Track 03 · Financial Health Score</div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="ml-64 flex-1">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-white/8 bg-[#0a0e1a]/80 px-6 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <Building2 size={18} className="text-slate-500" />
            <div className="relative">
              <select
                value={personaId}
                onChange={(e) => setPersonaId(e.target.value)}
                className="cursor-pointer appearance-none rounded-xl border border-white/10 bg-white/[0.03] py-2 pl-3 pr-9 text-sm font-semibold text-white focus:border-brand-400/50 focus:outline-none"
              >
                {PERSONAS.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#0c1120]">
                    {p.name} - {personaScores[p.id].grade}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
            <span className="hidden text-xs text-slate-500 md:inline">{profile.tagline}</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-slate-500">Score</span>
            <span
              className="rounded-lg px-2.5 py-1 text-sm font-bold tabular-nums"
              style={{ color: scoreColor(score.composite), background: `${scoreColor(score.composite)}1c`, border: `1px solid ${scoreColor(score.composite)}44` }}
            >
              {Math.round(score.composite)} · {score.grade}
            </span>
          </div>
        </header>

        <main className="mx-auto max-w-[1200px] px-6 py-6">
          {screen === 'connect' && <ConnectScreen profile={profile} />}
          {screen === 'health' && <HealthCardScreen profile={profile} score={score} />}
          {screen === 'decision' && (
            <DecisionScreen profile={profile} score={score} decision={decision} loanReq={loanReq} setLoanReq={setLoanReq} />
          )}
          {screen === 'simulator' && <SimulatorScreen profile={profile} score={score} />}
          {screen === 'analyst' && <AnalystScreen profile={profile} score={score} decision={decision} />}
          {screen === 'benchmark' && <BenchmarkScreen />}
        </main>
      </div>
    </div>
  )
}
