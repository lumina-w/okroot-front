<h1 align="left">
  <img src="assets/icon.png" width="32px" valign="middle">
  Root • UI
</h1>

![Main banner](assets/banner-main.png)

> Root is a production-grade React PWA for personalized nutrition, built for people with celiac disease, diabetes, and lactose intolerance in LATAM. Scan any food label for an instant, profile-aware verdict, keep an offline-first food diary, browse recipes you can actually eat, and track weekly insights, all behind JWT authentication. Ships as a Docker image to a VPS on every merge to `stg` or `main`.

[![Live Demo](https://img.shields.io/badge/Live_Demo-wavival.dev/root/login-407bff?style=for-the-badge&logo=pwa&logoColor=white)](https://wavival.dev/root/login)
[![API Docs](https://img.shields.io/badge/API_Docs-root--api.wavival.dev-407bff?style=for-the-badge&logo=swagger&logoColor=white)](https://root-api.wavival.dev/api/docs/)
[![Backend Repo](https://img.shields.io/badge/Backend_Repo-root--api-407bff?style=for-the-badge&logo=github&logoColor=white)](https://github.com/wavival/root-api)

## Table of contents

- [Stack](#stack)
- [Local setup](#local-setup)
  - [pnpm scripts](#pnpm-scripts)
- [Environment variables](#environment-variables)
- [Architecture](#architecture)
  - [Auth flow](#auth-flow)
  - [Offline & sync](#offline--sync)
  - [Code splitting](#code-splitting)
- [Testing](#testing)
- [Deploying to the VPS](#deploying-to-the-vps)
  - [One-time setup](#one-time-setup)
  - [What's already in the repo](#whats-already-in-the-repo)
  - [CSP](#csp)
  - [Backend CORS](#backend-cors)
- [Troubleshooting](#troubleshooting)
- [Roadmap / known gaps](#roadmap--known-gaps)
- [License](#license)
- [Contact](#contact)

Related docs: [AGENTS.md](./AGENTS.md) · design system in [.claude/skills/root-design](./.claude/skills/root-design)

## Stack

| Layer       | Choice                                                       |
| ----------- | ----------------------------------------------------------- |
| Build       | Vite 5, TypeScript 5 (strict)                               |
| UI          | React 18, React Router 7, Tailwind 4, Radix primitives      |
| State       | Zustand (client) + TanStack Query 5 (server)               |
| Forms       | react-hook-form + zod                                       |
| HTTP        | custom `fetch` wrapper (interceptor-style JWT refresh)      |
| Offline     | Dexie (IndexedDB) + background sync queue                   |
| Animation   | GSAP (`@gsap/react`)                                        |
| Icons       | lucide-react (stroke 1.8)                                   |
| Tests       | Vitest + Testing Library + MSW (happy-dom)                  |
| CI          | GitHub Actions: lint → typecheck → test → build             |
| Hosting     | Docker + nginx on the Hostinger VPS (image in GHCR)         |

## Local setup

```bash
git clone git@github.com:wavival/root-web.git
cd root-web
pnpm install
cp .env.example .env.local       # point VITE_API_BASE_URL at your backend
pnpm dev                         # http://localhost:5173/root/
```

Node ≥ 20, pnpm ≥ 9. `vite.config.ts` pins `base: "/root/"`, so dev and prod both serve the SPA under the `/root/` subpath (matches `wavival.dev/root`).

The backend must be running and CORS-permissive to the dev origin.

### pnpm scripts

| Script               | What it does                                          |
| -------------------- | ----------------------------------------------------- |
| `pnpm dev`           | Vite dev server with HMR                              |
| `pnpm build`         | `tsc --noEmit` (app project) + `vite build` → `dist/root` |
| `pnpm preview`       | Serve the production build locally                    |
| `pnpm lint`          | ESLint, zero-warnings target                          |
| `pnpm typecheck`     | `tsc --noEmit -p tsconfig.app.json`                   |
| `pnpm test`          | Vitest one-shot run                                   |
| `pnpm test:watch`    | Vitest watch mode                                     |
| `pnpm test:cov`      | Vitest + v8 coverage (`coverage/`)                    |
| `pnpm format`        | Prettier write over `src/**`                          |
| `pnpm prerelease`    | typecheck → lint → test → build + bundle-size check   |

## Environment variables

All client-exposed vars must be `VITE_`-prefixed (Vite-enforced). `VITE_API_BASE_URL` already includes the `/api` suffix; the API client appends paths like `/auth/login/` and `/scanner/analyze/` directly to it. In dev it falls back to `http://localhost:8000/api`; in `stg`/`main` builds it's set by `docker-build-push.yml` as a Docker build-arg.

| Variable                        | Required | Example                              | Notes                                                          |
| ------------------------------- | -------- | ------------------------------------ | -------------------------------------------------------------- |
| `VITE_API_BASE_URL`             | Prod     | `https://root-api.wavival.dev/api`   | Backend base URL (with `/api`). Dev falls back to localhost.   |
| `VITE_AUTH_STORAGE_KEY`         | No       | `root.auth`                          | Storage namespace for the persisted session. Default baked in. |
| `VITE_TOKEN_REFRESH_BUFFER_SEC` | No       | `300`                                | Seconds before token expiry to trigger a silent refresh.       |
| `VITE_APP_ENV`                  | No       | `production`                         | Build-context label set per environment at build time; not read by app code. |

Copy `.env.example` to `.env.local` for local overrides.

## Architecture

Feature-based: each domain owns its pages, hooks, stores, API, mappers, types, components, and routes. Cross-cutting code lives in `shared/`. A feature never imports another feature.

```
src/
├── app/            App.tsx (useRoutes) · main.tsx (BrowserRouter + ErrorBoundary)
├── features/
│   ├── auth/       login, register, onboarding, profile, reset, triggers
│   ├── scanner/    label analysis, scan history, quality gate
│   ├── diary/      meals + health log (offline-first)
│   ├── recipes/    library, detail, favorites, recipe shopping list
│   ├── shopping/   CSV upload + weekly rotation (offline-first)
│   ├── insights/   weekly chart, streak, water, glycemic
│   └── payments/   subscription, monthly quota, checkout (MercadoPago + Stripe)
│       └── <each>/ pages/ hooks/ stores/ api/ mappers/ types/ components/ routes.tsx
├── shared/
│   ├── api/        request() wrapper, apiRoutes, isApiError, authBridge
│   ├── db/         single Dexie instance + cache helpers
│   ├── sync/       SyncManager, syncService, sync store + hooks, syncApi
│   ├── connectivity/ ConnectivityManager
│   ├── components/ ErrorBoundary, ProtectedRoute, AppHeader, SyncStatusBadge
│   ├── layout/     MainLayout, PhoneFrame, NavigationProgress, RouteTransition
│   ├── ui/         design-system primitives (Button, Card, Pill, …)
│   └── hooks/ lib/ types/ pages/ routes.tsx
├── styles/         globals.css (design tokens + fonts)
└── test/           Vitest setup + MSW server/handlers
```

Path alias: `@/*` → `src/*`.

### Auth flow

1. `POST /auth/login/` returns `{ access, refresh, user }`.
2. Tokens are persisted under `VITE_AUTH_STORAGE_KEY`; the `request()` wrapper injects `Authorization: Bearer` on every call.
3. On `401`, the wrapper calls `POST /auth/refresh/` **once** (deduped via an in-flight promise) and retries the original request. A configurable buffer (`VITE_TOKEN_REFRESH_BUFFER_SEC`) also triggers a silent refresh before expiry.
4. Refresh failure clears the session, which drives `ProtectedRoute` to redirect to `/login`.

### Offline & sync

Mutations made without connectivity are queued in IndexedDB (Dexie, single instance) and flushed via `POST /sync/batch/` when the network returns. `ConnectivityManager` tracks online/offline; `SyncManager` drains the pending-ops queue. Read models (recipes, scans, etc.) cache locally so screens degrade gracefully offline.

### Code splitting

Each feature `React.lazy`-loads its pages inside its `routes.tsx`; `app/App.tsx` composes the route arrays with the `useRoutes` hook, all under a single `<Suspense>`. Vite splits vendor code automatically, so a route's first paint only pulls the chunks it needs.

## Testing

Vitest + happy-dom + Testing Library + MSW. Tests live next to source as `*.test.ts(x)`.

```bash
pnpm test          # 163 tests across 27 files
pnpm test:cov      # writes coverage/ HTML report
```

MSW intercepts the network — `src/test/mocks/handlers.ts` is the default fixture; individual suites override via `server.use(...)`. happy-dom has limited browser APIs, so image/quality code is written fail-open.

## Deploying to the VPS

Root runs on the Hostinger VPS as a Docker image (`Dockerfile.prod`: a Node 20 build stage, then nginx serving `dist/root/`). There is no static-hosting provider.

### Pipeline

1. A PR merges into `stg` or `main` (never a direct push; see CLAUDE.md § Shared git flow).
2. `.github/workflows/docker-build-push.yml` builds `Dockerfile.prod` with the `VITE_*` build-args for that environment (`main`: `VITE_API_BASE_URL=https://api.okroot.co/api`, `VITE_APP_ENV=production`; `stg`: `https://api-stg.okroot.co/api`, `staging`) and pushes `ghcr.io/<owner>/okroot-front:<prod|stg>-<commit sha>`.
3. It then sends a `frontend-image-updated` `repository_dispatch` event with that image tag.

### What's already in the repo

- `Dockerfile.prod` — multi-stage build; `VITE_*` values are baked in at build time.
- `nginx.prod.conf` / `nginx.stg.conf` — apex `/` → `/root/` redirect, SPA fallback, security headers, CSP, and cache rules (immutable `/root/assets/*`, no-store `index.html`).
- `public/images/logo.webp` — PWA icon (manifest generated by `vite-plugin-pwa`).
- `.github/workflows/ci.yml` — lint → typecheck → test → build, gating every PR.
- `.github/workflows/promote-dev-to-stg.yml`: daily `dev -> stg` promotion PR, merged once the required checks pass (needs a `PROMOTE_TOKEN` repo secret).
- `.github/workflows/delete-merged-branches.yml`: every 12h, deletes branches of PRs merged into `dev`. `automerge-dev.yml`: arms squash auto-merge on every non-draft PR into `dev` except Dependabot's. `validate-pr-base.yml`, `commit-lint.yml` and `pr-title.yml` enforce the flow and the commit convention; see CLAUDE.md § Shared git flow.

### CSP

`nginx.prod.conf` (and `nginx.stg.conf`) set a strict `Content-Security-Policy`. `connect-src` whitelists the API origin (`https://api.okroot.co` in production). Update every `add_header Content-Security-Policy` line if the API origin changes or you add third-party endpoints (Sentry, analytics, etc.).

### Backend CORS

The Django backend must allow the app origin:

```python
# settings.py
CORS_ALLOWED_ORIGINS = [
    "https://wavival.dev",
    # plus the staging origin
]
CORS_ALLOW_CREDENTIALS = False  # we use bearer tokens, not cookies
```

## Troubleshooting

| Symptom                                   | Fix                                                                                                     |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Blank screen after a deploy               | A stale lazy chunk 404'd; the app auto-reloads once via `vite:preloadError`. A manual refresh fixes it. |
| Login redirect loop                       | Backend not returning a valid `access` token, or CORS blocking the response. Check the Network tab.     |
| 404 on a direct deep link (`/recetas/12`) | SPA fallback missing — verify the `location /root/` `try_files` in `nginx.prod.conf`.                   |
| Calls hit the wrong host / 404            | `VITE_API_BASE_URL` already includes `/api`; don't double it in route paths.                            |
| "Sin conexión" while online               | `ConnectivityManager` saw a failed request; confirm the backend is reachable and CORS-permissive.      |

## Roadmap / known gaps

Highlights:

- Backend must exclude recipes containing a user's trigger ingredients from recommendations (frontend ready).
- `ScanMacros` field names are assumed; confirm them with the backend serializer.
- `ErrorBoundary` observability is console-only; wire Sentry or an alternative.
- No end-to-end tests; most pages lack component-level render tests.

## License

**Proprietary, © 2026 Lúmina W S.A.S. All rights reserved.**

Root is **not** open source. It is proprietary software owned by Lúmina W S.A.S and licensed to end users on a subscription basis. No permission is granted to copy, modify, redistribute, sublicense, or contribute to this codebase without explicit written authorization from Lúmina W S.A.S. See the [LICENSE](./LICENSE) file for the full notice.

## Contact

![Footer banner](assets/banner-footer.png)

<h3 align="left">
  <img src="assets/logo-w.png" width="48px" valign="middle">
  Valentina Ramírez • @wavival
</h3>

> Thanks for getting here. Let's build great things.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-wavival-407bff?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/wavival)
[![Instagram](https://img.shields.io/badge/Instagram-@wavival-407bff?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/wavival)
[![Email](https://img.shields.io/badge/Email-wavival.dev@luminaw.co-407bff?style=for-the-badge&logo=gmail&logoColor=white)](mailto:wavival.dev@luminaw.co)
