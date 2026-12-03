import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { apiFetch } from '../../utils/api'
import { isModuleEnabled } from '../../utils/merchantModules'

export const MERCHANT_NAV = [
  { label: 'Home', to: '/dashboard', icon: 'home', end: true, featureKey: 'dashboard' },
  { label: 'Calendar', to: '/calendar', icon: 'calendar', featureKey: 'calendar' },
  { label: 'Bookings', to: '/bookings', icon: 'bookings', featureKey: 'bookings' },
  { label: 'Discount', to: '/discount', icon: 'discount', featureKey: 'discount' },
  { label: 'Messages', to: '/messages', icon: 'messages', featureKey: 'messages' },
  { label: 'Customers', to: '/customers', icon: 'customers', featureKey: 'customers' },
  { label: 'Analytics', to: '/analytics', icon: 'analytics', featureKey: 'analytics' },
  { label: 'Booking Portals', to: '/bookingportals', icon: 'portals', featureKey: 'portals' },
  { label: 'Configuration', to: '/configuration', icon: 'configuration', featureKey: 'configuration' },
  { label: 'Payment Gateway', to: '/payment-gateways', icon: 'paymentGateway', featureKey: 'payment_gateway' },
  { label: 'Billing', to: '/billing', icon: 'billing', featureKey: 'billing' },
  { label: 'Advanced', to: '/advance', icon: 'advanced', featureKey: 'advanced' },
]

function SideMenuIcon({ type }) {
  const common = 'h-[18px] w-[18px] shrink-0 stroke-[1.75] text-current'
  const stroke = { strokeLinecap: 'round', strokeLinejoin: 'round' }

  if (type === 'home') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M3 10.5 12 4l9 6.5" />
        <path d="M5.5 9.5V20a1 1 0 0 0 1 1h4v-7h5v7h4a1 1 0 0 0 1-1V9.5" />
      </svg>
    )
  }

  if (type === 'calendar') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </svg>
    )
  }

  if (type === 'bookings') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    )
  }

  if (type === 'discount') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M20.59 13.41 11 23l-2.29-2.29a1 1 0 0 0-.71-.29H4a1 1 0 0 1-1-1v-4a1 1 0 0 1 .29-.71L12.88 5.12a2 2 0 0 1 2.83 0l4.88 4.88a2 2 0 0 1 0 2.83z" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m9 15 6-6" />
      </svg>
    )
  }

  if (type === 'messages') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    )
  }

  if (type === 'customers') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    )
  }

  if (type === 'analytics') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M3 3v18h18" />
        <path d="M18 17V9" />
        <path d="M13 17V5" />
        <path d="M8 17v-3" />
      </svg>
    )
  }

  if (type === 'portals') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 3.5c2.8 2.5 4.3 5.8 4.3 8.5s-1.5 6-4.3 8.5" />
        <path d="M12 3.5c-2.8 2.5-4.3 5.8-4.3 8.5s1.5 6 4.3 8.5" />
      </svg>
    )
  }

  if (type === 'configuration') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
        <circle cx="12" cy="12" r="3" />
      </svg>
    )
  }

  if (type === 'paymentGateway') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
        <path d="M6 15h2" />
        <path d="M12 15h4" />
        <path d="M17.5 7.5 19 9l2-2.5" />
      </svg>
    )
  }

  if (type === 'billing') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18" />
        <path d="M7 15h5" />
      </svg>
    )
  }

  if (type === 'advanced') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
      </svg>
    )
  }

  if (type === 'help') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={common} aria-hidden="true" {...stroke}>
        <circle cx="12" cy="12" r="10" />
        <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
        <path d="M12 17h.01" />
      </svg>
    )
  }

  return null
}

const navLinkClass = ({ isActive }) =>
  `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
    isActive
      ? 'bg-[#E8F0FE] font-semibold text-[#2B5AED]'
      : 'font-medium text-slate-600 hover:bg-white/80 hover:text-slate-900'
  }`

