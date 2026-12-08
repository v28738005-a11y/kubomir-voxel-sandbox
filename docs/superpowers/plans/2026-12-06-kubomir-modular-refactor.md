# Kubomir modular architecture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. No subagent executor is assumed in the current workspace.

**Goal:** Convert Kubomir 12.5.0 from three tightly coupled classic scripts into maintainable native ES modules without changing gameplay, world generation, or save compatibility.

**Architecture:** Use `src/main.js` as the composition root, a small core runtime/state API, and focused modules for content, world generation, rendering/audio, gameplay/entities, Adventure, and UI. Preserve `KubomirV8` and `KubomirV9` as compatibility facades while internal consumers move to explicit imports and injected dependencies.

**Tech Stack:** Browser-native JavaScript ES modules, Three.js 0.160.0 from the existing CDN, Node.js 20, CJS regression harnesses, Playwright with headless Chromium, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-06-kubomir-modular-refactor-design.md`

## Global Constraints

- Game version remains `12.5.0`.
- `SAVE_SCHEMA` remains `11`; existing v7–v10 migrations and v11 saves remain compatible.
- Three.js remains `0.160.0` and stays a classic CDN script before the ESM entrypoint.
- No bundler or build step is introduced; GitHub Pages serves native ESM files.
- Node.js test/CI version remains `20`.
- Block, item, biome, dimension, legacy alias, and save identifiers are never renumbered or reused.
- Golden world-generation fixture is recorded from baseline commit `e47b07e6ae999c20a282a240c1d8094ff7fcf4cb` before moving or modifying generation implementation.
- No test may find/extract a function or constant by searching the text of `src/core/game.js`.
- `npm run test:all` and the real-browser smoke test must pass after every numbered stage; a new stage does not start while the previous stage is red.
- Every stage keeps the game bootable from `index.html` over HTTP.
- Work stays on `refactor/modular-architecture`; no automatic merge to `main`.

## Review Focus

1. **Legacy or partially valid v7–v10 saves:** loading/migration must preserve item stacks, placed block IDs, dimension snapshots, and recovery backups — add cases to Task 3 save/migration tests.
2. **Negative chunk coordinates and all dimensions:** deterministic chunk generation must produce the exact baseline hash at `(12,-7)` and `(-41,29)` in each dimension — pin in Task 2 and Task 6.
3. **IndexedDB unavailable or delayed while pagehide fires:** newest emergency snapshot must win and stale queued writes must not overwrite it — pin in Task 3 `save-queue.spec.cjs`.
4. **WebGL unavailable, lost, or restored in headless CI:** startup must fail visibly when unavailable and recover without a permanently stopped animation loop when context returns — pin in Task 1 smoke and Task 7 rendering tests.
5. **Slow initial chunk streaming / early Play click:** Play must remain disabled until all nine spawn chunks and the center mesh are ready — pin in Task 1 `game-smoke.spec.cjs`.

---

## File structure and responsibilities

| File | Responsibility |
|---|---|
| `src/main.js` | ESM composition root; install content, Adventure, attach systems, start runtime |
| `src/core/game.js` | Runtime coordinator and lifecycle; must not retain all subsystem implementations |
| `src/core/state.js` | Explicit app/world/player/UI state slices and factories |
| `src/core/extension-api.js` | Stable adapters for V8/V9 extension APIs |
| `src/core/save-system.js` | IndexedDB/localStorage, queue, CRC, backup and migration integration |
| `src/content/core-registry.js` | Base IDs, block/item definitions and shared core registry exports |
| `src/content/expansion/index.js` | Expansion content registration entrypoint |
| `src/content/expansion/migrations.js` | Legacy ID/save migration functions |
| `src/content/expansion/codex-ui.js` | V8 content codex DOM |
| `src/world/noise.js` | Seeded noise and deterministic hash helpers |
| `src/world/generation.js` | World class, columns, biome and dimension terrain generation |
| `src/world/structures.js` | Deterministic structure plans and per-chunk structure writes |
| `src/world/chunks.js` | Chunk cache, generation scheduling and streaming |
| `src/world/fluids.js` | Liquid-flow simulation and bucket collection |
| `src/rendering/atlas.js` | Procedural texture atlas and material detail pass |
| `src/rendering/scene.js` | Three.js renderer, scene, sky, chunk meshes and context recovery |
| `src/rendering/icons.js` | Block/item icons and icon audits |
| `src/rendering/hand.js` | First-person hand and held-item viewmodels |
| `src/audio/audio.js` | Audio graph, music, SFX and ambient systems |
| `src/gameplay/player.js` | Player movement, physics, health, survival and status |
| `src/gameplay/inventory.js` | Inventory, crafting and equipment interactions |
| `src/gameplay/interactions.js` | Block placement/breaking, portals, fishing, buckets, beds and stations |
| `src/entities/mobs.js` | Mob registration, spawning, movement, AI and damage |
| `src/entities/bosses.js` | Warden, End Dragon, Aether Queen and boss phases |
| `src/entities/villagers.js` | Villager behavior, village synchronization and trading |
| `src/entities/projectiles.js` | Arrows, pearls, fireballs and TNT |
| `src/systems/adventure/index.js` | Adventure installation and public API facade |
| `src/systems/adventure/equipment.js` | Enchantments, potions, equipment and effects |
| `src/systems/adventure/dungeons.js` | Twelve dungeon archetypes, site selection/building and guardians |
| `src/systems/adventure/events.js` | World events, caravans and encounters |
| `src/systems/adventure/exploration.js` | Map, discovery, wildlife and research |
| `src/systems/adventure/persistence.js` | Adventure snapshot/load and migration compatibility |
| `src/ui/hud.js` | HUD and hotbar |
| `src/ui/inventory-screen.js` | Inventory, crafting screen and slot operations |
| `src/ui/recipe-book.js` | Recipe book and creative catalogue |
| `src/ui/input.js` | Keyboard, pointer, touch and gamepad input |
| `tests/browser/` | Playwright browser smoke and runtime behavior tests |
| `tests/fixtures/world-generation.v12.5.0.json` | Immutable baseline hashes, labelled with source commit |
| `tests/tools/capture-world-baseline.cjs` | Explicit one-time baseline capture tool; never auto-updates fixtures |
| `.github/workflows/ci.yml` | Full Node + browser test gate on refactor branch and pull requests |

The plan permits a file to remain temporarily in its old location while its replacement is established. Delete a legacy file only after all imports and tests point to its replacement.

## Stage gates

The end of each numbered stage below runs, in full:

```bash
npm run test:all
```

Expected: Node regression runner exits 0; Playwright Chromium tests pass; world hashes all match; startup smoke reaches `ready=true`, then `state='play'`. No test is skipped, marked flaky, or weakened to get a green result. Push each finished stage to `refactor/modular-architecture` so CI repeats the same gate.

---

### Task 1: Stage 1A — Add Playwright harness and real-browser startup smoke

**Files:**
- Create: `package.json`
- Create: `package-lock.json` (generated by npm)
- Create: `playwright.config.cjs`
- Create: `tests/tools/static-server.cjs`
- Create: `tests/browser/game-smoke.spec.cjs`
- Create: `.github/workflows/ci.yml`
- Modify: `tests/run-all.cjs` only if a common command wrapper is needed; do not remove existing checks.

**Interfaces:**
- `npm run test:unit` runs `node tests/run-all.cjs`.
- `npm run test:browser` runs `playwright test`.
- `npm run test:all` runs unit tests and then browser tests.
- Playwright base URL is `http://127.0.0.1:4173`; its `webServer` starts `node tests/tools/static-server.cjs`.
- Smoke test reads the existing `window.KubomirStartupAudit.snapshot()` contract; the test does not inject a fake game engine.
- Playwright default test timeout is `120_000` ms; `world-hashes.spec.cjs` uses `test.setTimeout(180_000)` for its 36 real chunk-generation cases.

