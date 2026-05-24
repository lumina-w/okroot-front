import { describe, expect, it, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { http, HttpResponse } from "msw";
import type { PropsWithChildren } from "react";

import { useScanHistory } from "./useScanHistory";
import { initAuthBridge, API_BASE_URL } from "@/shared/api";
import { useAuthStore } from "@/features/auth/stores/auth";
import { mapUserProfileToUser } from "@/features/auth/mappers/userMapper";
import { server } from "@/test/mocks/server";
import { fakeProfile } from "@/test/mocks/handlers";

initAuthBridge();

function wrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}

describe("useScanHistory", () => {
  beforeEach(() => {
    localStorage.clear();
    useAuthStore.getState().clearAuth();
    useAuthStore.getState().setSession({
      access: "access.tok",
      refresh: "refresh.tok",
      user: mapUserProfileToUser(fakeProfile),
    });
  });

  it("loads the paginated scan history", async () => {
    const { result } = renderHook(() => useScanHistory(), {
      wrapper: wrapper(),
    });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.scans).toHaveLength(2);
    expect(result.current.scans[0].product_name).toBe("Galletas de arroz");
    expect(result.current.isError).toBe(false);
  });

  it("remove() deletes a scan and refetches", async () => {
    const { result } = renderHook(() => useScanHistory(), {
      wrapper: wrapper(),
    });
    await waitFor(() => expect(result.current.scans).toHaveLength(2));

    await act(async () => {
      await result.current.remove(7);
    });

    expect(result.current.isRemoving).toBe(false);
  });

  it("surfaces an error when history fails and no cache is available", async () => {
    server.use(
      http.get(`${API_BASE_URL}/scanner/history/`, () =>
        HttpResponse.json({ detail: "boom" }, { status: 500 }),
      ),
    );

    const { result } = renderHook(() => useScanHistory(), {
      wrapper: wrapper(),
    });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.scans).toHaveLength(0);
  });
});
