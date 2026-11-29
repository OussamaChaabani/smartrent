import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

// Route parente de toutes les pages privées
export default function ProtectedRoute() {
  const { user, signedOut } = useAuth()
  const { pathname, search, hash } = useLocation()
  if (!user) {
    const state = signedOut ? null : { from: pathname + search + hash }
    return <Navigate to="/login" replace state={state} />
  }
  return <Outlet />
}
