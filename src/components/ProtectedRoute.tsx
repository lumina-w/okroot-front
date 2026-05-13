interface ProtectedRouteProps {
  children: React.ReactNode;
}

/**
 * Route guard stub — always passes through.
 * Wire up auth redirect here when sign-in is implemented:
 *
 *   const status = useAuthStore((s) => s.status);
 *   if (status === 'unauthenticated') return <Navigate to="/login" replace />;
 */
export function ProtectedRoute({ children }: ProtectedRouteProps) {
  return <>{children}</>;
}
