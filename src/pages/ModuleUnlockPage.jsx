import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmModal from '../components/common/ConfirmModal'
import { apiFetch } from '../utils/api'
import { moduleGuideFor } from '../utils/merchantModules'

function money(amount, currency = 'PHP') {
  const value = Number(amount)
  if (!Number.isFinite(value)) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
  } catch {
    return `${currency} ${Math.round(value)}`
  }
}

function ModuleUnlockPage({ feature, onActivated }) {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [pendingFeatures, setPendingFeatures] = useState(null)

  const guide = useMemo(() => moduleGuideFor(feature?.key), [feature?.key])
  const price = Number(feature?.monthlyPrice || 0)
  const currency = feature?.currency || 'PHP'
  const onTrial = Boolean(feature?.onTrial)

  function openConfirm() {
    setError('')
    setConfirmOpen(true)
  }

  async function confirmActivate() {
    if (!feature?.key) return
    setBusy(true)
    setError('')
    try {
      const data = await apiFetch('/v1/subscription/features/toggle', {
        method: 'POST',
        body: JSON.stringify({
          feature_key: feature.key,
          enabled: true,
        }),
      })
      const nextFeatures = data?.features || []
      window.dispatchEvent(new CustomEvent('hofros-modules', { detail: nextFeatures }))
      setPendingFeatures(nextFeatures)
      setConfirmOpen(false)
      setSuccessOpen(true)
    } catch (requestError) {
      setError(requestError?.message || 'Could not activate this module.')
      setConfirmOpen(false)
    } finally {
      setBusy(false)
    }
  }

  function finishSuccess() {
    const nextFeatures = pendingFeatures
    setSuccessOpen(false)
    setPendingFeatures(null)
    if (typeof onActivated === 'function') {
      onActivated(nextFeatures || [])
    }
  }

  if (!feature) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <p className="text-sm text-slate-500">Loading module details…</p>
      </div>
    )
  }

  return (
    <div className="min-h-full bg-[radial-gradient(circle_at_top_left,_#e8f0ff_0%,_#f6f9ff_42%,_#ffffff_100%)] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <button
          type="button"
          onClick={() => navigate('/billing?tab=modules')}
          className="mb-4 text-sm font-bold text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
        >
          ← Back to all modules
        </button>

        <div className="overflow-hidden rounded-[28px] border border-slate-200/80 bg-white shadow-[0_24px_60px_rgba(15,63,115,0.08)]">
          <div className="relative overflow-hidden border-b border-blue-100 bg-gradient-to-br from-[#0f3f73] via-[#1d4ed8] to-[#3b82f6] px-6 py-8 text-white sm:px-8">
            <div className="pointer-events-none absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div className="pointer-events-none absolute bottom-0 left-24 h-40 w-40 rounded-full bg-sky-300/20 blur-2xl" />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">
                    Locked module
                  </span>
                  {feature.includedOnRegistration ? (
                    <span className="rounded-full bg-emerald-400/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-50">
                      Included on signup
                    </span>
                  ) : (
                    <span className="rounded-full bg-amber-300/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-50">
                      Optional add-on
                    </span>
                  )}
                </div>
                <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">{feature.name}</h1>
                <p className="mt-3 text-base leading-7 text-blue-50/95">{guide.headline}</p>
                <p className="mt-2 text-sm leading-6 text-blue-100/90">{guide.summary || feature.description}</p>
              </div>

              <div className="w-full max-w-sm rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-100">Monthly module cost</p>
                <div className="mt-2 flex items-end gap-2">
                  <p className="text-4xl font-black tabular-nums">{money(price, currency)}</p>
                  <p className="pb-1 text-sm font-semibold text-blue-100">/ month</p>
                </div>
                <p className="mt-3 text-sm leading-6 text-blue-50/90">
                  {price > 0
                    ? onTrial
                      ? 'Free during your trial. After the trial, this amount is added to your next invoice.'
                      : 'Added to your next Hofros invoice when activated. Turn it off anytime to stop future charges.'
                    : 'No extra monthly charge. Activate to unlock this workspace.'}
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={openConfirm}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-2xl bg-white px-4 py-3.5 text-sm font-black text-[#0f3f73] shadow-lg shadow-blue-950/20 transition hover:bg-blue-50 disabled:opacity-60"
                >
                  Activate {feature.name}
                </button>
              </div>
            </div>
          </div>

          <div className="grid gap-0 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.9fr)]">
            <section className="space-y-5 px-6 py-6 sm:px-8">
              {error ? (
                <p className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">{error}</p>
              ) : null}

              <div>
                <h2 className="text-sm font-black uppercase tracking-[0.14em] text-slate-400">How it works</h2>
                <ol className="mt-4 space-y-3">
                  {(guide.howItWorks || []).map((step, index) => (
                    <li key={step} className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 px-4 py-3">
                      <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2B5AED] text-xs font-black text-white">
                        {index + 1}
                      </span>
                      <p className="text-sm leading-6 text-slate-700">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-4">
                <h3 className="text-sm font-black text-[#0f3f73]">Best for</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{guide.bestFor}</p>
              </div>
            </section>

            <aside className="border-t border-slate-100 bg-[#f8fbff] px-6 py-6 sm:px-8 lg:border-l lg:border-t-0">
              <h2 className="text-sm font-black text-[#0f3f73]">What you get</h2>
              <ul className="mt-4 space-y-3 text-sm text-slate-600">
                <li className="flex gap-2">
                  <span className="mt-1 text-[#2B5AED]">✓</span>
                  <span>Unlocks the {feature.name} page in your merchant sidebar.</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1 text-[#2B5AED]">✓</span>
                  <span>{feature.description}</span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1 text-[#2B5AED]">✓</span>
                  <span>
                    {price > 0
                      ? `Billed at ${money(price, currency)} / month while active.`
                      : 'Included at no extra monthly module fee.'}
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="mt-1 text-[#2B5AED]">✓</span>
                  <span>You can deactivate later from Billing → Modules if you no longer need it.</span>
                </li>
              </ul>

              <div className="mt-6 rounded-2xl border border-blue-100 bg-white px-4 py-4">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">Ready to unlock?</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Activate now to open {feature.name} immediately for this merchant account.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={openConfirm}
                  className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-[#2B5AED] px-4 py-3 text-sm font-black text-white hover:brightness-105 disabled:opacity-60"
                >
                  Activate
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/billing?tab=modules')}
                  className="mt-2 inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
                >
                  Compare all modules
                </button>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title={`Activate ${feature.name}?`}
        description="Confirm to unlock this module for your merchant account."
        details={
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[#0f3f73]">Module</span>
              <span className="font-bold text-slate-800">{feature.name}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-[#0f3f73]">Monthly cost</span>
              <span className="font-black text-slate-900">{money(price, currency)}</span>
            </div>
            <p className="pt-1 text-xs leading-5 text-slate-500">
              {price > 0
                ? onTrial
                  ? 'Free during your trial. After the trial, this amount is added to your next invoice.'
                  : 'This amount will be included on your next Hofros invoice while the module stays active.'
                : 'There is no extra monthly charge for this module.'}
            </p>
          </div>
        }
        confirmLabel={`Activate ${feature.name}`}
        cancelLabel="Cancel"
        busy={busy}
        onClose={() => {
          if (!busy) setConfirmOpen(false)
        }}
        onConfirm={confirmActivate}
      />

      <ConfirmModal
        open={successOpen}
        title={`${feature.name} is active`}
        description="This module is unlocked. You can start using it right away from the sidebar."
        details={
          <div className="space-y-2 text-sm">
            <p className="text-slate-600">
              {price > 0
                ? onTrial
                  ? `No charge during trial. After trial: ${money(price, currency)} / month.`
                  : `Added to future invoices at ${money(price, currency)} / month.`
                : 'No extra monthly module fee applies.'}
            </p>
          </div>
        }
        confirmLabel={`Open ${feature.name}`}
        hideCancel
        tone="success"
        onClose={finishSuccess}
        onConfirm={finishSuccess}
      />
    </div>
  )
}

export default ModuleUnlockPage
