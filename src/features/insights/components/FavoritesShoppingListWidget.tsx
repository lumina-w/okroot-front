import { ShoppingCart } from "lucide-react";

import { Pill, Skeleton } from "@/shared/ui";
import type { FavoritesShoppingList } from "@/features/insights/types/insights";

interface FavoritesShoppingListWidgetProps {
  list: FavoritesShoppingList | undefined;
  isLoading: boolean;
  isError: boolean;
}

export function FavoritesShoppingListWidget({
  list,
  isLoading,
  isError,
}: FavoritesShoppingListWidgetProps) {
  if (isLoading) {
    return (
      <div
        className="flex flex-col gap-2"
        role="status"
        aria-label="Cargando lista de compras"
      >
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
    );
  }

  if (isError) {
    return (
      <div
        role="alert"
        className="text-body-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2"
      >
        No pudimos cargar tu lista de compras.
      </div>
    );
  }

  const recipesCount = list?.recipesIncluded.length ?? 0;
  const ingredients = list?.ingredients ?? [];

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-display font-semibold text-display-sm text-deep m-0">
        Lista de compras
      </h3>

      {ingredients.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-4 text-center">
          <ShoppingCart
            size={24}
            strokeWidth={1.8}
            className="text-muted"
            aria-hidden="true"
          />
          <p className="font-sans text-body-sm text-muted m-0">
            Todavía no tenés recetas favoritas con ingredientes pendientes.
          </p>
        </div>
      ) : (
        <>
          <p className="font-sans text-caption text-muted m-0">
            De tus {recipesCount} receta{recipesCount === 1 ? "" : "s"}{" "}
            favorita{recipesCount === 1 ? "" : "s"}
          </p>
          <ul
            className="flex flex-wrap gap-1.5 p-0 m-0 list-none"
            aria-label="Ingredientes"
          >
            {ingredients.map((ing) => (
              <li key={ing}>
                <Pill variant="condition">{ing}</Pill>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