- [ ] **Step 1: Add a failing browser smoke test.** Create `tests/browser/game-smoke.spec.cjs` with these assertions: navigate to `/`; wait up to 90 seconds for `window.KubomirStartupAudit.snapshot().ready === true`; require `centerMeshed === true`, `spawnChunks === 9`, `webglContextLost === false`; require `#bPlay` to be enabled; click `#bPlay`; wait until the audit snapshot reports `state === 'play'`. Fail on uncaught page errors.
- [ ] **Step 2: Run the smoke test before the harness exists.**

Run: `npx playwright test tests/browser/game-smoke.spec.cjs`  
Expected: FAIL because Playwright/config/server setup is not installed yet.

- [ ] **Step 3: Add the minimal package scripts and Playwright dependency.** Add `@playwright/test` as a dev dependency and pin it through the generated lockfile. Add scripts `test:unit`, `test:browser`, `test:all`. Keep Node regression tests as `.cjs` so they continue to work before the ESM migration.
- [ ] **Step 4: Implement the static HTTP server.** Serve files from repository root on port 4173, map HTML/JS/CSS/JSON/PNG MIME types, reject path traversal, and stop cleanly on SIGINT/SIGTERM.
- [ ] **Step 5: Configure Playwright Chromium.** Use headless Chromium, `baseURL: 'http://127.0.0.1:4173'`, global test timeout `120_000` ms, start the static server via `webServer`, and install/use Chromium with WebGL enabled. Start with `--enable-webgl`, `--ignore-gpu-blocklist`, `--use-gl=angle`, `--use-angle=swiftshader`, and `--enable-unsafe-swiftshader`; keep only flags confirmed necessary by the actual CI run.
- [ ] **Step 6: Run the smoke test and correct only real runtime/setup failures.**

Run: `npx playwright test tests/browser/game-smoke.spec.cjs`  
Expected: PASS; world readiness is reached, the Play button is enabled, and clicking it transitions to `play`.

- [ ] **Step 7: Add the CI workflow.** On pushes to `refactor/modular-architecture` and pull requests targeting `main`: checkout, setup Node 20, run `npm ci`, run `npx playwright install --with-deps chromium`, and run `npm run test:all`.
- [ ] **Step 8: Run the complete current suite.**

Run: `npm run test:all`  
Expected: all pre-existing Node regression tests pass and the new browser smoke passes.

- [ ] **Step 9: Commit Stage 1A.**

```bash
git add package.json package-lock.json playwright.config.cjs tests/tools/static-server.cjs tests/browser/game-smoke.spec.cjs .github/workflows/ci.yml
git commit -m "test: add Playwright game startup smoke"
```

### Task 2: Stage 1B — Capture immutable world-generation baseline before moving generator code

**Files:**
- Modify: `src/core/game.js` only to add a query-gated test facade; do not move or alter generator algorithms.
- Create: `tests/tools/capture-world-baseline.cjs`
- Create: `tests/fixtures/world-generation.v12.5.0.json`
- Create: `tests/browser/world-hashes.spec.cjs`

