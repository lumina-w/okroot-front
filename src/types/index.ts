// Root — Domain types (v1.0 · Lúmina W)

/* ── Shared ─────────────────────────────────────────────── */

export interface Macros {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/* ── User ───────────────────────────────────────────────── */

export type Condition = 'celiaca' | 'diabetica' | 'lactosa';
export type ActivityLevel = 'sedentaria' | 'leve' | 'moderada' | 'intensa';
export type Goal = 'bajar' | 'musculo' | 'mantener' | 'mejor';

export interface User {
  id: string;
  email: string;
  name: string;
  /** Display labels, e.g. ['Celíaca', 'Diabética T2'] */
  conditions: string[];
  age?: number;
  weight?: number;
  height?: number;
  activityLevel?: ActivityLevel;
  goal?: Goal;
  /* ── Backend fields ───────────────────────────────────── */
  is_celiaca?: boolean;
  is_diabetica?: boolean;
  is_lactosa?: boolean;
  fit_goal?: Goal | string;
  activity_level?: ActivityLevel | string;
  tdee_kcal?: number;
}

/* ── Scanner ────────────────────────────────────────────── */

export type Verdict = 'ok' | 'caution' | 'no';

export interface ScanResult {
  id: string;
  name: string;
  verdict: Verdict;
  analysis: string;
  tags: string[];
  macros: Macros;
  scannedAt: string; // ISO 8601
}

/* ── Diary ──────────────────────────────────────────────── */

export type MealSlot = 'desayuno' | 'almuerzo' | 'cena' | 'snack';

export const MEAL_SLOTS: MealSlot[] = ['desayuno', 'almuerzo', 'cena', 'snack'];

export interface DiaryEntry {
  id: string;
  mealSlot: MealSlot;
  name: string;
  macros: Macros;
  loggedAt: string; // ISO 8601
}

export interface MacroGoals {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

/* ── Recipes ────────────────────────────────────────────── */

export type Difficulty = 'Fácil' | 'Media' | 'Difícil';

export interface Recipe {
  id: string;
  emoji: string;
  name: string;
  meal: string;
  difficulty: Difficulty;
  time: string;
  tags: string[];
  macros: Pick<Macros, 'kcal' | 'protein' | 'carbs'>;
  servings?: number;
  ingredients?: string[];
  steps?: string[];
}

/* ── Onboarding ─────────────────────────────────────────── */

export interface OnboardingData {
  conditions: Condition[];
  goal: Goal;
  age: number;
  weight: number;
  height: number;
  activityLevel: ActivityLevel;
}
