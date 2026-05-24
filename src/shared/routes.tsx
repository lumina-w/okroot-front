import { lazy } from 'react';
import type { RouteObject } from 'react-router-dom';

const TermsPage   = lazy(() => import('./pages/TermsPage'));
const PrivacyPage = lazy(() => import('./pages/PrivacyPage'));

export const sharedRoutes: RouteObject[] = [
  { path: '/terms', element: <TermsPage /> },
  { path: '/privacy', element: <PrivacyPage /> },
];