**Interfaces:**
- Test facade is present only when URL query contains `test-api=1`; ordinary game sessions must not expose it.
- `window.KubomirTestAPI.generateChunkSnapshot(seed, dimension, cx, cz)` creates an isolated `World`, calls the production `genChunk`, and returns a canonical JSON-safe object containing: `seed`, `dimension`, `cx`, `cz`, `blocks`, `top`, `lights`, and sorted chunk-local `tiles`, `crops`, `flows` entries. It must not reuse or mutate the active play world.
- The capture/test runner uses the browser only to evaluate the production generator; canonical JSON hashing runs in Node via `node:crypto`. The 36-case Playwright test timeout is `180_000` ms.
- Hash algorithm is Node `crypto.createHash('sha256').update(JSON.stringify(snapshot)).digest('hex')`.
- Fixture metadata contains `gameVersion: "12.5.0"`, `saveSchema: 11`, `algorithm: "sha256-json-v1"`, `sourceCommit: "e47b07e6ae999c20a282a240c1d8094ff7fcf4cb"`, and the 36 case records.

- [ ] **Step 1: Write a failing baseline test.** Create `tests/browser/world-hashes.spec.cjs` which loads the app with `?test-api=1`, generates all 36 cases (3 seeds × 4 dimensions × 3 chunk coordinates), hashes canonical snapshots, and compares each case to the fixture. The exact matrix is seeds `[1, 123456789, 20261206]`, dimensions `['overworld','nether','end','aether']`, coordinates `[[0,0],[12,-7],[-41,29]]`.
- [ ] **Step 2: Run it and verify it fails because the facade/fixture do not exist.**

Run: `npx playwright test tests/browser/world-hashes.spec.cjs`  
Expected: FAIL with missing `KubomirTestAPI` or missing fixture.

- [ ] **Step 3: Add only the test-mode world snapshot facade.** Place it in the existing core closure after the `World` class and associated tile/flow structures are available. It must be guarded by `new URLSearchParams(location.search).get('test-api') === '1'`. Build a fresh `World(seed, dimension)`, call `genChunk(cx, cz)`, filter map entries to the requested chunk, sort entries by stable key, and return the fields defined above. Do not edit the implementation of `makeNoise`, `hash2`, `World.column`, `genChunkSteps`, `genNetherChunk`, `genEndChunk`, `genAetherChunk`, or structure placement.
- [ ] **Step 4: Capture the hashes from the unchanged baseline generator.** Run `node tests/tools/capture-world-baseline.cjs` against the three-step test harness while the generator implementation remains unchanged. Record the 36 actual SHA-256 values; do not hand-author them.
- [ ] **Step 5: Add an explicit fixture update guard.** The capture tool must refuse to overwrite the fixture unless `UPDATE_WORLD_BASELINE=1` is set. Normal tests never update it. Store the source commit and algorithm metadata exactly as defined.
- [ ] **Step 6: Run the hash test twice.**

Run: `npx playwright test tests/browser/world-hashes.spec.cjs`  
Expected: PASS on both runs with 36/36 matching hashes, proving capture is repeatable.

- [ ] **Step 7: Commit Stage 1B.**

```bash
git add src/core/game.js tests/tools/capture-world-baseline.cjs tests/fixtures/world-generation.v12.5.0.json tests/browser/world-hashes.spec.cjs
git commit -m "test: record Kubomir world generation baselines"
```

### Task 3: Stage 1C — Replace source-scraping tests with runtime/API behavior tests

**Files:**
- Modify: `tests/regression/test-end-portal.cjs`
- Modify: `tests/regression/test-save-queue.cjs`
- Modify: `tests/regression/test-runtime-mechanics.cjs`
- Modify: `tests/regression/test-performance-guardrails.cjs`
- Modify: `tests/regression/test-startup-flow.cjs`
- Modify: `tests/regression/test-end-fishing.cjs`
- Modify: `tests/regression/test-v10-content.cjs`
- Modify: `tests/regression/test-v8-module.cjs`
- Modify: `tests/regression/test-v9-module.cjs`
- Modify: `tests/regression/test-world-polish.cjs`
- Create as needed: corresponding `tests/browser/*.spec.cjs` behavior suites.
- Modify: `tests/run-all.cjs` only to remove superseded Node tests after the new behavior tests are registered with Playwright.

**Interfaces:**
- All tests that previously read/extracted `src/core/game.js` exercise the test facade or runtime APIs; tests must not read the file contents.
- Keep module-level V8/V9 tests that exercise their installers directly, but replace assertions about core source text with adapter/runtime behavior.
- The test facade shape is `registries: { ID, IT, T, BIOME, BNAME }`, `portals: { candidateCenters, entryDelay, activateFrame }`, `geometry: { partBoxes }`, `icons: { blockIcon, iconFor }`, `persistence: { configureAdapters, persist, initialize, flush, snapshot }`, `performance: { snapshot }`, `startup: { snapshot }`, plus read-only entity/content diagnostics needed by the migrated tests. It must never ship in ordinary sessions.
- Persistence test adapters replace only storage boundaries; the test invokes the production `persistSave`/`initStorage` implementation. Portal and geometry tests invoke production helpers with fixture dependencies, never copied implementations.
- Test names preserve the original behavior contract; e.g. portal plane/orientation coverage, save queue ordering, icon/shape parity, performance guardrails, startup gating, End encounter/fishing behavior, bed placement, fluids and world polish.

