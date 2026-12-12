import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { homeFor } from '../utils/format'

/** Only lets users with one of the given roles through. */
export default function ProtectedRoute({ roles, children }) {
  const { user, token } = useSelector((s) => s.auth)
  if (!token) return <Navigate to="/login" replace />
  if (!user) return <div className="p-10 text-center text-slate-500">Loading…</div>
  if (roles && !roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />
  return children
}
