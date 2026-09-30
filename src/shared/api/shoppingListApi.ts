import { request, unwrapData } from "@/shared/api/client";
import { apiRoutes } from "@/shared/api/routes";

/* ── Backend shapes (snake_case) ────────────────────────────── */

export interface ShoppingListBackend {
  ingredients: string[];
  recipes_included: {
    recipe_id: number;
    recipe_name: string;
    ingredients_from_recipe: string[];
  }[];
}

export interface ShoppingListItemBackend {
  id: number;
  name: string;
  quantity?: number | null;
  unit?: string | null;
  category?: string | null;
  checked?: boolean;
}

/* ── Frontend shapes (camelCase) ────────────────────────────── */

export interface ShoppingList {
  ingredients: string[];
  recipesIncluded: {
    recipeId: number;
    recipeName: string;
    ingredientsFromRecipe: string[];
  }[];
}

export interface ShoppingListItem {
  id: number;
  name: string;
  quantity: number | null;
  unit: string | null;
  category: string | null;
  checked: boolean;
}

export interface AddShoppingListItemPayload {
  name: string;
  quantity?: number;
  unit?: string;
  category?: string;
}

export interface UpdateShoppingListItemPayload {
  name?: string;
  quantity?: number | null;
  unit?: string | null;
  category?: string | null;
  checked?: boolean;
}

/* ── Mappers ─────────────────────────────────────────────────── */

export function mapShoppingList(b: ShoppingListBackend): ShoppingList {
  return {
    ingredients: b.ingredients ?? [],
    recipesIncluded: (b.recipes_included ?? []).map((r) => ({
      recipeId: r.recipe_id,
      recipeName: r.recipe_name,
      ingredientsFromRecipe: r.ingredients_from_recipe ?? [],
    })),
  };
}

export function mapShoppingListItem(
  b: ShoppingListItemBackend,
): ShoppingListItem {
  return {
    id: b.id,
    name: b.name,
    quantity: b.quantity ?? null,
    unit: b.unit ?? null,
    category: b.category ?? null,
    checked: b.checked ?? false,
  };
}

/* ── API ─────────────────────────────────────────────────────── */

export const shoppingListApi = {
  getShoppingList(): Promise<ShoppingList> {
    return request<unknown>(apiRoutes.recipes.shoppingList).then((r) =>
      mapShoppingList(unwrapData<ShoppingListBackend>(r)),
    );
  },

  /** GET persisted items; accepts `{ data: { items } }`, `{ items }` or a raw array. */
  listShoppingItems(): Promise<ShoppingListItem[]> {
    return request<unknown>(apiRoutes.recipes.shoppingItems).then((r) => {
      const container = unwrapData<unknown>(r);
      const items =
        container && typeof container === "object" && "items" in container
          ? (container as { items: unknown }).items
          : container;
      return Array.isArray(items)
        ? (items as ShoppingListItemBackend[]).map(mapShoppingListItem)
        : [];
    });
  },

  /**
   * Adds each ingredient not already on the persisted list (case-insensitive,
   * trimmed name match). Used when a recipe is favorited so its ingredients
   * land on "Mi lista". Returns the items created.
   */
  async addIngredients(ingredients: string[]): Promise<ShoppingListItem[]> {
    const normalize = (s: string) => s.trim().toLowerCase();
    const existing = await shoppingListApi.listShoppingItems();
    const seen = new Set(existing.map((it) => normalize(it.name)));
    const created: ShoppingListItem[] = [];
    for (const raw of ingredients) {
      const name = raw.trim();
      const key = normalize(name);
      if (!name || seen.has(key)) continue;
      seen.add(key);
      created.push(await shoppingListApi.addShoppingItem({ name }));
    }
    return created;
  },

  addShoppingItem(
    payload: AddShoppingListItemPayload,
  ): Promise<ShoppingListItem> {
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
