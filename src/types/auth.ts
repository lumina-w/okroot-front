/* ── Backend user profile (canonical shape from /auth/me/) ───── */

export type FitGoal = 'none' | 'gain' | 'lose' | 'maintain';

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  is_celiaca: boolean;
  is_diabetica: boolean;
  is_lactosa: boolean;
  fit_goal: FitGoal;
  weight_kg: number | null;
  height_cm: number | null;
  age: number | null;
  activity_level: string;
  tdee_kcal: number | null;
  daily_calorie_target: number | null;
  is_pro: boolean;
  prefer_local_ingredients: boolean;
  onboarding_complete: boolean;
  date_joined: string;
}

/* ── Frontend user (camelCase mapping of UserProfile) ────────── */

export interface User {
  id: number;
  email: string;
  name: string;
  isCeliaca: boolean;
  isDiabetica: boolean;
  isLactosa: boolean;
  fitGoal: FitGoal;
  weightKg: number | null;
  heightCm: number | null;
  age: number | null;
  activityLevel: string;
  tdeeKcal: number | null;
  dailyCalorieTarget: number | null;
  isPro: boolean;
  preferLocalIngredients: boolean;
  onboardingComplete: boolean;
  dateJoined: Date;
}

/* ── Tokens / auth responses ─────────────────────────────────── */

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse extends AuthTokens {
  user: User;
}

export interface AuthBackendResponse extends AuthTokens {
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  name: string;
  password: string;
}

export interface RegisterResponse extends AuthTokens {
  user: User;
}

export interface RefreshPayload {
  refresh: string;
}

export interface RefreshResponse {
  access: string;
  /** SimpleJWT rotates refresh tokens when ROTATE_REFRESH_TOKENS=True. */
  refresh?: string;
}

export interface LogoutPayload {
  refresh: string;
}

/* ── Errors ──────────────────────────────────────────────────── */

export type ApiErrorCode =
  | 'bad_request'
  | 'unauthorized'
  | 'forbidden'
  | 'not_found'
  | 'rate_limited'
  | 'server_error'
  | 'network_error'
  | 'validation_error'
  | 'unknown_error'
  | 'unknown';

export interface ApiError {
  status: number;
  code: ApiErrorCode | string;
  message: string;
  fields?: Record<string, string[]>;
  field?: string;
}

export interface PersistedAuth {
  access: string;
  refresh: string;
  user: User;
}

/* ── User triggers (custom ingredients to avoid) ─────────────── */

export type TriggerCondition = 'celiac' | 'lactose' | 'diabetes' | 'custom' | string;

export interface UserTrigger {
  id: number;
  ingredientName: string;
  condition: TriggerCondition;
  confirmed?: boolean;
  notes?: string | null;
}

export interface UserTriggerBackend {
  id: number;
  ingredient_name: string;
  condition: TriggerCondition;
  confirmed?: boolean;
  notes?: string | null;
}

export interface AddTriggerPayload {
  ingredientName: string;
  condition: TriggerCondition;
  notes?: string;
}
