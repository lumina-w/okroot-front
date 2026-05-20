import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Spinner } from '@/components/ui';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { syncService } from '@/lib/sync';
import { useAuthStore } from '@/stores/auth';

const LoginPage         = lazy(() => import('./pages/LoginPage'));
const RegisterPage      = lazy(() => import('./pages/RegisterPage'));
const OnboardingPage    = lazy(() => import('./pages/OnboardingPage'));
const ScannerPage       = lazy(() => import('./pages/ScannerPage'));
const DiarioPage        = lazy(() => import('./pages/DiarioPage'));
const RecetasPage       = lazy(() => import('./pages/RecetasPage'));
const RecetaDetailPage  = lazy(() => import('./pages/RecetaDetailPage'));
const ShoppingListPage  = lazy(() => import('./pages/ShoppingListPage'));
const InsightsPage      = lazy(() => import('./pages/InsightsPage'));
const ProfilePage       = lazy(() => import('./pages/ProfilePage'));
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'));
const TermsPage         = lazy(() => import('./pages/TermsPage'));
const PrivacyPage       = lazy(() => import('./pages/PrivacyPage'));

function FullPageSpinner() {
  return (
    <div
      className="min-h-dvh bg-cream flex items-center justify-center"
      aria-label="Cargando…"
      role="status"
    >
      <Spinner size={40} />
    </div>
  );
}

function AppInitializer({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((s) => s.initialize);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initialize().finally(() => {
      syncService.start();
      setReady(true);
    });
    return () => { syncService.stop(); };
  }, [initialize]);

  if (!ready) return <FullPageSpinner />;
  return <>{children}</>;
}

export default function App() {
  return (
    <div className="w-full max-w-md mx-auto min-h-dvh relative bg-lavender shadow-[0_0_60px_rgba(42,22,80,0.35)] rounded-[28px] overflow-hidden">
      <Suspense fallback={<FullPageSpinner />}>
        <Routes>
          {/* Public */}
          <Route path="/login"          element={<LoginPage />} />
          <Route path="/register"       element={<RegisterPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/terms"          element={<TermsPage />} />
          <Route path="/privacy"        element={<PrivacyPage />} />

          {/* Post-register only */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          {/* Authenticated main screens */}
          <Route
            path="/scanner"
            element={
              <ProtectedRoute>
                <ScannerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/diario"
            element={
              <ProtectedRoute>
                <DiarioPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recetas"
            element={
              <ProtectedRoute>
                <RecetasPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recetas/shopping-list"
            element={
              <ProtectedRoute>
                <ShoppingListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/recetas/:id"
            element={
              <ProtectedRoute>
                <RecetaDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/insights"
            element={
              <ProtectedRoute>
                <InsightsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/perfil"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Fallbacks */}
          <Route path="/"   element={<Navigate to="/scanner" replace />} />
          <Route path="*"   element={<Navigate to="/login"   replace />} />
        </Routes>
      </Suspense>
      </AppInitializer>
    </div>
  );
}
