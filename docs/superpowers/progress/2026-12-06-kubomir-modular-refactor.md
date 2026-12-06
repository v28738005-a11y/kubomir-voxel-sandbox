# Refactor progress ledger

Plan: `docs/superpowers/plans/2026-12-06-kubomir-modular-refactor.md`
Spec: `docs/superpowers/specs/2026-12-06-kubomir-modular-refactor-design.md`
Base: `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb`
Working branch: `refactor/modular-architecture`

## Environment
- GitHub repository operations are performed through the connected GitHub integration.
- A local repository clone could not be created in this environment because outbound DNS/network access to github.com is unavailable.
- Repository Node/Playwright tests are verified by GitHub Actions; no local Node/Playwright result is claimed.
- The branch is isolated from `main`; no PR or merge has been created.

## Completed
- Stage 1A: Playwright startup smoke, static test server, npm scripts/lock and CI workflow. CI run `47663728121` completed successfully.
- Stage 1B: captured 36 SHA-256 golden hashes from source commit `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb` (3 seeds × 4 dimensions × 3 chunk coordinates), stored in `tests/fixtures/world-generation.v12.5.0.json`. Generator algorithm remained unchanged. CI run `47664588453` passed.
- Stage 1C: ten tests which extracted code from `game.js` replaced with browser/runtime behavior checks. Source-scraping guard added. Fixed V9 adapter omission of `item`. CI run `47668780415` passed: Node suite passed and 21/21 Playwright tests passed, including startup-to-play, stable hashes, save recovery, Adventure install, portals and mechanics.

## In progress
- Stage 2 / Task 4: native ESM bootstrap. RED test added first in `tests/browser/esm-bootstrap.spec.cjs`; the test expects exactly one local module entrypoint, explicit bootstrap order, the V8/V9 compatibility APIs and the existing startup audit contract. The previous HTML still has the three classic local script tags, so the first CI run is expected to fail at this new assertion.
