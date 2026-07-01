import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import NavBar from '../components/NavBar'
import { StatusBadge, PriorityBadge } from '../components/Badges'
import { fetchTickets } from '../lib/tickets'
import { useAuth } from '../contexts/AuthContext'

const STATUS_FILTERS = ['all', 'open', 'in_progress', 'resolved', 'closed']

export default function TicketList() {
  const { isAgent } = useAuth()
  const [tickets, setTickets] = useState([])
  const [statusFilter, setStatusFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    load()
  }, [])

  async function load() {
    setLoading(true)
    try {
      const data = await fetchTickets()
      setTickets(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return tickets
    return tickets.filter((t) => t.status === statusFilter)
  }, [tickets, statusFilter])

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display text-2xl font-semibold">
            {isAgent ? 'All tickets' : 'Your tickets'}
          </h1>
        </div>

        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap border transition ${
                statusFilter === s
                  ? 'bg-accent border-accent text-white'
                  : 'border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              {s === 'all' ? 'All' : s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {loading && <p className="text-slate-400 text-sm">Loading tickets…</p>}
        {error && <p className="text-rose-400 text-sm">{error}</p>}

        {!loading && filtered.length === 0 && (
          <div className="border border-dashed border-slate-700 rounded-lg py-16 text-center">
            <p className="text-slate-400 mb-3">No tickets here yet.</p>
            <Link to="/tickets/new" className="text-accent hover:underline text-sm">
              Submit your first ticket
            </Link>
          </div>
        )}

        <div className="space-y-2">
          {filtered.map((t) => (
            <Link
              key={t.id}
              to={`/tickets/${t.id}`}
              className="block border border-slate-800 hover:border-slate-600 bg-slate-850/40 rounded-lg px-5 py-4 transition"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="font-medium truncate">{t.title}</p>
                  <p className="text-sm text-slate-400 mt-0.5">
                    {isAgent
                      ? `From ${t.requester?.full_name || t.requester?.email}`
                      : t.category}
                    {t.agent && <span> · Assigned to {t.agent.full_name || t.agent.email}</span>}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  )
}
