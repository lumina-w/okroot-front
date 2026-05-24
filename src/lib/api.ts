import { normalizeError } from './errorNormalizer';
import {
  mapDayLog,
  mapHealthLog,
  mapHealthWeek,
  mapMealEntry,
  mapWeekSummary,
  mealEntryToBackend,
  healthLogPayloadToBackend,
} from './diaryMapper';
import { mapRecipe, mapShoppingList } from './recipeMapper';
import { mapUserProfileToUser } from './userMapper';
import {
  mapGlycemicSummary,
  mapStreak,
  mapWaterLog,
  mapWeeklySummary,
} from './insightsMapper';
import type { ApiError, ApiErrorCode } from '@/shared/types/http';
import type {
  AddTriggerPayload,
  AuthResponse,
  LoginPayload,
  LogoutPayload,
  OnboardingPayload,
  ProfileUpdatePayload,
  RefreshPayload,
  RefreshResponse,
  RegisterPayload,
  User,
  UserProfile,
  UserTrigger,
} from '@/types/auth';
import type {
  CreateMealEntryPayload,
  DailyHealthLog,
  DailyHealthLogBackend,
  DayLog,
  DayLogBackend,
  HealthWeek,
  HealthWeekBackend,
  MealEntry,
  MealEntryBackend,
  SaveHealthLogPayload,
  UpdateMealEntryPayload,
  WeekSummary,
  WeekSummaryBackend,
} from '@/types/diary';
import type {
  GlycemicSummary,
  GlycemicSummaryBackend,
  Streak,
  StreakBackend,
  WaterLog,
  WaterLogBackend,
  WeeklySummary,
  WeeklySummaryBackend,
} from '@/types/insights';
import type {
  Recipe,
  RecipeBackend,
  RecipeFavorite,
  RecipeFavoriteBackend,
  RecipeFilters,
  RecipeListResponse,
  ShoppingList,
  ShoppingListBackend,
} from '@/types/recipes';
import type { AnalyzeRequest, AnalyzeResponse } from '@/types/scanner';
import type { ShoppingItem } from '@/types/shopping';
import type { PendingOp } from '@/shared/types/sync';
import type {
  CheckoutPayload,
  CheckoutProvider,
  CheckoutResponse,
  CheckoutResponseBackend,
  PricingPlan,
  PricingPlanBackend,
  Subscription,
  SubscriptionBackend,
} from '@/types/payments';

export { decodeJWT, isTokenExpired, tokenExpiresAtMs, tokenUserId } from '@/shared/lib/jwtDecoder';
export type { JWTPayload } from '@/shared/lib/jwtDecoder';
export { normalizeError } from './errorNormalizer';
export type { NormalizedError } from './errorNormalizer';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

export const SYNC_BATCH_MAX = 100;

export const apiRoutes = {
  auth: {
    register: '/auth/register/',
    login: '/auth/login/',
    refresh: '/auth/refresh/',
    logout: '/auth/logout/',
    me: '/auth/me/',
    profile: '/auth/profile/',
    onboarding: '/auth/onboarding/',
  },
  meals: {
    list: '/meals/',
    detail: (id: string) => `/meals/${id}/`,
  },
  diary: {
    day: '/diary/day/',
    entries: '/diary/entries/',
    entry: (id: number) => `/diary/entries/${id}/`,
    week: '/diary/week/',
    health: '/diary/health/',
    healthWeek: '/diary/health/week/',
  },
  recipes: {
    list: '/recipes/',
    detail: (id: number) => `/recipes/${id}/`,
    favorite: (id: number) => `/recipes/${id}/favorite/`,
    shoppingList: '/recipes/shopping-list/',
    shoppingItems: '/recipes/shopping-list/items/',
  },
  scanner: {
    analyze: '/scanner/analyze/',
  },
  insights: {
    weekly: '/insights/weekly/',
    streak: '/insights/streak/',
    glycemic: '/insights/glycemic/',
    water: '/insights/water/',
  },
  triggers: {
    list: '/auth/triggers/',
    add:  '/auth/triggers/',
    detail: (id: number) => `/auth/triggers/${id}/`,
  },
  sync: {
    batch: '/sync/batch/',
  },
  users: {
    subscription: '/users/subscription/',
  },
  payments: {
    plans: '/payments/plans/',
    checkout: (provider: CheckoutProvider) => `/payments/checkout/${provider}/`,
  },
} as const;

