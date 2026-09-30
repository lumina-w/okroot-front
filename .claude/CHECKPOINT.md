# Checkpoint

## Current state
- Branch `fix/favorite-recipe-adds-ingredients-to-shopping-list`, PR against `dev` for issue #59.
- Gates green locally: `pnpm typecheck`, `pnpm lint`, `pnpm test` (53 files, 280 tests), `pnpm build`.

## What this change did (issue #59)
- Favoriting a recipe now copies its ingredients onto the persisted shopping list
  ("Mi lista", `/recipes/shopping-list/items/`), skipping names already there
  (trimmed, case-insensitive match).
- `src/shared/api/shoppingListApi.ts`: new `listShoppingItems()` and `addIngredients()`.
- `src/features/recipes/lib/favoriteIngredients.ts`: best-effort helper called from the
  add-favorite `onSuccess` in `useRecipes` and `useRecipeDetail`; it also invalidates
  `["shopping","items"]`, `["insights","favorites-shopping-list"]` and `["market"]`.
- MSW default handlers for GET/POST `/recipes/shopping-list/items/`; new tests in
  `shoppingListApi.test.ts` and `useRecipes.test.tsx`.

## Pending / open questions
- Un-favoriting does not remove the ingredients from "Mi lista" (items may have been
  edited or checked by the user); confirm desired behavior with product.
- The Pro weekly market (`/market`) is only rebuilt by the backend on regenerate; this
  change only refetches it. If the market should pick up new favorites instantly, that
  belongs in `okroot-back` (market generation) or needs a product decision.
- Not verified against the real backend or in a browser.
