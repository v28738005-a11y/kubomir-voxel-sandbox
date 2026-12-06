# Refactor progress ledger

Plan: `docs/superpowers/plans/2026-12-06-kubomir-modular-refactor.md`
Spec: `docs/superpowers/specs/2026-12-06-kubomir-modular-refactor-design.md`
Base: `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb`
Working branch: `refactor/modular-architecture`

## Environment
- GitHub repository operations are performed through the connected GitHub integration.
- A local repository clone could not be created in this environment because outbound DNS/network access to github.com is unavailable.
- Therefore, commands that require a checkout are verified by GitHub Actions; no local Node/Playwright test result is claimed.
- TinyFish browser baseline against the currently deployed main site completed: page loaded without uncaught errors, WebGL canvas visible, startup audit reached ready, nine spawn chunks were prepared, and Play became enabled. The test did not start a game.

## Tasks
- Task 1 / Stage 1A: complete — Playwright startup smoke, static test server, npm scripts/lock and CI workflow are committed. GitHub Actions run `47663728121` completed successfully: all existing Node regressions, project audit and the Chromium startup-to-play smoke passed.
- Task 2 / Stage 1B: baseline captured — 36 SHA-256 hashes were produced by the real Chromium test API from source commit `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb` (3 seeds × 4 dimensions × 3 chunk coordinates) and stored in `tests/fixtures/world-generation.v12.5.0.json`. The generator implementation was byte-compared against main after removing the isolated test adapter and found identical.
- Task 3 / Stage 1C: in progress — ten regression tests that extracted code from the monolithic core have been converted to wrappers for real Playwright runtime suites. A source-scraping guard is included in `tests/run-all.cjs`. Browser suites cover portals, registry/inventory geometry and icons, persistence ordering/recovery, dimension-aware performance, bed/fluid mechanics, Enderman/fishing/pearl behavior, boss/Adventure registration and startup.
- Latest full CI run `47666295495` is evaluating the replacement browser suites. Follow-up fixes in this commit make the performance snapshot safe before World bootstrap and count local backup rotations at the localStorage test boundary.
