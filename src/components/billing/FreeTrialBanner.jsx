import { Link } from 'react-router-dom'

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function FreeTrialBanner({
  trial,
  estimate,
  currency = 'PHP',
  to = '/billing',
  showCta = true,
}) {
  if (!trial?.active) return null

  const days = Math.max(0, Number(trial.daysRemaining) || 0)
  const total = Math.max(1, Number(trial.totalDays) || 30)
  const elapsed = Math.min(total, total - days)
  const progress = Math.round((elapsed / total) * 100)
  const urgent = days <= 7

  const estimateLabel = (() => {
    const amount = Number(estimate?.total)
    if (!Number.isFinite(amount) || amount <= 0) return null
    try {
      return new Intl.NumberFormat(undefined, {
        style: 'currency',
        currency,
        maximumFractionDigits: 0,
      }).format(amount)
    } catch {
      return `${currency} ${Math.round(amount)}`
    }
  })()

  const daysLabel =
    days === 0 ? 'Ends today' : days === 1 ? '1 day left' : `${days} days left`

  return (
    <section
      className={`flex min-w-0 items-center gap-3 rounded-lg border px-3 py-2 ${
        urgent ? 'border-amber-200 bg-amber-50' : 'border-slate-200 bg-white'
      }`}
    >
      <span
        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
          urgent ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'
        }`}
      >
        Trial
      </span>
      <p className="min-w-0 flex-1 truncate text-sm font-semibold text-[#0f3f73]">
        {daysLabel}
        <span className="font-medium text-slate-500"> · ends {formatDate(trial.endsOn)}</span>
        {estimateLabel ? <span className="hidden font-medium text-slate-500 sm:inline"> · {estimateLabel}/mo after</span> : null}
      </p>
      <div className="hidden w-24 shrink-0 sm:block" title={`${elapsed} of ${total} days used`}>
        <div className="h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div
            className={`h-full rounded-full ${urgent ? 'bg-amber-500' : 'bg-[#2B5AED]'}`}
            style={{ width: `${Math.min(100, Math.max(elapsed === 0 ? 4 : 0, progress))}%` }}
          />
        </div>
      </div>
      {showCta ? (
        <Link to={to} className="shrink-0 text-xs font-bold text-[#2B5AED] hover:underline">
          Billing
        </Link>
      ) : null}
    </section>
  )
}

export default FreeTrialBanner
