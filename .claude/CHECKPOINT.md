# Checkpoint

## Current state
- Scanner result UI (ScanResultCard, ScanDetailPage) builds per-condition rows via `src/features/scanner/lib/conditionRows.ts`.
- Branch `fix/hide-condition-rows-unknown-scan`, draft PR against `dev` for issue #66.

## What this change did (issue #66)
- `buildConditionRows` now returns no rows when the scan verdict or risk level is `unknown` (unreadable image, analysis service unavailable). Before, the card showed "Sin información" plus "Celiaquía / Diabetes / Lactosa: Sin problemas detectados", which read as a diagnosis even though no analysis happened.
- Added `conditionRows.test.ts` and a ScanResultCard test covering the unknown case.
- Gates: typecheck, lint, test (283 passed), build all green locally.

## Pending
- Not verified in a real browser against a live backend returning the "service unavailable" payload.
- Open question for backend: when the analysis service is down, should the API return an error (5xx) instead of a stored `unknown` scan, so it does not consume quota or appear in history? Not addressed here.
