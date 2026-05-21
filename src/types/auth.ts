import type { User } from './index';

export type { User };

/* ── Backend user profile (canonical shape from /auth/me/) ───── */

/**
 * Backend fit-goal codes. Source of truth for labels lives in
 * `lib/constants.ts` (FIT_GOAL_MAP). Kept as a string union for hints
 * but the wire value is whatever the backend serializer accepts.
 */
export type FitGoal = 'none' | 'reduce_fat' | 'build_muscle' | 'maintain';

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  is_celiaca: boolean;
  is_diabetica: boolean;
  is_lactosa: boolean;
  fit_goal: string;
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

/* ── Tokens / auth responses ─────────────────────────────────── */

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface AuthResponse extends AuthTokens {
  user: User;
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

/**
 * Body for POST /auth/onboarding/ — backend persists + recalculates TDEE.
 * Conditions are individual booleans (the serializer has no
 * `dietary_restrictions` field; a list is silently dropped → conditions
 * saved as False). `fit_goal`/`activity_level` use backend enum codes.
 */
export interface OnboardingPayload {
  is_celiaca: boolean;
  is_diabetica: boolean;
  is_lactosa: boolean;
  fit_goal: string;
  age: number;
  weight_kg: number;
  height_cm: number;
  activity_level: string;
}

/** Body for PATCH /auth/profile/ — all fields optional (partial update). */
export interface ProfileUpdatePayload {
  is_celiaca?: boolean;
  is_diabetica?: boolean;
  is_lactosa?: boolean;
  fit_goal?: string;
  age?: number | null;
  weight_kg?: number | null;
  height_cm?: number | null;
  activity_level?: string;
}

export interface RegisterResponse extends AuthTokens {
  user: UserProfile;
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
  /** Field-level validation errors, e.g. { email: ['Already in use'] } */
  fields?: Record<string, string[]>;
  /** Single offending field name from normalized backend envelope. */
  field?: string;
}

export interface PersistedAuth {
  access: string;
  refresh: string;
  user: User;
}

/* ── Triggers ────────────────────────────────────────────────── */

export type TriggerCondition = 'celiac' | 'lactose' | 'diabetes' | 'custom';

export interface UserTrigger {
  id: number;
  ingredientName: string;
  condition: TriggerCondition;
}

export interface AddTriggerPayload {
  ingredientName: string;
  condition: TriggerCondition;
  notes?: string;
}
