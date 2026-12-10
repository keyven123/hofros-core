import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiFetch } from '../utils/api'

const emptyForm = {
  merchantId: '',
}

function TicketocConnectPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [settings, setSettings] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [testResult, setTestResult] = useState(null)
  const [catalog, setCatalog] = useState({ hofrosRooms: [], ticketocRooms: [] })
  const [selections, setSelections] = useState({})
  const [roomsLoading, setRoomsLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await apiFetch('/v1/booking-portals/ticketoc/settings')
      const next = data?.settings ?? null
      setSettings(next)
      setForm({
        merchantId: next?.merchantId || next?.organizationUuid || '',
      })
    } catch (requestError) {
      setError(requestError?.message || 'Could not load Ticketoc settings.')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadRooms = useCallback(async () => {
    setRoomsLoading(true)
    try {
      const data = await apiFetch('/v1/booking-portals/ticketoc/rooms')
      const hofrosRooms = Array.isArray(data?.hofrosRooms) ? data.hofrosRooms : []
      const ticketocRooms = Array.isArray(data?.ticketocRooms) ? data.ticketocRooms : []
      const next = {}
      ticketocRooms.forEach((room) => {
        if (room?.hofrosUnitId && room?.unitUuid) next[String(room.hofrosUnitId).toLowerCase()] = room.unitUuid
      })
      setCatalog({ hofrosRooms, ticketocRooms })
      setSelections(next)
    } catch (requestError) {
      setError(requestError?.message || 'Could not load rooms to map.')
    } finally {
      setRoomsLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    if (settings?.isConnected) void loadRooms()
  }, [settings?.isConnected, loadRooms])

  async function testConnection() {
    setBusy('test')
    setError('')
    setNotice('')
    setTestResult(null)
    try {
      const data = await apiFetch('/v1/booking-portals/ticketoc/test', {
        method: 'POST',
        body: JSON.stringify({
          merchant_id: form.merchantId.trim(),
        }),
      })
      setTestResult(data?.result ?? null)
      setNotice(data?.message || 'Ticketoc merchant ID is valid.')
    } catch (requestError) {
      setError(requestError?.message || 'Connection test failed.')
    } finally {
      setBusy('')
    }
  }

  async function connect() {
    setBusy('connect')
    setError('')
    setNotice('')
    try {
      const data = await apiFetch('/v1/booking-portals/ticketoc/connect', {
        method: 'POST',
        body: JSON.stringify({
          merchant_id: form.merchantId.trim(),
        }),
      })
      setSettings(data?.settings ?? null)
      setNotice(data?.message || 'Ticketoc connected. Map your rooms below.')
    } catch (requestError) {
      setError(requestError?.message || 'Could not connect Ticketoc.')
    } finally {
      setBusy('')
    }
  }

  async function disconnect() {
    if (!window.confirm('Disconnect Ticketoc from Hofros? Sync will stop until you reconnect.')) return
    setBusy('disconnect')
    setError('')
    setNotice('')
    try {
      const data = await apiFetch('/v1/booking-portals/ticketoc/disconnect', { method: 'POST' })
      setSettings(data?.settings ?? null)
      setNotice(data?.message || 'Ticketoc disconnected.')
      setTestResult(null)
      setForm({ merchantId: '' })
      setCatalog({ hofrosRooms: [], ticketocRooms: [] })
      setSelections({})
    } catch (requestError) {
      setError(requestError?.message || 'Could not disconnect Ticketoc.')
    } finally {
      setBusy('')
    }
  }

  async function saveMapping() {
    setBusy('map')
    setError('')
    setNotice('')
    try {
      const mappings = catalog.hofrosRooms.map((room) => ({
        hofros_unit_id: room.id,
        hofros_property_id: room.propertyId,
        stay_unit_uuid: selections[String(room.id || '').toLowerCase()] || null,
      }))
      const data = await apiFetch('/v1/booking-portals/ticketoc/room-mappings', {
        method: 'PUT',
        body: JSON.stringify({ mappings }),
      })
      if (data?.settings) setSettings(data.settings)
      const hofrosRooms = Array.isArray(data?.hofrosRooms) ? data.hofrosRooms : catalog.hofrosRooms
      const ticketocRooms = Array.isArray(data?.ticketocRooms) ? data.ticketocRooms : catalog.ticketocRooms
      const next = {}
      ticketocRooms.forEach((room) => {
        if (room?.hofrosUnitId && room?.unitUuid) next[String(room.hofrosUnitId).toLowerCase()] = room.unitUuid
      })
      setCatalog({ hofrosRooms, ticketocRooms })
      setSelections(next)
      setNotice(data?.message || 'Room mapping saved.')
    } catch (requestError) {
      setError(requestError?.message || 'Could not save the room mapping.')
    } finally {
      setBusy('')
    }
  }

  const connected = Boolean(settings?.isConnected)
  const apiConfigured = settings?.apiConfigured !== false
  const canSubmit = apiConfigured && form.merchantId.trim().length >= 32

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
      <button
        type="button"
        onClick={() => navigate('/bookingportals')}
        className="mb-4 text-sm font-bold text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline"
      >
        ← Back to Booking Portals
      </button>

      <div className="overflow-hidden rounded-2xl border border-amber-100 bg-white shadow-sm">
        <div className="border-b border-amber-100 bg-gradient-to-r from-amber-50 via-white to-sky-50 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3">
            <div className="inline-flex h-12 w-[4.75rem] shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <img src="/portal-logos/ticketoc.png?v=3" alt="Ticketoc" className="h-full w-full object-contain p-1.5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-[#0f3f73]">Ticketoc integration</h1>
              <p className="mt-1 text-sm text-slate-600">
                Enter your Ticketoc merchant ID (organization UUID). Create rooms in Hofros and stays in
                Ticketoc, then map them here. Connecting does not create Ticketoc rooms.
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-500">
                {connected ? (
                  <span className="text-emerald-700">
                    ✓ Connected{settings?.organizationName ? ` · ${settings.organizationName}` : ''}
                  </span>
                ) : (
                  <span>✕ Not connected</span>
                )}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4 px-5 py-5 sm:px-6">
          {loading ? <p className="text-sm text-slate-500">Loading Ticketoc settings…</p> : null}

          {notice ? (
            <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">{notice}</p>
          ) : null}
          {error ? (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-900">{error}</p>
          ) : null}

          {!loading && !apiConfigured ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Ticketoc partner API is not configured yet. Ask a Hofros admin to set the Ticketoc API base URL under
              Partner integrations.
            </p>
          ) : null}
          {!loading && apiConfigured && settings?.stayConnected === false ? (
            <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950">
              Ticketoc Stay is not connected yet. Ask a Hofros admin to paste the partner key and click Connect Stay.
            </p>
          ) : null}

          {!loading ? (
            <>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-center">
                  <p className="text-lg font-black leading-none text-[#0f3f73]">
                    {connected ? settings?.listingCount ?? 0 : '—'}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Mapped</p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 px-3 py-2.5 text-center">
                  <p className="text-sm font-bold leading-none text-[#0f3f73]">
                    {connected && settings?.lastSync ? new Date(settings.lastSync).toLocaleString() : '—'}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Last sync</p>
                </div>
              </div>

              <label className="block">
                <span className="mb-1 block text-sm font-semibold text-slate-800">Merchant ID</span>
                <input
                  type="text"
                  value={form.merchantId}
                  onChange={(event) => setForm({ merchantId: event.target.value })}
                  placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 font-mono text-sm outline-none focus:ring-2 focus:ring-blue-200"
                />
                <span className="mt-1 block text-xs text-slate-500">
                  This is the Ticketoc organization UUID for the merchant account.
                </span>
              </label>

              {testResult ? (
                <div className="rounded-xl border border-sky-100 bg-sky-50 px-3 py-2 text-sm text-sky-950">
                  <p className="font-semibold">Test passed</p>
                  <p className="mt-1 text-xs">
                    Organization: {testResult.organizationName || testResult.organizationUuid || testResult.merchantId || '—'}
                    {typeof testResult.listingCount === 'number' ? ` · ${testResult.listingCount} Hofros rooms ready to map` : ''}
                  </p>
                </div>
              ) : null}

              {connected ? (
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700">
                  <p>
                    <span className="font-semibold">Merchant ID:</span>{' '}
                    <span className="font-mono text-xs">{settings?.merchantId || settings?.organizationUuid || '—'}</span>
                  </p>
                  <p className="mt-1">
                    <span className="font-semibold">Org:</span>{' '}
                    {settings?.organizationName || '—'}
                  </p>
                  <p className="mt-1">
                    <span className="font-semibold">Mapped:</span> {settings?.listingCount ?? 0}
                    {settings?.lastSync ? ` · Last sync ${new Date(settings.lastSync).toLocaleString()}` : ''}
                  </p>
                  {settings?.lastError ? (
                    <p className="mt-1 text-rose-700">Last error: {settings.lastError}</p>
                  ) : null}
                </div>
              ) : null}

              {connected ? (
                <div className="rounded-xl border border-slate-200 bg-white">
                  <div className="border-b border-slate-100 px-3 py-3">
                    <p className="text-sm font-bold text-slate-900">Room mapping</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Each Hofros room stays in Hofros. Pick the Ticketoc Stay room the merchant created for it.
                    </p>
                  </div>
                  {roomsLoading ? (
                    <p className="px-3 py-4 text-sm text-slate-500">Loading rooms…</p>
                  ) : catalog.hofrosRooms.length === 0 ? (
                    <p className="px-3 py-4 text-sm text-slate-500">
                      This Hofros account has no rooms yet. Create them here first. They are not added to Ticketoc automatically.
                    </p>
                  ) : catalog.ticketocRooms.length === 0 ? (
                    <p className="px-3 py-4 text-sm text-slate-500">
                      Ticketoc has no stay rooms for this merchant yet. Create the stay and its rooms in Ticketoc, then map them here.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {catalog.hofrosRooms.map((room) => {
                        const roomKey = String(room.id || '').toLowerCase()
                        const selected = selections[roomKey] || ''
                        return (
                          <div key={room.id} className="grid gap-2 px-3 py-3 sm:grid-cols-[1fr_1fr] sm:items-center">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">{room.name}</p>
                              <p className="text-xs text-slate-500">{room.propertyName || 'Hofros room'}</p>
                            </div>
                            <select
                              value={selected}
                              onChange={(event) => setSelections((current) => ({ ...current, [roomKey]: event.target.value }))}
                              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-200"
                            >
                              <option value="">Not mapped</option>
                              {catalog.ticketocRooms.map((ticketocRoom) => {
                                const takenBy = Object.entries(selections).find(([, unitUuid]) => unitUuid === ticketocRoom.unitUuid)?.[0]
                                const taken = Boolean(takenBy && takenBy !== roomKey)
                                return (
                                  <option key={ticketocRoom.unitUuid} value={ticketocRoom.unitUuid} disabled={taken}>
                                    {ticketocRoom.stayName} · {ticketocRoom.unitName}
                                  </option>
                                )
                              })}
                            </select>
                          </div>
                        )
                      })}
                    </div>
                  )}
                  {catalog.hofrosRooms.length > 0 && catalog.ticketocRooms.length > 0 ? (
                    <div className="flex justify-end border-t border-slate-100 px-3 py-3">
                      <button
                        type="button"
                        disabled={Boolean(busy)}
                        onClick={saveMapping}
                        className="rounded-xl bg-[#0f3f73] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#0c325c] disabled:opacity-60"
                      >
                        {busy === 'map' ? 'Saving…' : 'Save mapping'}
                      </button>
                    </div>
                  ) : null}
                </div>
              ) : null}

              <div className="flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                {connected ? (
                  <button
                    type="button"
                    disabled={Boolean(busy)}
                    onClick={disconnect}
                    className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                  >
                    {busy === 'disconnect' ? 'Disconnecting…' : 'Disconnect'}
                  </button>
                ) : null}
                <button
                  type="button"
                  disabled={Boolean(busy) || !canSubmit}
                  onClick={testConnection}
                  className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50 disabled:opacity-60"
                >
                  {busy === 'test' ? 'Testing…' : 'Test connection'}
                </button>
                <button
                  type="button"
                  disabled={Boolean(busy) || !canSubmit}
                  onClick={connect}
                  className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
                >
                  {busy === 'connect' ? 'Connecting…' : connected ? 'Reconnect' : 'Connect Ticketoc'}
                </button>
              </div>
            </>
          ) : null}
        </div>
      </div>
    </div>
  )
}

export default TicketocConnectPage
