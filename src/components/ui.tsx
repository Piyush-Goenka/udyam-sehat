import { useId, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { scoreColor, INK } from '@/lib/theme'

export function cn(...xs: (string | false | null | undefined)[]): string {
  return xs.filter(Boolean).join(' ')
}

// ---- Card / Panel ----------------------------------------------------------
export function Card({
  title,
  subtitle,
  right,
  children,
  className,
  pad = true,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  right?: ReactNode
  children?: ReactNode
  className?: string
  pad?: boolean
}) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-white/8 bg-white/[0.03] shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_10px_30px_-15px_rgba(0,0,0,0.6)] backdrop-blur-sm',
        className,
      )}
    >
      {(title || right) && (
        <div className="flex items-start justify-between gap-3 border-b border-white/8 px-5 py-3.5">
          <div>
            {title && <div className="text-[13px] font-semibold tracking-wide text-slate-200">{title}</div>}
            {subtitle && <div className="mt-0.5 text-xs text-slate-500">{subtitle}</div>}
          </div>
          {right}
        </div>
      )}
      <div className={cn(pad && 'p-5')}>{children}</div>
    </div>
  )
}

// ---- Chip ------------------------------------------------------------------
export function Chip({
  children,
  color = INK.muted,
  icon,
  soft = true,
}: {
  children: ReactNode
  color?: string
  icon?: ReactNode
  soft?: boolean
}) {
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold"
      style={{
        color,
        background: soft ? `${color}1f` : 'transparent',
        border: `1px solid ${color}3d`,
      }}
    >
      {icon}
      {children}
    </span>
  )
}

// ---- StatTile --------------------------------------------------------------
export function StatTile({
  label,
  value,
  sub,
  accent = INK.primary,
  icon,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  accent?: string
  icon?: ReactNode
}) {
  return (
    <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
      <div className="flex items-center gap-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {icon}
        {label}
      </div>
      <div className="mt-1.5 text-2xl font-bold tabular-nums" style={{ color: accent }}>
        {value}
      </div>
      {sub && <div className="mt-0.5 text-xs text-slate-500">{sub}</div>}
    </div>
  )
}

// ---- Segmented control -----------------------------------------------------
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: ReactNode }[]
  value: T
  onChange: (v: T) => void
}) {
  const groupId = useId()
  return (
    <div className="inline-flex rounded-xl border border-white/10 bg-black/20 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'relative rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
            value === o.value ? 'text-white' : 'text-slate-400 hover:text-slate-200',
          )}
        >
          {value === o.value && (
            <motion.span
              layoutId={`segmented-active-${groupId}`}
              className="absolute inset-0 rounded-lg bg-brand-500/25 ring-1 ring-brand-400/40"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
          <span className="relative z-10">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

// ---- Button ----------------------------------------------------------------
export function Button({
  children,
  onClick,
  variant = 'primary',
  className,
  disabled,
}: {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'subtle'
  className?: string
  disabled?: boolean
}) {
  const styles = {
    primary: 'bg-brand-500 text-white hover:bg-brand-400 shadow-lg shadow-brand-500/20',
    ghost: 'border border-white/12 text-slate-200 hover:bg-white/5',
    subtle: 'bg-white/5 text-slate-200 hover:bg-white/10',
  }[variant]
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all disabled:opacity-40',
        styles,
        className,
      )}
    >
      {children}
    </button>
  )
}

// ---- ScoreDial (hero radial gauge) -----------------------------------------
export function ScoreDial({
  value,
  grade,
  band,
  size = 200,
  label = 'Health Score',
}: {
  value: number
  grade: string
  band?: string
  size?: number
  label?: string
}) {
  const stroke = size * 0.09
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const frac = Math.max(0, Math.min(1, value / 100))
  const color = scoreColor(value)
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - frac) }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          style={{ filter: `drop-shadow(0 0 6px ${color}66)` }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">{label}</div>
        <div className="text-5xl font-black tabular-nums leading-none" style={{ color }}>
          {Math.round(value)}
        </div>
        <div className="mt-1 flex items-center gap-2">
          <span
            className="rounded-md px-2 py-0.5 text-sm font-bold"
            style={{ color, background: `${color}22`, border: `1px solid ${color}55` }}
          >
            {grade}
          </span>
          {band && <span className="text-xs text-slate-400">{band}</span>}
        </div>
      </div>
    </div>
  )
}

// ---- LabeledBar (horizontal 0..100) ----------------------------------------
export function LabeledBar({
  label,
  value,
  color,
  right,
  sub,
}: {
  label: ReactNode
  value: number
  color: string
  right?: ReactNode
  sub?: ReactNode
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-300">{label}</span>
        <span className="tabular-nums font-semibold" style={{ color }}>
          {right ?? Math.round(value)}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/6">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      {sub && <div className="mt-1 text-[11px] text-slate-500">{sub}</div>}
    </div>
  )
}

// ---- Section heading -------------------------------------------------------
export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}
