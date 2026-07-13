import type { MsmeProfile, SourceKey } from '@/data/types'
import { motion } from 'framer-motion'
import { Card, Chip, ScreenHeader } from '@/components/ui'
import { STATUS, INK } from '@/lib/theme'
import { round } from '@/lib/format'
import {
  FileText, Landmark, Smartphone, Users, BadgeCheck, Gauge,
  ShieldCheck, CheckCircle2, XCircle, Lock, Fingerprint,
} from 'lucide-react'

const ICON: Record<SourceKey, any> = {
  gst: FileText,
  aa_bank: Landmark,
  upi: Smartphone,
  epfo: Users,
  udyam: BadgeCheck,
  bureau: Gauge,
}

export default function ConnectScreen({ profile }: { profile: MsmeProfile }) {
  const connected = profile.sources.filter((s) => s.connected).length
  return (
    <div>
      <ScreenHeader
        title="Consent & Connect"
        subtitle="Consent-driven alternate-data pull via ULI + Account Aggregator (DEPA framework)"
        right={<Chip color={STATUS.good} icon={<ShieldCheck size={12} />}>{connected}/6 sources linked</Chip>}
      />

      {/* Consent banner */}
      <div className="mb-4 flex flex-wrap items-center gap-4 rounded-2xl border border-brand-400/25 bg-brand-500/10 px-5 py-4">
        <Fingerprint className="text-brand-300" size={26} />
        <div className="flex-1">
          <div className="text-sm font-semibold text-white">Borrower consent captured</div>
          <div className="text-xs text-slate-400">
            {profile.owner} authorised a one-time, revocable data pull. No credentials are shared - data flows blind through the Account Aggregator.
          </div>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          <span className="flex items-center gap-1"><Lock size={12} /> Encrypted</span>
          <span className="flex items-center gap-1"><ShieldCheck size={12} /> DPDP-compliant</span>
          <span className="flex items-center gap-1"><CheckCircle2 size={12} /> Purpose-bound</span>
        </div>
      </div>

      {/* Firm overview */}
      <Card className="mb-4" title="Enterprise identity" subtitle={profile.tagline}>
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 md:grid-cols-4">
          <Field label="Proprietor / Signatory" value={profile.owner} />
          <Field label="Constitution" value={`${profile.category} Enterprise`} />
          <Field label="Sector" value={profile.sector} />
          <Field label="Location" value={`${profile.city}, ${profile.state}`} />
          <Field label="Udyam vintage" value={`${round(profile.vintageMonths / 12, 1)} years`} />
          <Field label="Workforce" value={`${profile.employees} employees`} />
          <Field label="Existing debt" value={profile.existingDebt ? `₹${(profile.existingDebt / 1e5).toFixed(1)}L` : 'None'} />
          <Field
            label="Bureau status"
            value={profile.ntc ? 'New-to-Credit' : `CMR ${profile.cmr}`}
            accent={profile.ntc ? STATUS.warn : STATUS.good}
          />
        </div>
      </Card>

      {/* Source grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {profile.sources.map((s, i) => {
          const Icon = ICON[s.key]
          return (
            <motion.div
              key={s.key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.09, duration: 0.4 }}
            >
              <div
                className="rounded-2xl border p-4"
                style={{
                  borderColor: s.connected ? `${STATUS.good}44` : `${INK.border}`,
                  background: s.connected ? `${STATUS.good}0d` : 'rgba(255,255,255,0.02)',
                }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="grid h-9 w-9 place-items-center rounded-xl"
                      style={{ background: s.connected ? `${STATUS.good}1f` : 'rgba(255,255,255,0.05)' }}
                    >
                      <Icon size={17} style={{ color: s.connected ? STATUS.good : INK.muted }} />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-100">{s.label}</div>
                      <div className="text-[11px] text-slate-500">via {s.via}</div>
                    </div>
                  </div>
                  {s.connected ? (
                    <CheckCircle2 size={18} style={{ color: STATUS.good }} />
                  ) : (
                    <XCircle size={18} style={{ color: INK.muted }} />
                  )}
                </div>
                <div className="mt-3 text-xs text-slate-400">{s.detail}</div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
        <ShieldCheck size={13} className="text-emerald-400" />
        Integrates with ULI (12 loan journeys, 136+ data services), the Account Aggregator network (GSTN live as FIP), and OCEN for downstream origination.
      </div>
    </div>
  )
}

function Field({ label, value, accent = INK.primary }: { label: string; value: string; accent?: string }) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-0.5 text-sm font-semibold" style={{ color: accent }}>{value}</div>
    </div>
  )
}
