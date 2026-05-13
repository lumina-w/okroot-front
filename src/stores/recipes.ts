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
    servings: 1,
    ingredients: [
      '80 g de avena certificada sin TACC',
      '200 ml de leche de almendras o arroz',
      '1 cdta de cacao amargo sin azúcar',
      '1 cdta de semillas de chía',
      '1 cdta de miel o eritritol',
      '½ banana madura',
    ],
    steps: [
      'Mezclar la avena con la leche vegetal en un frasco con tapa.',
      'Agregar el cacao, las semillas de chía y el endulzante. Revolver bien.',
      'Tapar el frasco y refrigerar mínimo 6 horas o toda la noche.',
      'Al servir, cortar la banana en rodajas y colocarla encima.',
    ],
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
    servings: 2,
    ingredients: [
      '2 zucchinis medianos',
      '4 huevos',
      '1 cebolla chica',
      '2 cdas de aceite de oliva',
      'Sal, pimienta y orégano a gusto',
    ],
    steps: [
      'Precalentar el horno a 180 °C.',
      'Rallar los zucchinis y estrujarlos bien para eliminar el exceso de agua.',
      'Saltear la cebolla en una cuchara de aceite hasta que esté transparente.',
      'Batir los huevos con sal, pimienta y orégano.',
      'Unir los zucchinis, la cebolla y la mezcla de huevos.',
      'Volcar en una fuente aceitada y hornear 25 min hasta que esté firme y dorada.',
    ],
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
    servings: 1,
    ingredients: [
      '80 g de quinoa (peso seco)',
      '1 palta/aguacate maduro',
      '2 huevos',
      '100 g de tomates cherry',
      'Jugo de 1 limón',
      'Aceite de oliva, sal y pimienta negra',
    ],
    steps: [
      'Enjuagar la quinoa y cocinarla en agua con sal durante 12 min. Escurrir y dejar entibiar.',
      'Hervir los huevos 7 minutos para yema cremosa. Pasar por agua fría antes de pelar.',
      'Cortar la palta en láminas y los tomates por la mitad.',
      'Armar el bowl: quinoa como base, palta, tomates y huevo cortado en cuartos.',
      'Condimentar con jugo de limón, aceite de oliva, sal y pimienta.',
    ],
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
    servings: 1,
    ingredients: [
      '200 g de filete de salmón fresco',
      '100 g de espinaca fresca',
      '1 diente de ajo',
      'Jugo de ½ limón',
      '1 cda de aceite de oliva',
      'Sal, pimienta y eneldo a gusto',
    ],
    steps: [
      'Calentar una plancha o sartén antiadherente a fuego fuerte.',
      'Condimentar el salmón con sal, pimienta, eneldo y jugo de limón.',
      'Cocinar el salmón 3-4 minutos de cada lado, sin mover, para que se forme costra.',
      'En otra sartén, calentar el aceite y dorar el ajo laminado 1 minuto.',
      'Agregar la espinaca y saltear hasta que se reduzca. Salpimentar.',
      'Servir el salmón sobre la cama de espinaca.',
    ],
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
    servings: 12,
    ingredients: [
      '2 bananas muy maduras (con manchas negras)',
      '150 g de avena certificada sin TACC en copos',
      '1 cdta de canela molida',
      '1 cda de semillas de chía (opcional)',
      'Chips de chocolate negro sin lactosa (opcional)',
    ],
    steps: [
      'Precalentar el horno a 180 °C. Forrar una bandeja con papel manteca.',
      'Aplastar las bananas con un tenedor en un bowl hasta obtener un puré liso.',
      'Incorporar la avena, la canela y las semillas. Mezclar hasta integrar.',
      'Formar galletas del tamaño de una cuchara sopera sobre el papel manteca.',
      'Hornear 12-15 minutos hasta que estén doradas en los bordes.',
      'Dejar enfriar 10 minutos antes de manipular — se afirman al enfriar.',
    ],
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
