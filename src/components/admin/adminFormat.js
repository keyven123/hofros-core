export function statusClass(status) {
  switch (status) {
    case 'active':
    case 'assigned':
    case 'accepted':
    case 'checked_in':
      return 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100'
    case 'pending':
    case 'interested':
      return 'bg-amber-50 text-amber-800 ring-1 ring-amber-100'
    case 'contacted':
      return 'bg-sky-50 text-sky-800 ring-1 ring-sky-100'
    case 'onboarded':
      return 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100'
    case 'target':
      return 'bg-[#f8f1de] text-[#8a5a12] ring-1 ring-[#ead7a4]'
    case 'cancelled':
    case 'inactive':
    case 'passed':
      return 'bg-slate-100 text-slate-600 ring-1 ring-slate-200'
    case 'suspended':
      return 'bg-rose-50 text-rose-800 ring-1 ring-rose-100'
    case 'checked_out':
      return 'bg-sky-50 text-sky-800 ring-1 ring-sky-100'
    default:
      return 'bg-[#f8f1de] text-[#8a5a12] ring-1 ring-[#ead7a4]'
  }
}

export function statusLabel(status) {
  if (!status) return '—'
  return String(status).replace(/_/g, ' ')
}

export function matchesQuery(query, values) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return true
  const haystack = values.filter(Boolean).join(' ').toLowerCase()
  return words.every((word) => haystack.includes(word))
}

export function formatMoney(amount, currency = 'PHP') {
  const value = Number(amount)
  if (!Number.isFinite(value)) return '—'
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: currency || 'PHP',
      maximumFractionDigits: 0,
    }).format(value)
  } catch {
    return `${currency || ''} ${Math.round(value)}`
  }
}