- [ ] **Step 1: Add behavior tests for portals.** Test all three frame planes, all twelve final-eye positions, both End and Aether portal frame IDs, 3×3 activation, and entry delays: Nether `1.4`, End `.08`, Aether `.08`.
- [ ] **Step 2: Run portal behavior tests and verify failure before replacing the old extraction test.**

Run: `npx playwright test tests/browser/portals.spec.cjs`  
Expected: FAIL if the runtime API or any behavior is missing; no source slicing is allowed in the new test.

- [ ] **Step 3: Replace save queue source extraction with production behavior tests.** Use the actual `persistSave` and `initStorage` through the test facade with an injected fake IndexedDB adapter. Preserve assertions for stale queued save suppression, urgent localStorage write, ordered primary writes, backup interval, and recovery preference for a newer local emergency snapshot.
- [ ] **Step 4: Replace runtime-mechanics source slicing.** Test registry IDs/names, block shape results, icon generation/alias resolution and the icon audit through runtime/test APIs; preserve all existing item/block invariants.
- [ ] **Step 5: Replace performance/startup regex tests.** Assert runtime diagnostics for device-aware render distance, pixel ratio cap, resize isolation, context lost/restored hooks, bounded startup radius, 3×3 spawn readiness, center mesh readiness and Play gating. Keep static HTML/CSS checks only where they validate actual asset contracts, not game logic implementation text.
- [ ] **Step 6: Replace End encounter/fishing and content checks.** Exercise actual End Dragon/Enderman registration and behavior, Enderman gaze/occlusion, pearl cooldown/landing, fishing cast/wait/bite/reel, Adventure installation, dungeon archetype count and legacy dungeon migration. Preserve twelve unique archetypes with exactly three per dimension.
- [ ] **Step 7: Replace core checks embedded in v8/v9/v10/world-polish tests.** Keep direct V8/V9 installer tests, but no source reads, regexes, substring checks or string-slice execution against `game.js`. Assert actual adapter callbacks, bed placement/removal in all four orientations, structure generation outputs, fluid collection limits and icon/runtime behavior through exported/test APIs.
- [ ] **Step 8: Add a guard preventing regressions to source scraping.** Add an audit assertion that the regression suite contains no `readFileSync(...src/core/game.js...)`/equivalent source-text extraction dependency. The guard checks test files, not implementation text.
- [ ] **Step 9: Run the complete Stage 1 gate.**

Run: `npm run test:all`  
Expected: Node regression suite passes; Playwright smoke and behavior tests pass; all 36 world hashes match baseline; no test searches/extracts code from `game.js`.

- [ ] **Step 10: Commit Stage 1C.**

```bash
git add tests
git commit -m "test: replace core source scraping with behavior checks"
```

**Stage 1 exit gate:** complete Tasks 1–3 and pass `npm run test:all` in a real headless Chromium run. Push branch and inspect CI success before Stage 2.

### Task 4: Stage 2 — Establish native ESM bootstrap and explicit core runtime context

**Files:**
- Create: `src/main.js`
- Create: `src/core/state.js`
- Create: `src/core/extension-api.js`
- Modify: `src/core/game.js`
- Modify: `index.html`
- Modify: `package.json`, `package-lock.json`
- Modify: `tests/browser/game-smoke.spec.cjs`, relevant runtime contract tests.

**Interfaces:**
- `createCoreRuntime({ THREE, windowRef, documentRef })` exported by `src/core/game.js` returns `{ contentApi, createAdventureApi(content), attachAdventure(adventure), start(), diagnostics() }`.
- `src/main.js` imports the runtime and both installers, installs content before Adventure, attaches Adventure, and awaits `start()`.
- `createCoreState()` exported by `src/core/state.js` returns stable state slices `{ app, world, player, ui, entities }`; modules receive only required slices.
- `createExtensionApi(core)` exported by `src/core/extension-api.js` constructs the stable V8/V9 adapters; public methods used by both existing extensions remain available.
- HTML retains classic Three.js 0.160.0 script before one `<script type="module" src="./src/main.js">`.

- [ ] **Step 1: Write a failing ESM bootstrap test.** Assert one local module entrypoint, no local classic script dependencies, successful `import('./src/main.js')` in the browser, and the same startup audit contract.
- [ ] **Step 2: Run the new test and verify it fails against the old three-script HTML entry.**

Run: `npx playwright test tests/browser/esm-bootstrap.spec.cjs`  
Expected: FAIL because HTML still loads the three legacy classic scripts.

- [ ] **Step 3: Create `createCoreState()` and `createExtensionApi(core)`.** Move the smallest necessary state/adaptor definitions without changing game logic. Keep `KubomirV8.install(api)` and `KubomirV9.install(api)` compatibility facades.
- [ ] **Step 4: Wrap the existing engine in `createCoreRuntime({ THREE, windowRef, documentRef })`.** Implement the exact return interface defined above. At this stage the large engine implementation may remain in `core/game.js`; do not move world/render/gameplay algorithms yet.
- [ ] **Step 5: Add `src/main.js`.** Construct core, call the V8 content installer, call V9 Adventure installer using `createAdventureApi(content)`, attach Adventure, then await `start()`. Do not start the renderer or load saves before adapters are installed.
- [ ] **Step 6: Switch `index.html` to native ESM.** Retain Three.js CDN 0.160.0 as a classic script and remove the three local classic script tags; add only `./src/main.js` with `type="module"`.
- [ ] **Step 7: Set package `type` to `module` and retain all Node test files as `.cjs`.** Do not add a build script or bundler.
- [ ] **Step 8: Run focused ESM and legacy API tests.**

