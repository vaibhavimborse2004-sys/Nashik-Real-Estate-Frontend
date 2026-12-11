import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@/context/AuthContext';
import { LoadingState } from '@/components/common/States';
import type { Role } from '@/types';
import { homeForRole } from '@/utils/format';

/** Gate for authenticated areas. Pass `roles` to restrict by role. */
export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingState message="Checking your session…" className="min-h-screen" />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/forbidden" replace />;
  return <Outlet />;
}

/** Keeps signed-in users away from login/register. */
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <LoadingState message="Loading…" className="min-h-screen" />;
  if (user) return <Navigate to={homeForRole(user.role)} replace />;
  return <Outlet />;
}
