import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Spinner } from '@/shared/ui';
import { ProtectedRoute } from '@/shared/components/ProtectedRoute';
import { PhoneFrame } from '@/shared/layout/PhoneFrame';
import { syncService } from '@/shared/sync/syncService';
import { useSyncReconciliation } from '@/shared/sync/useSyncReconciliation';
import { useSubscription } from '@/features/payments/hooks/useSubscription';

const LoginPage         = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage      = lazy(() => import('@/features/auth/pages/RegisterPage'));
const OnboardingPage    = lazy(() => import('@/features/auth/pages/OnboardingPage'));
const ScannerPage       = lazy(() => import('@/features/scanner/pages/ScannerPage'));
const DiarioPage        = lazy(() => import('@/features/diary/pages/DiarioPage'));
const RecetasPage       = lazy(() => import('@/features/recipes/pages/RecetasPage'));
const RecetaDetailPage  = lazy(() => import('@/features/recipes/pages/RecetaDetailPage'));
const ShoppingListPage  = lazy(() => import('@/features/shopping/pages/ShoppingListPage'));
const ShoppingList      = lazy(() => import('@/features/shopping/pages/ShoppingList'));
const ShoppingListUpload = lazy(() => import('@/features/shopping/pages/ShoppingListUpload'));
const InsightsPage      = lazy(() => import('@/features/insights/pages/InsightsPage'));
const ProfilePage       = lazy(() => import('@/features/auth/pages/ProfilePage'));
const Upgrade           = lazy(() => import('@/features/payments/pages/Upgrade'));
const PaymentSuccess    = lazy(() => import('@/features/payments/pages/PaymentSuccess'));
const PaymentError      = lazy(() => import('@/features/payments/pages/PaymentError'));
const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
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

export default function App() {
  useSyncReconciliation();
  useSubscription(); // initial GET /users/subscription/ on app mount

  useEffect(() => {
    syncService.start();
    return () => { syncService.stop(); };
  }, []);

  return (
    <Suspense fallback={<FullPageSpinner />}>
      <Routes>
        {/* Everything runs inside the 448px device frame */}
        <Route element={<PhoneFrame />}>
          {/* Root → login (auth flow redirects to /scanner when authed) */}
          <Route path="/" element={<Navigate to="/login" replace />} />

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

          {/* Shopping list — CSV upload + weekly rotation (offline-first) */}
          <Route
            path="/lista"
            element={
              <ProtectedRoute>
                <ShoppingList />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lista/subir"
            element={
              <ProtectedRoute>
                <ShoppingListUpload />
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
          {/* Payments / subscription */}
          <Route
            path="/upgrade"
            element={
              <ProtectedRoute>
                <Upgrade />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payments/success"
            element={
              <ProtectedRoute>
                <PaymentSuccess />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payments/error"
            element={
              <ProtectedRoute>
                <PaymentError />
              </ProtectedRoute>
            }
          />
          {/* Back-compat: old /pro route now points at the upgrade flow */}
          <Route path="/pro" element={<Navigate to="/upgrade" replace />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
