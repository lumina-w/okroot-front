# Root — Frontend

PWA de nutrición personalizada para **Lúmina W**.

## Stack

- React 18 + TypeScript
- Vite 5
- Tailwind CSS v4
- shadcn/ui primitives (Radix)
- TanStack Query v5
- Zustand
- React Router v7
- Dexie.js (IndexedDB)
- Lucide React (iconos stroke 1.8)

## Requisitos

- Node ≥ 20
- pnpm ≥ 9

## Setup

```bash
pnpm install
pnpm dev
```

## Scripts

| Comando | Descripción |
| --- | --- |
| `pnpm dev` | Inicia Vite en `localhost:5173` |
| `pnpm build` | Type-check + build de producción |
| `pnpm preview` | Sirve el build local |
| `pnpm typecheck` | `tsc --noEmit -p tsconfig.app.json` |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier |
| `pnpm prerelease` | Type-check + lint + build + bundle-size sanity check |

## Variables de entorno

Copiar `.env.example` → `.env.local`:

| Variable | Obligatoria | Descripción |
| --- | --- | --- |
| `VITE_API_BASE_URL` | sí | Base URL del backend Django (sin slash final) |
| `VITE_APP_ENV` | no | `development` \| `staging` \| `production` (solo diagnóstico) |
| `VITE_SENTRY_DSN` | no | Activa el reporting al `ErrorBoundary` cuando esté wired |
| `VITE_GA_ID` | no | Reservado para analytics futuros |

```
VITE_API_BASE_URL=https://root-api.wavival.dev/api
VITE_APP_ENV=development
```

## Deploy

Auto-deploy desde `main` vía Netlify. La configuración vive en
`netlify.toml`:

- `pnpm install --frozen-lockfile && pnpm build` como build command
- `dist/` como publish dir
- Headers de seguridad (`X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy`, `HSTS`, `Permissions-Policy`)
- Cache inmutable para `/assets/*`, `no-cache` para `index.html`
- SPA fallback `/* → /index.html`

Antes de promover a producción:

```bash
pnpm prerelease   # tsc + (lint cuando esté configurado) + build + size
```

## Offline & sync

La app persiste mutaciones en IndexedDB (Dexie) cuando no hay red y
sincroniza vía `POST /api/sync/batch/` cuando vuelve la conectividad.
Detalles en `src/lib/db.ts`, `src/lib/connectivity.ts` y `src/lib/sync.ts`.

## Estructura

```
src/
├── components/     ProtectedRoute, diary/AddFoodSheet, layout/MainLayout, ui/* (14 componentes)
├── pages/          11 pantallas (Login, Register, Onboarding, Scanner, Diario, Recetas, RecetaDetail, Profile, ResetPassword, Terms, Privacy)
├── hooks/          Custom hooks (vacío)
├── stores/         Zustand stores (auth.ts, diary.ts, scanner.ts, recipes.ts)
├── styles/         globals.css con tokens + fuentes
├── lib/            db.ts (Dexie), api.ts, utils.ts
├── types/          Tipos base (User, Meal, Recipe)
├── App.tsx         Router shell
└── main.tsx        Entry + providers
```

## Design tokens

Definidos en `tailwind.config.ts` y `src/styles/globals.css`.

- **Colores:** Deep `#2A1650`, Violet `#7B4FD8`, Cream `#FAF8F4`, Lavender `#EDE8F8`, Stone `#F5EDE4`, Mist `#F3EFF9`, Honey `#B8863A`, Text `#1A1228`, Muted `#7A6E8A`, Border `#DDD6E8`.
- **Tipografía:** Bricolage Grotesque (display), Plus Jakarta Sans (body/UI).
- **Spacing:** múltiplos de 4 (6, 8, 12, 16, 20, 24, 32).
- **Radios:** 8, 12, 16, full.
- **Sombras:** `elevated` (0 2px 12px rgba(42,22,80,0.08)) · `floating` (0 4px 20px rgba(42,22,80,0.10)).

> Violet es el único acento vívido. Deep ancla headers y botones primarios. Cream es el fondo base universal. Sin gradientes, glassmorphism ni sombras dramáticas.
