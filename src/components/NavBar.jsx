import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function NavBar() {
  const { profile, isAgent, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <header className="border-b border-slate-800 bg-slate-850/60 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-display font-semibold text-lg tracking-tight">
          Desk<span className="text-accent">Hub</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          <Link to="/tickets" className="text-slate-300 hover:text-white transition">
            Tickets
          </Link>
          {isAgent && (
            <Link to="/dashboard" className="text-slate-300 hover:text-white transition">
              Dashboard
            </Link>
          )}
          <Link
            to="/tickets/new"
            className="bg-accent text-white px-3 py-1.5 rounded-md font-medium hover:bg-accent/90 transition"
          >
            New ticket
          </Link>
          <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
            <span className="text-slate-400 hidden sm:inline">
              {profile?.full_name || profile?.email}
              {isAgent && <span className="ml-1.5 text-xs text-accent">· agent</span>}
            </span>
            <button
              onClick={handleSignOut}
              className="text-slate-400 hover:text-white transition"
            >
              Sign out
            </button>
          </div>
        </nav>
      </div>
    </header>
  )
}
