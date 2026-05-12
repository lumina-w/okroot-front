import { create } from 'zustand';
import type { Recipe } from '@/types';

const SEED_RECIPES: Recipe[] = [
  {
    id: 'r1',
    emoji: '🥣',
    name: 'Avena nocturna con cacao',
    meal: 'Desayuno',
    difficulty: 'Fácil',
    time: '5 min',
    tags: ['Sin TACC', 'Sin lactosa', 'Alto en proteína'],
    macros: { kcal: 320, protein: 14, carbs: 42 },
  },
  {
    id: 'r2',
    emoji: '🍳',
    name: 'Tortilla de zucchini al horno',
    meal: 'Almuerzo',
    difficulty: 'Media',
    time: '25 min',
    tags: ['Sin TACC', 'Bajo IG', 'Vegetariana'],
    macros: { kcal: 280, protein: 18, carbs: 12 },
  },
  {
    id: 'r3',
    emoji: '🥗',
    name: 'Bowl de quinoa, palta y huevo',
    meal: 'Almuerzo',
    difficulty: 'Fácil',
    time: '15 min',
    tags: ['Sin TACC', 'Sin lactosa', 'Completa'],
    macros: { kcal: 410, protein: 19, carbs: 38 },
  },
  {
    id: 'r4',
    emoji: '🐟',
    name: 'Salmón a la plancha con verdes',
    meal: 'Cena',
    difficulty: 'Fácil',
    time: '20 min',
    tags: ['Sin TACC', 'Sin lactosa', 'Alto en Omega-3'],
    macros: { kcal: 380, protein: 32, carbs: 8 },
  },
  {
    id: 'r5',
    emoji: '🍪',
    name: 'Galletas de banana y avena',
    meal: 'Snack',
    difficulty: 'Fácil',
    time: '20 min',
    tags: ['Sin TACC', 'Sin lactosa', 'Sin azúcar'],
    macros: { kcal: 95, protein: 2, carbs: 16 },
  },
];

interface RecipesState {
  recipes: Recipe[];
  favorites: string[];
}

interface RecipesActions {
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
}

export const useRecipesStore = create<RecipesState & RecipesActions>((set, get) => ({
  recipes: SEED_RECIPES,
  favorites: ['r1', 'r3'],

  toggleFavorite: (id) =>
    set((state) => ({
      favorites: state.favorites.includes(id)
        ? state.favorites.filter((f) => f !== id)
        : [...state.favorites, id],
    })),

  isFavorite: (id) => get().favorites.includes(id),
}));
