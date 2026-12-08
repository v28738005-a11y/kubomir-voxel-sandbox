'use strict';

const assert = require('node:assert/strict');

async function main() {
  const { createCoreRegistry } = await import('../../src/content/core-registry.js');
  const registry = createCoreRegistry();
  assert.strictEqual(registry.NB, 1024);
  assert.strictEqual(registry.ID.AIR, 0);
  assert.strictEqual(registry.ID.GRASS, 1);
  assert.strictEqual(registry.ID.STONE, 3);
  assert.strictEqual(registry.ID.OBSIDIAN, 220);
  assert.strictEqual(registry.ID.BED_FOOT_0, 240);
  assert.strictEqual(registry.ID.BED_HEAD_3, 247);
  assert.strictEqual(registry.IT.BOWL, 700);
  assert.strictEqual(registry.IT.ARM_N, 730);
  assert.strictEqual(registry.T.GRASS_T, 0);

  global.window = {};
  const expansion = await import('../../src/content/expansion/index.js');
  assert.strictEqual(typeof expansion.installContentExpansion, 'function');
  assert.strictEqual(typeof window.KubomirV8.install, 'function');
  assert.strictEqual(window.KubomirV8.install, expansion.installContentExpansion);
  assert.strictEqual(window.KubomirV8.version, '12.5.0');

  const saved = {
    v: 7,
    inv: [{ id: 239, n: 1 }, { id: 254, n: 1 }],
    armor: [{ id: 240, n: 1 }],
    off: { id: 255, n: 1 },
    tiles: [[1, { chest: true, slots: [{ id: 241, n: 1 }] }]],
    drops: [[242, 2]],
    dims: { nether: { tiles: [[2, { in: { id: 243, n: 1 } }]], drops: [[254, 1]] } },
    mods: [[0, 240]]
  };
  const migrated = window.KubomirV8.migrateLegacySave(saved);
  assert.strictEqual(migrated, saved);
  assert.strictEqual(saved.v, 10);
  assert.deepStrictEqual(saved.inv.map(stack => stack.id), [700, 730]);
  assert.strictEqual(saved.armor[0].id, 701);
  assert.strictEqual(saved.off.id, 709);
  assert.strictEqual(saved.tiles[0][1].slots[0].id, 702);
  assert.strictEqual(saved.drops[0][0], 703);
  assert.strictEqual(saved.dims.nether.tiles[0][1].in.id, 704);
  assert.strictEqual(saved.dims.nether.drops[0][0], 730);
  assert.deepStrictEqual(saved.mods, [[0, 240]], 'migration must not rewrite placed block IDs');

  const schema8 = { v: 8, inv: [{ id: 239, n: 1 }, { id: 256, n: 1 }] };
  window.KubomirV8.migrateLegacySave(schema8);
  assert.deepStrictEqual(schema8.inv.map(stack => stack.id), [239, 710], 'schema 8 keeps ambiguous 239-series ids intact');
  const schema9 = { v: 9, inv: [{ id: 284, n: 1 }] };
  window.KubomirV8.migrateLegacySave(schema9);
  assert.strictEqual(schema9.inv[0].id, 700);
  const current = { v: 11, inv: [{ id: 284, n: 1 }] };
  window.KubomirV8.migrateLegacySave(current);
  assert.strictEqual(current.inv[0].id, 284, 'schema 11 data must not be remapped');

  console.log('Core registry IDs and V8 migration module checks passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
