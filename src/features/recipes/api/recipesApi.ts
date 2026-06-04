import { request, apiRoutes } from "@/shared/api";
import {
  mapRecipe,
  mapShoppingList,
  mapShoppingListItem,
} from "@/features/recipes/mappers/recipeMapper";
import type {
  AddShoppingListItemPayload,
  Recipe,
  RecipeBackend,
  RecipeFavorite,
  RecipeFavoriteBackend,
  RecipeFilters,
  RecipeListResponse,
  ShoppingList,
  ShoppingListBackend,
  ShoppingListItem,
  ShoppingListItemBackend,
  UpdateShoppingListItemPayload,
} from "@/features/recipes/types/recipes";

export const recipesApi = {
  list(filters?: RecipeFilters): Promise<RecipeListResponse> {
    const params = new URLSearchParams();
    if (filters?.page) params.set("page", String(filters.page));
    if (filters?.mealType) params.set("meal_type", filters.mealType);
    if (filters?.minProtein != null)
      params.set("min_protein", String(filters.minProtein));
    if (filters?.maxPrep != null)
      params.set("max_prep", String(filters.maxPrep));
    if (filters?.difficulty) params.set("difficulty", filters.difficulty);
    if (filters?.bajoIg) params.set("bajo_ig", "true");
    if (filters?.favoritesOnly) params.set("favorites", "true");
    if (filters?.localOnly) params.set("local_only", "true");
    const qs = params.toString();
    return request<{
      count: number;
      next: string | null;
      previous: string | null;
      results: RecipeBackend[];
      glycemic_note?: string | null;
    }>(`${apiRoutes.recipes.list}${qs ? `?${qs}` : ""}`).then((r) => ({
      count: r.count,
      next: r.next,
      previous: r.previous,
      results: r.results.map(mapRecipe),
      glycemicNote: r.glycemic_note ?? null,
    }));
  },

  recommend(): Promise<Recipe[]> {
    return request<{ data: RecipeBackend[] } | RecipeBackend[]>(
      apiRoutes.recipes.recommend,
    ).then((r) => {
      const arr = Array.isArray(r) ? r : (r as { data: RecipeBackend[] }).data;
      return Array.isArray(arr) ? arr.map(mapRecipe) : [];
    });
  },

  getDetail(id: number): Promise<Recipe> {
    return request<RecipeBackend>(apiRoutes.recipes.detail(id)).then(mapRecipe);
  },

  addFavorite(recipeId: number): Promise<RecipeFavorite> {
    return request<{ data: RecipeFavoriteBackend }>(
      apiRoutes.recipes.favorite(recipeId),
      { method: "POST" },
    ).then((r) => ({
      id: r.data.id,
      recipe: r.data.recipe,
      idempotencyKey: r.data.idempotency_key ?? null,
      syncedAt: r.data.synced_at ?? null,
    }));
  },

  removeFavorite(recipeId: number): Promise<void> {
    return request<void>(apiRoutes.recipes.favorite(recipeId), {
      method: "DELETE",
    });
  },

  getShoppingList(): Promise<ShoppingList> {
    return request<ShoppingListBackend>(apiRoutes.recipes.shoppingList).then(
      mapShoppingList,
    );
  },

  /* ── Shopping-list item CRUD ────────────────────────────────── */

  listShoppingItems(): Promise<ShoppingListItem[]> {
    return request<{ data: ShoppingListItemBackend[] }>(
      apiRoutes.recipes.shoppingItems,
    ).then((r) =>
      Array.isArray(r.data)
        ? r.data.map(mapShoppingListItem)
        : [],
    );
  },

  addShoppingItem(payload: AddShoppingListItemPayload): Promise<ShoppingListItem> {
    return request<{ data: ShoppingListItemBackend }>(
      apiRoutes.recipes.shoppingItems,
      { method: "POST", body: payload },
    ).then((r) => mapShoppingListItem(r.data));
  },

  updateShoppingItem(
    id: number,
    payload: UpdateShoppingListItemPayload,
  ): Promise<ShoppingListItem> {
    return request<{ data: ShoppingListItemBackend }>(
      apiRoutes.recipes.shoppingItem(id),
      { method: "PATCH", body: payload },
    ).then((r) => mapShoppingListItem(r.data));
  },

  deleteShoppingItem(id: number): Promise<void> {
    return request<void>(apiRoutes.recipes.shoppingItem(id), {
      method: "DELETE",
    });
  },
};
