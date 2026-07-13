import { useMemo } from 'react'
import { generateDataset } from '@/data/generate'
import { computeMetrics } from '@/lib/metrics'
import { Card, StatTile, ScreenHeader, Chip, LabeledBar } from '@/components/ui'
import { ScoreHistogram, RocCurve, CalibrationBars } from '@/components/charts'
import { STATUS } from '@/lib/theme'
import { round } from '@/lib/format'
import { Info, Target, Users, TrendingUp, ShieldCheck } from 'lucide-react'

export default function BenchmarkScreen() {
  const m = useMemo(() => computeMetrics(generateDataset()), [])

  return (
    <div>
      <ScreenHeader
        title="Model Performance & Benchmarking"
        subtitle={`Backtest on ${m.n} synthetic MSMEs with 12-month outcomes · reproducible (seeded)`}
        right={<Chip color={STATUS.good} icon={<ShieldCheck size={12} />}>Book default {round(m.defaultRate, 1)}%</Chip>}
      />

      {/* Headline discriminatory power */}
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatTile label="AUC-ROC" value={m.auc.toFixed(3)} sub="rank-order power" accent="#5b8def" icon={<Target size={13} />} />
        <StatTile label="Gini" value={m.gini.toFixed(3)} sub="2·AUC − 1" accent="#34d399" icon={<TrendingUp size={13} />} />
        <StatTile label="KS statistic" value={round(m.ks, 1)} sub={`max separation @ score ${m.ksScore}`} accent="#a78bfa" />
        <StatTile label="Approval uplift" value={`+${round(m.approvalUplift, 1)}pp`} sub="vs bureau-only model" accent={STATUS.warn} icon={<Users size={13} />} />
      </div>

      {/* The accuracy-trap framing */}
      <div className="mb-4 flex gap-3 rounded-2xl border border-brand-400/20 bg-brand-500/[0.07] px-5 py-4">
        <Info className="mt-0.5 shrink-0 text-brand-300" size={18} />
        <div className="text-[13px] leading-relaxed text-slate-300">
          <span className="font-semibold text-white">Why we don't report "accuracy".</span> At a {round(m.defaultRate, 1)}% default base rate, a model that predicts
          "nobody defaults" scores ~{round(100 - m.defaultRate, 0)}% accuracy while catching <span className="font-semibold text-rose-300">zero</span> defaulters.
          Bank risk teams therefore judge on <span className="font-semibold text-brand-200">AUC, Gini and KS</span> - which measure how well the score separates
          good borrowers from those who default. Ours cleanly separates the two populations below.
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 lg:col-span-7" title="Score distribution: repaid vs defaulted" subtitle="Good and bad borrowers occupy different score ranges">
          <ScoreHistogram metrics={m} />
        </Card>
        <Card className="col-span-12 lg:col-span-5" title="ROC curve" subtitle={`AUC = ${m.auc.toFixed(3)}`}>
          <RocCurve metrics={m} />
        </Card>

        <Card className="col-span-12 lg:col-span-7" title="Calibration - observed default rate by score band" subtitle="Monotonic: higher score ⇒ lower realised default">
          <CalibrationBars metrics={m} />
        </Card>

        {/* Inclusion impact */}
        <Card className="col-span-12 lg:col-span-5" title="Financial-inclusion impact" subtitle="Expanding the funnel safely">
          <div className="space-y-4">
            <LabeledBar label="Bureau/document-only model approvals" value={m.traditionalApprovalRate} color={STATUS.neutral} right={`${round(m.traditionalApprovalRate, 1)}%`} />
            <LabeledBar label="Udyam Sehat approvals" value={m.udyamApprovalRate} color={STATUS.good} right={`${round(m.udyamApprovalRate, 1)}%`} />
            <div className="grid grid-cols-2 gap-3 pt-1">
              <StatTile label="NTC firms scored" value={m.ntcScored} sub="0 rejected for thin file" accent="#5b8def" />
              <StatTile label="NTC approved" value={m.ntcApproved} sub="brought into credit" accent={STATUS.good} />
            </div>
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-500/[0.07] p-3">
              <div className="text-[11px] uppercase tracking-wider text-emerald-300">Safety of the expansion</div>
              <div className="mt-1 text-sm text-slate-200">
                Borrowers we approve that a bureau-only model rejects default just{' '}
                <span className="font-bold text-emerald-300">{round(m.incrementalDefaultRate, 1)}%</span> - we widen access
                <span className="font-semibold text-white"> without</span> importing risk.
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="mt-4 text-[11px] text-slate-600">
        Prototype figures on labelled synthetic data (deterministic seed). Production would validate on the bank's own out-of-time sample with PSI drift monitoring, champion-challenger, and model-risk governance per RBI norms.
      </div>
    </div>
  )
}
