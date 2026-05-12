import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Spinner } from '@/components/ui';
import { ProtectedRoute } from '@/components/ProtectedRoute';

const LoginPage      = lazy(() => import('./pages/LoginPage'));
const RegisterPage   = lazy(() => import('./pages/RegisterPage'));
const OnboardingPage = lazy(() => import('./pages/OnboardingPage'));
const ScannerPage    = lazy(() => import('./pages/ScannerPage'));
const DiarioPage     = lazy(() => import('./pages/DiarioPage'));
const RecetasPage    = lazy(() => import('./pages/RecetasPage'));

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

export default function App() {
  return (
    <div className="w-full max-w-md mx-auto min-h-dvh relative">
      <Suspense fallback={<FullPageSpinner />}>
        <Routes>
          {/* Public */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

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

          {/* Fallbacks */}
          <Route path="/"   element={<Navigate to="/scanner" replace />} />
          <Route path="*"   element={<Navigate to="/login"   replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}
