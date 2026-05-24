import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

import { ProtectedRoute } from '@/shared/components/ProtectedRoute';

const ShoppingListPage   = lazy(() => import('./pages/ShoppingListPage'));
const ShoppingList       = lazy(() => import('./pages/ShoppingList'));
const ShoppingListUpload = lazy(() => import('./pages/ShoppingListUpload'));

export const shoppingRoutes: RouteObject[] = [
  {
    path: '/recetas/shopping-list',
    element: (
      <ProtectedRoute>
        <ShoppingListPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '/lista',
    element: (
      <ProtectedRoute>
        <ShoppingList />
      </ProtectedRoute>
    ),
  },
  {
    path: '/lista/subir',
    element: (
      <ProtectedRoute>
        <ShoppingListUpload />
      </ProtectedRoute>
    ),
  },
];
