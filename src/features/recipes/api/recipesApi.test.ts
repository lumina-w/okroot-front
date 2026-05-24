import { describe, expect, it, beforeEach } from "vitest";
import { http, HttpResponse } from "msw";

import { configureApiAuth, isApiError, API_BASE_URL } from "@/shared/api";
import { recipesApi } from "./recipesApi";
import { server } from "@/test/mocks/server";

describe("recipesApi", () => {
  beforeEach(() => {
    configureApiAuth({
      getAccessToken: () => "access.tok",
      refreshAccessToken: async () => null,
      onUnauthorized: () => {},
    });
  });

  it("list returns mapped results + glycemicNote header", async () => {
    const res = await recipesApi.list();
    expect(res.count).toBe(1);
    expect(res.results[0].name).toBe("Avena nocturna con cacao");
    expect(res.results[0].mealType).toBe("breakfast");
    expect(res.results[0].isSinTacc).toBe(true);
    expect(res.glycemicNote).toBe("Atención: receta moderada en azúcar");
    expect(res.next).toContain("page=2");
    expect(res.previous).toBeNull();
  });

  it("list applies filters to query string", async () => {
    let receivedUrl = "";
    server.use(
      http.get(`${API_BASE_URL}/recipes/`, ({ request }) => {
        receivedUrl = request.url;
        return HttpResponse.json({
          count: 0,
          next: null,
          previous: null,
          results: [],
        });
      }),
    );
    await recipesApi.list({
      page: 2,
      mealType: "lunch",
      minProtein: 20,
      maxPrep: 30,
      difficulty: "easy",
      bajoIg: true,
      favoritesOnly: true,
      localOnly: true,
    });
    const url = new URL(receivedUrl);
    expect(url.searchParams.get("page")).toBe("2");
    expect(url.searchParams.get("meal_type")).toBe("lunch");
    expect(url.searchParams.get("min_protein")).toBe("20");
    expect(url.searchParams.get("max_prep")).toBe("30");
    expect(url.searchParams.get("difficulty")).toBe("easy");
    expect(url.searchParams.get("bajo_ig")).toBe("true");
    expect(url.searchParams.get("favorites")).toBe("true");
    expect(url.searchParams.get("local_only")).toBe("true");
  });

  it("list 400 on bad filter", async () => {
    server.use(
      http.get(`${API_BASE_URL}/recipes/`, () =>
        HttpResponse.json(
          { error: "Filtro inválido", detail: { meal_type: ["invalid"] } },
          { status: 400 },
        ),
      ),
    );
    try {
      await recipesApi.list();
      throw new Error("expected reject");
    } catch (err) {
      expect(isApiError(err)).toBe(true);
      if (isApiError(err)) {
        expect(err.status).toBe(400);
        expect(err.message).toBe("Filtro inválido");
      }
    }
  });

  it("getDetail returns mapped recipe", async () => {
    const r = await recipesApi.getDetail(1);
    expect(r.id).toBe(1);
    expect(r.proteinG).toBe("14.0");
    expect(r.ingredients).toEqual(["80g avena"]);
  });

  it("getDetail 404 surfaces error", async () => {
    try {
      await recipesApi.getDetail(999);
      throw new Error("expected reject");
    } catch (err) {
      expect(isApiError(err)).toBe(true);
      if (isApiError(err)) expect(err.status).toBe(404);
    }
  });

  it("addFavorite includes idempotency_key + returns mapped favorite", async () => {
    let received: { idempotency_key?: string } | null = null;
    server.use(
      http.post(`${API_BASE_URL}/recipes/5/favorite/`, async ({ request }) => {
        received = (await request.json().catch(() => ({}))) as {
          idempotency_key?: string;
        };
        return HttpResponse.json(
          {
            data: {
              id: 50,
              recipe: 5,
              idempotency_key: received.idempotency_key,
              synced_at: null,
            },
          },
          { status: 201 },
        );
      }),
    );
    const fav = await recipesApi.addFavorite(5, "idem-abc");
    expect(received).toEqual({ idempotency_key: "idem-abc" });
    expect(fav.recipe).toBe(5);
    expect(fav.idempotencyKey).toBe("idem-abc");
  });

  it("addFavorite 200 on duplicate idempotency_key", async () => {
    let receivedStatus = 0;
    server.use(
      http.post(`${API_BASE_URL}/recipes/5/favorite/`, async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as {
          idempotency_key?: string;
        };
        const isDup = body.idempotency_key === "duplicate";
        receivedStatus = isDup ? 200 : 201;
        return HttpResponse.json(
          {
            data: {
              id: 50,
              recipe: 5,
              idempotency_key: body.idempotency_key,
              synced_at: null,
            },
          },
          { status: receivedStatus },
        );
      }),
    );
    const fav = await recipesApi.addFavorite(5, "duplicate");
    expect(receivedStatus).toBe(200);
    expect(fav.idempotencyKey).toBe("duplicate");
  });

  it("removeFavorite resolves on 204", async () => {
    await expect(recipesApi.removeFavorite(1)).resolves.toBeNull();
  });

  it("getShoppingList returns mapped ingredients + recipes", async () => {
    const list = await recipesApi.getShoppingList();
    expect(list.ingredients).toContain("80g avena");
    expect(list.recipesIncluded).toHaveLength(2);
    expect(list.recipesIncluded[0].recipeId).toBe(1);
    expect(list.recipesIncluded[0].recipeName).toBe("Avena nocturna");
  });
});
