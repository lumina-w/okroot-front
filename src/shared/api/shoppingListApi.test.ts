import { describe, expect, it, beforeEach } from "vitest";

import { http, HttpResponse } from "msw";

import { API_BASE_URL, configureApiAuth } from "@/shared/api";
import { server } from "@/test/mocks/server";
import { shoppingListApi } from "./shoppingListApi";

describe("shoppingListApi", () => {
  beforeEach(() => {
    configureApiAuth({
      getAccessToken: () => "access.tok",
      refreshAccessToken: async () => null,
      onUnauthorized: () => {},
    });
  });

  it("getShoppingList returns mapped ingredients + recipes", async () => {
    const list = await shoppingListApi.getShoppingList();
    expect(list.ingredients).toContain("80g avena");
    expect(list.recipesIncluded).toHaveLength(2);
    expect(list.recipesIncluded[0].recipeId).toBe(1);
    expect(list.recipesIncluded[0].recipeName).toBe("Avena nocturna");
  });

  it("addIngredients skips blanks and names already on the list", async () => {
    const posted: string[] = [];
    server.use(
      http.get(`${API_BASE_URL}/recipes/shopping-list/items/`, () =>
        HttpResponse.json({ data: { items: [{ id: 1, name: "80g Avena" }] } }),
      ),
      http.post(
        `${API_BASE_URL}/recipes/shopping-list/items/`,
        async ({ request }) => {
          const body = (await request.json()) as { name: string };
          posted.push(body.name);
          return HttpResponse.json(
            { data: { id: 2, name: body.name } },
            { status: 201 },
          );
        },
      ),
    );

    const created = await shoppingListApi.addIngredients([
      " 80g avena ",
      "1 taza leche",
      "",
      "1 TAZA LECHE",
    ]);

    expect(posted).toEqual(["1 taza leche"]);
    expect(created.map((i) => i.name)).toEqual(["1 taza leche"]);
  });
});
