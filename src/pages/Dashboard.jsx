import { useEffect, useMemo, useState } from 'react'
import NavBar from '../components/NavBar'
import { fetchTickets } from '../lib/tickets'

const STATUS_META = [
  { key: 'open', label: 'Open', color: 'text-accent' },
  { key: 'in_progress', label: 'In progress', color: 'text-amber-400' },
  { key: 'resolved', label: 'Resolved', color: 'text-emerald-400' },
  { key: 'closed', label: 'Closed', color: 'text-slate-400' },
]

export default function Dashboard() {
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTickets()
      .then(setTickets)
      .finally(() => setLoading(false))
  }, [])

  const counts = useMemo(() => {
    const c = { open: 0, in_progress: 0, resolved: 0, closed: 0 }
    tickets.forEach((t) => {
      c[t.status] = (c[t.status] || 0) + 1
    })
    return c
  }, [tickets])

  const unassigned = tickets.filter((t) => !t.assigned_agent_id && t.status === 'open')

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <h1 className="font-display text-2xl font-semibold mb-6">Dashboard</h1>

        {loading ? (
          <p className="text-slate-400 text-sm">Loading…</p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
              {STATUS_META.map((s) => (
                <div
                  key={s.key}
                  className="border border-slate-800 rounded-lg p-5 bg-slate-850/40"
                >
                  <p className={`font-display text-3xl font-semibold ${s.color}`}>
                    {counts[s.key] || 0}
                  </p>
                  <p className="text-sm text-slate-400 mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            <h2 className="font-display text-lg font-semibold mb-3">
              Unassigned open tickets ({unassigned.length})
            </h2>
            {unassigned.length === 0 ? (
              <p className="text-sm text-slate-500">Nothing unassigned right now.</p>
            ) : (
              <div className="space-y-2">
                {unassigned.map((t) => (
                  <a
                    key={t.id}
                    href={`/tickets/${t.id}`}
                    className="block border border-slate-800 hover:border-slate-600 rounded-lg px-5 py-3 text-sm transition"
                  >
                    {t.title}{' '}
                    <span className="text-slate-500">
                      — {t.requester?.full_name || t.requester?.email}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
