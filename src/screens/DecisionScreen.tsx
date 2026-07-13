import type { MsmeProfile, ScoreResult, LoanRequest, LoanType, CreditDecision } from '@/data/types'
import { Card, Chip, Segmented, ScreenHeader, LabeledBar } from '@/components/ui'
import { decisionColor, STATUS } from '@/lib/theme'
import { inr, inrFull, pct, round } from '@/lib/format'
import { CheckCircle2, AlertTriangle, XCircle, Zap, IndianRupee, UserCheck } from 'lucide-react'

const TYPES: LoanType[] = ['Working Capital', 'Term Loan', 'Business Loan (Unsecured)', 'Equipment Finance']
const TENURES = [12, 24, 36, 48, 60]

export default function DecisionScreen({
  profile, score, decision, loanReq, setLoanReq,
}: {
  profile: MsmeProfile
  score: ScoreResult
  decision: CreditDecision
  loanReq: LoanRequest
  setLoanReq: (r: LoanRequest) => void
}) {
  const dc = decisionColor(decision.decision)
  const DIcon = decision.decision === 'Approve' ? CheckCircle2 : decision.decision === 'Refer' ? AlertTriangle : XCircle
  const maxAmount = 5_000_000

  return (
    <div>
      <ScreenHeader
        title="Near-real-time Credit Decision"
        subtitle={`${profile.name} · Grade ${score.grade} · score ${round(score.composite)}/100`}
        right={<Chip color={STATUS.good} icon={<Zap size={12} />}>Assessed in {decision.tatSeconds}s</Chip>}
      />

      <div className="grid grid-cols-12 gap-4">
        {/* Application */}
        <Card className="col-span-12 lg:col-span-5" title="Loan application">
          <div className="space-y-5">
            <div>
              <div className="mb-2 text-xs font-medium text-slate-400">Product</div>
              <Segmented
                value={loanReq.type}
                onChange={(t) => setLoanReq({ ...loanReq, type: t })}
                options={TYPES.map((t) => ({ value: t, label: t.replace(' (Unsecured)', '') }))}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-medium text-slate-400">Amount requested</span>
                <span className="text-base font-bold text-white tabular-nums">{inr(loanReq.amount)}</span>
              </div>
              <input
                type="range"
                min={100000}
                max={maxAmount}
                step={50000}
                value={loanReq.amount}
                onChange={(e) => setLoanReq({ ...loanReq, amount: +e.target.value })}
                className="w-full accent-brand-500"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-600">
                <span>₹1L</span><span>₹50L</span>
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-medium text-slate-400">Tenure (months)</div>
              <Segmented
                value={String(loanReq.tenureMonths)}
                onChange={(t) => setLoanReq({ ...loanReq, tenureMonths: +t })}
                options={TENURES.map((t) => ({ value: String(t), label: String(t) }))}
              />
            </div>

            <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3 text-xs text-slate-400">
              Decision engine blends the multidimensional health score (intent + ability to pay) with a cash-flow FOIR check and RBI-aligned policy caps. Borderline files route to a human.
            </div>
          </div>
        </Card>

        {/* Decision */}
        <div className="col-span-12 space-y-4 lg:col-span-7">
          <div className="rounded-2xl border p-5" style={{ borderColor: `${dc}55`, background: `${dc}12` }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <DIcon size={30} style={{ color: dc }} />
                <div>
                  <div className="text-2xl font-black" style={{ color: dc }}>{decision.decision}</div>
                  <div className="text-xs text-slate-400">
                    {decision.decision === 'Approve' ? 'Straight-through, subject to KYC' : decision.decision === 'Refer' ? 'Human-in-the-loop review' : 'Below risk appetite'}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] uppercase tracking-wider text-slate-500">Eligible amount</div>
                <div className="text-2xl font-black tabular-nums text-white">
                  {decision.eligibleAmount ? inr(decision.eligibleAmount) : '-'}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <Mini label="Indicative rate" value={`${decision.rateBand[0]}-${decision.rateBand[1]}%`} icon={<IndianRupee size={12} />} />
              <Mini label="Monthly EMI" value={decision.emi ? inr(decision.emi) : '-'} />
              <Mini label="Tenure" value={`${decision.tenureMonths} mo`} />
            </div>

            {decision.eligibleAmount > 0 && (
              <div className="mt-4">
                <LabeledBar
                  label="Affordability (FOIR)"
                  value={decision.affordabilityRatio * 100}
                  color={decision.affordabilityRatio <= 0.55 ? STATUS.good : STATUS.warn}
                  right={pct(decision.affordabilityRatio)}
                  sub={`Total EMI vs verified cash flow - ceiling 55%`}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Card title="Decision rationale">
              <ul className="space-y-2">
                {decision.reasons.map((r, i) => (
                  <li key={i} className="flex gap-2 text-[13px] text-slate-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: dc }} />
                    {r}
                  </li>
                ))}
              </ul>
            </Card>
            <Card title="Conditions / next steps" right={<UserCheck size={15} className="text-slate-500" />}>
              <ul className="space-y-2">
                {decision.conditions.map((c, i) => (
                  <li key={i} className="flex gap-2 text-[13px] text-slate-400">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-600" />
                    {c}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
          <div className="text-[11px] text-slate-600">Requested {inrFull(decision.requestedAmount)} · engine output is auditable and reproducible.</div>
        </div>
      </div>
    </div>
  )
}

function Mini({ label, value, icon }: { label: string; value: string; icon?: any }) {
  return (
    <div className="rounded-xl bg-black/20 p-3">
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-slate-500">{icon}{label}</div>
      <div className="mt-1 text-base font-bold tabular-nums text-white">{value}</div>
    </div>
  )
}