Run: `npx playwright test tests/browser/esm-bootstrap.spec.cjs tests/browser/game-smoke.spec.cjs`  
Expected: PASS; content is registered before Adventure and the game starts.

- [ ] **Step 9: Run Stage 2 gate.**

Run: `npm run test:all`  
Expected: all existing behavior checks and 36 generation hashes pass.

- [ ] **Step 10: Commit Stage 2.**

```bash
git add index.html package.json package-lock.json src tests
git commit -m "refactor: establish native ESM game bootstrap"
```

### Task 5: Stage 3 — Split content registries and Adventure extension

**Files:**
- Create: `src/content/core-registry.js`
- Create: `src/content/expansion/index.js`
- Create: `src/content/expansion/migrations.js`
- Create: `src/content/expansion/codex-ui.js`
- Create: `src/systems/adventure/index.js`
- Create: `src/systems/adventure/equipment.js`
- Create: `src/systems/adventure/dungeons.js`
- Create: `src/systems/adventure/events.js`
- Create: `src/systems/adventure/exploration.js`
- Create: `src/systems/adventure/persistence.js`
- Modify: `src/main.js`, `src/core/extension-api.js`, relevant tests.
- Delete after migration: `src/content/registries-expansion.js`, `src/systems/adventure.js`.

**Interfaces:**
- `installContentExpansion(api)` exported by `src/content/expansion/index.js` returns the existing content descriptor and registers the same IDs/recipes; migration functions are exported from `migrations.js`.
- `installAdventure(api)` exported by `src/systems/adventure/index.js` returns the existing `KubomirV9` public API shape.
- Adventure feature modules receive the installer dependency context and expose focused installers; they do not import the runtime coordinator.

- [ ] **Step 1: Write failing content/Adventure import tests.** Test base registry ID invariants, the content installer result, V8 migration compatibility, V9 installation, and public method availability.
- [ ] **Step 2: Run the focused tests and verify they fail because the new module paths do not exist.**

Run: `node tests/regression/test-v8-module.cjs && node tests/regression/test-v9-module.cjs`  
Expected: FAIL on missing new ESM module exports.

- [ ] **Step 3: Move base registries into `content/core-registry.js`.** Export existing ID/IT/T/BIOME/BNAME definitions without editing numeric values, aliases, legacy ranges, or names.
- [ ] **Step 4: Split expansion install.** Move legacy migration maps/walkers to `migrations.js`, DOM codex construction to `codex-ui.js`, and keep registration orchestration in `expansion/index.js`. Preserve the returned content keys and `KubomirV8` compatibility methods.
- [ ] **Step 5: Split Adventure installer.** Move equipment/effects to `equipment.js`, all twelve blueprints/site selection/build logic to `dungeons.js`, world events/caravan to `events.js`, map/biome/wildlife/research to `exploration.js`, snapshot/load logic to `persistence.js`. Keep `index.js` as the only public installer and retain exact version/ID/save semantics.
- [ ] **Step 6: Update `main.js` and extension facades to import the new installers.** Remove old script-source assumptions from tests.
- [ ] **Step 7: Run focused content/Adventure regressions.**

Run: `node tests/regression/test-v8-module.cjs && node tests/regression/test-v9-module.cjs && node tests/regression/test-v10-content.cjs && node tests/regression/test-v11-dungeons.cjs`  
Expected: PASS, including 12 unique dungeon archetypes and legacy dungeon migration.

- [ ] **Step 8: Run Stage 3 gate.**

Run: `npm run test:all`  
Expected: Playwright smoke, all behavior tests and 36 world hashes pass.

- [ ] **Step 9: Commit Stage 3.**

```bash
git add src tests
git commit -m "refactor: split content and Adventure modules"
```

### Task 6: Stage 4 — Extract deterministic world generation, structures, chunks and fluids

**Files:**
- Create: `src/world/index.js`, `src/world/noise.js`
- Create: `src/world/generation.js`
- Create: `src/world/structures.js`
- Create: `src/world/chunks.js`
- Create: `src/world/fluids.js`
- Modify: `src/core/game.js`, core state/API, world and runtime tests.

**Interfaces:**
- `createWorld(seed, dimension, dependencies)` or exported `World` constructor owns deterministic column/chunk generation.
- `makeNoise(seed)` and `hash2(x, z, seed)` move to `world/noise.js` with identical output.
- `World.genChunk(cx, cz)` retains its existing public behavior and generated chunk shape.
- Chunk data, `genChunk` stepping, key math and block mutation live behind the `world/chunks.js` interface; generation modules remain renderer-independent. The frame-budget mesh queue stays in the runtime coordinator until Stage 5 extracts renderer ownership, where mesh/disposal callbacks will be injected.
- `generateChunkSnapshot(seed, dimension, cx, cz)` returns the canonical snapshot used by `sha256-json-v1`.

- [x] **Step 1: Write failing module-level world tests.** Import the new world API and compare the canonical snapshots for all 36 baseline cases. Add repeatability tests for generating the same chunk twice and in reversed chunk order.
- [ ] **Step 2: Run the focused world tests and verify they fail because the world modules do not exist.**

