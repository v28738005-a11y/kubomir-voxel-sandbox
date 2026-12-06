'use strict';

const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const checks = [
  ['syntax: state context', '--check', 'src/core/state.js'],
  ['syntax: extension API', '--check', 'src/core/extension-api.js'],
  ['syntax: ESM entrypoint', '--check', 'src/main.js'],
  ['syntax: content registries', '--check', 'src/content/registries-expansion.js'],
  ['syntax: adventure systems', '--check', 'src/systems/adventure.js'],
  ['syntax: core engine', '--check', 'src/core/game.js'],
  ['test hygiene: no core source scraping', 'tests/regression/test-no-source-scraping.cjs'],
  ['regression: content and world generation', 'tests/regression/test-v10-content.cjs'],
  ['runtime: stations, potions and enchantments', 'tests/regression/test-runtime-mechanics.cjs'],
  ['saves: ordered IndexedDB writes and urgent snapshot fallback', 'tests/regression/test-save-queue.cjs'],
  ['dungeons: twelve blueprints and migration', 'tests/regression/test-v11-dungeons.cjs'],
  ['integration: adventure systems', 'tests/regression/test-v9-module.cjs'],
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
