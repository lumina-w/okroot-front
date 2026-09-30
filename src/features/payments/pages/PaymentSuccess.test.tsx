import { afterEach, describe, expect, it, beforeEach, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw";

import PaymentSuccess from "./PaymentSuccess";
import { useSubscriptionStore } from "@/features/payments/stores/subscription";
import { server } from "@/test/mocks/server";
import { API_BASE_URL } from "@/shared/api";

function renderAt(url: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[url]}>
        <PaymentSuccess />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe("PaymentSuccess", () => {
  beforeEach(() => {
    useSubscriptionStore.getState().reset();
  });

  it("shows the Pro success state once the subscription is active", async () => {
    server.use(
      http.get(`${API_BASE_URL}/payments/subscription/`, () =>
        HttpResponse.json({
          data: {
            plan: "pro",
            status: "active",
            is_pro: true,
            current_period_end: null,
          },
        }),
      ),
    );

    renderAt("/payments/success?session_id=cs_test_123");

    await waitFor(() =>
      expect(screen.getByText(/Ya eres Pro/i)).toBeInTheDocument(),
    );
    expect(useSubscriptionStore.getState().plan).toBe("pro");
  });

  it("shows the processing state while the webhook is pending", () => {
    server.use(
      http.get(`${API_BASE_URL}/payments/subscription/`, () =>
        HttpResponse.json({
          data: {
            plan: "free",
            status: "active",
            is_pro: false,
            current_period_end: null,
          },
        }),
      ),
    );

    renderAt("/payments/success?preference_id=pref_1");

    expect(screen.getByText(/Procesando tu pago/i)).toBeInTheDocument();
  });

  describe("after the fast polling window", () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it("keeps checking in the background and flips to Pro when the webhook lands late", async () => {
      let isPro = false;
      server.use(
        http.get(`${API_BASE_URL}/payments/subscription/`, () =>
          HttpResponse.json({
            data: {
              plan: isPro ? "pro" : "free",
              status: "active",
              is_pro: isPro,
              current_period_end: null,
            },
          }),
        ),
      );

      renderAt("/payments/success?session_id=cs_test_late");

      // Exhaust the fast window (12 polls x 2.5s).
      for (let i = 0; i < 12; i += 1) {
        await act(() => vi.advanceTimersByTimeAsync(2500));
      }
      await waitFor(() =>
        expect(
          screen.getByText(/Tu pago se está procesando/i),
        ).toBeInTheDocument(),
      );

      isPro = true;
      await act(() => vi.advanceTimersByTimeAsync(15000));

      await waitFor(() =>
        expect(screen.getByText(/Ya eres Pro/i)).toBeInTheDocument(),
      );
    });

    it("lets the user check again right away", async () => {
      let isPro = false;
      server.use(
        http.get(`${API_BASE_URL}/payments/subscription/`, () =>
          HttpResponse.json({
            data: {
              plan: isPro ? "pro" : "free",
              status: "active",
              is_pro: isPro,
              current_period_end: null,
            },
          }),
        ),
      );

      renderAt("/payments/success?session_id=cs_test_retry");

      for (let i = 0; i < 12; i += 1) {
        await act(() => vi.advanceTimersByTimeAsync(2500));
      }
      const retry = await screen.findByRole("button", {
        name: /Verificar de nuevo/i,
      });

      isPro = true;
      fireEvent.click(retry);

      await waitFor(() =>
        expect(screen.getByText(/Ya eres Pro/i)).toBeInTheDocument(),
      );
    });
  });
});
