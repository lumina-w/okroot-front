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
<<<<<<< HEAD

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
=======
  /** Display labels, e.g. ['Celíaca', 'Diabética T2'] */
  conditions: string[];
  /** Backend slugs, e.g. ['celiaca', 'diabetica'] */
  dietary_restrictions?: string[];
  tdee_override?: number | null;
  age?: number;
>>>>>>> 8cbd90c ([UPDATING] --login-integration)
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

export type RecipeDifficulty = 'easy' | 'medium';

export interface Recipe {
  id: number;
  name: string;
  description: string;
  meal_type: MealType;
  prep_time_min: number;
  difficulty: RecipeDifficulty;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  is_sin_tacc: boolean;
  is_sin_lactosa: boolean;
  is_sin_azucar: boolean;
  is_bajo_ig: boolean;
  ingredients: string[];
  steps: string[];
  image_url?: string | null;
  is_published?: boolean;
  requires_specialty_ingredients?: boolean;
  created_at?: string;
  /** Optional flag if the backend annotates per-recipe favorite state. */
  is_favorite?: boolean;
}

export interface RecipeFavorite {
  id?: number;
  user?: number;
  /** FK to Recipe */
  recipe: number;
  idempotency_key?: string;
  synced_at?: string;
  created_at?: string;
}

/** Filter set sent to /api/recipes/?... */
export interface RecipeFilters {
  meal_type?: MealType;
  min_protein?: number;
  max_prep?: number;
  difficulty?: RecipeDifficulty;
  bajo_ig?: boolean;
  favorites?: boolean;
}

/* ── Insights ───────────────────────────────────────────── */

export interface WeeklySummary {
  avg_calories: number;
  avg_protein: number;
  avg_carbs: number;
  avg_fat: number;
  days_logged: number;
  alerts: string[];
  current_streak: number;
  best_streak: number;
}

export interface StreakDay {
  /** YYYY-MM-DD */
  date: string;
  logged: boolean;
}

export interface StreakData {
  current: number;
  best: number;
  history: StreakDay[];
}

export interface GlycemicData {
  avg_glucose: number;
  min: number;
  max: number;
  readings_count: number;
  /** `[low, high]` mg/dL */
  target_range: [number, number];
  in_range_percentage: number;
}

export interface WaterLog {
  glasses: number;
  goal: number;
  goal_reached: boolean;
  percentage: number;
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

/* ── Offline storage (Dexie) ────────────────────────────── */

export type StoredEntityType = 'scan' | 'meal' | 'favorite';
export type StoredOpAction = 'create' | 'update' | 'delete';

export interface StoredScanAnalysis {
  verdict: string;
  safe: boolean;
  details: string;
  macros?: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface StoredScan {
  id?: number;
  backend_id?: number;
  image_data: string;
  media_type: string;
  analysis: StoredScanAnalysis;
  idempotency_key: string;
  synced: boolean;
  synced_at?: string;
  created_at: string;
  error?: string;
}

export interface StoredMeal {
  id?: number;
  backend_id?: number;
  meal_type: MealType;
  food_name: string;
  estimated_calories?: number | null;
  protein_g?: number | null;
  carbs_g?: number | null;
  fat_g?: number | null;
  fiber_g?: number | null;
  recipe?: number | null;
  notes?: string | null;
  idempotency_key: string;
  synced: boolean;
  synced_at?: string;
  created_at: string;
  error?: string;
}

export interface StoredFavorite {
  id?: number;
  backend_id?: number;
  recipe_id: number;
  idempotency_key: string;
  synced: boolean;
  synced_at?: string;
  created_at: string;
  error?: string;
}

export interface PendingOp {
  id?: number;
  type: StoredEntityType;
  action: StoredOpAction;
  data: Record<string, unknown>;
  idempotency_key: string;
  synced: boolean;
  synced_at?: string;
  created_at: string;
  retry_count: number;
  last_error?: string;
}
