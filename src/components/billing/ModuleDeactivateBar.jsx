import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ConfirmModal from '../common/ConfirmModal'
import { apiFetch } from '../../utils/api'
import { findFeature } from '../../utils/merchantModules'

function money(amount, currency = 'PHP') {
  const value = Number(amount)
  if (!Number.isFinite(value)) return '—'
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: 0 }).format(value)
  } catch {
    return `${currency} ${Math.round(value)}`
  }
}

/**
 * Shows a Deactivate control on optional modules (not included on registration).
 * Deactivation is confirmed in a modal and takes effect for the next billing cycle.
 */
function ModuleDeactivateBar({ featureKey }) {
  const navigate = useNavigate()
  const [features, setFeatures] = useState(null)
  const [invoiceDueOn, setInvoiceDueOn] = useState(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    apiFetch('/v1/subscription')
      .then((data) => {
        setFeatures(Array.isArray(data?.features) ? data.features : [])
        setInvoiceDueOn(data?.invoice?.dueOn || data?.invoice?.trial?.endsOn || null)
      })
      .catch(() => setFeatures([]))
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    function onModulesUpdate(event) {
      if (Array.isArray(event?.detail)) {
        setFeatures(event.detail)
      } else {
        load()
      }
    }
    window.addEventListener('hofros-modules', onModulesUpdate)
    return () => window.removeEventListener('hofros-modules', onModulesUpdate)
  }, [load])

  const feature = useMemo(() => findFeature(features || [], featureKey), [features, featureKey])

  const canShow = Boolean(
    feature &&
      feature.enabled &&
      feature.canDisable !== false &&
      !feature.required &&
      !feature.includedOnRegistration,
  )

  async function proceedDeactivate() {
    if (!feature?.key) return
    setBusy(true)
    setError('')
    try {
      const data = await apiFetch('/v1/subscription/features/toggle', {
        method: 'POST',
        body: JSON.stringify({
          feature_key: feature.key,
          enabled: false,
        }),
      })
      const nextFeatures = data?.features || []
      window.dispatchEvent(new CustomEvent('hofros-modules', { detail: nextFeatures }))
      setConfirmOpen(false)
      navigate('/billing?tab=modules', { replace: true })
    } catch (requestError) {
      setError(requestError?.message || 'Could not deactivate this module.')
    } finally {
      setBusy(false)
    }
  }

  if (!canShow) return null

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-[#fff8e8] to-white px-4 py-3">
        <div className="min-w-0">
          <p className="text-sm font-black text-[#0f3f73]">{feature.name} is active</p>
          <p className="mt-0.5 text-xs leading-5 text-slate-600">
            Optional module · {money(feature.monthlyPrice, feature.currency)} / month
            {Number(feature.monthlyPrice) > 0 ? ' while active' : ''}. Deactivating applies on your next billing cycle.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError('')
            setConfirmOpen(true)
          }}
          className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50"
        >
          Deactivate
        </button>
      </div>

      <ConfirmModal
        open={confirmOpen}
        title={`Deactivate ${feature.name}?`}
        description="This change takes effect on your next billing cycle."
        details={
          <div className="space-y-3 text-sm">
            <p className="leading-6 text-slate-600">
              After you proceed, <span className="font-semibold text-[#0f3f73]">{feature.name}</span> will be turned off
              for this account and removed from future invoices.
            </p>
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-3 text-amber-950">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-800">Next billing impact</p>
              <p className="mt-1 leading-6">
                Starting with your next bill
                {invoiceDueOn ? ` (due ${new Date(`${invoiceDueOn}T00:00:00`).toLocaleDateString()})` : ''}, this module
                will no longer be charged
                {Number(feature.monthlyPrice) > 0
                  ? ` (${money(feature.monthlyPrice, feature.currency)} / month removed)`
                  : ''}
                .
              </p>
            </div>
            {error ? <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">{error}</p> : null}
          </div>
        }
        confirmLabel="Proceed"
        cancelLabel="Keep active"
        tone="danger"
        busy={busy}
        onClose={() => {
          if (!busy) setConfirmOpen(false)
        }}
        onConfirm={proceedDeactivate}
      />
    </>
  )
}

export default ModuleDeactivateBar
