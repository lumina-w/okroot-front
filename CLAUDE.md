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
- UI copy is Spanish (es-AR); code, comments, and docs are English.
- Design system reference: `.claude/skills/root-design/` (invocable as the
  `root-design` skill).
- Current repository state, features, and known gaps: [docs/REPO-STATUS.md](./docs/REPO-STATUS.md).
