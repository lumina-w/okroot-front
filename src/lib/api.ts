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
  },
} as const;
