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


## Stage 6 / Task 8 — complete
- Added `gameplay/player.js` for live player physics/collision, swept movement, jump buffering/coyote time, damage mitigation (shield/armor), knockback, food, hunger/regen/air/environmental damage and respawn vitals. UI death presentation, item drops and bed/chunk validation remain coordinator callbacks. Effect definitions/timers stay Adventure V9-owned; the player factory reads the live effect state and preserves the extension contract.
- Added `gameplay/inventory.js` for stack operations, add/consume, durability, shield/armor equipment, capacity checks and recipe operations over injected live inventory/armor arrays. The DOM crafting grid remains part of the inventory-screen UI slice in Stage 7; save/load serialization remains in core and `SAVE_SCHEMA = 11` is unchanged. Legacy partial-consume behavior is preserved and regression-tested.
- Added `gameplay/interactions.js` for paired beds and respawn anchors, block placement, bucket collection/placement, portal frame candidate geometry, chunk preparation and Nether/End/Aether activation. Added `gameplay/fishing.js` for rod casting, bobber/line visuals, flight/wait/bite phases, loot, XP, durability and GPU-resource cleanup; core retains thin compatibility wrappers for HUD and legacy tests.
- Added entity factories for mob lifecycle/spawn/remove/update routing, boss encounter scheduling by dimension, villager lifecycle/trade routing, and full arrow/pearl/fireball/TNT update and resource ownership in `entities/projectiles.js`. Detailed type-specific mob AI, boss phase calculations, and resident model/trade UI stay injected as game-specific callbacks to preserve existing tuning and visual data; the feature factories own lifecycle and scheduling boundaries.
- `clearMobs()` now uses `projectileSystem.disposeAll()` and resets arrow/TNT collections plus active boss/temporary boss zones on world reset or dimension transition. Shared renderer materials and cached TNT geometry are excluded from projectile disposal.
- Added browser/Node coverage for player movement/jump windows, damage/shield/armor, invulnerability/knockback, food/regeneration/air, respawn vitals, inventory stack/craft/equipment and legacy partial consume, all bed orientations, connected fluid pools, portal compatibility, fishing lifecycle, mobs/bosses/villagers, arrow/pearl/TNT simulation and cleanup, shared GPU resource ownership, save queue/schema and runtime startup.
- A first full entity run exposed an incorrect TNT-test expectation: after a 0.1s gravity step, the original `vy -= 24 * dt` integration moves the TNT centre from 4.5 to 4.26. The expected value was corrected in the test only; production physics remains unchanged.
- Final verification: GitHub Actions run `47875369531` passed on commit `867c4d85748d63cc116ebefc7c53fb1a60077451`. `npm run test:all` passed: all Node syntax/regression checks, source-scraping hygiene and project audit passed; Playwright **51/51** passed, including startup-to-play, UI/runtime, fishing, all projectile/TNT tests, save queue and the exact 36-case world-generation baseline.
- Boundary note for Stage 7: `game.js` still coordinates DOM inventory rendering, recipe-grid interactions, HUD and keyboard/touch/gamepad listeners. Those remain intentionally assigned to the next UI extraction stage; the current gameplay/entity factories do not own DOM markup.


## Stage 7 / Task 9 — complete
- Added native ESM UI factories in `src/ui/`: `hud.js`, `inventory-screen.js`, `recipe-book.js`, `input.js`, plus `quest-journal.js` and `trading-screen.js`; exported through `ui/index.js`.
- Integrated the factories into `core/game.js` with injected getters/callbacks. HUD/hotbar, inventory/creative/chest/furnace screens, cursor and crafting-grid gestures, recipe-book rendering/filtering, quest journal and trading DOM now delegate to UI modules. Keyboard, wheel, pointer-lock, mouse, touch joystick/buttons and Gamepad API listeners are owned by the input module.
- Preserved DOM IDs/classes and CSS contracts; inventory/HUD patching updates existing nodes rather than replacing them. Gameplay and quest/trading actions remain callbacks so UI modules do not take ownership of game rules or save serialization.
- Extended browser coverage for hotbar/stat/status output, Russian recipe search, split/merge/shift-click, 36 inventory cells, cursor and crafting-grid return, Escape/modal transitions, keyboard and wheel mapping, gamepad axes/buttons/Start, touch controls/joystick/touch-look, pointer-lock acquire/loss/error, debug and journal/trading actions, and DOM-node identity.
- Project audit now verifies UI composition, screen/HUD delegation, and ownership of keyboard/pointer/touch/gamepad event listeners; syntax and folder checks include every UI module.
- Final verification: GitHub Actions run `48085559478` passed on commit `7fa5711ecb22b55ab8d0ae53bd9ab0ebd48baac9`. All Node syntax/regression/hygiene checks and the project architecture audit passed; Playwright **64/64** passed. The existing 36 world-generation golden cases remained unchanged.
- Boundary: core retains state transitions, save/load orchestration, game-loop coordination and thin API adapters; detailed DOM rendering and input event handling live in UI feature modules.


