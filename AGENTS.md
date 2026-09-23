# AGENTS.md

Working guide for AI agents and contributors on **root-front** — the Root PWA
frontend (personalized nutrition for people with celiac disease, diabetes, and
lactose intolerance in LATAM, by Lúmina W).

Keep changes minimal, typed, and consistent with the patterns below. UI copy is
in Spanish (es-CO); code, comments, and docs are in English.

## Commands

This repo uses **pnpm** (Node ≥ 20), pinned to 9.12.0 by `packageManager` in `package.json`.

| Command            | Purpose                                             |
| ------------------ | --------------------------------------------------- |
| `pnpm dev`         | Vite dev server (http://localhost:5173/root/)       |
| `pnpm build`       | `tsc --noEmit -p tsconfig.app.json && vite build`   |
| `pnpm typecheck`   | `tsc --noEmit -p tsconfig.app.json`                 |
| `pnpm lint`        | ESLint (`--max-warnings 0`, `--report-unused-disable-directives`) |
| `pnpm test`        | Vitest one-shot (`pnpm test:watch`, `pnpm test:cov`)|
| `pnpm format`      | Prettier write over `src/**`                        |
| `pnpm prerelease`  | typecheck → lint → test → build + bundle-size check  |

Before committing a change, the four gates must pass: **typecheck, lint, test, build.**

## Architecture (feature-based)

```
src/
├── app/            App.tsx (useRoutes), main.tsx (BrowserRouter + ErrorBoundary)
├── features/<f>/   one folder per domain: auth, scanner, diary, recipes,
│                   shopping, insights, payments, market
│   ├── pages/ hooks/ stores/ api/ mappers/ types/ components/ lib/ routes.tsx
├── shared/         cross-cutting code used by ≥2 features
│   ├── api/        request() fetch wrapper, apiRoutes, isApiError, authBridge
│   ├── db/         single Dexie instance + cache helpers
│   ├── sync/       SyncManager, syncService, sync store, sync hooks, syncApi
│   ├── connectivity/ ConnectivityManager
│   ├── components/ ErrorBoundary, ProtectedRoute, AppHeader, SyncStatusBadge,
│   │               ProBanner, UpgradePrompt
│   ├── layout/     MainLayout, PhoneFrame, NavigationProgress, RouteTransition
│   ├── ui/         design-system primitives (Button, Card, Pill, …) + index barrel
│   ├── hooks/      usePageTitle, useLogoutCleanup, useScanQuota, useRecentScans,
│   │               useShoppingList, useAddMeal, useStaggerReveal
│   ├── lib/        cn, constants (MEAL_TYPE_LABEL, mealSlotFromType), dateUtils,
│   │               jwtDecoder, imageUtils, gsap
│   ├── types/      shared types (MealType, MealSlot, User, …)
│   ├── pages/      TermsPage, PrivacyPage, NotFoundPage
│   └── routes.tsx
├── styles/         globals.css (design tokens + fonts)
└── test/           Vitest setup + MSW server/handlers
```

Path alias: `@/*` → `src/*`.

Build output goes to `dist/root` (matching the `/root/` base path). Vite target is `es2022`.

### Hard rules

- **No cross-feature imports.** A feature imports from `@/shared/*` and its own
  folder only — never from another `@/features/<other>/*`. Anything shared by two
  features moves to `@/shared`. Cross-feature hooks (e.g. `useAddMeal`,
  `useShoppingList`, `useScanQuota`) live in `@/shared/hooks/` and wrap the
  feature-specific implementation.
- **`shared/api/client.ts` never imports from `features/`.**
- **HTTP** goes through the `request()` wrapper in `@/shared/api`. There is **no
  axios** in this project. Endpoint paths live in `@/shared/api/routes.ts` and the
  base URL already includes `/api`.
- **Server state** = TanStack Query. **Client/UI state** = Zustand (one store per
  feature, plus shared stores like sync/subscription). Don't put server data in
  Zustand except as a mirror fed by a query. `shopping/` is the reference example:
  it has no store at all — `shopping/hooks/useShoppingItems.ts` reads and writes
  shopping-list items entirely through TanStack Query, calling the shared
  `shared/api/shoppingListApi.ts` CRUD directly, with the offline pending-ops
  queue in `@/shared/db` as its only fallback (see `useDiary.ts` for the same
  online-first-with-offline-fallback shape).
- **Offline** = a single Dexie instance in `@/shared/db`. Feature-specific cache
  helpers may live in a feature, but they import the shared instance — never new
  `Dexie()` instances.
- **Routing**: each feature exports `RouteObject[]` from `routes.tsx`; `app/App.tsx`
  composes them with the `useRoutes` hook. Keep `BrowserRouter` (basename `/root/`)
  in `main.tsx`. Do **not** migrate to `createBrowserRouter`. Protected screens wrap
  in `<ProtectedRoute>`. `/pro` is a back-compat redirect to `/upgrade` (payments),
  defined directly in `app/App.tsx`.
- **Mappers**: backend (snake_case) ↔ domain (camelCase) conversion lives in each
  feature's `mappers/`. Normalize nullables here (e.g. coalesce a nullable number
  to a safe default) so components never crash on `null`.

## Conventions

- TypeScript strict; no `any`, no `@ts-ignore`, no `eslint-disable` to force green.
  (`@typescript-eslint/no-explicit-any` is off in eslint — this is a team convention enforced by review, not the linter.)
- Lucide icons at `strokeWidth={1.8}`.
- Tailwind 4 + design tokens from `src/styles/globals.css` and `tailwind.config.ts`.
  See the design system in `.claude/skills/root-design/`.
- UI copy in Spanish (es-CO); identifiers, comments, docs in English.
- Tests are co-located as `*.test.ts(x)`. MSW (`src/test/mocks/handlers.ts`)
  intercepts the network; override per suite with `server.use(...)`. Env is
  happy-dom (note: browser APIs like `Image`/`createObjectURL` are limited — write
  fail-open code, e.g. `getImageDimensions` uses `createImageBitmap`).

## Deploy

Runs on the Hostinger VPS as a Docker image. `docker-build-push.yml` builds
`Dockerfile.prod` on every push to `stg` or `main`, with that environment's
`VITE_*` build-args, and pushes it to GHCR. nginx inside the image
(`nginx.prod.conf` / `nginx.stg.conf`) serves `dist/root/` with the SPA fallback
under `/root/*`, security headers + CSP (the `connect-src` whitelists the API
origin, `https://api.okroot.co` in production — update it if the API origin
changes). The app is served under the `/root/` base path in dev and prod.

## Backend

Django API at `root-api.wavival.dev/api` (repo: `github.com/wavival/root-api`).
Key contracts: JWT auth with silent refresh, monthly scan quota at
`GET /payments/subscription/`, scan history at `/scanner/history/`. When a backend
contract changes, update the matching feature `api/` + `types/` + mappers together.
