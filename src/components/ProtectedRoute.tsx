<<<<<<< HEAD
import { Navigate } from 'react-router-dom';

import { Spinner } from '@/components/ui';
=======
import { Navigate, useLocation } from 'react-router-dom';
>>>>>>> 8cbd90c ([UPDATING] --login-integration)
import { useAuthStore } from '@/stores/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
<<<<<<< HEAD
  const status = useAuthStore((s) => s.status);

  if (status === 'idle' || status === 'loading') {
    return (
      <div
        className="min-h-dvh flex items-center justify-center"
        aria-label="Cargando…"
        role="status"
      >
        <Spinner size={40} />
      </div>
    );
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />;
=======
  const access = useAuthStore((s) => s.access);
  const user   = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!access || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
>>>>>>> 8cbd90c ([UPDATING] --login-integration)
  }

  return <>{children}</>;
}
