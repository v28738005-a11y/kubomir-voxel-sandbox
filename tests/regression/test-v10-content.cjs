'use strict';

const assert = require('node:assert/strict');

async function main() {
  global.window = {};
  const expansion = await import('../../src/content/expansion/index.js');
  const migrations = await import('../../src/content/expansion/migrations.js');
  const codex = await import('../../src/content/expansion/codex-ui.js');
  const catalog = await import('../../src/content/catalog.js');

  assert.strictEqual(typeof expansion.installContentExpansion, 'function');
  assert.strictEqual(typeof migrations.installContentMigrations, 'function');
  assert.strictEqual(typeof codex.addCodexUI, 'function');
  assert.strictEqual(typeof codex.appendBookSection, 'function');
  assert.strictEqual(catalog.VERSION, '12.5.0');
  assert.strictEqual(catalog.ENCHANTMENTS.length, 32);
  assert.strictEqual(catalog.POTION_NAMES.length, 28);
  assert.strictEqual(catalog.DIMENSIONS.length, 4);
  assert.strictEqual(catalog.FOOD_NAMES.length, 40);
  assert.strictEqual(catalog.MATERIAL_NAMES.length, 40);

  assert.strictEqual(window.KubomirV8.install, expansion.installContentExpansion);
  assert.strictEqual(typeof window.KubomirV8.migrateLegacySave, 'function');
  assert.strictEqual(window.KubomirV8.content, undefined, 'content descriptors are only produced by installing against a live core API');

  console.log('Content catalogue, expansion installer and migration/UI boundaries passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
