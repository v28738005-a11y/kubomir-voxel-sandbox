# Refactor progress ledger

Plan: `docs/superpowers/plans/2026-12-06-kubomir-modular-refactor.md`
Spec: `docs/superpowers/specs/2026-12-06-kubomir-modular-refactor-design.md`
Base: `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb`
Working branch: `refactor/modular-architecture`

## Environment
- GitHub repository operations are performed through the connected GitHub integration.
- A local repository clone could not be created in this environment because outbound network access to github.com is unavailable.
- Repository Node/Playwright tests are verified by GitHub Actions; no local Node/Playwright result is claimed.
- The branch is isolated from `main`; no PR or merge has been created.

## Completed
- Stage 1A: Playwright startup smoke, static test server, npm scripts/lock and CI workflow. CI run `47663728121` completed successfully.
- Stage 1B: captured 36 SHA-256 golden hashes from source commit `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb` (3 seeds × 4 dimensions × 3 chunk coordinates), stored in `tests/fixtures/world-generation.v12.5.0.json`. Generator algorithm remained unchanged. CI run `47664588453` passed.
- Stage 1C: ten tests which extracted code from `game.js` replaced with browser/runtime behavior checks. Source-scraping guard added. Fixed V9 adapter omission of `item`. CI run `47668780415` passed: Node suite passed and 21/21 Playwright tests passed.

## Stage 2 / Task 4 — complete
- Added `src/main.js`, `src/core/state.js`, `src/core/extension-api.js`. Core state provides stable `app`, `world`, `player`, `ui`, `entities`, registry, module and extension slices.
- `main.js` sequentially imports V8 content, V9 Adventure and then the core engine; the ESM entrypoint explicitly awaits exported `startGame()`.
- `game.js` now imports the state/extension APIs, routes legacy V8/V9 installer calls through the compatibility boundary and no longer starts storage/game loop as an import side effect.
- `index.html` retains Three.js 0.160.0 as a classic CDN script and now has only one local script: `./src/main.js` with `type="module"`. `package.json` sets `type: module`; tools and tests retain `.cjs` and remain CommonJS.
- Static project audit and Node syntax checks now cover all new ESM files and enforce the single module entrypoint / classic Three.js CDN contract.
- README and `docs/PROJECT_STRUCTURE.md` describe the native ESM bootstrap and test commands.
- The RED test for this stage was confirmed by CI run `47669968206`: it reported the old three local classic scripts instead of the expected single ESM entrypoint. Twenty other browser tests passed; the icon audit timed out at its 120-second default during that loaded run. It now waits for startup readiness and has a dedicated 300-second timeout; the full icon assertions are retained.
- Verification: GitHub Actions run `47673743488` passed the full `npm run test:all` gate, including Node regressions, project audit, ESM bootstrap/startup, 22/22 browser tests and the 36 golden world-generation cases.

## Stage 3 / Task 5 — complete
- Extracted the stable base block/item/texture ID tables into `src/content/core-registry.js`; `core/game.js` now consumes the factory without changing numeric values.
- Split the V8 expansion into `content/catalog.js`, `content/expansion/index.js`, `migrations.js` and `codex-ui.js`. The legacy `KubomirV8.install(api)` entry remains exported on the same global facade.
- Split Adventure into an ESM installer and focused modules for equipment/combat, dungeon archetypes and generation, events, exploration, and persistence. The `KubomirV9.install(api)` global facade and public API shape are preserved.
- Replaced the dungeon regression that evaluated `adventure.js` source in a VM with direct imports of production dungeon/persistence modules. Added ESM module and save-ID/migration assertions.
- Updated browser ESM import to resolve relative to the project path so GitHub Pages subpath hosting is supported.
- The first CI attempt (`47834160472`) exposed a leaked `VERSION` reference in the extracted codex module; this was removed in follow-up commit `09d2f77` by keeping the UI module focused on UI exports.
- Final verification: GitHub Actions run `47834386254` passed `npm run test:all`: all Node syntax/regression checks passed, the structure audit passed, browser startup and integration passed, 22/22 Playwright tests passed, and the world-generation parity test passed for all 36 seed/dimension/chunk cases.


## Stage 4 / Task 6 — complete
- Added native ESM boundaries for seeded noise/hash, World factory and four-dimension generation, structure planning/placement, chunk key/storage/mutation methods, and production fluid-flow/bucket-collection routines.
- Core now composes the factories through explicit dependencies. World generation has no Three.js import; mesh callbacks and stateful fluid access are passed through the runtime boundary.
- The canonical snapshot function moved with the World factory; the test-only `KubomirTestAPI.generateChunkSnapshot()` delegates to it.
- Added direct ESM import checks, deterministic noise/chunk-key tests, fluid factory coverage, repeatability and reversed request-order checks; the 36-case golden-hash Playwright suite remains intact.
- Verification: GitHub Actions run `47842344081` passed the full `npm run test:all` gate. Node regressions and project audit passed; 23/23 Playwright browser tests passed, including startup-to-play and the exact 36-case `sha256-json-v1` world baseline. Repeated and reversed chunk-order generation also passed.
- The first run exposed the test adapter's early reference to the not-yet-initialized factory; the next run isolated a prototype-semantics regression. Both were fixed without changing terrain algorithms. The final implementation keeps original prototype descriptors and exact baseline hashes.
- Frame-budget mesh scheduling and renderer-specific disposal remain in the coordinator intentionally; they will move with renderer ownership during Stage 5. The world/chunk modules themselves have no Three.js dependency.

