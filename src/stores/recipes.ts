import axios from 'axios';
import { create } from 'zustand';

import { apiClient, apiRoutes } from '@/lib/api';
import { addPendingOp, db, generateIdempotencyKey } from '@/lib/db';
import { connectivityManager } from '@/lib/connectivity';
import type { Recipe, RecipeFilters } from '@/types';

interface RecipesResponse {
  data: {
    results: Recipe[];
    count?: number;
    next?: string | null;
    previous?: string | null;
  };
}

interface RecipeDetailResponse {
  data: Recipe;
}

interface ShoppingListResponse {
  data: { ingredients?: string[] } | string[];
}

function parseErrorDetail(err: unknown, fallback: string): string {
  if (!axios.isAxiosError(err)) return fallback;
  if (!err.response) return 'Error de conexión. Verificá tu internet.';
  const detail = (err.response.data as { detail?: string } | undefined)?.detail;
  return detail ?? fallback;
}

interface RecipesState {
  // List
  recipes: Recipe[];
  recipesLoading: boolean;
  recipesError: string | null;
  currentPage: number;
  hasMore: boolean;

  // Detail
  currentRecipe: Recipe | null;
  detailLoading: boolean;
  detailError: string | null;

  // Favorites — Set keeps O(1) lookups for heart icons
  favorites: Set<number>;

  // Shopping list
  shoppingList: string[];
  shoppingListLoading: boolean;
  shoppingListError: string | null;

  filters: RecipeFilters;
}

interface RecipesActions {
  getRecipes: (page?: number) => Promise<void>;
  getRecipeDetail: (id: number) => Promise<void>;
  toggleFavorite: (recipeId: number, isFavorite: boolean) => Promise<void>;
  getShoppingList: () => Promise<void>;
  setFilters: (filters: RecipeFilters) => void;
  clearError: () => void;
}

export const useRecipesStore = create<RecipesState & RecipesActions>((set, get) => ({
  recipes: [],
  recipesLoading: false,
  recipesError: null,
  currentPage: 1,
  hasMore: false,

  currentRecipe: null,
  detailLoading: false,
  detailError: null,

  favorites: new Set<number>(),

  shoppingList: [],
  shoppingListLoading: false,
  shoppingListError: null,

  filters: {},

  getRecipes: async (page = 1) => {
    set({ recipesLoading: true, recipesError: null });
    try {
      const { data } = await apiClient.get<RecipesResponse>(apiRoutes.recipes.list, {
        params: { page, ...get().filters },
      });
      const { results, next } = data.data;

      // Seed the favorites Set with any `is_favorite: true` annotations the
      // backend may have included alongside the recipes.
      const annotatedFavorites = results
        .filter((r) => r.is_favorite)
        .map((r) => r.id);

      set((state) => ({
        recipes:        page === 1 ? results : [...state.recipes, ...results],
        currentPage:    page,
        hasMore:        Boolean(next),
        recipesLoading: false,
        favorites:      annotatedFavorites.length > 0
          ? new Set([...state.favorites, ...annotatedFavorites])
          : state.favorites,
      }));
    } catch (err) {
      set({
        recipesError: parseErrorDetail(err, 'No pudimos cargar las recetas.'),
        recipesLoading: false,
      });
    }
  },

  getRecipeDetail: async (id) => {
    set({ detailLoading: true, detailError: null });
    try {
      const { data } = await apiClient.get<RecipeDetailResponse>(
        apiRoutes.recipes.detail(id),
      );
      set((state) => ({
        currentRecipe: data.data,
        detailLoading: false,
        favorites: data.data.is_favorite
          ? new Set(state.favorites).add(data.data.id)
          : state.favorites,
      }));
    } catch (err) {
      set({
        detailError: parseErrorDetail(err, 'No pudimos cargar la receta.'),
        detailLoading: false,
      });
    }
  },

  toggleFavorite: async (recipeId, isFavorite) => {
    // Optimistic update — flip the Set immediately, roll back on error.
    const prev = get().favorites;
    const next = new Set(prev);
    if (isFavorite) next.add(recipeId);
    else next.delete(recipeId);
    set({ favorites: next });

    const idempotencyKey = generateIdempotencyKey();

    try {
      if (isFavorite) {
        await apiClient.post(apiRoutes.recipes.favorite(recipeId), {
          idempotency_key: idempotencyKey,
        });
        const now = new Date().toISOString();
        await db.favorites.add({
          recipe_id: recipeId,
          idempotency_key: idempotencyKey,
          synced: true,
          synced_at: now,
          created_at: now,
        });
      } else {
        await apiClient.delete(apiRoutes.recipes.favorite(recipeId));
        await db.favorites.where('recipe_id').equals(recipeId).delete();
      }
    } catch (err) {
      const offline = !connectivityManager.isOnline() ||
        (axios.isAxiosError(err) && !err.response);

      if (offline) {
        const now = new Date().toISOString();
        if (isFavorite) {
          await db.favorites.add({
            recipe_id: recipeId,
            idempotency_key: idempotencyKey,
            synced: false,
            created_at: now,
          });
          await addPendingOp('favorite', 'create', { recipe: recipeId }, idempotencyKey);
        } else {
          await db.favorites.where('recipe_id').equals(recipeId).delete();
          await addPendingOp('favorite', 'delete', { recipe: recipeId }, idempotencyKey);
        }
        return;
      }

      // Online error: roll back optimistic flip and surface the message.
      set({
        favorites: prev,
        detailError: parseErrorDetail(err, 'No pudimos actualizar tus favoritos.'),
      });
    }
  },

  getShoppingList: async () => {
    set({ shoppingListLoading: true, shoppingListError: null });
    try {
      const { data } = await apiClient.get<ShoppingListResponse>(
        apiRoutes.recipes.shoppingList,
      );
      // Backend wrapper may be { data: { ingredients: [] } } or { data: [] }.
      const payload = data.data;
      const ingredients = Array.isArray(payload) ? payload : (payload.ingredients ?? []);
      set({ shoppingList: ingredients, shoppingListLoading: false });
    } catch (err) {
      set({
        shoppingList: [],
        shoppingListError: parseErrorDetail(err, 'No pudimos cargar la lista.'),
        shoppingListLoading: false,
      });
    }
  },

  setFilters: (filters) => set({ filters, currentPage: 1 }),

  clearError: () => set({ recipesError: null, detailError: null }),
}));
