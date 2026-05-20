import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuthStore();
  const location = useLocation();
  if (loading) return <div className="container-page py-20 text-center text-neutral-500">Loading…</div>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />;
  return children ?? <Outlet />;
}