## Stage 8 / Task 10 — in progress
- Added the canonical contributor guide `docs/DEVELOPMENT.md`: native ESM/local static hosting, dependency boundaries, release/ID/schema compatibility, golden-hash update policy, test commands and CI/Pages behavior.
- Updated README and project structure documentation to use `npm run test:all` as the full quality gate and link the contributor guide.
- Updated GitHub Pages build to use Node 20, `npm ci`, install Playwright Chromium with system dependencies, run `npm run test:all`, and upload only `index.html`, `src/` and `assets/` (not `node_modules`, tests or docs).
- Extracted production save encoding/CRC32 validation, IndexedDB/local emergency snapshots, serialized write queue and backup rotation into `src/core/persistence.js`; the coordinator composes it through explicit storage/status/message dependencies. The existing v11 payload and backup key layout are retained.
- Replaced the remaining behaviour-test-only helpers with direct imports of world, gameplay, entity, rendering, UI and persistence factories, or the documented read-only `KubomirCoreState` / `KubomirStartupAudit` diagnostics. The baseline-capture tool now builds canonical world snapshots from the live World constructor.
- Removed the temporary `KubomirTestAPI` construction from `src/core/game.js`; Enderman line-of-sight and Ender Pearl launching now use exported entity helpers that are exercised directly by browser tests.
- Extended the architecture audit to fail when `KubomirTestAPI` or `test-api=1` remains in the core or browser specs/baseline-capture tool. Added persistence syntax and required-path checks.
- Final verification on `007a966eae1b12c0a5139092928c8e0ac0e63d61`: push Actions run [`48110788072`](https://github.com/v28738005-a11y/kubomir-voxel-sandbox/actions/runs/48110788072) and PR Actions run [`48110808392`](https://github.com/v28738005-a11y/kubomir-voxel-sandbox/actions/runs/48110808392) both passed. Each completed `npm run test:all`: Node syntax/regression/hygiene/project audit all green and Playwright **63/63**, including smoke startup, persistence, feature modules and all 36 world-generation SHA-256 cases.
- GitHub Pages PR workflow run [`48110808369`](https://github.com/v28738005-a11y/kubomir-voxel-sandbox/actions/runs/48110808369) passed: canonical gate, Configure Pages, static `.site` packaging and `github-pages` artifact upload all succeeded (654,551 bytes). Its deploy job was **skipped** on the PR by the main-only guard; no production deployment was attempted.
- Pages concurrency is scoped by `github.ref`, so a PR build cannot cancel a production deployment for `main`. Static audit now checks the PR build trigger, main-only deploy guard and per-ref concurrency.
- The draft PR is [#1](https://github.com/v28738005-a11y/kubomir-voxel-sandbox/pull/1), targeting `main`; it remains unmerged and in draft. Branch comparison before this final documentation/audit pass was 62 commits ahead, 0 behind.
- Known remaining architecture debt: `src/core/game.js` is still about 4,449 lines / 278 local function declarations and is not yet a thin coordinator. It retains tightly coupled quest/world-action/update/render glue and game-specific callbacks. This is intentionally left visible rather than claimed complete; more extraction requires separate behavior-tested slices.
- Final review: self-review only; no independent subagent review was available. No changes to `main`.

