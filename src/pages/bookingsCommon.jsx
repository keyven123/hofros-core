export function DetailRow({ label, value, inGrid = false, className = '' }) {
  const base =
    'flex flex-col gap-0.5 border-b border-slate-100 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4'
  const padding = inGrid ? 'py-2.5' : 'py-3 last:border-0'

  return (
    <div className={`${base} ${padding} ${className}`.trim()}>
      <span className="shrink-0 text-xs font-bold uppercase tracking-wide text-slate-500">{label}</span>
      <span className="min-w-0 text-sm font-semibold text-slate-900 sm:text-right">{value}</span>
    </div>
  )
}
