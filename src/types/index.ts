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

export type Verdict = 'ok' | 'caution' | 'no' | 'unknown';

export type RiskLevel = 'safe' | 'trace_risk' | 'contains' | 'unknown';

export interface ScanResult {
  id: number;
  /** owner user id */
  user?: number;
  verdict: Verdict;
  /** free-text response from the AI */
  analysis_text: string;
  thumbnail_url?: string;
  risk_level: RiskLevel;
  cross_contamination_warning?: boolean;
  triggered_conditions?: string[];
  hidden_ingredients?: string[];
  tokens_used?: number;
  created_at: string;
  synced_at?: string;

  /* ── Legacy / display-only (optional) ──────────────────
   * Older surfaces (AddFoodSheet, mock seeds) still read these.
   * The backend does not return them; treat as opt-in.
   * ───────────────────────────────────────────────────── */
  name?: string;
  analysis?: string;
  tags?: string[];
  macros?: Macros;
  scannedAt?: string;
}

/* ── Diary ──────────────────────────────────────────────── */

/** Backend enum for `meal_type`. */
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack'];

export interface MealEntry {
  id: number;
  /** FK to DayLog */
  day_log?: number;
  meal_type: MealType;
  food_name: string;
  estimated_calories?: number | null;
  protein_g?: number | null;
  carbs_g?: number | null;
  fat_g?: number | null;
  fiber_g?: number | null;
  /** FK to Recipe (numeric backend id) */
  recipe?: number | null;
  notes?: string | null;
  idempotency_key?: string;
  synced_at?: string;
  created_at?: string;
}

export interface DayLog {
  id?: number;
  user?: number;
  /** YYYY-MM-DD */
  date: string;
  entries?: MealEntry[];
  total_calories?: number;
  total_protein?: number;
  total_carbs?: number;
  total_fat?: number;
  total_fiber?: number;
}

export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export interface DailyHealthLog {
  id?: number;
  user?: number;
  date: string;
  glucose_mg_dl?: number | null;
  energy_level?: EnergyLevel;
  skin_status?: string | null;
  notes?: string | null;
  created_at?: string;
}

export interface WeekSummary {
  days: (DayLog & { health_log?: DailyHealthLog })[];
  avg_calories?: number;
  avg_protein?: number;
  avg_carbs?: number;
  avg_fat?: number;
}

/* ── Diary (legacy / display-only) ─────────────────────────
 * Legacy Spanish-coded shape kept around for any surface that
 * hasn't migrated yet. Treat as opt-in.
 * ────────────────────────────────────────────────────────── */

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
