import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("@/shared/db/db", () => ({
  generateIdempotencyKey: vi.fn(() => "key-1"),
  bulkAddShoppingItems: vi.fn(async () => []),
  listShoppingItems: vi.fn(async () => {
    throw new Error("Dexie unavailable");
  }),
  updateShoppingItem: vi.fn(async () => 1),
  deleteShoppingItem: vi.fn(async () => {}),
  savePendingOp: vi.fn(async () => 1),
}));

vi.mock("@/shared/connectivity/connectivity", () => ({
  connectivityManager: { isOnline: () => false },
}));

import ShoppingList from "./ShoppingList";
import { useShoppingStore } from "@/features/shopping/stores/shoppingStore";

function renderPage() {
  return render(
    <MemoryRouter>
      <ShoppingList />
    </MemoryRouter>,
  );
}

describe("ShoppingList", () => {
  beforeEach(() => {
    useShoppingStore.setState({ items: [], error: null, loading: false });
  });

  it("shows a visible error when load() fails, instead of an empty list", async () => {
    renderPage();

    await waitFor(() =>
      expect(screen.getByRole("alert")).toBeInTheDocument(),
    );
    expect(screen.getByRole("alert").textContent).toBe(
      "No se pudo cargar la lista.",
    );
    expect(
      screen.queryByText("Todavía no tienes items en tu lista."),
    ).not.toBeInTheDocument();
  });
});
