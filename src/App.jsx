import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './contexts/AuthContext'
import Login from './pages/Login'
import Signup from './pages/Signup'
import TicketList from './pages/TicketList'
import NewTicket from './pages/NewTicket'
import TicketDetail from './pages/TicketDetail'
import Dashboard from './pages/Dashboard'

function ProtectedRoute({ children }) {
  const { session, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-400 text-sm">Loading…</div>
  if (!session) return <Navigate to="/login" replace />
  return children
}

function AgentRoute({ children }) {
  const { isAgent, loading } = useAuth()
  if (loading) return null
  if (!isAgent) return <Navigate to="/tickets" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route
        path="/tickets"
        element={
          <ProtectedRoute>
            <TicketList />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets/new"
        element={
          <ProtectedRoute>
            <NewTicket />
          </ProtectedRoute>
        }
      />
      <Route
        path="/tickets/:id"
        element={
          <ProtectedRoute>
            <TicketDetail />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <AgentRoute>
              <Dashboard />
            </AgentRoute>
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/tickets" replace />} />
    </Routes>
  )
}