Run: `npx playwright test tests/browser/world-hashes.spec.cjs`  
Expected: FAIL on missing world module entry or export.

- [ ] **Step 3: Move seeded noise/hash helpers to `world/noise.js`.** Preserve integer coercions, constants, permutation initialization and operation order exactly.
- [ ] **Step 4: Move World columns and dimension terrain to `world/generation.js`.** Keep all numeric constants, biome conditions, height clamps and dimension-specific branches unchanged.
- [ ] **Step 5: Move structure plan/placement logic to `world/structures.js`.** Preserve deterministic salts, rare-spawn thresholds, chunk-slice behavior and cross-chunk writes. Structure modules must not depend on renderer or UI.
- [ ] **Step 6: Move chunk cache and streaming coordination to `world/chunks.js`.** Keep chunk key math, bootstrap radius, generation budget, eviction limits and retry behavior unchanged. Inject mesh/disposal operations.
- [ ] **Step 7: Move fluid-flow and bucket collection to `world/fluids.js`.** Preserve source-linked collection, queue budget, flow state serialization and placed-fluid semantics.
- [ ] **Step 8: Run world and fluid tests.**

Run: `npx playwright test tests/browser/world-hashes.spec.cjs tests/browser/world-polish.spec.cjs`  
Expected: 36/36 generation hashes match baseline; repeated/reordered chunk generation is deterministic; fluid and structure behavior passes.

- [ ] **Step 9: Run Stage 4 gate.**

Run: `npm run test:all`  
Expected: all tests pass and the browser starts a playable world.

- [ ] **Step 10: Commit Stage 4.**

```bash
git add src tests
git commit -m "refactor: split world generation and chunk systems"
```

### Task 7: Stage 5 — Split rendering, atlas, icons, hand and audio

**Files:**
- Create: `src/rendering/atlas.js`
- Create: `src/rendering/scene.js`
- Create: `src/rendering/icons.js`
- Create: `src/rendering/hand.js`
- Create: `src/audio/audio.js`
- Modify: `src/core/game.js`, rendering tests, project audit and module documentation. The world chunk store and extension API remain renderer-independent; the core coordinator attaches the chunk-mesher callbacks.

**Interfaces:**
- `createRenderer({ THREE, canvas, appElement, deviceMemory, devicePixelRatio })` returns the renderer, world/sky/hand scenes and cameras, resize/diagnostics/dispose methods, and an explicit `attachChunkMesher()` boundary.
- `createAtlas({ documentRef, registries, THREE })` returns `{ canvas, texture, avgColors, refresh, dispose }`.
- `createIconSystem({ atlas, registries, geometry, THREE, documentRef })` returns `{ blockIcon, iconFor, itemTex, audit }` and its caches.
- `createAudioSystem({ windowRef, getGameState, getEnvironment, initialVolumes })` returns lazy `init`/`resume`, music/SFX/ambient/weather controls, volume getters/setters, diagnostics and `stop`.
- Chunk code consumes renderer callbacks; renderer does not import world-generation code.

- [x] **Step 1: Write failing rendering/audio module tests.** Cover icon alias resolution, block/icon silhouette consistency, canvas/atlas dimensions, mesh disposal, renderer settings, WebGL lost/restored transitions and no leaked audio graph on repeated init.
- [ ] **Step 2: Run focused tests and verify failure before extraction.**

Run: `npx playwright test tests/browser/rendering.spec.cjs`  
Expected: FAIL because the new rendering modules do not exist.

- [ ] **Step 3: Extract atlas and icon code.** Preserve all tile indices, UV margins, alpha behavior and icon-cache keys.
- [ ] **Step 4: Extract scene/renderer and chunk mesh generation.** Preserve shader source, camera values, device-aware pixel ratio, antialias setting, framebuffer policy and context recovery behavior.
- [ ] **Step 5: Extract first-person hand and held-item viewmodel.** Preserve held item mappings, transforms and update timing.
- [ ] **Step 6: Extract audio graph, SFX and ambient/weather audio.** Preserve volume semantics, event names and lazy initialization.
- [ ] **Step 7: Run focused rendering/audio/browser tests.**

Run: `npx playwright test tests/browser/rendering.spec.cjs tests/browser/game-smoke.spec.cjs`  
Expected: PASS with no WebGL context loss, successful context restore test, visible correct icons and stable audio lifecycle.

- [ ] **Step 8: Run Stage 5 gate.**

Run: `npm run test:all`  
Expected: full suite and 36 hashes pass.

Verification: Actions run `47850123037` — success; Node regressions/audit passed, Playwright **30/30**, all 36 world-generation baseline cases unchanged.

- [ ] **Step 9: Commit Stage 5.**

```bash
git add src tests
git commit -m "refactor: split rendering and audio systems"
```

### Task 8: Stage 6 — Split gameplay, inventory, entities, bosses and projectiles

**Files:**
- Create: `src/gameplay/player.js`
- Create: `src/gameplay/inventory.js`
- Create: `src/gameplay/interactions.js`
- Create: `src/gameplay/fishing.js`
- Create: `src/gameplay/index.js` and `src/entities/index.js`
- Create: `src/entities/mobs.js`
- Create: `src/entities/bosses.js`
- Create: `src/entities/villagers.js`
- Create: `src/entities/projectiles.js`
- Modify: `src/core/game.js`, `src/core/state.js`, adapter and behavior tests.