/* ── Token providers (set by auth store) ──────────────────────── */

type TokenGetter = () => string | null;
type RefreshHandler = () => Promise<string | null>;
type UnauthorizedHandler = () => void;

let getAccessToken: TokenGetter = () => null;
let refreshAccessToken: RefreshHandler = async () => null;
let onUnauthorized: UnauthorizedHandler = () => {};

export function configureApiAuth(opts: {
  getAccessToken: TokenGetter;
  refreshAccessToken: RefreshHandler;
  onUnauthorized: UnauthorizedHandler;
}): void {
  getAccessToken = opts.getAccessToken;
  refreshAccessToken = opts.refreshAccessToken;
  onUnauthorized = opts.onUnauthorized;
}

/* ── Error mapping ────────────────────────────────────────────── */

function statusToCode(status: number): ApiErrorCode {
  if (status === 400) return 'bad_request';
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  if (status === 429) return 'rate_limited';
  if (status >= 500) return 'server_error';
  return 'unknown';
}

function statusToMessage(status: number, fallback?: string): string {
  if (status === 400) return fallback ?? 'Datos inválidos. Revisá el formulario.';
  if (status === 401) return 'Credenciales inválidas.';
  if (status === 403) return 'No tenés permiso para hacer esto.';
  if (status === 404) return 'Recurso no encontrado.';
  if (status === 429) return 'Demasiados intentos. Probá en un rato.';
  if (status >= 500) return 'Error del servidor. Intentá de nuevo.';
  return fallback ?? 'Ocurrió un error inesperado.';
}

function buildApiError(status: number, body: unknown): ApiError {
  const normalized = normalizeError(body, status);
  const code: ApiErrorCode | string =
    normalized.code && normalized.code !== 'unknown_error'
      ? normalized.code
      : statusToCode(status);

  let fields: Record<string, string[]> | undefined;
  if (body && typeof body === 'object') {
    const obj = body as Record<string, unknown>;
    const collected: Record<string, string[]> = {};
    for (const [key, val] of Object.entries(obj)) {
      if (Array.isArray(val) && val.every((v) => typeof v === 'string')) {
        collected[key] = val as string[];
      }
    }
    const detail = obj.detail;
    if (detail && typeof detail === 'object' && !Array.isArray(detail)) {
      for (const [key, val] of Object.entries(detail as Record<string, unknown>)) {
        if (Array.isArray(val) && val.every((v) => typeof v === 'string')) {
          collected[key] = val as string[];
        } else if (typeof val === 'string') {
          collected[key] = [val];
        }
      }
    }
    if (Object.keys(collected).length > 0) fields = collected;
  }

  const message = normalized.message === 'Ocurrió un error inesperado.'
    ? statusToMessage(status)
    : normalized.message;

  return { status, code, message, fields, field: normalized.field };
}

export function isApiError(err: unknown): err is ApiError {
  return (
    typeof err === 'object' &&
    err !== null &&
    'status' in err &&
    'code' in err &&
    'message' in err
  );
}

/**
 * Unwrap the backend's standard `{ data, message }` envelope. Most JWT
 * endpoints (me, profile, onboarding, …) wrap their payload in `data`,
 * while register/login return the token envelope raw. Returns `res.data`
 * when present, otherwise `res` unchanged — safe for both shapes.
 */
function unwrapData<T>(res: unknown): T {
  if (res && typeof res === 'object' && 'data' in res) {
    return (res as { data: T }).data;
  }
  return res as T;
}

/* ── Fetch wrapper ────────────────────────────────────────────── */

interface RequestOptions extends Omit<RequestInit, 'body' | 'headers'> {
  body?: unknown;
  headers?: Record<string, string>;
  /** Skip Authorization header (used for login/register/refresh). */
  skipAuth?: boolean;
  /** Skip 401 → refresh retry (used for refresh endpoint itself). */
  skipRefresh?: boolean;
}

