'use strict';

const assert = require('node:assert/strict');

async function main() {
  const world = await import('../../src/world/index.js');
  for (const name of [
    'makeNoise', 'hash2', 'chunkKey', 'createWorldClass',
    'createWorldChunkMethods', 'createWorldStructureMethods', 'createFluidSystem'
  ]) {
    assert.strictEqual(typeof world[name], 'function', name + ' must be exported');
  }

  const noiseA = world.makeNoise(123456);
  const noiseB = world.makeNoise(123456);
  assert.strictEqual(noiseA.n2(12.5, -4.25), noiseB.n2(12.5, -4.25));
  assert.strictEqual(world.hash2(-41, 29, 20261206), world.hash2(-41, 29, 20261206));
  assert.strictEqual(world.chunkKey(0, 0), (4096 * 8192) + 4096);

  const WATER = 9;
  const LIQ = [];
  LIQ[WATER] = 1;
  const blocks = new Map([
    ['0,10,0', WATER], ['1,10,0', WATER], ['1,11,0', WATER], ['4,10,0', WATER]
  ]);
  const fixture = {
    flows: new Map(),
    get(x, y, z) { return blocks.get(x + ',' + y + ',' + z) || 0; },
    loaded() { return true; }
  };
  const fluids = world.createFluidSystem({
    ID: { WATER, LAVA:33, AIR:0, COBBLE:4, OBSIDIAN:220 },
    LIQ, defs:[], H:192, getWorld:() => fixture
  });
  fluids.registerFluid(0,10,0,WATER,0,'pool-a');
  fluids.registerFluid(1,10,0,WATER,1,'pool-a');
  fluids.registerFluid(1,11,0,WATER,1,'pool-a');
  fluids.registerFluid(4,10,0,WATER,0,'pool-b');
  const pool = fluids.collectFluidPool(fixture,0,10,0,WATER,20);
  assert.strictEqual(pool.pool,'pool-a');
  assert.deepStrictEqual(pool.cells,[[0,10,0],[1,10,0],[1,11,0]]);

  console.log('World ESM boundaries, deterministic noise and fluid factory checks passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
