<<<<<<< HEAD
import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

/* ── Access token (in-memory only) ─────────────────────────── */

let _accessToken: string | null = null;

export const setAccessToken = (token: string | null): void => {
  _accessToken = token;
};

export const getAccessToken = (): string | null => _accessToken;

/* ── Auth hooks (registered from src/stores/auth.ts) ──────────
 * Callback-registration pattern to avoid a circular import between
 * this module and `@/stores/auth`. The auth store calls
 * `registerAuthHooks(...)` at module init; the interceptor reads
 * the refresh token, rotates it on success, and triggers sign-out
 * on failure via these references.
 * ──────────────────────────────────────────────────────────── */

let _getRefreshToken: () => string | null = () => null;
let _setRefreshToken: (token: string | null) => void = () => {};
let _onAuthFailure: () => void = () => {};

export interface AuthHooks {
  getRefreshToken: () => string | null;
  setRefreshToken: (token: string | null) => void;
  onAuthFailure: () => void;
}

export const registerAuthHooks = (hooks: AuthHooks): void => {
  _getRefreshToken = hooks.getRefreshToken;
  _setRefreshToken = hooks.setRefreshToken;
  _onAuthFailure = hooks.onAuthFailure;
};

/* ── Axios instance ────────────────────────────────────────── */

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

/* ── Request interceptor ───────────────────────────────────── */

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (_accessToken) {
    const headers =
      config.headers instanceof AxiosHeaders
        ? config.headers
        : new AxiosHeaders(config.headers);
    headers.set('Authorization', `Bearer ${_accessToken}`);
    config.headers = headers;
  }
  return config;
});

/* ── Response interceptor ──────────────────────────────────── */

const REFRESH_PATH = '/api/auth/refresh/';

type RetriableConfig = AxiosRequestConfig & { _retry?: boolean };

let inFlightRefresh: Promise<boolean> | null = null;

async function performRefresh(): Promise<boolean> {
  const refresh = _getRefreshToken();
  if (!refresh) return false;
  try {
    const { data } = await apiClient.post<{ access: string; refresh: string }>(
      REFRESH_PATH,
      { refresh },
    );
    setAccessToken(data.access);
    _setRefreshToken(data.refresh);
    return true;
  } catch {
    return false;
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const status = error.response?.status;
    const original = error.config as RetriableConfig | undefined;

    if (status === 429 || !original) {
      return Promise.reject(error);
    }

    const isRefreshCall = (original.url ?? '').includes(REFRESH_PATH);

    if (status === 401 && !isRefreshCall && !original._retry) {
      original._retry = true;

      if (!inFlightRefresh) {
        inFlightRefresh = performRefresh().finally(() => {
          inFlightRefresh = null;
        });
      }
      const ok = await inFlightRefresh;

      if (ok) {
        return apiClient.request(original);
      }
      _onAuthFailure();
    }

    return Promise.reject(error);
  },
);

/* ── Route map ─────────────────────────────────────────────── */

export const apiRoutes = {
  auth: {
    register:   '/api/auth/register/',
    login:      '/api/auth/login/',
    logout:     '/api/auth/logout/',
    refresh:    '/api/auth/refresh/',
    me:         '/api/auth/me/',
    profile:    '/api/auth/profile/',
    onboarding: '/api/auth/onboarding/',
    triggers:   '/api/auth/triggers/',
  },
  diary: {
    day:          '/api/diary/',
    entries:      '/api/diary/entries/',
    entryDetail:  (id: number | string) => `/api/diary/entries/${id}/`,
    week:         '/api/diary/week/',
    health:       '/api/diary/health/',
    healthWeek:   '/api/diary/health/week/',
  },
  recipes: {
    list:           '/api/recipes/',
    detail:         (id: number | string) => `/api/recipes/${id}/`,
    favorite:       (id: number | string) => `/api/recipes/${id}/favorite/`,
    shoppingList:   '/api/recipes/shopping-list/',
  },
  insights: {
    weekly:   '/api/insights/weekly/',
    streak:   '/api/insights/streak/',
    glycemic: '/api/insights/glycemic/',
    water:    '/api/insights/water/',
  },
  scanner: {
    analyze:        '/api/scanner/analyze/',
    history:        '/api/scanner/history/',
    historyDetail:  (id: number | string) => `/api/scanner/history/${id}/`,
=======
import { normalizeError } from './errorNormalizer';
import type {
  ApiError,
  ApiErrorCode,
  AuthResponse,
  LoginPayload,
  LogoutPayload,
  RefreshPayload,
  RefreshResponse,
  RegisterPayload,
  User,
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
>>>>>>> 8cbd90c ([UPDATING] --login-integration)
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
  } catch (err) {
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

export const authApi = {
  register(payload: RegisterPayload): Promise<AuthResponse> {
    return request<AuthResponse>(apiRoutes.auth.register, {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
  },

  login(payload: LoginPayload): Promise<AuthResponse> {
    return request<AuthResponse>(apiRoutes.auth.login, {
      method: 'POST',
      body: payload,
      skipAuth: true,
    });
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

  me(): Promise<User> {
    return request<User>(apiRoutes.auth.me, { method: 'GET' });
  },
};

