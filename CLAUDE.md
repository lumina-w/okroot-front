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
- Design system: `docs/DESIGN-SYSTEM.md` (OKroot v2.0) is the source of truth;
  update it in the same PR as any visual change. The `root-design` skill
  (`.claude/skills/root-design/`) is obsolete (Root v1.0).

## Database

No database in this frontend. The app is a PWA calling the Django API at
`app.okroot.co/api` (see AGENTS.md → Backend) for all persistence.
Offline data lives client-side in a single Dexie (IndexedDB) instance under
`@/shared/db` — there is no server-side migration story for it.

## CI runner: ephemeral `[self-hosted, build, lumina-w]`

CI and automation jobs run on ephemeral JIT runners of the `lumina-w` org on the build VPS
(VPS A). One listener (`gha-listener-lumina-w.service`, system user `gha-runner`, rootless
Docker) registers a single-use runner per job inside a `--rm` container with no volumes, no
host Docker socket, `cap-drop ALL` and `no-new-privileges`. One job at a time: jobs from every
repo in the org share one queue. The shared workflows in `lumina-w/agents` get the runner
through their `runner-label: '["self-hosted", "build", "lumina-w"]'` input.

| Moved to `[self-hosted, build, lumina-w]`                                      | Still on `ubuntu-latest`                                                                  | Why                                                           |
| ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| `ci.yml` → `verify`; `pr-title.yml`, `validate-pr-base.yml`; `commit-lint.yml` | `cd-production.yml`                                                                       | Image build: needs a Docker daemon, pending the kaniko design |
|                                                                                | `promote-dev-to-stg.yml`                                                                  | Uses the `gh` CLI, which the runner image does not ship       |
|                                                                                | `automerge-dev.yml`, `delete-merged-branches.yml`, `claude.yml`, `claude-code-review.yml` | Uses the `gh` CLI, which the runner image does not ship yet   |

A job can only move to the ephemeral runner if it needs no Docker daemon (`services:`,
`container:`, actions that `docker run`, image builds) and no `sudo`/`apt-get`.

## Git

<!-- shared-git-flow:start -->

### Shared git flow

This section is identical in the eight Lúmina W repos: `terracore-back`, `terracore-front`, `terracore-page`, `okroot-back`, `okroot-front`, `okroot-page`, `luminaw-page` and `blog-w`. Change it in all eight in the same task, or not at all.

**Branches.** Flow `dev -> stg -> main`. Every task starts from an up-to-date `dev`, never from `stg` or `main`, on a branch named `<type>/<short-kebab-case-description>`. Types: `feature`, `fix`, `chore`, `refactor`, `docs`, `test`, `security`. Dependabot's `dependabot/` branches are exempt. Branch names are a convention: no CI check enforces them.

**Commits and PR titles.** Conventional Commits: `<type>(<scope>): <imperative summary>`, in English, lowercase after the colon, no trailing period, at most 72 characters, no em-dash (U+2014). The scope is mandatory.

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`.
- Scopes: `api`, `ui`, `db`, `auth`, `ci`, `deploy`, `docs`, `config`, `tests`, `security`, `deps`, `core`, `seo`, `a11y`.

`.commitlintrc.json` enforces both lists, the mandatory scope and the length. `commit-lint.yml` checks every pushed commit and `pr-title.yml` checks the PR title, which is what lands on the base branch after the squash merge. No tool checks the em-dash rule: apply it by hand. Where a repo has a `.github/dependabot.yml`, its commit prefixes are `chore(deps)` for packages and images and `chore(ci)` for GitHub Actions, so its PRs pass the same checks.

**Pull requests.** Base `dev`, not a draft, one branch and one PR per task. The body is in English with `## What`, `## Why`, `## Test plan` and `## Not verified`; only tick a test-plan item that was actually run, naming the command and its result. Promotion is PR-only and one stage at a time, `dev -> stg` then `stg -> main`, and `validate-pr-base.yml` rejects any other base and head pair. The one exception is a head whose tree is identical to `dev` or `stg` (`git diff --quiet`), the only way to resolve a promotion conflict while both branches are protected. That check reads the base from the event payload, so after retargeting a PR, edit its title or body to fire a fresh `edited` event instead of re-running the old job.

**Claude.** Claude may commit, push and open the PR without asking: this flow is the standing authorization, for the autonomous dev agent (`claude.yml`) and interactive runs alike. Four layers apply, each one only narrowing the one above it:

