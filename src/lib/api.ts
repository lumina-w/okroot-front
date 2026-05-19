import { normalizeError } from './errorNormalizer';
import { mapUserProfileToUser } from './userMapper';
import type {
  ApiError,
  ApiErrorCode,
  AuthBackendResponse,
  AuthResponse,
  LoginPayload,
  LogoutPayload,
  RefreshPayload,
  RefreshResponse,
  RegisterPayload,
  RegisterResponse,
  User,
  UserProfile,
} from '@/types/auth';

export { decodeJWT, isTokenExpired, tokenExpiresAtMs, tokenUserId } from './jwtDecoder';
export type { JWTPayload } from './jwtDecoder';
export { normalizeError } from './errorNormalizer';
export type { NormalizedError } from './errorNormalizer';

export const API_BASE_URL: string =
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api';

export const apiRoutes = {
  auth: {
    register: '/auth/register/',
    login: '/auth/login/',
    refresh: '/auth/refresh/',
    logout: '/auth/logout/',
    me: '/auth/me/',
    triggers: '/auth/triggers/',
    trigger: (id: number | string) => `/auth/triggers/${id}/`,
  },
  insights: {
    weekly: '/insights/weekly/',
    streak: '/insights/streak/',
    glycemic: '/insights/glycemic/',
    water: '/insights/water/',
    shoppingList: '/insights/shopping-list/',
  },
  sync: {
    batch: '/sync/batch/',
  },
  diary: {
    day: '/diary/',
    entries: '/diary/entries/',
    entry: (id: number | string) => `/diary/entries/${id}/`,
    week: '/diary/week/',
    health: '/diary/health/',
    healthWeek: '/diary/health/week/',
  },
  meals: {
    list: '/meals/',
    detail: (id: string) => `/meals/${id}/`,
  },
  recipes: {
    list: '/recipes/',
    detail: (id: string) => `/recipes/${id}/`,
  },
  scanner: {
    analyze: '/scanner/analyze/',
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

function statusToMessage(status: number): string {
  if (status === 400) return 'Datos inválidos. Revisá el formulario.';
  if (status === 401) return 'Credenciales inválidas.';
  if (status === 403) return 'No tenés permiso para hacer esto.';
  if (status === 404) return 'Recurso no encontrado.';
  if (status === 429) return 'Demasiados intentos. Probá en un rato.';
  if (status >= 500) return 'Error del servidor. Intentá de nuevo.';
  return 'Ocurrió un error inesperado.';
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

  const message =
    normalized.message === 'Ocurrió un error inesperado.'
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

export interface FullResponse<T> {
  body: T;
  headers: Headers;
  status: number;
}

async function rawRequestFull<T>(
  path: string,
  opts: RequestOptions,
  accessToken: string | null,
): Promise<FullResponse<T>> {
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
    res = await fetch(url, { ...opts, headers, body });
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

  return {
    body: (await parseBody(res)) as T,
    headers: res.headers,
    status: res.status,
  };
}

async function rawRequest<T>(
  path: string,
  opts: RequestOptions,
  accessToken: string | null,
): Promise<T> {
  const full = await rawRequestFull<T>(path, opts, accessToken);
  return full.body;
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

export async function requestFull<T>(
  path: string,
  opts: RequestOptions = {},
): Promise<FullResponse<T>> {
  const token = opts.skipAuth ? null : getAccessToken();

  try {
    return await rawRequestFull<T>(path, opts, token);
  } catch (err) {
    if (
      isApiError(err) &&
      err.status === 401 &&
      !opts.skipAuth &&
      !opts.skipRefresh
    ) {
      const newAccess = await refreshOnce();
      if (newAccess) {
        return rawRequestFull<T>(path, opts, newAccess);
      }
      onUnauthorized();
    }
    throw err;
  }
}

/* ── Auth API ─────────────────────────────────────────────────── */

async function postAuth<P>(path: string, payload: P): Promise<AuthResponse> {
  const raw = await request<AuthBackendResponse>(path, {
    method: 'POST',
    body: payload,
    skipAuth: true,
  });
  return {
    access: raw.access,
    refresh: raw.refresh,
    user: mapUserProfileToUser(raw.user),
  };
}

function mapTrigger(b: import('@/types/auth').UserTriggerBackend): import('@/types/auth').UserTrigger {
  return {
    id: b.id,
    ingredientName: b.ingredient_name,
    condition: b.condition,
    confirmed: b.confirmed,
    notes: b.notes ?? null,
  };
}

export const triggersApi = {
  async list(): Promise<import('@/types/auth').UserTrigger[]> {
    const raw = await request<
      | { data: import('@/types/auth').UserTriggerBackend[] }
      | import('@/types/auth').UserTriggerBackend[]
    >(apiRoutes.auth.triggers, { method: 'GET' });
    const list = Array.isArray(raw) ? raw : raw.data;
    return list.map(mapTrigger);
  },

  async add(
    payload: import('@/types/auth').AddTriggerPayload,
  ): Promise<import('@/types/auth').UserTrigger> {
    const body = {
      ingredient_name: payload.ingredientName,
      condition: payload.condition,
      ...(payload.notes !== undefined ? { notes: payload.notes } : {}),
    };
    const raw = await request<
      | { data: import('@/types/auth').UserTriggerBackend }
      | import('@/types/auth').UserTriggerBackend
    >(apiRoutes.auth.triggers, { method: 'POST', body });
    const data = (raw && typeof raw === 'object' && 'data' in raw
      ? (raw as { data: import('@/types/auth').UserTriggerBackend }).data
      : (raw as import('@/types/auth').UserTriggerBackend));
    return mapTrigger(data);
  },

  remove(id: number): Promise<void> {
    return request<void>(apiRoutes.auth.trigger(id), { method: 'DELETE' });
  },
};

export const authApi = {
  register(payload: RegisterPayload): Promise<RegisterResponse> {
    return postAuth(apiRoutes.auth.register, payload);
  },

  login(payload: LoginPayload): Promise<AuthResponse> {
    return postAuth(apiRoutes.auth.login, payload);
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

  async me(): Promise<User> {
    const profile = await request<UserProfile>(apiRoutes.auth.me, { method: 'GET' });
    return mapUserProfileToUser(profile);
  },
};

/* ── Scanner API ──────────────────────────────────────────────── */

import type { AnalyzeRequest, AnalyzeResponse } from '@/types/scanner';

export const scannerApi = {
  analyze(payload: AnalyzeRequest): Promise<AnalyzeResponse> {
    return request<AnalyzeResponse>(apiRoutes.scanner.analyze, {
      method: 'POST',
      body: payload,
    });
  },
};

/* ── Diary API ────────────────────────────────────────────────── */

import {
  healthLogPayloadToBackend,
  mapDayLog,
  mapHealthLog,
  mapHealthWeek,
  mapMealEntry,
  mapWeekSummary,
  mealEntryToBackend,
} from './diaryMapper';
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

function envelope<T>(raw: { data: T } | T): T {
  return raw && typeof raw === 'object' && 'data' in (raw as object)
    ? (raw as { data: T }).data
    : (raw as T);
}

export const diaryApi = {
  async getDayLog(date?: string): Promise<DayLog> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    const raw = await request<{ data: DayLogBackend } | DayLogBackend>(
      `${apiRoutes.diary.day}${qs}`,
      { method: 'GET' },
    );
    return mapDayLog(envelope(raw));
  },

  async getMealEntry(id: number | string): Promise<MealEntry> {
    const raw = await request<{ data: MealEntryBackend } | MealEntryBackend>(
      apiRoutes.diary.entry(id),
      { method: 'GET' },
    );
    return mapMealEntry(envelope(raw));
  },

  async createMealEntry(
    payload: CreateMealEntryPayload,
    idempotencyKey?: string,
  ): Promise<MealEntry> {
    const body = {
      ...mealEntryToBackend(payload),
      ...(idempotencyKey ? { idempotency_key: idempotencyKey } : {}),
    };
    const raw = await request<{ data: MealEntryBackend } | MealEntryBackend>(
      apiRoutes.diary.entries,
      { method: 'POST', body },
    );
    return mapMealEntry(envelope(raw));
  },

  async updateMealEntry(
    id: number | string,
    payload: UpdateMealEntryPayload,
  ): Promise<MealEntry> {
    const raw = await request<{ data: MealEntryBackend } | MealEntryBackend>(
      apiRoutes.diary.entry(id),
      { method: 'PATCH', body: mealEntryToBackend(payload) },
    );
    return mapMealEntry(envelope(raw));
  },

  deleteMealEntry(id: number | string): Promise<void> {
    return request<void>(apiRoutes.diary.entry(id), { method: 'DELETE' });
  },

  async getWeekSummary(): Promise<WeekSummary> {
    const raw = await request<{ data: WeekSummaryBackend } | WeekSummaryBackend>(
      apiRoutes.diary.week,
      { method: 'GET' },
    );
    return mapWeekSummary(envelope(raw));
  },

  async getHealthLog(date?: string): Promise<DailyHealthLog | null> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    try {
      const raw = await request<{ data: DailyHealthLogBackend } | DailyHealthLogBackend>(
        `${apiRoutes.diary.health}${qs}`,
        { method: 'GET' },
      );
      return mapHealthLog(envelope(raw));
    } catch (err) {
      if (isApiError(err) && err.status === 404) return null;
      throw err;
    }
  },

  async saveHealthLog(payload: SaveHealthLogPayload): Promise<DailyHealthLog> {
    const raw = await request<{ data: DailyHealthLogBackend } | DailyHealthLogBackend>(
      apiRoutes.diary.health,
      { method: 'POST', body: healthLogPayloadToBackend(payload) },
    );
    return mapHealthLog(envelope(raw));
  },

  async getHealthWeek(): Promise<HealthWeek> {
    const raw = await request<{ data: HealthWeekBackend } | HealthWeekBackend>(
      apiRoutes.diary.healthWeek,
      { method: 'GET' },
    );
    return mapHealthWeek(envelope(raw));
  },
};

/* ── Recipes API ──────────────────────────────────────────────── */

import { mapRecipe, mapShoppingList } from './recipeMapper';
import type {
  Recipe,
  RecipeBackend,
  RecipeFavorite,
  RecipeFavoriteBackend,
  RecipeFilters,
  RecipeListBackend,
  RecipeListResponse,
  ShoppingList,
  ShoppingListBackend,
} from '@/types/recipes';

function buildRecipeQuery(filters?: RecipeFilters): string {
  if (!filters) return '';
  const params = new URLSearchParams();
  if (filters.page)          params.append('page', String(filters.page));
  if (filters.mealType)      params.append('meal_type', filters.mealType);
  if (filters.minProtein)    params.append('min_protein', String(filters.minProtein));
  if (filters.maxPrep)       params.append('max_prep', String(filters.maxPrep));
  if (filters.difficulty)    params.append('difficulty', filters.difficulty);
  if (filters.bajoIg)        params.append('bajo_ig', 'true');
  if (filters.favoritesOnly) params.append('favorites', 'true');
  if (filters.localOnly)     params.append('local_only', 'true');
  const qs = params.toString();
  return qs ? `?${qs}` : '';
}

export const recipesApi = {
  async list(filters?: RecipeFilters): Promise<RecipeListResponse> {
    const full = await requestFull<RecipeListBackend>(
      `${apiRoutes.recipes.list}${buildRecipeQuery(filters)}`,
      { method: 'GET' },
    );
    return {
      count:        full.body.count,
      next:         full.body.next,
      previous:     full.body.previous,
      results:      (full.body.results ?? []).map(mapRecipe),
      glycemicNote: full.headers.get('X-Glycemic-Note'),
    };
  },

  async getDetail(id: number | string): Promise<Recipe> {
    const raw = await request<{ data: RecipeBackend } | RecipeBackend>(
      apiRoutes.recipes.detail(String(id)),
      { method: 'GET' },
    );
    const data = (raw && typeof raw === 'object' && 'data' in raw
      ? (raw as { data: RecipeBackend }).data
      : (raw as RecipeBackend));
    return mapRecipe(data);
  },

  async addFavorite(
    recipeId: number,
    idempotencyKey?: string,
  ): Promise<RecipeFavorite> {
    const body = idempotencyKey ? { idempotency_key: idempotencyKey } : {};
    const raw = await request<{ data: RecipeFavoriteBackend } | RecipeFavoriteBackend>(
      `${apiRoutes.recipes.detail(String(recipeId))}favorite/`,
      { method: 'POST', body },
    );
    const data = (raw && typeof raw === 'object' && 'data' in raw
      ? (raw as { data: RecipeFavoriteBackend }).data
      : (raw as RecipeFavoriteBackend));
    return {
      id:              data.id,
      recipe:          data.recipe,
      idempotencyKey:  data.idempotency_key ?? null,
      syncedAt:        data.synced_at ?? null,
    };
  },

  removeFavorite(recipeId: number): Promise<void> {
    return request<void>(`${apiRoutes.recipes.detail(String(recipeId))}favorite/`, {
      method: 'DELETE',
    });
  },

  async getShoppingList(): Promise<ShoppingList> {
    const raw = await request<{ data: ShoppingListBackend } | ShoppingListBackend>(
      `${apiRoutes.recipes.list}shopping-list/`,
      { method: 'GET' },
    );
    const data = (raw && typeof raw === 'object' && 'data' in raw
      ? (raw as { data: ShoppingListBackend }).data
      : (raw as ShoppingListBackend));
    return mapShoppingList(data);
  },
};

/* ── Insights API ─────────────────────────────────────────────── */

import {
  mapGlycemicSummary,
  mapStreak,
  mapWaterLog,
  mapWeeklySummary,
} from './insightsMapper';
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

export const insightsApi = {
  async getWeekly(date?: string): Promise<WeeklySummary> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    const raw = await request<WeeklySummaryBackend>(
      `${apiRoutes.insights.weekly}${qs}`,
      { method: 'GET' },
    );
    return mapWeeklySummary(raw);
  },

  async getStreak(): Promise<Streak> {
    const raw = await request<StreakBackend>(apiRoutes.insights.streak, {
      method: 'GET',
    });
    return mapStreak(raw);
  },

  async getGlycemic(date?: string): Promise<GlycemicSummary> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    const raw = await request<GlycemicSummaryBackend>(
      `${apiRoutes.insights.glycemic}${qs}`,
      { method: 'GET' },
    );
    return mapGlycemicSummary(raw);
  },

  async getWaterLog(date?: string): Promise<WaterLog> {
    const qs = date ? `?date=${encodeURIComponent(date)}` : '';
    const raw = await request<WaterLogBackend>(
      `${apiRoutes.insights.water}${qs}`,
      { method: 'GET' },
    );
    return mapWaterLog(raw);
  },

  async updateWaterLog(glasses: number): Promise<WaterLog> {
    const clamped = Math.max(0, Math.min(8, glasses));
    const raw = await request<WaterLogBackend>(apiRoutes.insights.water, {
      method: 'PATCH',
      body: { glasses: clamped },
    });
    return mapWaterLog(raw);
  },
};

/* ── Sync API ─────────────────────────────────────────────────── */

import type {
  PendingOp,
  SyncBatchRequest,
  SyncBatchResponse,
} from '@/types/sync';

export const SYNC_BATCH_MAX = 100;

export const syncApi = {
  batchSync(ops: PendingOp[]): Promise<SyncBatchResponse> {
    if (ops.length > SYNC_BATCH_MAX) {
      throw new Error(`syncApi.batchSync: max ${SYNC_BATCH_MAX} ops per call`);
    }
    const body: SyncBatchRequest = {
      operations: ops.map((op) => ({
        type: op.type,
        endpoint: op.endpoint,
        payload: op.payload,
        idempotency_key: op.idempotencyKey,
      })),
    };
    return request<SyncBatchResponse>(apiRoutes.sync.batch, {
      method: 'POST',
      body,
    });
  },
};