**Implementation boundary:** Factories receive mutable state through getters and callbacks. Type-specific mob/boss AI and villager model/trade UI remain injected game-specific services so existing numeric tuning, models and trade tables are not rewritten during extraction. The inventory-screen DOM crafting grid and input/UI handlers are Stage 7 responsibilities.

**Interfaces:**
- `createPlayerSystem(deps)` returns player update, physics and survival methods.
- `createInventorySystem(deps)` returns inventory, crafting and equipment operations.
- `createInteractionSystem(deps)` returns block, portal, bucket and bed actions; `createFishingSystem(deps)` owns cast/float/bite/reel/loot and visual cleanup.
- `createMobSystem(deps)`, `createBossSystem(deps)`, `createVillagerSystem(deps)`, and `createProjectileSystem(deps)` return explicit update/spawn/dispose APIs.
- Every factory accepts the minimum state and service interfaces it needs; no module reads coordinator-local variables directly.

- [x] **Step 1: Write failing gameplay/entity behavior tests.** Include movement collision and jump buffer/coyote time; all four bed orientations and paired removal; inventory add/consume/craft; bucket source-linked fluid collection; mob spawn/attack; boss phase transitions; villager trade; arrow/pearl/TNT cleanup.
- [x] **Step 2: Run focused tests and verify failure before extraction.**

Run: `npx playwright test tests/browser/gameplay.spec.cjs tests/browser/entities.spec.cjs`  
Expected: FAIL because module exports do not exist.

- [x] **Step 3: Extract player movement, physics, health, death/respawn, food and effects to `gameplay/player.js`.**
- [x] **Step 4: Extract inventory arrays/operations, crafting, durability and equipment-slot handling to `gameplay/inventory.js`.**
- [x] **Step 5: Extract block interactions, placement, portals, beds, fishing, stations and buckets to `gameplay/interactions.js`.**
- [x] **Step 6: Extract mobs and boss systems to `entities/mobs.js` and `entities/bosses.js`.** Keep registered type keys, HP/damage, drop tables, boss zones and phase thresholds unchanged.
- [x] **Step 7: Extract villagers/trading and all projectile/TNT logic.** Ensure cleanup functions dispose geometry/materials and clear world references.
- [x] **Step 8: Run gameplay/entity tests and verify save compatibility.**

Run: `npx playwright test tests/browser/gameplay.spec.cjs tests/browser/entities.spec.cjs tests/browser/save-queue.spec.cjs`  
Expected: PASS; existing gameplay contracts and v11 saves remain intact.

- [x] **Step 9: Run Stage 6 gate.**

Run: `npm run test:all`  
Expected: all tests pass, hashes match, browser reaches playable state.

Verification: GitHub Actions run `47875369531` passed on `867c4d85748d63cc116ebefc7c53fb1a60077451`; Node syntax/regression/source-scraping/audit checks passed, Playwright **51/51**, and all 36 world-generation baseline hashes match.

- [x] **Step 10: Commit Stage 6.**

```bash
git add src tests
git commit -m "refactor: split gameplay and entity systems"
```

### Task 9: Stage 7 — Split UI and reduce core/game.js to a coordinator

**Files:**
- Create: `src/ui/hud.js`
- Create: `src/ui/inventory-screen.js`
- Create: `src/ui/recipe-book.js`
- Create: `src/ui/input.js`
- Modify: `src/core/game.js`, `src/core/state.js`, `src/main.js`, UI/browser tests.

**Interfaces:**
- `createHud(deps)` returns `{ build, update, showMessage, dispose }`.
- `createInventoryScreen(deps)` returns `{ open, close, render, patch, dispose }`.
- `createRecipeBook(deps)` returns `{ build, open, close, filter }`.
- `createInputSystem(deps)` returns `{ attach, detach, update, setMode }`.
- `core/game.js` coordinates system construction, lifecycle, save/load orchestration and frame scheduling; it does not own detailed UI/event-handler implementations.

- [x] **Step 1: Write failing UI behavior tests.** Verify menu/pause/inventory/book state transitions, keyboard/touch/gamepad bindings, DOM ID preservation, hotbar slot updates, recipe filtering and Escape/pointer-lock behavior.
- [x] **Step 2: Run tests and verify failure before extraction.**

Run: `npx playwright test tests/browser/ui.spec.cjs`  
Expected: FAIL because the UI modules do not exist.

- [x] **Step 3: Extract HUD and hotbar.** Retain exact DOM IDs, classes, status/live-region semantics and existing CSS contract.
- [x] **Step 4: Extract inventory, slot operations and character preview.** Preserve crafting recipe output, shift-click, stack merging and dirty-slot update behavior.
- [x] **Step 5: Extract recipe book/catalogue and input.** Preserve all key mappings, pointer/touch/gamepad controls and modal transitions.
- [x] **Step 6: Remove moved implementations from `core/game.js`.** Keep only factory composition, lifecycle, frame scheduler and runtime state wiring.
- [x] **Step 7: Add a size/ownership architecture assertion.** Ensure `core/game.js` no longer declares moved subsystem implementations and exports only the runtime coordinator; do not enforce arbitrary line-count limits.
- [x] **Step 8: Run focused UI tests.**

Run: `npx playwright test tests/browser/ui.spec.cjs tests/browser/game-smoke.spec.cjs`  
Expected: PASS; all original screens and controls work.

- [x] **Step 9: Run Stage 7 gate.**

Run: `npm run test:all`  
Expected: all tests pass and all world hashes remain unchanged.