function MerchantSideNav() {
  const location = useLocation()
  const [guide, setGuide] = useState(null)
  const [features, setFeatures] = useState(null)

  const loadGuide = useCallback(() => {
    apiFetch('/v1/getting-started')
      .then((data) => setGuide(data))
      .catch(() => setGuide(null))
  }, [])

  const loadModules = useCallback(() => {
    apiFetch('/v1/subscription')
      .then((data) => setFeatures(Array.isArray(data?.features) ? data.features : []))
      .catch(() => setFeatures([]))
  }, [])

  useEffect(() => {
    loadGuide()
  }, [loadGuide, location.pathname, location.search])

  useEffect(() => {
    loadModules()
  }, [loadModules, location.pathname])

  useEffect(() => {
    function onGuideUpdate(event) {
      if (event?.detail) {
        setGuide(event.detail)
      } else {
        loadGuide()
      }
    }
    function onModulesUpdate(event) {
      if (Array.isArray(event?.detail)) {
        setFeatures(event.detail)
      } else {
        loadModules()
      }
    }
    function onFocus() {
      loadGuide()
      loadModules()
    }
    window.addEventListener('hofros-getting-started', onGuideUpdate)
    window.addEventListener('hofros-modules', onModulesUpdate)
    window.addEventListener('focus', onFocus)
    return () => {
      window.removeEventListener('hofros-getting-started', onGuideUpdate)
      window.removeEventListener('hofros-modules', onModulesUpdate)
      window.removeEventListener('focus', onFocus)
    }
  }, [loadGuide, loadModules])

  const visibleNav = useMemo(() => {
    if (!Array.isArray(features)) return MERCHANT_NAV
    return MERCHANT_NAV.filter((item) => isModuleEnabled(features, item.featureKey))
  }, [features])

  const lockedNav = useMemo(() => {
    if (!Array.isArray(features)) return []
    return MERCHANT_NAV.filter((item) => !isModuleEnabled(features, item.featureKey))
  }, [features])

  const showChecklist = Boolean(guide?.dismissed) && !guide?.completed
  const steps = Array.isArray(guide?.steps) ? guide.steps : []
  const doneCount = steps.filter((step) => step.done).length

  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-[#e0e0e0] bg-[#f8f9fa]">
      <nav className="min-h-0 flex-1 space-y-0.5 overflow-y-auto p-2">
        {visibleNav.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClass}>
            <span className="inline-flex h-5 w-5 items-center justify-center shrink-0">
              <SideMenuIcon type={item.icon} />
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}

        {lockedNav.length > 0 ? (
          <div className="mt-3 space-y-0.5 border-t border-[#e0e0e0] pt-3">
            <p className="px-3 pb-1 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
              Available to activate
            </p>
            {lockedNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    isActive
                      ? 'bg-white font-semibold text-[#0f3f73] ring-1 ring-blue-100'
                      : 'font-medium text-slate-400 hover:bg-white/80 hover:text-slate-700'
                  }`
                }
              >
                <span className="inline-flex h-5 w-5 items-center justify-center shrink-0 opacity-70">
                  <SideMenuIcon type={item.icon} />
                </span>
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                <span className="rounded-full bg-[#E8F0FE] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#2B5AED]">
                  Locked
                </span>
              </NavLink>
            ))}
          </div>
        ) : null}
      </nav>

      <div className="shrink-0 border-t border-[#e0e0e0] bg-[#f8f9fa] p-2">
        {showChecklist ? (
          <div className="mb-2 rounded-xl border border-amber-200 bg-gradient-to-b from-[#fff8e8] to-white px-2.5 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-amber-800">Setup checklist</p>
              <span className="text-[10px] font-bold text-slate-500">
                {doneCount}/{steps.length}
              </span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {steps.map((step) => (
                <li key={step.id}>
                  <Link
                    to={step.to}
                    className={`flex items-start gap-2 rounded-lg px-1.5 py-1 text-left text-[11px] leading-4 transition hover:bg-white ${
                      step.done ? 'text-emerald-700' : 'text-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border ${
                        step.done
                          ? 'border-emerald-500 bg-emerald-500 text-white'
                          : 'border-amber-400 bg-white'
                      }`}
                      aria-hidden="true"
                    >
                      {step.done ? (
                        <svg viewBox="0 0 12 12" className="h-2.5 w-2.5" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M2.5 6.5 4.8 8.8 9.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : null}
                    </span>
                    <span className={step.done ? 'line-through decoration-emerald-400/80' : 'font-semibold'}>
                      {step.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <NavLink to="/help" className={navLinkClass}>
          <span className="inline-flex h-5 w-5 items-center justify-center shrink-0">
            <SideMenuIcon type="help" />
          </span>
          <span>Help</span>
        </NavLink>
      </div>
    </aside>
  )
}

export default MerchantSideNav
