import { create } from 'zustand';
import type { DiaryEntry, MacroGoals, MealSlot } from '@/types';

const today = new Date().toISOString();

const SEED: DiaryEntry[] = [
  {
    id: 'entry-1',
    mealSlot: 'desayuno',
    name: 'Galletas de arroz integral',
    macros: { kcal: 120, protein: 3, carbs: 22, fat: 2 },
    loggedAt: today,
  },
  {
    id: 'entry-2',
    mealSlot: 'almuerzo',
    name: 'Yogur de frutilla 0%',
    macros: { kcal: 95, protein: 4, carbs: 14, fat: 0 },
    loggedAt: today,
  },
];

const DEFAULT_GOALS: MacroGoals = {
  kcal:    1800,
  protein: 95,
  carbs:   220,
  fat:     60,
};

interface DiaryState {
  entries: DiaryEntry[];
  goals: MacroGoals;
}

interface DiaryActions {
  addEntry: (entry: Omit<DiaryEntry, 'id' | 'loggedAt'>) => void;
  removeEntry: (id: string) => void;
  entriesForSlot: (slot: MealSlot) => DiaryEntry[];
  totals: () => MacroGoals;
}

export const useDiaryStore = create<DiaryState & DiaryActions>((set, get) => ({
  entries: SEED,
  goals: DEFAULT_GOALS,

  addEntry: (entry) =>
    set((state) => ({
      entries: [
        ...state.entries,
        { ...entry, id: crypto.randomUUID(), loggedAt: new Date().toISOString() },
      ],
    })),

  removeEntry: (id) =>
    set((state) => ({ entries: state.entries.filter((e) => e.id !== id) })),

  entriesForSlot: (slot) => get().entries.filter((e) => e.mealSlot === slot),

  totals: () =>
    get().entries.reduce(
      (acc, e) => ({
        kcal:    acc.kcal    + e.macros.kcal,
        protein: acc.protein + e.macros.protein,
        carbs:   acc.carbs   + e.macros.carbs,
        fat:     acc.fat     + e.macros.fat,
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    ),
}));