## Stage 5 / Task 7 — complete
- Added `src/rendering/atlas.js` for the procedural 32×32 tile atlas. Tile indices, UV margins, alpha handling, average-colour sampling and texture refresh behavior remain intact.
- Added `src/rendering/icons.js` for block/item icon generation, placement-item-to-block aliases, texture caches and registry icon audit. The existing browser icon audit still renders every registered block and item.
- Added `src/rendering/scene.js` for injected Three.js scene/camera/renderer setup, the original WebGL context/pixel-ratio policy, reusable geometry helpers and chunk meshing. The renderer has no world-generation import; the coordinator attaches the chunk mesher through a callback boundary.
- Added `src/rendering/hand.js` for first-person main/offhand viewmodels, held-item classification and original item transforms. `src/audio/audio.js` now owns the lazy Web Audio graph, music loop, SFX, ambient biome audio, weather audio and volume buses.
- `src/core/game.js` now composes these factories and retains the established runtime call surface. The old inline atlas/icon functions, chunk mesher, audio graph and hand-construction code were removed from the coordinator. The compatibility test facade keeps its temporary `sfx` / `sfxTwang` replacement hooks mutable.
- Added `tests/browser/rendering.spec.cjs` coverage for module contracts, atlas dimensions and aliases, device-aware renderer settings, WebGL setup and resize, context-lost/restored recovery, audio init/stop idempotence, and chunk-mesh cleanup. Added direct ESM regression and syntax checks, structure-audit paths, and module documentation.
- A first full browser run exposed the legacy test facade assigning into newly-constant audio bindings. The adapter now uses mutable aliases without moving audio implementation back into core. The chunk mesher also tracks rendered chunks so `renderSystem.dispose()` can dispose them without a `world` argument.
- Verification: GitHub Actions run `47850123037` succeeded on commit `f8bc55752b519aece80bc32d6f7a3f736d2d85fc`. `npm run test:all` passed: all Node syntax/regression checks and the project structure audit passed; Playwright passed **30/30** tests, including browser startup-to-play, atlas/icon rendering, audio lifecycle, renderer resize, WebGL recovery, save compatibility and the exact 36-case world-generation baseline.


## Stage 6 / Task 8 — in progress
- Added `gameplay/player.js` for injected player collision, swept body movement, jump buffering and coyote-time; the runtime delegates its shared player/mob collision helpers through this service.
- Added `gameplay/inventory.js` for live inventory/armor arrays, stack limits, consume/add operations, tool/shield/armor durability, equipment and recipe operations. Existing call surfaces delegate to the factory; save serialization remains in core and schema 11 is unchanged.
- Added `gameplay/interactions.js` for bed orientation/paired removal and respawn anchors, block placement, bucket collection/placement, portal frame candidate geometry, dimension-frame activation and Nether obsidian-frame activation. UI, save and sound effects enter through callbacks.
- Added entity factories for mob lifecycle/scheduling, boss encounter routing, villager lifecycle/trade routing, and projectile resource ownership/disposal. Boss types, AI tuning, phase code, mob/drop data remain wired through explicit game callbacks; arrow/pearl/fireball movement, impact routing, TNT fuse/gravity and projectile resource disposal are now owned by `entities/projectiles.js`.
- Added browser and Node regression coverage for jump-buffer/coyote-time, axis collision, inventory stacking/crafting/equipment, all four bed orientations, connected fluid pools, entity factory contracts, projectile GPU-resource cleanup, mob/boss/villager routing and save/runtime compatibility.
- The first Stage 6 Node run exposed an incomplete bed-ID range in a new unit-test fixture; the fixture was corrected without changing runtime IDs. Full Actions run `47858854497` then passed the complete suite: all Node syntax/regression checks and project audit passed; Playwright **40/40** passed, including startup-to-play, entity/gameplay contracts, save queue and the unchanged 36-case world-generation baseline.
- The follow-up player lifecycle commit `e91baf117bd41cd7757675bf03f567842b918903` passed `npm run test:all`: all Node syntax/regression checks passed and Playwright **48/48** passed. Added integration coverage for shield/armor damage mitigation, invulnerability/knockback, food, regeneration, air, respawn vitals, legacy partial-consume behavior and fishing-factory lifecycle; the 36 golden world hashes remained unchanged.
- Remaining Stage 6 work: finish direct test coverage for arrow/pearl/fireball and TNT movement/cleanup, then rerun the full Stage 6 gate. The detailed mob AI and boss phase algorithms remain delegated callbacks to keep their existing tuning/data intact; verify the subsystem boundaries before deciding whether further extraction is safe.


