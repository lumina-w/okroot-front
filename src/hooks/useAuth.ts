import { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from '@tanstack/react-query';

import { authApi, isApiError } from '@/lib/api';
import { tokenExpiresAtMs } from '@/lib/jwtDecoder';
import { useAuthStore } from '@/stores/auth';
import type {
  ApiError,
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from '@/types/auth';

const REFRESH_BUFFER_SEC = Number(
  import.meta.env.VITE_TOKEN_REFRESH_BUFFER_SEC ?? 300,
);

const ME_QUERY_KEY = ['auth', 'me'] as const;

export interface UseAuthResult {
  isLogged: boolean;
  user: User | null;
  isLoadingUser: boolean;
  login: (payload: LoginPayload) => Promise<AuthResponse>;
  register: (payload: RegisterPayload) => Promise<AuthResponse>;
  logout: () => Promise<void>;
  loginMutation: UseMutationResult<AuthResponse, ApiError, LoginPayload>;
  registerMutation: UseMutationResult<AuthResponse, ApiError, RegisterPayload>;
  logoutMutation: UseMutationResult<void, ApiError, void>;
  isPending: boolean;
  error: ApiError | null;
}

export function useAuth(): UseAuthResult {
  const queryClient = useQueryClient();

  const user      = useAuthStore((s) => s.user);
  const access    = useAuthStore((s) => s.access);
  const refresh   = useAuthStore((s) => s.refresh);
  const setSession = useAuthStore((s) => s.setSession);
  const setUser    = useAuthStore((s) => s.setUser);
  const clearAuth  = useAuthStore((s) => s.clearAuth);

  const isLogged = Boolean(access && user);

  /* ── /auth/me — validates token + hydrates user on boot ───── */
  const meQuery = useQuery<User, ApiError>({
    queryKey: ME_QUERY_KEY,
    queryFn: () => authApi.me(),
    enabled: Boolean(access),
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, err) => {
      if (isApiError(err) && (err.status === 401 || err.status === 403)) return false;
      return failureCount < 1;
    },
  });

  useEffect(() => {
    if (meQuery.data) {
      setUser(meQuery.data);
    }
  }, [meQuery.data, setUser]);

  useEffect(() => {
    const err = meQuery.error;
    if (err && isApiError(err) && (err.status === 401 || err.status === 403)) {
      clearAuth();
    }
  }, [meQuery.error, clearAuth]);

  /* ── Proactive refresh ────────────────────────────────────── */
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
    if (!access || !refresh) return;

    const expiresAt = tokenExpiresAtMs(access);
    if (!expiresAt) return;

    const fireAt = expiresAt - REFRESH_BUFFER_SEC * 1000;
    const delay = Math.max(0, fireAt - Date.now());

    refreshTimerRef.current = setTimeout(() => {
      authApi
        .refresh({ refresh })
        .then((res) => {
          const store = useAuthStore.getState();
          if (res.refresh) {
            store.setTokens(res.access, res.refresh);
          } else {
            store.setAccessToken(res.access);
          }
        })
        .catch(() => clearAuth());
    }, delay);

    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [access, refresh, clearAuth]);

  /* ── Mutations ────────────────────────────────────────────── */
  const loginMutation = useMutation<AuthResponse, ApiError, LoginPayload>({
    mutationFn: (payload) => authApi.login(payload),
    onSuccess: (res) => {
      setSession(res);
      queryClient.setQueryData(ME_QUERY_KEY, res.user);
    },
  });

  const registerMutation = useMutation<AuthResponse, ApiError, RegisterPayload>({
    mutationFn: (payload) => authApi.register(payload),
    onSuccess: (res) => {
      setSession(res);
      queryClient.setQueryData(ME_QUERY_KEY, res.user);
    },
  });

  const logoutMutation = useMutation<void, ApiError, void>({
    mutationFn: async () => {
      const r = useAuthStore.getState().refresh;
      if (r) {
        try {
          await authApi.logout({ refresh: r });
        } catch {
          /* swallow — clear local state regardless */
        }
      }
    },
    onSettled: () => {
      clearAuth();
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });
    },
  });

  const login = useCallback(
    (payload: LoginPayload) => loginMutation.mutateAsync(payload),
    [loginMutation],
  );
  const register = useCallback(
    (payload: RegisterPayload) => registerMutation.mutateAsync(payload),
    [registerMutation],
  );
  const logout = useCallback(
    () => logoutMutation.mutateAsync(),
    [logoutMutation],
  );

  const isPending =
    loginMutation.isPending ||
    registerMutation.isPending ||
    logoutMutation.isPending;

  const error: ApiError | null =
    loginMutation.error ?? registerMutation.error ?? logoutMutation.error ?? null;

  return useMemo<UseAuthResult>(
    () => ({
      isLogged,
      user,
      isLoadingUser: meQuery.isLoading,
      login,
      register,
      logout,
      loginMutation,
      registerMutation,
      logoutMutation,
      isPending,
      error,
    }),
    [
      isLogged,
      user,
      meQuery.isLoading,
      login,
      register,
      logout,
      loginMutation,
      registerMutation,
      logoutMutation,
      isPending,
      error,
    ],
  );
}
