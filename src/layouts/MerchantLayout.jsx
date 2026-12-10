import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import LogoMark from '../components/common/LogoMark'
import MerchantSideNav from '../components/merchant/MerchantSideNav'
import ModuleUnlockPage from '../pages/ModuleUnlockPage'
import { apiFetch } from '../utils/api'
import { clearMerchantSession, getMerchantSession } from '../utils/auth'
import { featureKeyForPath, findFeature, isModuleEnabled } from '../utils/merchantModules'

const TOP_BAR_H = 'h-14'
const BORDER = 'border-[#e0e0e0]'

function MerchantLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const [session, setSession] = useState(() => getMerchantSession())
  const [gettingStarted, setGettingStarted] = useState(null)
  const [moduleFeatures, setModuleFeatures] = useState(null)
  const [trialActive, setTrialActive] = useState(false)

  useEffect(() => {
    let cancelled = false
    apiFetch('/v1/subscription')
      .then((data) => {
        if (cancelled) return
        const status = data?.invoice?.accountStatus
        if (status === 'suspended' && location.pathname !== '/billing') {
          navigate('/billing', { replace: true })
          return
        }
        const features = Array.isArray(data?.features) ? data.features : []
        setModuleFeatures(features)
        setTrialActive(Boolean(data?.invoice?.trial?.active))
        window.dispatchEvent(new CustomEvent('hofros-modules', { detail: features }))
      })
      .catch(() => {
        if (!cancelled) setModuleFeatures([])
      })
    return () => {
      cancelled = true
    }
  }, [location.pathname, navigate])

  useEffect(() => {
    function onModulesUpdate(event) {
      if (Array.isArray(event?.detail)) {
        setModuleFeatures(event.detail)
      }
    }
    window.addEventListener('hofros-modules', onModulesUpdate)
    return () => window.removeEventListener('hofros-modules', onModulesUpdate)
  }, [])

  const routeFeatureKey = featureKeyForPath(location.pathname)
  const modulesLoading = Boolean(routeFeatureKey && routeFeatureKey !== 'billing' && moduleFeatures === null)

  const lockedFeature = useMemo(() => {
    if (!Array.isArray(moduleFeatures)) return null
    if (!routeFeatureKey || isModuleEnabled(moduleFeatures, routeFeatureKey)) return null
    const feature = findFeature(moduleFeatures, routeFeatureKey)
    if (!feature) return null
    return { ...feature, onTrial: trialActive }
  }, [moduleFeatures, routeFeatureKey, trialActive])

  useEffect(() => {
    let cancelled = false
    apiFetch('/v1/getting-started')
      .then((data) => {
        if (cancelled) return
        setGettingStarted(data)
        window.dispatchEvent(new CustomEvent('hofros-getting-started', { detail: data }))
        if (!data?.dismissed && location.pathname === '/dashboard') {
          navigate('/getting-started', { replace: true })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [location.pathname, navigate])

  useEffect(() => {
    function syncSession() {
      setSession(getMerchantSession())
    }

    function syncGettingStarted(event) {
      if (event?.detail) {
        setGettingStarted(event.detail)
      }
    }

    window.addEventListener('hofros-session', syncSession)
    window.addEventListener('hofros-getting-started', syncGettingStarted)
    return () => {
      window.removeEventListener('hofros-session', syncSession)
      window.removeEventListener('hofros-getting-started', syncGettingStarted)
    }
  }, [])
  const merchantName = session?.merchantName?.trim() || 'Merchant'
  const merchantInitial = merchantName.charAt(0).toLocaleUpperCase()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const profileMenuRef = useRef(null)

  const isBookingsListRoute = location.pathname === '/bookings'
  const isBookingsSection =
    isBookingsListRoute || location.pathname.startsWith('/bookings/')
  const headerSearchValue = isBookingsListRoute ? (searchParams.get('q') ?? '') : undefined
  const [draftSearch, setDraftSearch] = useState('')

  useEffect(() => {
    if (!isBookingsSection) {
      setDraftSearch('')
    }
  }, [isBookingsSection, location.pathname])

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    function handleOutsideClick(event) {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  function handleLogout() {
    clearMerchantSession()
    navigate('/login', { replace: true })
    setIsProfileOpen(false)
  }

  return (
    <section className="flex h-dvh max-h-dvh min-h-0 flex-col overflow-hidden bg-[#f6f9ff]">
      {navOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-[#0f3f73]/40 lg:hidden"
          onClick={() => setNavOpen(false)}
        />
      ) : null}

      <div className="flex h-full min-h-0 w-full flex-1">
        <div
          className={`fixed inset-y-0 left-0 z-50 flex w-[min(280px,88vw)] flex-col border-r ${BORDER} bg-[#f8f9fa] shadow-[8px_0_30px_rgba(15,23,42,0.12)] transition-transform duration-200 lg:static lg:z-auto lg:w-[240px] lg:shrink-0 lg:translate-x-0 lg:shadow-none ${
            navOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <Link
            to="/dashboard"
            aria-label="Merchant dashboard"
            onClick={(event) => {
              setNavOpen(false)
              if (location.pathname === '/dashboard') {
                event.preventDefault()
                navigate('/dashboard', { replace: true, state: { refreshAt: Date.now() } })
              }
            }}
            className={`box-border flex shrink-0 ${TOP_BAR_H} items-center gap-2 border-b ${BORDER} bg-white px-4`}
          >
            <LogoMark size="sm" />
          </Link>
          <div className="min-h-0 flex-1">
            <MerchantSideNav />
          </div>
        </div>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header
          className={`box-border flex shrink-0 ${TOP_BAR_H} min-w-0 items-center gap-2 border-b ${BORDER} bg-white px-3 sm:gap-3 sm:px-4`}
        >
          <button
            type="button"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-[#0f3f73] lg:hidden"
            aria-label="Open menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(true)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>
          <p
            className="hidden min-w-0 max-w-[9rem] shrink-0 truncate text-sm font-semibold uppercase text-[#0f3f73] sm:block md:max-w-[14rem]"
            title={merchantName}
          >
            {merchantName}
          </p>
          <label
            htmlFor="merchant-search"
            className="flex h-9 min-w-0 max-w-xl flex-1 items-center gap-2 rounded-lg border border-slate-200 bg-[#fbfdff] px-3"
          >
            <span className="shrink-0 text-slate-400">⌕</span>
            <input
              id="merchant-search"
              type="text"
              placeholder="Guest or Reservation ID"
              value={isBookingsListRoute ? headerSearchValue : draftSearch}
              onChange={(e) => {
                const v = e.target.value
                if (isBookingsListRoute) {
                  const next = new URLSearchParams(searchParams)
                  if (v.trim()) {
                    next.set('q', v)
                  } else {
                    next.delete('q')
                  }
                  setSearchParams(next, { replace: true })
                } else {
                  setDraftSearch(v)
                }
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter') {
                  return
                }
                if (isBookingsListRoute) {
                  return
                }
                const q = draftSearch.trim()
                if (q) {
                  navigate(`/bookings?q=${encodeURIComponent(q)}`)
                } else {
                  navigate('/bookings')
                }
              }}
              className="min-w-0 flex-1 border-none bg-transparent text-sm text-slate-600 outline-none placeholder:text-slate-400"
            />
          </label>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              className="hidden h-9 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 sm:inline-flex sm:items-center"
            >
              Customize
            </button>
            {gettingStarted?.dismissed && !gettingStarted?.completed ? (
              <Link
                to="/getting-started"
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-gradient-to-r from-[#fff8e8] to-white px-3 text-sm font-semibold text-amber-900 transition hover:border-amber-400 hover:from-[#fff3d6] md:inline-flex"
              >
                <span>Getting started</span>
                <span className="rounded-md bg-amber-500 px-1.5 py-0.5 text-[11px] font-black tabular-nums text-white">
                  {Array.isArray(gettingStarted.steps)
                    ? gettingStarted.steps.filter((step) => step.done).length
                    : 0}
                  /{Array.isArray(gettingStarted.steps) ? gettingStarted.steps.length : 4}
                </span>
              </Link>
            ) : null}
            <div className="relative" ref={profileMenuRef}>
              <button
                type="button"
                onClick={() => setIsProfileOpen((previous) => !previous)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-blue-100 bg-[#eff6ff] text-sm font-bold text-[#0f3f73]"
                aria-expanded={isProfileOpen}
                aria-haspopup="true"
              >
                {merchantInitial}
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 top-11 z-30 min-w-[210px] overflow-hidden rounded-lg border border-blue-100 bg-white shadow-[0_16px_34px_rgba(15,23,42,0.14)]">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">Merchant</p>
                    <p className="mt-1 text-sm font-bold text-[#0f3f73]">{merchantName}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsProfileOpen(false)
                      navigate('/advance?section=profile')
                    }}
                    className="block w-full px-3 py-2 text-left text-sm font-medium text-slate-600 transition hover:bg-[#f4f9ff] hover:text-[#0f3f73]"
                  >
                    Profile
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full border-t border-slate-100 px-3 py-2 text-left text-sm font-semibold text-amber-700 transition hover:bg-amber-50"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="relative flex h-full min-h-0 w-full min-w-0 flex-col overflow-y-auto overflow-x-hidden bg-[#f6f9ff]">
          {modulesLoading ? (
            <div className="flex h-full items-center justify-center p-6">
              <p className="text-sm text-slate-500">Checking module access…</p>
            </div>
          ) : lockedFeature ? (
            <ModuleUnlockPage
              feature={lockedFeature}
              onActivated={(features) => {
                setModuleFeatures(features)
                window.dispatchEvent(new CustomEvent('hofros-modules', { detail: features }))
              }}
            />
          ) : (
            <Outlet />
          )}
        </main>
        </div>
      </div>
    </section>
  )
}

export default MerchantLayout
