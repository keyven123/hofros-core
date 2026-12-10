import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiFetch } from '../utils/api'

function GripIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden>
      <circle cx="9" cy="7" r="1.3" />
      <circle cx="15" cy="7" r="1.3" />
      <circle cx="9" cy="12" r="1.3" />
      <circle cx="15" cy="12" r="1.3" />
      <circle cx="9" cy="17" r="1.3" />
      <circle cx="15" cy="17" r="1.3" />
    </svg>
  )
}

export default function RoomUnitsPage() {
  const { unitId } = useParams()
  const [room, setRoom] = useState(null)
  const [names, setNames] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dragName, setDragName] = useState(null)
  const [dragOverName, setDragOverName] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      setError('')
      try {
        const data = await apiFetch('/v1/configuration/units')
        const units = Array.isArray(data?.units) ? data.units : []
        const found = units.find((unit) => String(unit.uuid) === String(unitId)) || null
        if (!cancelled) {
          setRoom(found)
          setNames(
            Array.isArray(found?.unitNames)
              ? found.unitNames.map((name) => String(name).trim()).filter(Boolean)
              : [],
          )
          if (!found) setError('This room could not be found.')
        }
      } catch (requestError) {
        if (!cancelled) setError(requestError.message || 'Could not load units.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    void load()
    return () => {
      cancelled = true
    }
  }, [unitId])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return names.map((name, index) => ({ name, index }))
    return names
      .map((name, index) => ({ name, index }))
      .filter((row) => row.name.toLowerCase().includes(query))
  }, [names, search])

  async function handleDrop(targetName) {
    const source = dragName
    setDragName(null)
    setDragOverName(null)
    if (!source || source === targetName || search.trim()) return

    const from = names.indexOf(source)
    const to = names.indexOf(targetName)
    if (from < 0 || to < 0) return
    const next = [...names]
    const [moved] = next.splice(from, 1)
    next.splice(to, 0, moved)
    setNames(next)

    try {
      await apiFetch(`/v1/configuration/units/${unitId}`, {
        method: 'PUT',
        body: JSON.stringify({ unitNames: next }),
      })
    } catch (requestError) {
      setError(requestError.message || 'Could not save the unit order.')
      setNames(names)
    }
  }

  return (
    <div className="flex min-h-full w-full min-w-0 flex-col p-4">
      <div className="mb-4 flex items-center gap-3">
        <Link
          to="/configuration?tab=units"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
          aria-label="Back to rooms"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M15 18 9 12l6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-black tracking-tight text-[#0f3f73]">
            {room?.name || 'Units'}
          </h1>
          {room ? (
            <p className="truncate text-xs text-slate-500">
              {room.propertyName || 'No accommodation'}
              {room.type ? ` · ${room.type}` : ''}
            </p>
          ) : null}
        </div>
      </div>

      <p className="max-w-3xl text-sm text-slate-600">
        These unit names appear on the calendar in this order. Drag a row up or down to change it.
      </p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by unit name"
          className="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-slate-300 focus:ring-2 focus:ring-slate-200"
        />
        <p className="text-xs font-semibold text-slate-500">
          {names.length} {names.length === 1 ? 'unit' : 'units'}
        </p>
      </div>

      {error ? <p className="mt-3 text-sm font-medium text-rose-600">{error}</p> : null}

      <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {loading ? (
          <p className="px-4 py-8 text-sm text-slate-500">Loading units…</p>
        ) : names.length === 0 ? (
          <p className="px-4 py-8 text-sm text-slate-500">
            This room has no unit names yet. Add them from the room editor. Until then it counts as 1 unit.
          </p>
        ) : visible.length === 0 ? (
          <p className="px-4 py-8 text-sm text-slate-500">No units match that search.</p>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <tr>
                <th className="w-16 px-3 py-3">#</th>
                <th className="px-4 py-3">Name</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr
                  key={row.name}
                  onDragOver={(event) => {
                    event.preventDefault()
                    if (dragName && dragName !== row.name) setDragOverName(row.name)
                  }}
                  onDrop={(event) => {
                    event.preventDefault()
                    void handleDrop(row.name)
                  }}
                  className={`border-t border-slate-100 ${
                    dragOverName === row.name ? 'bg-sky-50' : ''
                  } ${dragName === row.name ? 'opacity-50' : ''}`}
                >
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <div
                        role="button"
                        tabIndex={search.trim() ? -1 : 0}
                        draggable={!search.trim()}
                        aria-label={`Drag ${row.name} to reorder`}
                        title={search.trim() ? 'Clear the search to reorder' : 'Drag up or down'}
                        onDragStart={(event) => {
                          event.dataTransfer.effectAllowed = 'move'
                          event.dataTransfer.setData('text/plain', row.name)
                          setDragName(row.name)
                        }}
                        onDragEnd={() => {
                          setDragName(null)
                          setDragOverName(null)
                        }}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-400 ${
                          search.trim()
                            ? 'cursor-not-allowed opacity-40'
                            : 'cursor-grab hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing'
                        }`}
                      >
                        <GripIcon />
                      </div>
                      <span className="tabular-nums text-slate-500">{row.index + 1}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-semibold text-[#2b5aed]">{row.name}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
