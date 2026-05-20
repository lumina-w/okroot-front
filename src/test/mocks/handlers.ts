import { http, HttpResponse } from 'msw';

import { API_BASE_URL } from '@/lib/api';
import type { User } from '@/types/auth';
import type { UserProfile } from '@/types/auth';

export const fakeUser: User = {
  id: 'u_1',
  email: 'ana@test.com',
  name: 'Ana',
  conditions: [],
  dietary_restrictions: [],
  tdee_override: null,
};

export const fakeProfile: UserProfile = {
  id: 1,
  email: 'ana@test.com',
  name: 'Ana',
  is_celiaca: false,
  is_diabetica: false,
  is_lactosa: false,
  fit_goal: 'none',
  weight_kg: null,
  height_cm: null,
  age: null,
  activity_level: 'sedentary',
  tdee_kcal: null,
  daily_calorie_target: null,
  is_pro: false,
  prefer_local_ingredients: false,
  onboarding_complete: true,
  date_joined: '2024-01-01T00:00:00Z',
};

/** Pretend JWT (header.payload.signature) with exp far in the future. */
function makeAccess(): string {
  const header  = Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600, user_id: 'u_1' }),
  ).toString('base64url');
  return `${header}.${payload}.sig`;
}

export const fakeAccess  = makeAccess();
export const fakeRefresh = 'refresh.token.test';

export const handlers = [
  http.post(`${API_BASE_URL}/auth/login/`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    if (body?.email === 'ana@test.com' && body?.password === 'good-pass') {
      return HttpResponse.json({
        access: fakeAccess,
        refresh: fakeRefresh,
        user: fakeUser,
      });
    }
    return HttpResponse.json({ detail: 'Credenciales inválidas.' }, { status: 401 });
  }),

  http.post(`${API_BASE_URL}/auth/register/`, async ({ request }) => {
    const body = (await request.json()) as { email?: string; name?: string; password?: string };
    if (body?.email === 'dup@test.com') {
      return HttpResponse.json(
        { error: 'Email ya existe', detail: { email: ['Already in use'] } },
        { status: 400 },
      );
    }
    if (body?.password && body.password.length < 8) {
      return HttpResponse.json(
        { error: 'Contraseña muy corta', detail: { password: ['Mínimo 8 caracteres'] } },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      {
        access: fakeAccess,
        refresh: fakeRefresh,
        user: { ...fakeUser, email: body?.email ?? fakeUser.email, name: body?.name ?? fakeUser.name },
      },
      { status: 201 },
    );
  }),

  http.post(`${API_BASE_URL}/auth/refresh/`, async ({ request }) => {
    const body = (await request.json()) as { refresh?: string };
    if (body?.refresh === fakeRefresh) {
      return HttpResponse.json({ access: makeAccess(), refresh: fakeRefresh });
    }
    return HttpResponse.json({ detail: 'Token invalid', code: 'token_not_valid' }, { status: 401 });
  }),

  http.post(`${API_BASE_URL}/auth/logout/`, () => new HttpResponse(null, { status: 204 })),

  http.get(`${API_BASE_URL}/auth/me/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json(fakeUser);
  }),

  /* ── Triggers ─────────────────────────────────────────────── */

  http.get(`${API_BASE_URL}/auth/triggers/`, () =>
    HttpResponse.json([
      { id: 1, ingredient_name: 'Maní',   condition: 'celiac',  confirmed: true },
      { id: 2, ingredient_name: 'Leche',  condition: 'lactose', confirmed: true },
    ]),
  ),

  /* ── Diary ────────────────────────────────────────────────── */

  http.get(`${API_BASE_URL}/diary/day/`, ({ request }) => {
    const url   = new URL(request.url);
    const date  = url.searchParams.get('date') ?? '2026-05-19';
    return HttpResponse.json({
      id: 1,
      date,
      entries: [
        {
          id: 1,
          date,
          meal_type: 'snack',
          food_name: 'Test',
          estimated_calories: 120,
          protein_g: '3.0',
          carbs_g: null,
          fat_g: null,
          fiber_g: null,
          recipe: null,
          notes: null,
          idempotency_key: null,
          synced_at: null,
        },
      ],
      total_calories: 120,
      total_protein: '3.0',
      total_carbs: '0.0',
      total_fat: '0.0',
      total_fiber: '0.0',
    });
  }),

  http.get(`${API_BASE_URL}/diary/week/`, () =>
    HttpResponse.json({
      days: [],
      avg_calories: 0,
      avg_protein: '0',
      avg_carbs: '0',
      avg_fat: '0',
      avg_fiber: '0',
    }),
  ),

  http.get(`${API_BASE_URL}/diary/health/`, () =>
    new HttpResponse(null, { status: 404 }),
  ),

  http.get(`${API_BASE_URL}/diary/health/week/`, () =>
    HttpResponse.json({ days: [] }),
  ),

  /* ── Recipes ──────────────────────────────────────────────── */

  http.get(`${API_BASE_URL}/recipes/`, () =>
    HttpResponse.json({ count: 0, results: [], next: null, previous: null }),
  ),

  http.get(`${API_BASE_URL}/recipes/:id/`, ({ params }) =>
    HttpResponse.json({
      id: Number(params.id),
      name: 'Test Recipe',
      description: '',
      meal_type: 'lunch',
      prep_time_min: 30,
      difficulty: 'easy',
      calories: 300,
      protein_g: '20.0',
      carbs_g: '30.0',
      fat_g: '10.0',
      fiber_g: '5.0',
      is_sin_tacc: false,
      is_sin_lactosa: false,
      is_sin_azucar: false,
      is_bajo_ig: false,
      ingredients: [],
      steps: [],
      image_url: null,
      is_favorite: false,
      glycemic_note: null,
    }),
  ),

  /* ── Scanner ──────────────────────────────────────────────── */

  http.post(`${API_BASE_URL}/scanner/analyze/`, () =>
    HttpResponse.json({
      id: 1,
      verdict: 'no',
      analysis_text: 'Contiene gluten.',
      risk_level: 'contains',
      cross_contamination_warning: false,
      triggered_conditions: ['celiac'],
      hidden_ingredients: [],
      tokens_used: 100,
      created_at: new Date().toISOString(),
      scans_remaining: 9,
      quota_limit: 10,
    }),
  ),

  /* ── Insights ─────────────────────────────────────────────── */

  http.get(`${API_BASE_URL}/insights/weekly/`, () =>
    HttpResponse.json({
      avg_calories: 1800,
      avg_protein: '90.0',
      avg_carbs: '200.0',
      avg_fat: '60.0',
      days_logged: 7,
      alerts: [],
      current_streak: 7,
      best_streak: 7,
    }),
  ),

  http.get(`${API_BASE_URL}/insights/streak/`, () =>
    HttpResponse.json({ current: 7, best: 7, history: [] }),
  ),

  http.get(`${API_BASE_URL}/insights/glycemic/`, () =>
    HttpResponse.json({
      weekly_classification: 'medium',
      avg_glucose: 110,
      days: Array.from({ length: 7 }, (_, i) => ({
        date: `2026-05-${13 + i}`,
        avg_glucose: 110,
        classification: 'medium',
        readings: 1,
      })),
    }),
  ),

  http.get(`${API_BASE_URL}/insights/water/`, () =>
    HttpResponse.json({ glasses: 4, goal: 8, goal_reached: false, percentage: 50 }),
  ),
];
