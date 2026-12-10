import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { clearMarketingSession, getMarketingSession } from '../utils/auth'

function MarketingLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const [navOpen, setNavOpen] = useState(false)
  const session = getMarketingSession()

  useEffect(() => {
    setNavOpen(false)
  }, [location.pathname])

  function logout() {
    clearMarketingSession()
    navigate('/marketing/login', { replace: true })
  }

  const linkClass = ({ isActive }) =>
    `block rounded-xl px-3 py-2 text-sm font-medium ${isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`

  return (
    <div className="flex h-dvh min-h-0 bg-[#f6f3ee]">
      {navOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-[#0b1020]/50 lg:hidden"
          onClick={() => setNavOpen(false)}
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[min(260px,88vw)] flex-col bg-[#0b1020] text-white transition-transform duration-200 lg:static lg:z-auto lg:w-[220px] lg:shrink-0 lg:translate-x-0 ${
          navOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-5 py-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#e8c872]">Hofros</p>
          <p className="mt-1 text-sm font-semibold">Marketing</p>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          <NavLink to="/marketing" end className={linkClass}>Dashboard</NavLink>
          <NavLink to="/marketing/targets" className={linkClass}>Targets</NavLink>
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs font-semibold">{session?.name || session?.email || 'Marketing'}</p>
          <button type="button" onClick={logout} className="mt-2 text-xs font-semibold text-white/60">Logout</button>
        </div>
      </aside>
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b border-[#e8e4dc] bg-[#f6f3ee] px-3 lg:hidden">
          <button
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#e8e4dc] bg-white"
            aria-label="Open menu"
            aria-expanded={navOpen}
            onClick={() => setNavOpen(true)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>
          <p className="text-sm font-semibold text-[#0b1020]">Marketing</p>
        </header>
        <main className="min-h-0 min-w-0 flex-1 overflow-y-auto">
          <div className="px-3 py-4 sm:px-6 sm:py-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

export default MarketingLayout
