import type { MealType } from "@/shared/types";

export type RecipeDifficulty = "easy" | "medium";

/* ── Backend shapes (snake_case) ────────────────────────────── */

export interface RecipeBackend {
  id: number;
  name: string;
  description: string;
  meal_type: MealType;
  prep_time_min: number;
  difficulty: RecipeDifficulty;
  calories: number;
  protein_g: string;
  carbs_g: string;
  fat_g: string;
  fiber_g: string;
  is_sin_tacc: boolean;
  is_sin_lactosa: boolean;
  is_sin_azucar: boolean;
  is_bajo_ig: boolean;
  ingredients: string[];
  steps: string[];
  image_url?: string | null;
  requires_specialty_ingredients: boolean;
  is_favorited: boolean;
}

export interface RecipeListBackend {
  count: number;
  next: string | null;
  previous: string | null;
  results: RecipeBackend[];
}

export interface RecipeFavoriteBackend {
  id: number;
  recipe: number;
  idempotency_key?: string | null;
  synced_at?: string | null;
}

export interface ShoppingListBackend {
  ingredients: string[];
  recipes_included: {
    recipe_id: number;
    recipe_name: string;
    ingredients_from_recipe: string[];
  }[];
}

/* ── Frontend shapes (camelCase) ────────────────────────────── */

export interface Recipe {
  id: number;
  name: string;
  description: string;
  mealType: MealType;
  prepTimeMin: number;
  difficulty: RecipeDifficulty;
  calories: number;
  proteinG: string;
  carbsG: string;
  fatG: string;
  fiberG: string;
  isSinTacc: boolean;
  isSinLactosa: boolean;
  isSinAzucar: boolean;
  isBajoIg: boolean;
  ingredients: string[];
  steps: string[];
  imageUrl?: string | null;
  requiresSpecialtyIngredients: boolean;
  isFavorited: boolean;
}

export interface RecipeListResponse {
  count: number;
  next: string | null;
  previous: string | null;
  results: Recipe[];
  glycemicNote?: string | null;
}

export interface RecipeFavorite {
  id: number;
  recipe: number;
  idempotencyKey?: string | null;
  syncedAt?: string | null;
}

export interface ShoppingList {
  ingredients: string[];
  recipesIncluded: {
    recipeId: number;
    recipeName: string;
    ingredientsFromRecipe: string[];
  }[];
}

/* ── Shopping-list item (persisted) ────────────────────────── */

export interface ShoppingListItemBackend {
  id: number;
  name: string;
  quantity?: number | null;
  unit?: string | null;
  category?: string | null;
  checked?: boolean;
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

export interface RecipeFilters {
  page?: number;
  mealType?: MealType;
  minProtein?: number;
  maxPrep?: number;
  difficulty?: RecipeDifficulty;
  bajoIg?: boolean;
  favoritesOnly?: boolean;
  localOnly?: boolean;
}
