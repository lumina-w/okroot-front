import { Navigate } from 'react-router-dom';

import { Spinner } from '@/components/ui';
import { useAuthStore } from '@/stores/auth';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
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
  }

  return <>{children}</>;
}
