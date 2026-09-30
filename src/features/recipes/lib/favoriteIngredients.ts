import type { QueryClient } from "@tanstack/react-query";

import { shoppingListApi } from "@/shared/api/shoppingListApi";

/**
 * After a recipe is favorited, copy its ingredients onto the persisted
 * shopping list ("Mi lista") and refresh every list derived from favorites.
 * Best effort: the favorite is already saved, so a failure here only leaves
 * the list unchanged.
 */
export async function addFavoriteIngredientsToShoppingList(
  queryClient: QueryClient,
  ingredients: string[],
): Promise<void> {
  if (ingredients.length > 0) {
    try {
      await shoppingListApi.addIngredients(ingredients);
    } catch {
      // Swallowed on purpose: the user can still add items by hand.
    }
  }
  void queryClient.invalidateQueries({ queryKey: ["shopping", "items"] });
  void queryClient.invalidateQueries({
    queryKey: ["insights", "favorites-shopping-list"],
  });
  void queryClient.invalidateQueries({ queryKey: ["market"] });
}
