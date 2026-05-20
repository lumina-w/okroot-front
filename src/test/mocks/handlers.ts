import { http, HttpResponse } from 'msw';

import { API_BASE_URL } from '@/lib/api';
import type { UserProfile } from '@/types/auth';

export const fakeProfile: UserProfile = {
  id: 1,
  email: 'ana@test.com',
  name: 'Ana',
  is_celiaca: true,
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
  prefer_local_ingredients: true,
  onboarding_complete: false,
  date_joined: '2026-05-19T10:00:00Z',
};

function makeAccess(expSecondsFromNow = 3600): string {
  const header  = Buffer.from('{"alg":"HS256","typ":"JWT"}').toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      token_type: 'access',
      exp: Math.floor(Date.now() / 1000) + expSecondsFromNow,
      iat: Math.floor(Date.now() / 1000),
      jti: 'test',
      user_id: 1,
    }),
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
        user: fakeProfile,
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
        user: { ...fakeProfile, email: body?.email ?? fakeProfile.email, name: body?.name ?? fakeProfile.name },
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
    return HttpResponse.json(fakeProfile);
  }),

  http.get(`${API_BASE_URL}/diary/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const url = new URL(request.url);
    const date = url.searchParams.get('date') ?? '2026-05-19';
    return HttpResponse.json({
      data: {
        id: 1,
        date,
        entries: [
          {
            id: 101,
            date,
            meal_type: 'breakfast',
            food_name: 'Galletas',
            estimated_calories: 120,
            protein_g: '3.0',
            carbs_g: '22.0',
            fat_g: '2.0',
            fiber_g: '1.0',
            recipe: null,
            notes: null,
            idempotency_key: 'k1',
            synced_at: null,
          },
        ],
        total_calories: 120,
        total_protein: '3.0',
        total_carbs: '22.0',
        total_fat: '2.0',
        total_fiber: '1.0',
      },
    });
  }),

  http.post(`${API_BASE_URL}/diary/entries/`, async ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    if (!body.meal_type || !body.food_name) {
      return HttpResponse.json(
        { error: 'meal_type and food_name required', detail: { meal_type: ['required'] } },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      {
        data: {
          id: 999,
          date: (body.date as string) ?? '2026-05-19',
          meal_type: body.meal_type,
          food_name: body.food_name,
          estimated_calories: body.estimated_calories ?? null,
          protein_g: body.protein_g ?? null,
          carbs_g: body.carbs_g ?? null,
          fat_g: body.fat_g ?? null,
          fiber_g: body.fiber_g ?? null,
          recipe: body.recipe ?? null,
          notes: body.notes ?? null,
          idempotency_key: body.idempotency_key ?? null,
          synced_at: null,
        },
      },
      { status: 201 },
    );
  }),

  http.patch(`${API_BASE_URL}/diary/entries/:id/`, async ({ request, params }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      data: {
        id: Number(params.id),
        date: (body.date as string) ?? '2026-05-19',
        meal_type: body.meal_type ?? 'breakfast',
        food_name: body.food_name ?? 'Updated',
        estimated_calories: body.estimated_calories ?? null,
        protein_g: body.protein_g ?? null,
        carbs_g: body.carbs_g ?? null,
        fat_g: body.fat_g ?? null,
        fiber_g: body.fiber_g ?? null,
        recipe: null,
        notes: body.notes ?? null,
        idempotency_key: null,
        synced_at: null,
      },
    });
  }),

  http.delete(`${API_BASE_URL}/diary/entries/:id/`, ({ request, params }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    if (params.id === '666') {
      return HttpResponse.json({ detail: 'Not yours' }, { status: 403 });
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.get(`${API_BASE_URL}/diary/week/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json({
      data: {
        days: [
          {
            date: '2026-05-19',
            total_calories: 1200,
            total_protein: '60.0',
            total_carbs: '180.0',
            total_fat: '40.0',
            total_fiber: '20.0',
            entries_count: 3,
          },
        ],
      },
    });
  }),

  http.get(`${API_BASE_URL}/diary/health/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json({
      data: {
        id: 1,
        date: '2026-05-19',
        skin_status: 'clear',
        glucose_mg_dl: '95.0',
        energy_level: 4,
        notes: null,
        created_at: '2026-05-19T00:00:00Z',
        updated_at: '2026-05-19T12:00:00Z',
      },
    });
  }),

  http.post(`${API_BASE_URL}/diary/health/`, async ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json(
      {
        data: {
          id: 1,
          date: (body.date as string) ?? '2026-05-19',
          skin_status: body.skin_status ?? null,
          glucose_mg_dl: body.glucose_mg_dl ?? null,
          energy_level: body.energy_level ?? null,
          notes: body.notes ?? null,
          created_at: '2026-05-19T00:00:00Z',
          updated_at: new Date().toISOString(),
        },
      },
      { status: 201 },
    );
  }),

  http.get(`${API_BASE_URL}/diary/health/week/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json({
      data: {
        days: [
          {
            id: 1,
            date: '2026-05-19',
            skin_status: 'clear',
            glucose_mg_dl: '95.0',
            energy_level: 4,
            notes: null,
            created_at: '2026-05-19T00:00:00Z',
            updated_at: '2026-05-19T12:00:00Z',
          },
        ],
        avg_glucose: 95,
      },
    });
  }),

  http.get(`${API_BASE_URL}/auth/triggers/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json({
      data: [
        { id: 1, ingredient_name: 'Maní', condition: 'custom', confirmed: false, notes: null },
        { id: 2, ingredient_name: 'Leche', condition: 'lactose', confirmed: true, notes: null },
      ],
    });
  }),

  http.post(`${API_BASE_URL}/auth/triggers/`, async ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json()) as {
      ingredient_name?: string;
      condition?: string;
      notes?: string;
    };
    if (!body.ingredient_name || !body.condition) {
      return HttpResponse.json(
        { error: 'invalid', detail: { ingredient_name: ['required'] } },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      {
        data: {
          id: 99,
          ingredient_name: body.ingredient_name,
          condition: body.condition,
          confirmed: false,
          notes: body.notes ?? null,
        },
      },
      { status: 201 },
    );
  }),

  http.delete(`${API_BASE_URL}/auth/triggers/:id/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${API_BASE_URL}/sync/batch/`, async ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json()) as {
      operations?: { idempotency_key: string; type: string; payload?: unknown }[];
    };
    const ops = body.operations ?? [];
    if (ops.length > 100) {
      return HttpResponse.json({ detail: 'Batch exceeds 100 ops' }, { status: 400 });
    }
    const synced: { index: number; idempotency_key: string; result: { id: number } }[] = [];
    const failed: { index: number; idempotency_key: string; error: string }[] = [];
    ops.forEach((op, i) => {
      if (op.idempotency_key === 'force-fail') {
        failed.push({ index: i, idempotency_key: op.idempotency_key, error: 'invalid payload' });
      } else {
        synced.push({ index: i, idempotency_key: op.idempotency_key, result: { id: 9000 + i } });
      }
    });
    return HttpResponse.json({ synced, failed });
  }),

  http.get(`${API_BASE_URL}/insights/weekly/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const url = new URL(request.url);
    const anchor = url.searchParams.get('date');
    const baseFrom = anchor ?? '2026-05-13';
    const start = new Date(`${baseFrom}T00:00:00`);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      return {
        date: iso,
        total_calories: 1700 + ((i * 73) % 400),
        total_protein: 75 + ((i * 11) % 25),
        skin_status: i % 3 === 0 ? 'clear' : i % 3 === 1 ? 'mild' : 'moderate',
        glucose_mg_dl: 95 + (i * 3),
      };
    });
    const dateTo = days[6].date;
    return HttpResponse.json({
      date_from: baseFrom,
      date_to: dateTo,
      days,
      avg_calories: 1817,
      avg_protein: 85.7,
      avg_carbs: 200,
      avg_fat: 60,
      avg_fiber: 22,
      days_on_target_calories: 5,
      days_on_target_protein: 6,
      days_logged: 7,
      current_streak: 7,
      alerts: ['Tu proteína bajó el jueves', 'Carga glucémica alta el sábado'],
      skin_alert: {
        days_count: 2,
        top_foods: ['Pan', 'Galletas'],
        message: 'Piel afectada 2 días seguidos',
      },
      avg_glucose: 99,
    });
  }),

  http.get(`${API_BASE_URL}/insights/streak/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json({
      current_streak: 7,
      longest_streak: 14,
      last_logged: '2026-05-19',
    });
  }),

  http.get(`${API_BASE_URL}/insights/glycemic/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    if (request.headers.get('x-mock-non-diabetic') === '1') {
      return HttpResponse.json({ detail: 'No tenés acceso' }, { status: 403 });
    }
    return HttpResponse.json({
      days: [
        { date: '2026-05-13', estimated_gl: 12, classification: 'low',    total_carbs_g: 180, has_recipe_data: true },
        { date: '2026-05-14', estimated_gl: 14, classification: 'medium', total_carbs_g: 200, has_recipe_data: true },
        { date: '2026-05-15', estimated_gl: 22, classification: 'high',   total_carbs_g: 240, has_recipe_data: false },
        { date: '2026-05-16', estimated_gl: 16, classification: 'medium', total_carbs_g: 210, has_recipe_data: true },
        { date: '2026-05-17', estimated_gl: 28, classification: 'high',   total_carbs_g: 280, has_recipe_data: false },
        { date: '2026-05-18', estimated_gl: 13, classification: 'low',    total_carbs_g: 175, has_recipe_data: true },
        { date: '2026-05-19', estimated_gl: 15, classification: 'medium', total_carbs_g: 195, has_recipe_data: true },
      ],
      weekly_avg_gl: 17.1,
      weekly_classification: 'medium',
      alert: 'Dos días con carga alta esta semana',
    });
  }),

  http.get(`${API_BASE_URL}/insights/water/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json({
      id: 1,
      date: '2026-05-19',
      glasses: 4,
      goal_reached: false,
      percentage: 50,
    });
  }),

  http.patch(`${API_BASE_URL}/insights/water/`, async ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json()) as { glasses?: number };
    const glasses = Math.max(0, Math.min(8, body.glasses ?? 0));
    return HttpResponse.json({
      id: 1,
      date: '2026-05-19',
      glasses,
      goal_reached: glasses >= 8,
      percentage: Math.round((glasses / 8) * 100),
    });
  }),

  http.get(`${API_BASE_URL}/recipes/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1');
    const meal = url.searchParams.get('meal_type');
    const headers = new Headers({ 'X-Glycemic-Note': 'Atención: receta moderada en azúcar' });
    const results = [
      {
        id: 1,
        name: 'Avena nocturna con cacao',
        description: 'Desayuno overnight',
        meal_type: meal ?? 'breakfast',
        prep_time_min: 5,
        difficulty: 'easy',
        calories: 320,
        protein_g: '14.0',
        carbs_g: '42.0',
        fat_g: '8.0',
        fiber_g: '6.0',
        is_sin_tacc: true,
        is_sin_lactosa: true,
        is_sin_azucar: false,
        is_bajo_ig: false,
        ingredients: ['80g avena', '200ml leche almendras'],
        steps: ['Mezclar', 'Refrigerar'],
        image_url: null,
        requires_specialty_ingredients: false,
        is_favorited: false,
      },
    ];
    return HttpResponse.json(
      {
        count: 1,
        next: page === 1 ? `${API_BASE_URL}/recipes/?page=2` : null,
        previous: page > 1 ? `${API_BASE_URL}/recipes/?page=${page - 1}` : null,
        results,
      },
      { headers },
    );
  }),

  http.get(`${API_BASE_URL}/recipes/shopping-list/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return HttpResponse.json({
      data: {
        ingredients: ['80g avena', '200ml leche almendras', '2 huevos'],
        recipes_included: [
          {
            recipe_id: 1,
            recipe_name: 'Avena nocturna',
            ingredients_from_recipe: ['80g avena', '200ml leche almendras'],
          },
          {
            recipe_id: 2,
            recipe_name: 'Tortilla',
            ingredients_from_recipe: ['2 huevos'],
          },
        ],
      },
    });
  }),

  http.get(`${API_BASE_URL}/recipes/:id/`, ({ request, params }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    if (params.id === '999') {
      return HttpResponse.json({ detail: 'Not found' }, { status: 404 });
    }
    return HttpResponse.json({
      data: {
        id: Number(params.id),
        name: 'Avena nocturna',
        description: 'Desayuno overnight',
        meal_type: 'breakfast',
        prep_time_min: 5,
        difficulty: 'easy',
        calories: 320,
        protein_g: '14.0',
        carbs_g: '42.0',
        fat_g: '8.0',
        fiber_g: '6.0',
        is_sin_tacc: true,
        is_sin_lactosa: true,
        is_sin_azucar: false,
        is_bajo_ig: false,
        ingredients: ['80g avena'],
        steps: ['Mezclar'],
        image_url: null,
        requires_specialty_ingredients: false,
        is_favorited: false,
      },
    });
  }),

  http.post(`${API_BASE_URL}/recipes/:id/favorite/`, async ({ request, params }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json().catch(() => ({}))) as { idempotency_key?: string };
    const recipeId = Number(params.id);
    const isDuplicate = body.idempotency_key === 'duplicate';
    return HttpResponse.json(
      {
        data: {
          id: 1000 + recipeId,
          recipe: recipeId,
          idempotency_key: body.idempotency_key ?? null,
          synced_at: null,
        },
      },
      { status: isDuplicate ? 200 : 201 },
    );
  }),

  http.delete(`${API_BASE_URL}/recipes/:id/favorite/`, ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(`${API_BASE_URL}/scanner/analyze/`, async ({ request }) => {
    const auth = request.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return HttpResponse.json({ detail: 'Unauthenticated' }, { status: 401 });
    }
    const body = (await request.json()) as {
      image_base64?: string;
      media_type?: string;
      idempotency_key?: string | null;
    };
    if (!body?.image_base64 || !body?.media_type) {
      return HttpResponse.json(
        { error: 'image_base64 and media_type required', detail: { image_base64: ['required'] } },
        { status: 400 },
      );
    }
    return HttpResponse.json(
      {
        data: {
          id: body.idempotency_key ?? 1,
          verdict: 'no',
          risk_level: 'contains',
          analysis_text: 'Contiene trigo. No apto para celíacas.',
          triggered_conditions: ['celiac'],
          product_name: 'Pan integral',
          brand: 'Marca X',
          scanned_at: '2026-05-19T12:00:00Z',
        },
        message: 'ok',
      },
      { status: 201 },
    );
  }),
];
