import { useEffect, useMemo, useState } from 'react'
import { formatMoney, matchesQuery } from '../../components/admin/adminFormat'
import { AdminHeading, AdminPanel, AdminSearch, Avatar, TableCell, TableHead } from '../../components/admin/adminUi'
import { adminFetch } from '../../utils/adminApi'

const EMPTY_BASELINE = {
  pricePerRoom: '',
  maxRooms: '',
}

function maximumLabel(maxRooms) {
  return maxRooms == null ? 'No unit cap' : `${maxRooms} ${maxRooms === 1 ? 'unit' : 'units'}`
}

function highestCharge(plan) {
  if (plan.maxRooms == null) return 'No cap'
  return formatMoney(Number(plan.pricePerRoom) * Number(plan.maxRooms), plan.currency)
}

const fieldClass = 'h-9 w-full rounded-lg border border-[#e8e4dc] px-2 outline-none ring-[#c6a15b] focus:ring-2'

function AdminSubscriptionsPage() {
  const [features, setFeatures] = useState([])
  const [plans, setPlans] = useState([])
  const [merchants, setMerchants] = useState([])
  const [query, setQuery] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [savingPlan, setSavingPlan] = useState(false)
  const [savingFeature, setSavingFeature] = useState(false)
  const [planForm, setPlanForm] = useState(EMPTY_BASELINE)
  const [editingFeatureKey, setEditingFeatureKey] = useState(null)
  const [featurePrice, setFeaturePrice] = useState('')
  const [billingForm, setBillingForm] = useState({
    yearlyDiscountPercent: '66',
    twoYearDiscountPercent: '70',
  })
  const [billingSaved, setBillingSaved] = useState({
    yearlyDiscountPercent: '66',
    twoYearDiscountPercent: '70',
  })
  const [editingBilling, setEditingBilling] = useState(false)
  const [savingBilling, setSavingBilling] = useState(false)
  const [trialForm, setTrialForm] = useState({ days: '30' })
  const [trialSaved, setTrialSaved] = useState({ days: '30' })
  const [editingTrial, setEditingTrial] = useState(false)
  const [savingTrial, setSavingTrial] = useState(false)
  const [registrationKeys, setRegistrationKeys] = useState([])
  const [registrationSaved, setRegistrationSaved] = useState([])
  const [requiredRegistrationKeys, setRequiredRegistrationKeys] = useState(['billing'])
  const [editingRegistration, setEditingRegistration] = useState(false)
  const [savingRegistration, setSavingRegistration] = useState(false)

  function applyPayload(data) {
    setFeatures(data.features ?? [])
    setPlans(data.plans ?? [])
    setMerchants(data.merchants ?? [])
    const discounts = data.billingDiscounts ?? {}
    const nextBilling = {
      yearlyDiscountPercent: String(discounts.yearlyDiscountPercent ?? 66),
      twoYearDiscountPercent: String(discounts.twoYearDiscountPercent ?? 70),
    }
    setBillingForm(nextBilling)
    setBillingSaved(nextBilling)
    setEditingBilling(false)
    const nextTrial = {
      days: String(data.freeTrial?.days ?? 30),
    }
    setTrialForm(nextTrial)
    setTrialSaved(nextTrial)
    setEditingTrial(false)
    const nextRegistration = Array.isArray(data.registrationModules?.keys)
      ? [...data.registrationModules.keys]
      : []
    setRegistrationKeys(nextRegistration)
    setRegistrationSaved(nextRegistration)
    setRequiredRegistrationKeys(
      Array.isArray(data.registrationModules?.requiredKeys) && data.registrationModules.requiredKeys.length
        ? [...data.registrationModules.requiredKeys]
        : ['billing'],
    )
    setEditingRegistration(false)
  }

  useEffect(() => {
    let cancelled = false
    adminFetch('/v1/admin/subscriptions')
      .then((data) => {
        if (!cancelled) applyPayload(data)
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError?.message || 'Could not load subscriptions.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const baselines = useMemo(
    () => [...plans].sort((left, right) => {
      if (left.maxRooms == null) return 1
      if (right.maxRooms == null) return -1
      return left.maxRooms - right.maxRooms
    }),
    [plans],
  )

  const visible = useMemo(
    () => merchants.filter((row) => matchesQuery(query, [row.name, row.email, row.plan?.name, maximumLabel(row.plan?.maxRooms)])),
    [merchants, query],
  )

  function closePlanForm() {
    setCreating(false)
    setEditingId(null)
    setPlanForm(EMPTY_BASELINE)
  }

  function startCreate() {
    setEditingId(null)
    setEditingFeatureKey(null)
    setEditingBilling(false)
    setEditingTrial(false)
    setEditingRegistration(false)
    setPlanForm(EMPTY_BASELINE)
    setCreating(true)
    setError('')
  }

  function startEdit(plan) {
    setCreating(false)
    setEditingFeatureKey(null)
    setEditingBilling(false)
    setEditingTrial(false)
    setEditingRegistration(false)
    setEditingId(plan.id)
    setPlanForm({
      pricePerRoom: String(plan.pricePerRoom ?? ''),
      maxRooms: plan.maxRooms == null ? '' : String(plan.maxRooms),
    })
    setError('')
  }

  async function savePlan(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSavingPlan(true)
    const maxRooms = planForm.maxRooms === '' ? null : Number(planForm.maxRooms)
    try {
      const data = await adminFetch(
        editingId ? `/v1/admin/subscriptions/plans/${editingId}` : '/v1/admin/subscriptions/plans',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify({
            price_per_room: Number(planForm.pricePerRoom),
            max_rooms: maxRooms,
          }),
        },
      )
      applyPayload(data)
      closePlanForm()
      setNotice(editingId ? 'Baseline amount was updated.' : 'Room baseline is ready.')
    } catch (requestError) {
      setError(requestError?.message || 'Could not save the baseline.')
    } finally {
      setSavingPlan(false)
    }
  }

  function startFeatureEdit(feature) {
    closePlanForm()
    setEditingBilling(false)
    setEditingTrial(false)
    setEditingRegistration(false)
    setEditingFeatureKey(feature.key)
    setFeaturePrice(String(feature.monthlyPrice ?? 0))
    setError('')
  }

  function closeFeatureEdit() {
    setEditingFeatureKey(null)
    setFeaturePrice('')
  }

  async function saveFeature(event) {
    event.preventDefault()
    if (!editingFeatureKey) return
    setError('')
    setNotice('')
    setSavingFeature(true)
    const saved = features.find((feature) => feature.key === editingFeatureKey)
    try {
      const data = await adminFetch('/v1/admin/subscriptions/features', {
        method: 'PUT',
        body: JSON.stringify({
          features: [{ key: editingFeatureKey, monthly_price: Number(featurePrice) }],
        }),
      })
      applyPayload(data)
      closeFeatureEdit()
      setNotice(`${saved?.name || 'Module'} price was updated.`)
    } catch (requestError) {
      setError(requestError?.message || 'Could not save the module price.')
    } finally {
      setSavingFeature(false)
    }
  }

  async function saveBillingDiscounts(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSavingBilling(true)
    try {
      const data = await adminFetch('/v1/admin/subscriptions/billing-discounts', {
        method: 'PUT',
        body: JSON.stringify({
          yearly_discount_percent: Number(billingForm.yearlyDiscountPercent),
          two_year_discount_percent: Number(billingForm.twoYearDiscountPercent),
        }),
      })
      applyPayload(data)
      setNotice('Yearly and 2-year discounts were updated.')
    } catch (requestError) {
      setError(requestError?.message || 'Could not save billing discounts.')
    } finally {
      setSavingBilling(false)
    }
  }

  async function saveFreeTrial(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSavingTrial(true)
    try {
      const data = await adminFetch('/v1/admin/subscriptions/free-trial', {
        method: 'PUT',
        body: JSON.stringify({
          free_trial_days: Number(trialForm.days),
        }),
      })
      applyPayload(data)
      setNotice('Free trial length was updated.')
    } catch (requestError) {
      setError(requestError?.message || 'Could not save free trial settings.')
    } finally {
      setSavingTrial(false)
    }
  }

  function toggleRegistrationKey(key) {
    if (requiredRegistrationKeys.includes(key)) return
    setRegistrationKeys((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key],
    )
  }

  async function saveRegistrationModules(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    setSavingRegistration(true)
    try {
      const data = await adminFetch('/v1/admin/subscriptions/registration-modules', {
        method: 'PUT',
        body: JSON.stringify({
          module_keys: registrationKeys,
        }),
      })
      applyPayload(data)
      setNotice('Modules activated on registration were updated.')
    } catch (requestError) {
      setError(requestError?.message || 'Could not save registration modules.')
    } finally {
      setSavingRegistration(false)
    }
  }

  function baselineFields() {
    return (
      <>
        <TableCell>
          <input
            type="number"
            min="1"
            placeholder="No cap"
            aria-label="Maximum units"
            value={planForm.maxRooms}
            onChange={(event) => setPlanForm((current) => ({ ...current, maxRooms: event.target.value }))}
            className={fieldClass}
          />
        </TableCell>
        <TableCell>
          <input
            required
            type="number"
            min="0"
            step="1"
            aria-label="Amount per unit"
            value={planForm.pricePerRoom}
            onChange={(event) => setPlanForm((current) => ({ ...current, pricePerRoom: event.target.value }))}
            className={fieldClass}
          />
        </TableCell>
        <TableCell className="text-slate-400">—</TableCell>
        <TableCell>
          <div className="flex gap-2">
            <button type="submit" disabled={savingPlan} className="h-9 rounded-full bg-[#0b1020] px-3 text-xs font-semibold text-[#e8c872] disabled:opacity-50">
              {savingPlan ? 'Saving…' : 'Save'}
            </button>
            <button type="button" onClick={closePlanForm} className="h-9 rounded-full px-3 text-xs font-semibold text-slate-600 ring-1 ring-[#e8e4dc]">
              Cancel
            </button>
          </div>
        </TableCell>
      </>
    )
  }

  return (
    <>
      <AdminHeading
        kicker="Overview"
        title="Subscriptions"
        description="A merchant pays the amount per unit for the baseline that covers how many units they have, plus the price of each module they turn on."
      >
        <AdminSearch value={query} onChange={setQuery} placeholder="Search merchants" />
      </AdminHeading>

      {error ? <p className="mb-4 text-sm font-medium text-rose-600">{error}</p> : null}
      {notice ? <p className="mb-4 text-sm font-medium text-emerald-700">{notice}</p> : null}

      <AdminPanel className="mb-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#f1ece4] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0b1020]">Free trial</h2>
            <p className="text-xs text-slate-500">
              New merchant accounts start with this many free days and no billing until the trial ends.
            </p>
          </div>
          {!editingTrial ? (
            <button
              type="button"
              onClick={() => {
                closePlanForm()
                closeFeatureEdit()
                setEditingBilling(false)
                setEditingTrial(true)
                setError('')
              }}
              className="h-9 rounded-full bg-[#0b1020] px-4 text-xs font-semibold text-[#e8c872]"
            >
              Edit free trial
            </button>
          ) : null}
        </div>
        <form onSubmit={saveFreeTrial} className="px-4 py-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Trial length (days)
              </span>
              <input
                required
                type="number"
                min="1"
                max="365"
                step="1"
                disabled={!editingTrial}
                aria-label="Free trial days"
                value={trialForm.days}
                onChange={(event) => setTrialForm({ days: event.target.value })}
                className={`${fieldClass} disabled:bg-[#f8f7f4] disabled:text-slate-500`}
              />
            </label>
            <div className="flex items-end">
              <p className="rounded-xl border border-[#efe8dc] bg-[#fbfaf6] px-3 py-2 text-sm text-slate-600">
                New signups get <span className="font-semibold text-[#0b1020]">{trialForm.days}</span> free{' '}
                {Number(trialForm.days) === 1 ? 'day' : 'days'} before the first invoice.
              </p>
            </div>
          </div>
          {editingTrial ? (
            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                disabled={savingTrial}
                className="h-9 rounded-full bg-[#0b1020] px-3 text-xs font-semibold text-[#e8c872] disabled:opacity-50"
              >
                {savingTrial ? 'Saving…' : 'Save free trial'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTrialForm(trialSaved)
                  setEditingTrial(false)
                }}
                className="h-9 rounded-full px-3 text-xs font-semibold text-slate-600 ring-1 ring-[#e8e4dc]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500">
              Currently set to {trialSaved.days} day{Number(trialSaved.days) === 1 ? '' : 's'} for new merchant accounts.
            </p>
          )}
        </form>
      </AdminPanel>

      <AdminPanel className="mb-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#f1ece4] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0b1020]">Billing cycle discounts</h2>
            <p className="text-xs text-slate-500">
              Shown on the homepage pricing section for Yearly and 2-Year plans. Monthly stays at full rate.
            </p>
          </div>
          {!editingBilling ? (
            <button
              type="button"
              onClick={() => {
                closePlanForm()
                closeFeatureEdit()
                setEditingTrial(false)
                setEditingBilling(true)
                setError('')
              }}
              className="h-9 rounded-full bg-[#0b1020] px-4 text-xs font-semibold text-[#e8c872]"
            >
              Edit discounts
            </button>
          ) : null}
        </div>
        <form onSubmit={saveBillingDiscounts} className="px-4 py-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Yearly discount %
              </span>
              <input
                required
                type="number"
                min="0"
                max="95"
                step="1"
                disabled={!editingBilling}
                aria-label="Yearly discount percent"
                value={billingForm.yearlyDiscountPercent}
                onChange={(event) =>
                  setBillingForm((current) => ({ ...current, yearlyDiscountPercent: event.target.value }))
                }
                className={`${fieldClass} disabled:bg-[#f8f7f4] disabled:text-slate-500`}
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                2-Year discount %
              </span>
              <input
                required
                type="number"
                min="0"
                max="95"
                step="1"
                disabled={!editingBilling}
                aria-label="Two year discount percent"
                value={billingForm.twoYearDiscountPercent}
                onChange={(event) =>
                  setBillingForm((current) => ({ ...current, twoYearDiscountPercent: event.target.value }))
                }
                className={`${fieldClass} disabled:bg-[#f8f7f4] disabled:text-slate-500`}
              />
            </label>
          </div>
          {editingBilling ? (
            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                disabled={savingBilling}
                className="h-9 rounded-full bg-[#0b1020] px-3 text-xs font-semibold text-[#e8c872] disabled:opacity-50"
              >
                {savingBilling ? 'Saving…' : 'Save discounts'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setBillingForm(billingSaved)
                  setEditingBilling(false)
                }}
                className="h-9 rounded-full px-3 text-xs font-semibold text-slate-600 ring-1 ring-[#e8e4dc]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500">
              Homepage badges currently show −{billingForm.yearlyDiscountPercent}% yearly and −
              {billingForm.twoYearDiscountPercent}% for 2-year billing.
            </p>
          )}
        </form>
      </AdminPanel>

      <AdminPanel className="mb-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#f1ece4] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0b1020]">Unit baselines</h2>
            <p className="text-xs text-slate-500">Maximum units, the amount per unit, and the highest monthly charge.</p>
          </div>
          <button
            type="button"
            onClick={creating ? closePlanForm : startCreate}
            className="h-9 rounded-full bg-[#0b1020] px-4 text-xs font-semibold text-[#e8c872]"
          >
            {creating ? 'Close' : 'Add baseline'}
          </button>
        </div>
        <form onSubmit={savePlan}>
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#f1ece4]">
              <tr>
                <TableHead>Maximum units</TableHead>
                <TableHead>Amount per unit</TableHead>
                <TableHead>Highest charge</TableHead>
                <TableHead />
              </tr>
            </thead>
            <tbody>
              {creating ? (
                <tr className="border-b border-[#f6f3ee] bg-[#fbfaf6]">
                  {baselineFields()}
                </tr>
              ) : null}
              {baselines.map((plan) => (
                <tr key={plan.id} className="border-b border-[#f6f3ee] last:border-0 hover:bg-[#fbfaf6]">
                  {editingId === plan.id ? baselineFields() : (
                    <>
                      <TableCell className="font-semibold text-[#0b1020]">{maximumLabel(plan.maxRooms)}</TableCell>
                      <TableCell>{formatMoney(plan.pricePerRoom, plan.currency)}</TableCell>
                      <TableCell>{highestCharge(plan)}</TableCell>
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => startEdit(plan)}
                          className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b1020] ring-1 ring-[#e8e4dc] hover:bg-[#f8f1de]"
                        >
                          Edit
                        </button>
                      </TableCell>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </form>
        {!loading && baselines.length === 0 && !creating ? <p className="px-4 py-8 text-sm text-slate-500">No unit baselines yet.</p> : null}
      </AdminPanel>

      <AdminPanel className="mb-4">
        <div className="flex items-center justify-between gap-3 border-b border-[#f1ece4] px-4 py-3">
          <div>
            <h2 className="text-sm font-semibold text-[#0b1020]">Activate on registration</h2>
            <p className="text-xs text-slate-500">
              These modules turn on automatically for new merchant accounts. Everything else stays off until the merchant activates it.
            </p>
          </div>
          {!editingRegistration ? (
            <button
              type="button"
              onClick={() => {
                closePlanForm()
                closeFeatureEdit()
                setEditingBilling(false)
                setEditingTrial(false)
                setEditingRegistration(true)
                setError('')
              }}
              className="h-9 rounded-full bg-[#0b1020] px-4 text-xs font-semibold text-[#e8c872]"
            >
              Edit registration modules
            </button>
          ) : null}
        </div>
        <form onSubmit={saveRegistrationModules} className="px-4 py-4">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => {
              const checked = registrationKeys.includes(feature.key)
              const locked = requiredRegistrationKeys.includes(feature.key)
              return (
                <label
                  key={feature.key}
                  className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${
                    checked ? 'border-[#e8c872] bg-[#fff9ea]' : 'border-[#efe8dc] bg-white'
                  } ${editingRegistration && !locked ? 'cursor-pointer' : ''}`}
                >
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={checked}
                    disabled={!editingRegistration || locked}
                    onChange={() => toggleRegistrationKey(feature.key)}
                  />
                  <span>
                    <span className="block font-semibold text-[#0b1020]">{feature.name}</span>
                    <span className="block text-xs text-slate-500">{feature.description}</span>
                    {locked ? (
                      <span className="mt-1 inline-block text-[10px] font-bold uppercase tracking-wide text-amber-700">
                        Always required
                      </span>
                    ) : null}
                  </span>
                </label>
              )
            })}
          </div>
          {editingRegistration ? (
            <div className="mt-4 flex gap-2">
              <button
                type="submit"
                disabled={savingRegistration || registrationKeys.length === 0}
                className="h-9 rounded-full bg-[#0b1020] px-3 text-xs font-semibold text-[#e8c872] disabled:opacity-50"
              >
                {savingRegistration ? 'Saving…' : 'Save registration modules'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRegistrationKeys(registrationSaved)
                  setEditingRegistration(false)
                }}
                className="h-9 rounded-full px-3 text-xs font-semibold text-slate-600 ring-1 ring-[#e8e4dc]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-500">
              Currently activating on signup:{' '}
              {features
                .filter((feature) => registrationSaved.includes(feature.key))
                .map((feature) => feature.name)
                .join(', ') || '—'}
            </p>
          )}
        </form>
      </AdminPanel>

      <AdminPanel className="mb-4">
        <div className="border-b border-[#f1ece4] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#0b1020]">Module prices</h2>
          <p className="text-xs text-slate-500">Charged when a merchant turns the module on. Removed from future invoices when they turn it off.</p>
        </div>
        <form onSubmit={saveFeature}>
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-[#f1ece4]">
              <tr>
                <TableHead>Module</TableHead>
                <TableHead>What it covers</TableHead>
                <TableHead>On registration</TableHead>
                <TableHead>Price / month</TableHead>
                <TableHead />
              </tr>
            </thead>
            <tbody>
              {features.map((feature) => (
                <tr key={feature.key} className="border-b border-[#f6f3ee] last:border-0 hover:bg-[#fbfaf6]">
                  {editingFeatureKey === feature.key ? (
                    <>
                      <TableCell className="font-semibold text-[#0b1020]">{feature.name}</TableCell>
                      <TableCell className="text-slate-500">{feature.description}</TableCell>
                      <TableCell className="text-xs text-slate-500">
                        {feature.includedOnRegistration ? 'Yes' : 'No'}
                      </TableCell>
                      <TableCell>
                        <input
                          required
                          type="number"
                          min="0"
                          step="1"
                          aria-label={`${feature.name} price`}
                          value={featurePrice}
                          onChange={(event) => setFeaturePrice(event.target.value)}
                          className="h-9 w-28 rounded-lg border border-[#e8e4dc] px-2 outline-none ring-[#c6a15b] focus:ring-2"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <button type="submit" disabled={savingFeature} className="h-9 rounded-full bg-[#0b1020] px-3 text-xs font-semibold text-[#e8c872] disabled:opacity-50">
                            {savingFeature ? 'Saving…' : 'Save'}
                          </button>
                          <button type="button" onClick={closeFeatureEdit} className="h-9 rounded-full px-3 text-xs font-semibold text-slate-600 ring-1 ring-[#e8e4dc]">
                            Cancel
                          </button>
                        </div>
                      </TableCell>
                    </>
                  ) : (
                    <>
                      <TableCell className="font-semibold text-[#0b1020]">{feature.name}</TableCell>
                      <TableCell className="text-slate-500">{feature.description}</TableCell>
                      <TableCell>
                        {feature.includedOnRegistration ? (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                            Yes
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                            Optional
                          </span>
                        )}
                      </TableCell>
                      <TableCell>{formatMoney(feature.monthlyPrice, feature.currency)}</TableCell>
                      <TableCell>
                        <button
                          type="button"
                          onClick={() => startFeatureEdit(feature)}
                          className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0b1020] ring-1 ring-[#e8e4dc] hover:bg-[#f8f1de]"
                        >
                          Edit
                        </button>
                      </TableCell>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </form>
      </AdminPanel>

      <AdminPanel>
        <div className="border-b border-[#f1ece4] px-4 py-3">
          <h2 className="text-sm font-semibold text-[#0b1020]">Merchants</h2>
          <p className="text-xs text-slate-500">Active rooms pick the baseline. Monthly adds the modules that merchant has turned on.</p>
        </div>
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="border-b border-[#f1ece4]">
            <tr>
              <TableHead>Merchant</TableHead>
              <TableHead>Rooms</TableHead>
              <TableHead>Maximum</TableHead>
              <TableHead>Per room</TableHead>
              <TableHead>Modules</TableHead>
              <TableHead>Monthly</TableHead>
            </tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id} className="border-b border-[#f6f3ee] last:border-0 hover:bg-[#fbfaf6]">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar name={row.name} />
                    <div>
                      <p className="font-semibold text-[#0b1020]">{row.name}</p>
                      <p className="text-xs text-slate-500">{row.email}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="tabular-nums font-semibold text-[#0b1020]">{row.rooms}</TableCell>
                <TableCell>{row.plan ? maximumLabel(row.plan.maxRooms) : '—'}</TableCell>
                <TableCell>{row.plan ? formatMoney(row.plan.pricePerRoom, row.plan.currency) : '—'}</TableCell>
                <TableCell className="tabular-nums">{row.activeModules ?? 0}</TableCell>
                <TableCell className="font-semibold text-[#0b1020]">{row.plan ? formatMoney(row.plan.monthly, row.plan.currency) : '—'}</TableCell>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && visible.length === 0 ? <p className="px-4 py-8 text-sm text-slate-500">No merchants match this search.</p> : null}
        {loading ? <p className="px-4 py-8 text-sm text-slate-500">Loading subscriptions…</p> : null}
      </AdminPanel>
    </>
  )
}

export default AdminSubscriptionsPage
