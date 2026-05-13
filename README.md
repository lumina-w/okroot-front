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
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm lint` | ESLint |
| `pnpm format` | Prettier |

## Variables de entorno

Copiar `.env.example` → `.env.local`:

```
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_ENV=development
```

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
