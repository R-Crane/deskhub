import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import NavBar from '../components/NavBar'
import { StatusBadge, PriorityBadge } from '../components/Badges'
import {
  fetchTicket,
  fetchComments,
  addComment,
  updateTicketStatus,
  assignTicket,
  fetchAgents,
} from '../lib/tickets'
import { useAuth } from '../contexts/AuthContext'

const STATUS_OPTIONS = ['open', 'in_progress', 'resolved', 'closed']

export default function TicketDetail() {
  const { id } = useParams()
  const { profile, isAgent } = useAuth()
  const [ticket, setTicket] = useState(null)
  const [comments, setComments] = useState([])
  const [agents, setAgents] = useState([])
  const [newComment, setNewComment] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    load()
  }, [id])

  async function load() {
    setLoading(true)
    try {
      const [t, c] = await Promise.all([fetchTicket(id), fetchComments(id)])
      setTicket(t)
      setComments(c)
      if (isAgent) setAgents(await fetchAgents())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  async function handleStatusChange(status) {
    const updated = await updateTicketStatus(id, status)
    setTicket((t) => ({ ...t, ...updated }))
  }

  async function handleAssign(agentId) {
    const updated = await assignTicket(id, agentId)
    await load()
  }

  async function handleAddComment(e) {
    e.preventDefault()
    if (!newComment.trim()) return
    const comment = await addComment(id, profile.id, newComment.trim())
    setComments((c) => [...c, { ...comment, author: { full_name: profile.full_name, email: profile.email } }])
    setNewComment('')
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <NavBar />
        <p className="text-slate-400 text-sm max-w-3xl mx-auto px-6 py-10">Loading…</p>
      </div>
    )
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen">
        <NavBar />
        <p className="text-rose-400 text-sm max-w-3xl mx-auto px-6 py-10">
          {error || 'Ticket not found.'}
        </p>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <NavBar />
      <main className="max-w-3xl mx-auto px-6 py-10">
        <Link to="/tickets" className="text-sm text-slate-400 hover:text-white transition">
          ← Back to tickets
        </Link>

        <div className="mt-4 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
          </div>
          <h1 className="font-display text-2xl font-semibold">{ticket.title}</h1>
          <p className="text-sm text-slate-400 mt-1 capitalize">
            {ticket.category.replace('_', ' ')} · Opened by{' '}
            {ticket.requester?.full_name || ticket.requester?.email}
          </p>
        </div>

        <div className="bg-slate-850/40 border border-slate-800 rounded-lg p-5 mb-6">
          <p className="text-sm text-slate-200 whitespace-pre-wrap">{ticket.description}</p>
        </div>

        {isAgent && (
          <div className="bg-slate-850/40 border border-slate-800 rounded-lg p-5 mb-6 space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Status</label>
              <select
                value={ticket.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="bg-slate-850 border border-slate-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent capitalize"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">Assigned agent</label>
              <select
                value={ticket.assigned_agent_id || ''}
                onChange={(e) => handleAssign(e.target.value)}
                className="bg-slate-850 border border-slate-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="">Unassigned</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.full_name || a.email}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <h2 className="font-display text-lg font-semibold mb-3">Activity</h2>
        <div className="space-y-3 mb-6">
          {comments.length === 0 && (
            <p className="text-sm text-slate-500">No comments yet.</p>
          )}
          {comments.map((c) => (
            <div key={c.id} className="border border-slate-800 rounded-lg p-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">{c.author?.full_name || c.author?.email}</span>
                <span className="text-xs text-slate-500">
                  {new Date(c.created_at).toLocaleString()}
                </span>
              </div>
              <p className="text-sm text-slate-300 whitespace-pre-wrap">{c.body}</p>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddComment} className="flex gap-2">
          <input
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment…"
            className="flex-1 bg-slate-850 border border-slate-700 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
          />
          <button
            type="submit"
            className="bg-accent hover:bg-accent/90 text-white font-medium rounded-md px-4 py-2 text-sm transition"
          >
            Post
          </button>
        </form>
      </main>
    </div>
  )
}
