import { useCallback, useEffect, useMemo } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";

import { isApiError } from "@/shared/api";
import { authApi } from "@/features/auth/api/authApi";
import { clearUserData } from "@/shared/db/db";
import { useTokenRefresh } from "@/shared/sync/useTokenRefresh";
import { useAuthStore } from "@/features/auth/stores/auth";
import { syncStatusActions } from "@/shared/sync/store";
import { subscriptionActions } from "@/features/payments/stores/subscription";
import type { ApiError } from "@/shared/types/http";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
  User,
} from "@/features/auth/types/auth";

const ME_QUERY_KEY = ["auth", "me"] as const;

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

  const user = useAuthStore((s) => s.user);
  const access = useAuthStore((s) => s.access);
  const setSession = useAuthStore((s) => s.setSession);
  const setUser = useAuthStore((s) => s.setUser);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  const isLogged = Boolean(access && user);

  /* ── /auth/me — validates token + hydrates user on boot ───── */
  const meQuery = useQuery<User, ApiError>({
    queryKey: ME_QUERY_KEY,
    queryFn: () => authApi.me(),
    enabled: Boolean(access),
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, err) => {
      if (isApiError(err) && (err.status === 401 || err.status === 403))
        return false;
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

  /* ── Proactive refresh (scheduled, before expiry) ─────────── */
  useTokenRefresh();

  /* ── Mutations ────────────────────────────────────────────── */
  const loginMutation = useMutation<AuthResponse, ApiError, LoginPayload>({
    mutationFn: (payload) => authApi.login(payload),
    onSuccess: (res) => {
      setSession(res);
      queryClient.setQueryData(ME_QUERY_KEY, res.user);
    },
  });

  const registerMutation = useMutation<AuthResponse, ApiError, RegisterPayload>(
    {
      mutationFn: (payload) => authApi.register(payload),
      onSuccess: (res) => {
        setSession(res);
        queryClient.setQueryData(ME_QUERY_KEY, res.user);
      },
    },
  );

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
      void clearUserData().catch(() => {});
      syncStatusActions.reset();
      subscriptionActions.reset();
      queryClient.removeQueries({ queryKey: ME_QUERY_KEY });
      queryClient.removeQueries({ queryKey: ["subscription"] });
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
    loginMutation.error ??
    registerMutation.error ??
    logoutMutation.error ??
    null;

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
