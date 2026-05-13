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

/** UI-side activity level (Spanish). Mapped to `ActivityLevelBackend` when posting. */
export type ActivityLevel = 'sedentaria' | 'leve' | 'moderada' | 'intensa';
/** UI-side goal (Spanish). Mapped to `FitGoalBackend` when posting. */
export type Goal = 'bajar' | 'musculo' | 'mantener' | 'mejor';

/** Backend enum values for `fit_goal`. */
export type FitGoalBackend = 'none' | 'reduce_fat' | 'build_muscle' | 'maintain';

/** Backend enum values for `activity_level`. */
export type ActivityLevelBackend =
  | 'sedentary'
  | 'lightly_active'
  | 'moderately_active'
  | 'very_active'
  | 'extra_active';

export interface User {
  id: string;
  email: string;
  name: string;

  /* ── Conditions ──────────────────────────────────────── */
  is_celiaca: boolean;
  is_diabetica: boolean;
  is_lactosa: boolean;

  /* ── Onboarding payload ──────────────────────────────── */
  fit_goal: FitGoalBackend | string;
  weight_kg: number | null;
  height_cm: number | null;
  age: number | null;
  activity_level: ActivityLevelBackend | string;

  /* ── Derived / account flags ─────────────────────────── */
  tdee_kcal: number | null;
  daily_calorie_target: number | null;
  is_pro: boolean;
  onboarding_complete: boolean;
  is_active: boolean;
  date_joined: string;

  /* ── Legacy / display-only (optional) ───────────────────
   * Older screens (ProfilePage, ScannerPage badges) still read
   * these. They are not returned by the backend; treat as opt-in.
   * ────────────────────────────────────────────────────── */
  conditions?: string[];
  weight?: number;
  height?: number;
  activityLevel?: ActivityLevel;
  goal?: Goal;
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
