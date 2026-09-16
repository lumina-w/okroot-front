# CLAUDE.md

Guidance for Claude Code (and other AI agents) working in this repository.

The full working guide — architecture, commands, conventions, and hard rules —
lives in [AGENTS.md](./AGENTS.md). Read it first; it is the single source of truth
and applies in full here.

## Quick reminders for Claude

- Run the four gates before claiming done: `pnpm typecheck`, `pnpm lint`,
  `pnpm test`, `pnpm build`. Report failures with output; never weaken a check
  (no `any`, `@ts-ignore`, `eslint-disable`, or skipped tests) to go green.
- Feature-based layout: keep code in the right `features/<f>/` or `shared/`
  folder, and never import one feature from another (see AGENTS.md → Hard rules).
- HTTP uses the `request()` wrapper in `@/shared/api`; there is no axios. Endpoint
  paths live in `@/shared/api/routes.ts`.
- UI copy is Spanish (es-CO); code, comments, and docs are English.
- Design system reference: `.claude/skills/root-design/` (invocable as the
  `root-design` skill).

## Database

No database in this frontend. The app is a PWA calling the Django API at
`root-api.wavival.dev/api` (see AGENTS.md → Backend) for all persistence.
Offline data lives client-side in a single Dexie (IndexedDB) instance under
`@/shared/db` — there is no server-side migration story for it.

## Git

**Branches:** no strict enforced pattern in history. Merged PR branches follow
`claude/<short-description>` (e.g. `claude/fix-fase-4-payment-frontend`). If
there's no established type prefix you want to follow, ask rather than assume
one.

**Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`),
lowercase after the colon, optional scope, e.g. `feat(scanner,payments):
monthly quota, scan history, richer scan fields`. Ignore the occasional
`[UPDATING]` / `[CHECKPOINT]` commits in history — those are session
artifacts, not a pattern to imitate.

Never push or merge directly to `main`: Netlify auto-deploys `main` to
production (see AGENTS.md → Deploy). All changes go through a PR.

## Security

- No secrets belong in this repo. Runtime config is `VITE_*` env vars (see
  `.env.example`): API base URL, auth storage key name, token refresh buffer,
  build env label — none of them are credentials.
- Auth is JWT with silent refresh (see AGENTS.md → Backend); the token lives
  client-side via the auth store, not in a cookie set by this app.
- `netlify.toml` sets CSP headers, including a `connect-src` allowlist for the
  API origin — update it in the same change if the API origin changes.

## Allowed without confirmation

`pnpm dev|build|typecheck|lint|test|format`, read-only git (`status`, `log`,
`diff`, `branch -a`), `gh pr view|checks`.

## Never do

- Push or merge directly to `main` (triggers a production Netlify deploy).
- Commit `.env` or real secrets.
- Weaken a gate to go green: no `any`, `@ts-ignore`, `eslint-disable`, or
  skipped tests (see AGENTS.md → Conventions).
- Import across features directly, or instantiate a second `Dexie()` (see
  AGENTS.md → Hard rules).
- Run destructive git commands (`reset --hard`, `push --force`) without
  explicit confirmation.

## Done criteria

The four gates in AGENTS.md → Commands all pass: `pnpm typecheck`, `pnpm
lint`, `pnpm test`, `pnpm build`.