1. `~/.claude/CLAUDE.md` on the user's machine: cross-repo defaults.
2. Global hooks on the user's machine: what runs or is blocked before a tool call.
3. This repo's `CLAUDE.md`, which wins over layer 1 where they overlap.
4. The `claude_args` of `claude.yml` (its `--allowedTools` list, where it has one), the hard ceiling for the autonomous run its label triggers.

Claude never pushes directly to `dev`, `stg` or `main`, never merges a PR into `dev` by hand and never merges into `stg` or `main`.

**Merging into `dev` is automatic.** `automerge-dev.yml` arms squash auto-merge on every non-draft PR into `dev` from a branch of this repo, with no label and no human step. Branch protection holds the merge until the required checks are green and the branch is up to date; a red check leaves the PR open. Two kinds of PR are left out on purpose. Fork PRs, so an outside branch cannot merge itself. Dependabot PRs (author `dependabot[bot]`), which wait for the user to review and merge them. The job reads the PR author, not `github.actor`, which changes when someone reopens the PR, and it does not exclude every bot, since a PR opened by the `claude.yml` agent can have a bot author. Everything else merges with 0 approvals once CI is green, including a PR nobody read: that is the accepted trade-off.

Auto-merge is armed with the `PROMOTE_TOKEN` secret, not with the workflow's `GITHUB_TOKEN`. A merge armed with `GITHUB_TOKEN` is made by `github-actions[bot]`, and GitHub starts no workflow for what that token does: no `push` workflow ran on `dev` and the head branch was not deleted. With `PROMOTE_TOKEN` the merge is made by the token's owner, like a manual merge. If the secret is missing, the job fails with an explicit error and the PR stays open.

**Promotions.** `dev -> stg`: `promote-dev-to-stg.yml` opens the PR daily at 10:00 UTC (05:00 Colombia) and merges it once the required checks pass. It opens and merges with the same `PROMOTE_TOKEN`, but waits on the checks with the workflow's own `GITHUB_TOKEN` (`checks: read`, `statuses: read`, `actions: read`): a fine-grained token cannot be granted read access to checks, so `gh pr checks` fails with it and the PR stays open. GitHub may start the scheduled run hours late. Outside that scheduled job, only the user merges it. `stg -> main`: always merged by the user, by hand, with no exception; green checks are a precondition, never a trigger.

**Branch cleanup.** "Automatically delete head branches" is on. On top of it, `delete-merged-branches.yml` runs every 12 hours (04:30 and 16:30 UTC) and deletes the branches of PRs merged into `dev`, skipping `dev`, `stg`, `main`, the default branch, protected and fork branches, branches with an open PR and any branch whose tip moved past the merged PR's head. Run it by hand from Actions with `dry_run` to list what it would delete.

**Shared files.** `automerge-dev.yml`, `commit-lint.yml`, `pr-title.yml`, `validate-pr-base.yml`, `delete-merged-branches.yml`, `promote-dev-to-stg.yml` and `.commitlintrc.json` are byte-identical in the eight repos. What differs per repo is `ci.yml`, which runs that stack's gates on every PR (see this repo's done criteria), and the list of required checks in branch protection.

<!-- shared-git-flow:end -->

Never push or merge directly to `dev`, `stg` or `main`: `stg` and `main`
publish immutable GHCR images and can deploy to Hostinger (see AGENTS.md →
Deploy). All changes go through a PR.

### Issue labels

- `dev-ft-ready`: triggers the dev agent (GitHub Actions)
- `testing-qa-ready`: triggers QA E2E (OpenClaw)
- `testing-sec-ready`: triggers security SAST/DAST
- `priority:critical` / `priority:high` / `priority:medium` / `priority:low`
- `feature`, `bug`

## Security

- No secrets belong in this repo. Runtime config is `VITE_*` env vars (see
  `.env.example`): API base URL, Google OAuth client ID, auth storage key name, token refresh buffer,
  build env label — none of them are credentials.
- Auth is JWT with silent refresh (see AGENTS.md → Backend); the token lives
  client-side via the auth store, not in a cookie set by this app.
- The public Nginx proxy in `okroot-back` sets CSP headers. The staging and
  production setup, verification, and rollback runbook is
  `okroot-back/docs/DEPLOYMENT.md`. The VPS pulls immutable GHCR digests and
  never builds this repository.

## Allowed without confirmation

`pnpm dev|build|typecheck|lint|test|format`, read-only git (`status`, `log`,
`diff`, `branch -a`), `gh pr view|checks`.

## Never do

- Push or merge directly to `dev`, `stg` or `main` (`stg` and `main` publish
  images and can deploy to the VPS).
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
