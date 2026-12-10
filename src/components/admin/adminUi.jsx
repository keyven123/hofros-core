import { statusClass, statusLabel } from './adminFormat'

export function AdminHeading({ kicker = 'Platform', title, description, children }) {
  return (
    <header className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#a16207]">{kicker}</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-[#0b1020]">{title}</h1>
        {description ? <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p> : null}
      </div>
      {children}
    </header>
  )
}

export function AdminPanel({ children, className = '' }) {
  return (
    <section className={`min-w-0 overflow-hidden rounded-2xl border border-[#e8e4dc] bg-white shadow-[0_16px_40px_rgba(15,23,42,0.05)] ${className}`}>
      {children}
    </section>
  )
}

export function StatCard({ label, value, hint }) {
  return (
    <article className="rounded-2xl border border-[#e8e4dc] bg-white p-5 shadow-[0_16px_40px_rgba(15,23,42,0.05)]">
      <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">{label}</p>
      <p className="mt-3 font-serif text-4xl font-medium tracking-tight text-[#0b1020]">{value}</p>
      {hint ? <p className="mt-2 text-xs leading-5 text-slate-500">{hint}</p> : null}
    </article>
  )
}

export function AdminSearch({ value, onChange, placeholder }) {
  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className="h-10 w-full rounded-full border border-[#e8e4dc] bg-white px-4 text-sm text-slate-700 outline-none ring-[#c6a15b] placeholder:text-slate-400 focus:ring-2 sm:w-72"
    />
  )
}

export function Avatar({ name }) {
  const letter = (name || '?').trim().charAt(0).toUpperCase() || '?'
  return (
    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#0b1020] text-xs font-semibold text-[#e8c872]">
      {letter}
    </span>
  )
}

export function StatusPill({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize tracking-wide ${statusClass(status)}`}>
      {statusLabel(status)}
    </span>
  )
}

const HEAD = 'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400'
const CELL = 'px-4 py-3.5 align-middle text-slate-700'

export function TableHead({ children }) {
  return <th className={HEAD}>{children}</th>
}

export function TableCell({ children, className = '' }) {
  return <td className={`${CELL} ${className}`}>{children}</td>
}
