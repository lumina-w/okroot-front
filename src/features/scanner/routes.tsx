import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ProtectedRoute } from '@/shared/components/ProtectedRoute';

const ScannerPage = lazy(() => import('./pages/ScannerPage'));

export const scannerRoutes: RouteObject[] = [
  {
    path: '/scanner',
    element: (
      <ProtectedRoute>
        <ScannerPage />
      </ProtectedRoute>
    ),
  },
];
