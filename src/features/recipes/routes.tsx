import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ProtectedRoute } from '@/shared/components/ProtectedRoute';

const RecetasPage      = lazy(() => import('./pages/RecetasPage'));
const RecetaDetailPage = lazy(() => import('./pages/RecetaDetailPage'));

export const recipesRoutes: RouteObject[] = [
  {
    path: '/recetas',
    element: (
      <ProtectedRoute>
        <RecetasPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/recetas/:id',
    element: (
      <ProtectedRoute>
        <RecetaDetailPage />
      </ProtectedRoute>
    ),
  },
];
