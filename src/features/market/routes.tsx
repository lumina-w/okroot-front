import { lazy } from "react";
import type { RouteObject } from "react-router-dom";
import { ProtectedRoute } from "@/shared/components/ProtectedRoute";

const MercadoPage = lazy(() => import("./pages/MercadoPage"));

export const marketRoutes: RouteObject[] = [
  {
    path: "/mercado",
    element: (
      <ProtectedRoute>
        <MercadoPage />
      </ProtectedRoute>
    ),
  },
];
