'use strict';

const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const checks = [
  ['syntax: state context', '--check', 'src/core/state.js'],
  ['syntax: extension API', '--check', 'src/core/extension-api.js'],
  ['syntax: persistence system', '--check', 'src/core/persistence.js'],
  ['syntax: ESM entrypoint', '--check', 'src/main.js'],
  ['syntax: core registry', '--check', 'src/content/core-registry.js'],
  ['syntax: content catalogue', '--check', 'src/content/catalog.js'],
  ['syntax: content expansion', '--check', 'src/content/expansion/index.js'],
  ['syntax: content migration', '--check', 'src/content/expansion/migrations.js'],
  ['syntax: content codex UI', '--check', 'src/content/expansion/codex-ui.js'],
  ['syntax: Adventure installer', '--check', 'src/systems/adventure/index.js'],
  ['syntax: Adventure equipment', '--check', 'src/systems/adventure/equipment.js'],
  ['syntax: Adventure dungeons', '--check', 'src/systems/adventure/dungeons.js'],
  ['syntax: Adventure archetype data', '--check', 'src/systems/adventure/dungeon-data.js'],
  ['syntax: Adventure events', '--check', 'src/systems/adventure/events.js'],
  ['syntax: Adventure exploration', '--check', 'src/systems/adventure/exploration.js'],
  ['syntax: Adventure persistence', '--check', 'src/systems/adventure/persistence.js'],
  ['syntax: quest progression', '--check', 'src/systems/quests.js'],
  ['syntax: world noise', '--check', 'src/world/noise.js'],
  ['syntax: world chunk store', '--check', 'src/world/chunks.js'],
  ['syntax: world structures', '--check', 'src/world/structures.js'],
  ['syntax: world generation', '--check', 'src/world/generation.js'],
  ['syntax: world fluids', '--check', 'src/world/fluids.js'],
  ['syntax: world module barrel', '--check', 'src/world/index.js'],
  ['syntax: rendering atlas', '--check', 'src/rendering/atlas.js'],
  ['syntax: rendering icons', '--check', 'src/rendering/icons.js'],
  ['syntax: rendering scene and chunk mesher', '--check', 'src/rendering/scene.js'],
  ['syntax: rendering hand', '--check', 'src/rendering/hand.js'],
  ['syntax: rendering block geometry', '--check', 'src/rendering/block-geometry.js'],
  ['syntax: rendering module barrel', '--check', 'src/rendering/index.js'],
  ['syntax: audio system', '--check', 'src/audio/audio.js'],
  ['syntax: UI HUD', '--check', 'src/ui/hud.js'],
  ['syntax: UI inventory screen', '--check', 'src/ui/inventory-screen.js'],
  ['syntax: UI recipe book', '--check', 'src/ui/recipe-book.js'],
  ['syntax: UI input', '--check', 'src/ui/input.js'],
  ['syntax: UI quest journal', '--check', 'src/ui/quest-journal.js'],
  ['syntax: UI trading screen', '--check', 'src/ui/trading-screen.js'],
  ['syntax: UI catalog filter', '--check', 'src/ui/catalog-filter.js'],
  ['syntax: UI module barrel', '--check', 'src/ui/index.js'],
  ['syntax: gameplay player', '--check', 'src/gameplay/player.js'],
  ['syntax: gameplay inventory', '--check', 'src/gameplay/inventory.js'],
  ['syntax: gameplay interactions', '--check', 'src/gameplay/interactions.js'],
  ['syntax: gameplay fishing', '--check', 'src/gameplay/fishing.js'],
  ['syntax: gameplay progression', '--check', 'src/gameplay/progression.js'],
  ['syntax: gameplay module barrel', '--check', 'src/gameplay/index.js'],
  ['syntax: entity mobs', '--check', 'src/entities/mobs.js'],
  ['syntax: entity bosses', '--check', 'src/entities/bosses.js'],
  ['syntax: entity villagers', '--check', 'src/entities/villagers.js'],
  ['syntax: entity projectiles', '--check', 'src/entities/projectiles.js'],
  ['syntax: entity module barrel', '--check', 'src/entities/index.js'],
  ['syntax: core engine', '--check', 'src/core/game.js'],
  ['test hygiene: no core source scraping', 'tests/regression/test-no-source-scraping.cjs'],
  ['regression: content and world generation', 'tests/regression/test-v10-content.cjs'],
  ['runtime: stations, potions and enchantments', 'tests/regression/test-runtime-mechanics.cjs'],
  ['saves: ordered IndexedDB writes and urgent snapshot fallback', 'tests/regression/test-save-queue.cjs'],
  ['dungeons: twelve blueprints and migration', 'tests/regression/test-v11-dungeons.cjs'],
  ['integration: adventure systems', 'tests/regression/test-v9-module.cjs'],
  ['progression: story and village quests', 'tests/regression/test-quest-system.cjs'],
  ['progression: experience, potions and achievements', 'tests/regression/test-progression-system.cjs'],
  ['rendering/audio: ESM module boundaries', 'tests/regression/test-rendering-modules.cjs'],
  ['gameplay/entities: ESM module boundaries', 'tests/regression/test-gameplay-entity-modules.cjs'],
  ['UI: ESM module boundaries', 'tests/regression/test-ui-modules.cjs'],
  ['world: ESM module boundaries', 'tests/regression/test-world-modules.cjs'],
  ['world: fluids, lighting and structure polish', 'tests/regression/test-world-polish.cjs'],
  ['performance: chunk memory and resize guardrails', 'tests/regression/test-performance-guardrails.cjs'],
  ['startup: prepared spawn chunks and WebGL budget', 'tests/regression/test-startup-flow.cjs'],
  ['regression: content registries and saves', 'tests/regression/test-v8-module.cjs'],
  ['regression: End and Aether portals', 'tests/regression/test-end-portal.cjs'],
  ['regression: fishing and End encounters', 'tests/regression/test-end-fishing.cjs'],
  ['project: folder layout and local asset links', 'tests/tools/audit-project.cjs']
];

for (const [label, ...args] of checks) {
  console.log(`\n=== ${label} ===`);
  const result = spawnSync(process.execPath, args, {
    cwd: root,
    stdio: 'inherit',
    encoding: 'utf8'
  });
  if (result.error) {
    console.error(`Failed to start ${label}:`, result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`${label} failed with exit code ${result.status}`);
    process.exit(result.status || 1);
  }
}

console.log('\nAll Kubomir checks passed.');
