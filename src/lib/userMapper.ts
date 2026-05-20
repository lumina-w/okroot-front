import type { ActivityLevel, Condition, Goal } from '@/types';
import type { FitGoal, User, UserProfile } from '@/types/auth';

/* ── Backend ↔ frontend value mappings ───────────────────────── */

const FIT_GOAL_FROM_UI: Record<Goal, FitGoal> = {
  bajar:    'lose',
  musculo:  'gain',
  mantener: 'maintain',
  mejor:    'none',
};

const FIT_GOAL_TO_UI: Record<FitGoal, Goal> = {
  lose:     'bajar',
  gain:     'musculo',
  maintain: 'mantener',
  none:     'mejor',
};

const ACTIVITY_FROM_UI: Record<ActivityLevel, string> = {
  sedentaria: 'sedentary',
  leve:       'light',
  moderada:   'moderate',
  intensa:    'intense',
};

const ACTIVITY_TO_UI: Record<string, ActivityLevel> = {
  sedentary: 'sedentaria',
  light:     'leve',
  moderate:  'moderada',
  intense:   'intensa',
};

export function fitGoalFromUi(g: Goal): FitGoal {
  return FIT_GOAL_FROM_UI[g];
}

export function fitGoalToUi(g: FitGoal): Goal {
  return FIT_GOAL_TO_UI[g];
}

export function activityFromUi(a: ActivityLevel): string {
  return ACTIVITY_FROM_UI[a];
}

export function activityToUi(a: string | null | undefined): ActivityLevel {
  if (!a) return 'leve';
  return ACTIVITY_TO_UI[a] ?? 'leve';
}

export function conditionsFromUser(u: Pick<User, 'isCeliaca' | 'isDiabetica' | 'isLactosa'>): Condition[] {
  const out: Condition[] = [];
  if (u.isCeliaca)   out.push('celiaca');
  if (u.isDiabetica) out.push('diabetica');
  if (u.isLactosa)   out.push('lactosa');
  return out;
}

const CONDITION_LABELS: Record<Condition, string> = {
  celiaca:   'Celíaca',
  diabetica: 'Diabética T2',
  lactosa:   'Sin lactosa',
};

export function conditionLabels(u: Pick<User, 'isCeliaca' | 'isDiabetica' | 'isLactosa'>): string[] {
  return conditionsFromUser(u).map((c) => CONDITION_LABELS[c]);
}

/* ── UserProfile → User mapping ──────────────────────────────── */

function toDate(value: Date | string): Date {
  if (value instanceof Date) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? new Date(0) : d;
}

export function mapUserProfileToUser(profile: UserProfile): User & { dateJoined: Date } {
  return {
    id:                     profile.id,
    email:                  profile.email,
    name:                   profile.name,
    isCeliaca:              profile.is_celiaca,
    isDiabetica:            profile.is_diabetica,
    isLactosa:              profile.is_lactosa,
    fitGoal:                profile.fit_goal,
    weightKg:               profile.weight_kg,
    heightCm:               profile.height_cm,
    age:                    profile.age,
    activityLevel:          profile.activity_level,
    tdeeKcal:               profile.tdee_kcal,
    dailyCalorieTarget:     profile.daily_calorie_target,
    isPro:                  profile.is_pro,
    preferLocalIngredients: profile.prefer_local_ingredients,
    onboardingComplete:     profile.onboarding_complete,
    dateJoined:             toDate(profile.date_joined),
  };
}