- [x] **Step 10: Commit Stage 7.** The UI module extraction and integration are recorded on the refactor branch; the final verified UI slice is commit `7fa5711ecb22b55ab8d0ae53bd9ab0ebd48baac9`.

```bash
git add src tests
git commit -m "refactor: split UI and slim game coordinator"
```


**Verification:** GitHub Actions run `48085559478` passed on `7fa5711ecb22b55ab8d0ae53bd9ab0ebd48baac9`: `npm run test:all` passed all Node syntax/regression/hygiene checks and project architecture audit; Playwright **64/64** passed, including menu/pause, HUD/hotbar, recipe search, inventory gestures, keyboard, touch, gamepad, pointer-lock, journal/trading screens and the unchanged 36-case world-generation baseline.

### Task 10: Stage 8 — Finish documentation, CI and migration cleanup

**Files:**
- Modify: `README.md`
- Modify: `docs/PROJECT_STRUCTURE.md`
- Create: `docs/DEVELOPMENT.md` or `AGENTS.md` (choose one canonical contributor guide; do not duplicate both)
- Modify: `tests/tools/audit-project.cjs`
- Modify: `.github/workflows/ci.yml`
- Modify: `.github/workflows/pages.yml`
- Remove temporary test-only facade from `src/core/game.js` once direct module tests no longer need it; keep the documented startup diagnostics API.
- Modify: Markdown files whose links are affected by documentation grouping, if any.

**Interfaces:**
- `node tests/run-all.cjs` remains the unit/regression entrypoint.
- `npm run test:all` is the canonical local and PR quality gate.
- Pages deployment runs the same test command before uploading static site files.
- Architecture audit checks required module paths, ESM import targets, no missing local links, supported Three.js CDN version, and legacy source-scraping absence.

- [ ] **Step 1: Write failing architecture/docs audit tests.** Check all import paths, required top-level modules, markdown links and HTML local references; verify the documentation describes the actual final tree.
- [ ] **Step 2: Run the audit and verify it fails against old documentation/required paths.**

Run: `node tests/tools/audit-project.cjs`  
Expected: FAIL on stale structure map and missing module path checks.

- [x] **Step 3: Update README and PROJECT_STRUCTURE.** Document native ESM bootstrap, module ownership, test commands, no-build local server, Three.js CDN requirement, and how to add a new gameplay/content system.
- [x] **Step 4: Add one contributor guide.** Document dependency boundaries, save/ID compatibility policy, golden fixture update policy, testing process, and how CI/smoke tests run.
- [x] **Step 5: Update the audit tool.** Validate local HTML references, every static import target, required directory layout, markdown links, version/schema alignment and no regression tests that read/extract `game.js` as text. Remove obsolete expectations for the three classic script paths.
- [x] **Step 6: Update GitHub Pages workflow.** Use Node 20, `npm ci`, install Playwright Chromium with dependencies, run `npm run test:all`, then upload the static root. Keep the existing deploy environment and Pages concurrency controls.
- [x] **Step 7: Remove temporary test hooks.** Replace remaining generation tests with direct imports/exports from final world modules, then remove `KubomirTestAPI` from production runtime. Keep `KubomirStartupAudit.snapshot()` only if documented and useful as supported diagnostics.
- [ ] **Step 8: Run all final checks.**

Run: `npm run test:all && node tests/tools/audit-project.cjs`  
Expected: exit code 0; 36/36 hashes match; browser starts and enters play; all local ESM and Markdown links resolve.

- [ ] **Step 9: Verify no old monolith entrypoints remain.** Confirm `index.html` references the single module entry, no test reads `game.js` as text, old `registries-expansion.js` and `adventure.js` are no longer imported, and save/ID invariants are preserved.
- [ ] **Step 10: Commit Stage 8.**

```bash
git add README.md docs tests src index.html package.json package-lock.json .github/workflows
git commit -m "docs: finalize Kubomir modular architecture"
```

- [ ] **Step 11: Run final review.** Review the whole branch against the spec and all eight stage gates. No subagent review is available in this workspace; record `Final review: self-review (no subagent tool)`. Treat this as weaker than an independent fresh-context review and disclose that in the handoff.
- [ ] **Step 12: Prepare a draft Pull Request; do not merge.** Include stage summaries, all CI run links, the baseline revision/hash fixture, known deferred minors and the self-review disclosure.

## Final acceptance checklist

- [x] Eight numbered stages each ended with a green `npm run test:all` and bootable browser game.
- [x] World-generation fixture contains 36 real SHA-256 references from the original generator revision and all still match.
- [x] No regression test reads or extracts code from `src/core/game.js`.
- [x] Playwright smoke verifies load readiness, nine spawn chunks, center mesh, no WebGL context loss, Play enabled, and transition to `play`.
- [x] Content installer, Adventure facade, save queue, migration maps, numeric IDs and v11 schema are backward compatible.
- [ ] `src/core/game.js` is reduced to a thin runtime coordinator. Current remaining size is about 4,449 lines / 278 local function declarations; tightly coupled quest/world-action/update/render glue remains and is explicitly deferred to further behavior-tested extraction.
- [x] Native ESM imports work on GitHub Pages without a bundler.
- [x] Three.js remains 0.160.0.
- [x] GitHub Actions push/PR CI and Pages PR build/artifact workflow pass; the production deploy job is main-only and was intentionally skipped on this PR.
- [x] A draft PR exists; `main` is not merged or modified automatically.