async function parseBody(res: Response): Promise<unknown> {
  if (res.status === 204) return null;
  const ct = res.headers.get('content-type') ?? '';
  if (ct.includes('application/json')) {
    try {
      return await res.json();
    } catch {
      return null;
    }
  }
  try {
    return await res.text();
  } catch {
    return null;
  }
}

let pendingRefresh: Promise<string | null> | null = null;

function refreshOnce(): Promise<string | null> {
  if (!pendingRefresh) {
    pendingRefresh = refreshAccessToken().finally(() => {
      pendingRefresh = null;
    });
  }
  return pendingRefresh;
}

async function rawRequest<T>(
  path: string,
  opts: RequestOptions,
  accessToken: string | null,
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE_URL}${path}`;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(opts.headers ?? {}),
  };

  let body: BodyInit | undefined;
  if (opts.body !== undefined && opts.body !== null) {
    if (opts.body instanceof FormData) {
      body = opts.body;
    } else {
      headers['Content-Type'] = headers['Content-Type'] ?? 'application/json';
      body = JSON.stringify(opts.body);
    }
  }

  if (!opts.skipAuth && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let res: Response;
  try {
    res = await fetch(url, {
      ...opts,
      headers,
      body,
    });
  } catch {
    const error: ApiError = {
      status: 0,
      code: 'network_error',
      message: 'No se pudo conectar con el servidor.',
    };
    throw error;
  }

  if (!res.ok) {
    const parsed = await parseBody(res);
    throw buildApiError(res.status, parsed);
  }

  return (await parseBody(res)) as T;
}

export async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const token = opts.skipAuth ? null : getAccessToken();

  try {
    return await rawRequest<T>(path, opts, token);
  } catch (err) {
    if (
      isApiError(err) &&
      err.status === 401 &&
      !opts.skipAuth &&
      !opts.skipRefresh
    ) {
      const newAccess = await refreshOnce();
      if (newAccess) {
        return rawRequest<T>(path, opts, newAccess);
      }
      onUnauthorized();
    }
    throw err;
  }
}

/* ── Auth API ─────────────────────────────────────────────────── */

interface AuthEnvelope {
  access: string;
  refresh: string;
  user: UserProfile;
}

function mapAuthEnvelope(r: AuthEnvelope): AuthResponse {
  return { access: r.access, refresh: r.refresh, user: mapUserProfileToUser(r.user) };
}

export const authApi = {
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return request<AuthEnvelope>(apiRoutes.auth.register, {
      method: 'POST',
      body: payload,
      skipAuth: true,
    }).then(mapAuthEnvelope);
  },

  login(payload: LoginPayload): Promise<AuthResponse> {
    return request<AuthEnvelope>(apiRoutes.auth.login, {
      method: 'POST',
      body: payload,
      skipAuth: true,
    }).then(mapAuthEnvelope);
  },

  refresh(payload: RefreshPayload): Promise<RefreshResponse> {
    return request<RefreshResponse>(apiRoutes.auth.refresh, {
      method: 'POST',
      body: payload,
      skipAuth: true,
      skipRefresh: true,
    });
  },

  logout(payload: LogoutPayload): Promise<void> {
    return request<void>(apiRoutes.auth.logout, {
      method: 'POST',
      body: payload,
    });
  },

  /** GET /auth/me/ → canonical profile, mapped to the camelCase User shape. */
  me(): Promise<User> {
    return request<unknown>(apiRoutes.auth.me, { method: 'GET' }).then((r) =>
      mapUserProfileToUser(unwrapData<UserProfile>(r)),
    );
  },

  /** PATCH /auth/profile/ — persist edits; backend recomputes TDEE. Re-fetch /me. */
  updateProfile(payload: ProfileUpdatePayload): Promise<User> {
    return request<unknown>(apiRoutes.auth.profile, {
      method: 'PATCH',
      body: payload,
    }).then(() => authApi.me());
  },

  /** POST /auth/onboarding/ — persist initial setup; backend computes TDEE. */
  onboarding(payload: OnboardingPayload): Promise<User> {
    return request<unknown>(apiRoutes.auth.onboarding, {
      method: 'POST',
      body: payload,
    }).then(() => authApi.me());
  },
};

interface UserTriggerBackend {
  id: number;
  ingredient_name: string;
  condition: string;
  confirmed?: boolean;
  notes?: string | null;
}

function mapTrigger(b: UserTriggerBackend): UserTrigger {
  return { id: b.id, ingredientName: b.ingredient_name, condition: b.condition as UserTrigger['condition'] };
}

export const triggersApi = {
  list(): Promise<UserTrigger[]> {
    // Envelope-tolerant: accepts `[...]` or `{ data: [...] }`.
    return request<unknown>(apiRoutes.triggers.list, { method: 'GET' }).then((r) => {
      const arr = unwrapData<UserTriggerBackend[]>(r);
      return Array.isArray(arr) ? arr.map(mapTrigger) : [];
    });
  },
  add(payload: AddTriggerPayload): Promise<UserTrigger> {
    // Envelope-tolerant: accepts the trigger raw or wrapped in `{ data }`.
    return request<unknown>(apiRoutes.triggers.add, {
      method: 'POST',
      body: { ingredient_name: payload.ingredientName, condition: payload.condition, notes: payload.notes ?? '' },
    }).then((r) => mapTrigger(unwrapData<UserTriggerBackend>(r)));
  },
  remove(id: number): Promise<void> {
    return request<void>(apiRoutes.triggers.detail(id), { method: 'DELETE' });
  },
};

/* ── Diary API ────────────────────────────────────────────── */

export const diaryApi = {
  getDayLog(date: string): Promise<DayLog> {
    return request<DayLogBackend>(`${apiRoutes.diary.day}?date=${date}`).then(mapDayLog);
  },

  createMealEntry(payload: CreateMealEntryPayload, idempotencyKey?: string): Promise<MealEntry> {
    const body = {
      ...mealEntryToBackend(payload),
      ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
    };
    return request<{ data: MealEntryBackend }>(apiRoutes.diary.entries, {
      method: 'POST',
      body,
    }).then((r) => mapMealEntry(r.data));
  },

  updateMealEntry(id: number, payload: UpdateMealEntryPayload): Promise<MealEntry> {
    return request<{ data: MealEntryBackend }>(apiRoutes.diary.entry(id), {
      method: 'PATCH',
      body: mealEntryToBackend(payload),
    }).then((r) => mapMealEntry(r.data));
  },

  deleteMealEntry(id: number): Promise<void> {
    return request<void>(apiRoutes.diary.entry(id), { method: 'DELETE' });
  },

  getWeekSummary(): Promise<WeekSummary> {
    return request<WeekSummaryBackend>(apiRoutes.diary.week).then(mapWeekSummary);
  },

  async getHealthLog(date: string): Promise<DailyHealthLog | null> {
    try {
      const b = await request<DailyHealthLogBackend>(`${apiRoutes.diary.health}?date=${date}`);
      return mapHealthLog(b);
    } catch (err) {
      if (isApiError(err) && err.status === 404) return null;
      throw err;
    }
  },

  getHealthWeek(): Promise<HealthWeek> {
    return request<HealthWeekBackend>(apiRoutes.diary.healthWeek).then(mapHealthWeek);
  },

  saveHealthLog(payload: SaveHealthLogPayload): Promise<DailyHealthLog> {
    return request<{ data: DailyHealthLogBackend }>(apiRoutes.diary.health, {
      method: 'POST',
      body: healthLogPayloadToBackend(payload),
    }).then((r) => mapHealthLog(r.data));
  },
};

/* ── Scanner API ──────────────────────────────────────────── */

export const scannerApi = {
  analyze(req: AnalyzeRequest): Promise<AnalyzeResponse> {
    return request<AnalyzeResponse>(apiRoutes.scanner.analyze, {
      method: 'POST',
      body: req,
    });
  },
};

/* ── Recipes API ──────────────────────────────────────────── */

export const recipesApi = {
  list(filters?: RecipeFilters): Promise<RecipeListResponse> {
    const params = new URLSearchParams();
    if (filters?.page) params.set('page', String(filters.page));
    if (filters?.mealType) params.set('meal_type', filters.mealType);
    if (filters?.minProtein != null) params.set('min_protein', String(filters.minProtein));
    if (filters?.maxPrep != null) params.set('max_prep', String(filters.maxPrep));
    if (filters?.difficulty) params.set('difficulty', filters.difficulty);
    if (filters?.bajoIg) params.set('bajo_ig', 'true');
    if (filters?.favoritesOnly) params.set('favorites', 'true');
    if (filters?.localOnly) params.set('local_only', 'true');
    const qs = params.toString();
    return request<{
      count: number;
      next: string | null;
      previous: string | null;
      results: RecipeBackend[];
      glycemic_note?: string | null;
    }>(`${apiRoutes.recipes.list}${qs ? `?${qs}` : ''}`).then((r) => ({
      count: r.count,
      next: r.next,
      previous: r.previous,
      results: r.results.map(mapRecipe),
      glycemicNote: r.glycemic_note ?? null,
    }));
  },

  getDetail(id: number): Promise<Recipe> {
    return request<RecipeBackend>(apiRoutes.recipes.detail(id)).then(mapRecipe);
  },

  addFavorite(recipeId: number, idempotencyKey: string): Promise<RecipeFavorite> {
    return request<{ data: RecipeFavoriteBackend }>(apiRoutes.recipes.favorite(recipeId), {
      method: 'POST',
      body: { idempotency_key: idempotencyKey },
    }).then((r) => ({
      id: r.data.id,
      recipe: r.data.recipe,
      idempotencyKey: r.data.idempotency_key ?? null,
      syncedAt: r.data.synced_at ?? null,
    }));
  },

  removeFavorite(recipeId: number): Promise<void> {
    return request<void>(apiRoutes.recipes.favorite(recipeId), { method: 'DELETE' });
  },

  getShoppingList(): Promise<ShoppingList> {
    return request<ShoppingListBackend>(apiRoutes.recipes.shoppingList).then(mapShoppingList);
  },
};

/* ── Shopping list items (CSV/rotative feature) ───────────────── */

interface ShoppingItemBackend {
  id: number;
  name: string;
  quantity: number | string;
  unit: string;
  category: string;
  is_rotative: boolean;
  rotation_index: number;
  bought: boolean;
  idempotency_key: string;
  created_at?: string;
}

function mapShoppingItem(b: ShoppingItemBackend): ShoppingItem {
  return {
    backendId: b.id,
    name: b.name,
    quantity: Number(b.quantity),
    unit: b.unit,
    category: b.category as ShoppingItem['category'],
    bought: b.bought,
    isRotative: b.is_rotative,
    rotationIndex: b.rotation_index,
    rotationGroup: b.category,
    idempotencyKey: b.idempotency_key,
    synced: true,
    createdAt: b.created_at ?? new Date().toISOString(),
  };
}

export const shoppingApi = {
  /** GET /recipes/shopping-list/items/ → server items (envelope-tolerant). */
  async listItems(): Promise<ShoppingItem[]> {
    const res = await request<unknown>(apiRoutes.recipes.shoppingItems, { method: 'GET' });
    // Accept { data: { items } }, { items }, or a raw array.
    const container =
      res && typeof res === 'object' && 'data' in res ? (res as { data: unknown }).data : res;
    const items =
      container && typeof container === 'object' && 'items' in container
        ? (container as { items: ShoppingItemBackend[] }).items
        : (container as ShoppingItemBackend[]);
    return Array.isArray(items) ? items.map(mapShoppingItem) : [];
  },
};

/* ── Insights API ─────────────────────────────────────────── */

export const insightsApi = {
  getWeekly(weekAnchor?: string): Promise<WeeklySummary> {
    const qs = weekAnchor ? `?week=${weekAnchor}` : '';
    return request<WeeklySummaryBackend>(`${apiRoutes.insights.weekly}${qs}`).then(mapWeeklySummary);
  },

  getStreak(): Promise<Streak> {
    return request<StreakBackend>(apiRoutes.insights.streak).then(mapStreak);
  },

  getGlycemic(weekAnchor?: string): Promise<GlycemicSummary> {
    const qs = weekAnchor ? `?week=${weekAnchor}` : '';
    return request<GlycemicSummaryBackend>(`${apiRoutes.insights.glycemic}${qs}`).then(mapGlycemicSummary);
  },

  getWaterLog(): Promise<WaterLog> {
    return request<WaterLogBackend>(apiRoutes.insights.water).then(mapWaterLog);
  },

  updateWaterLog(glasses: number): Promise<WaterLog> {
    const clamped = Math.max(0, Math.min(8, glasses));
    return request<WaterLogBackend>(apiRoutes.insights.water, {
      method: 'PATCH',
      body: { glasses: clamped },
    }).then(mapWaterLog);
  },
};

/* ── Sync API ─────────────────────────────────────────────── */

interface BatchSyncItem {
  index: number;
  idempotency_key?: string;
  result?: { id?: number | string | null; [key: string]: unknown } | null;
}

interface BatchSyncError {
  index: number;
  error?: string;
}

interface BatchSyncResponse {
  synced: BatchSyncItem[];
  failed: BatchSyncError[];
}

export const syncApi = {
  batchSync(ops: (PendingOp & { id: number })[]): Promise<BatchSyncResponse> {
    if (ops.length > SYNC_BATCH_MAX) {
      throw new Error(`Batch exceeds max ${SYNC_BATCH_MAX} operations`);
    }
    return request<BatchSyncResponse>(apiRoutes.sync.batch, {
      method: 'POST',
      body: {
        operations: ops.map((op) => ({
          idempotency_key: op.idempotencyKey,
          type: op.type,
          endpoint: op.endpoint,
          payload: op.payload,
        })),
      },
    });
  },
};

/* ── Payments / subscription API ──────────────────────────────── */

function mapSubscription(b: SubscriptionBackend): Subscription {
  return {
    plan: b.plan === 'pro' ? 'pro' : 'free',
    status: b.status ?? 'none',
    periodEnd: b.current_period_end ?? b.period_end ?? null,
  };
}

function mapPricingPlan(b: PricingPlanBackend): PricingPlan {
  return {
    id: b.id === 'pro' ? 'pro' : 'free',
    name: b.name,
    amount: Number(b.price_amount ?? b.amount ?? 0),
    currency: b.price_currency ?? b.currency ?? 'USD',
    interval: b.interval ?? null,
    features: Array.isArray(b.features) ? b.features : [],
  };
}

export const paymentsApi = {
  /** Current plan/status. Envelope-tolerant ({ data } or raw). */
  getSubscription(): Promise<Subscription> {
    return request<unknown>(apiRoutes.users.subscription, { method: 'GET' }).then((r) =>
      mapSubscription(unwrapData<SubscriptionBackend>(r)),
    );
  },

  /** Pricing table from the backend — the only source of truth for price. */
  getPlans(): Promise<PricingPlan[]> {
    return request<unknown>(apiRoutes.payments.plans, { method: 'GET' }).then((r) => {
      const container = unwrapData<unknown>(r);
      const arr =
        container && typeof container === 'object' && 'plans' in container
          ? (container as { plans: PricingPlanBackend[] }).plans
          : (container as PricingPlanBackend[]);
      return Array.isArray(arr) ? arr.map(mapPricingPlan) : [];
    });
  },

  /** Create a hosted-checkout session; returns the external URL to redirect to. */
  createCheckout(
    provider: CheckoutProvider,
    payload: CheckoutPayload = {},
  ): Promise<CheckoutResponse> {
    return request<unknown>(apiRoutes.payments.checkout(provider), {
      method: 'POST',
      body: { plan: payload.plan ?? 'pro', ...payload },
    }).then((r) => {
      const data = unwrapData<CheckoutResponseBackend>(r);
      const url = data.checkout_url ?? data.url ?? data.init_point ?? '';
      return { checkoutUrl: url };
    });
  },
};

