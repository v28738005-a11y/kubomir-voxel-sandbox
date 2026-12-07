'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');

const FIXTURE_PATH = path.resolve(__dirname, '../fixtures/world-generation.v12.5.0.json');
const SOURCE_COMMIT = 'e47b07e6ae999c20a282a240c1d8094ff7fcf4cb';
const SEEDS = [1, 123456789, 20261206];
const DIMENSIONS = ['overworld', 'nether', 'end', 'aether'];
const CHUNK_COORDINATES = [[0, 0], [12, -7], [-41, 29]];

function caseKey(record) {
  return `${record.seed}:${record.dimension}:${record.cx}:${record.cz}`;
}

test('world generation remains byte-for-byte stable across seeds, dimensions and chunk coordinates', async ({ page }) => {
  test.setTimeout(180_000);
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    return typeof window.KubomirTestAPI?.generateChunkSnapshot === 'function';
  }, null, { timeout: 15_000 });

  const fixtureExists = fs.existsSync(FIXTURE_PATH);
  const fixture = fixtureExists
    ? JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'))
    : null;
  let expected = new Map();

  if (fixture) {
    expect(fixture.gameVersion).toBe('12.5.0');
    expect(fixture.saveSchema).toBe(11);
    expect(fixture.algorithm).toBe('sha256-json-v1');
    expect(fixture.sourceCommit).toBe(SOURCE_COMMIT);
    expect(fixture.cases).toHaveLength(SEEDS.length * DIMENSIONS.length * CHUNK_COORDINATES.length);
    expected = new Map(fixture.cases.map(record => [caseKey(record), record.sha256]));
  }

  const generatedCases = [];
  for (const seed of SEEDS) {
    for (const dimension of DIMENSIONS) {
      for (const [cx, cz] of CHUNK_COORDINATES) {
        const snapshot = await page.evaluate(
          input => window.KubomirTestAPI.generateChunkSnapshot(
            input.seed,
            input.dimension,
            input.cx,
            input.cz
          ),
          { seed, dimension, cx, cz }
        );
        const actualHash = crypto
          .createHash('sha256')
          .update(JSON.stringify(snapshot))
          .digest('hex');
        const record = { seed, dimension, cx, cz, sha256: actualHash };
        generatedCases.push(record);
        if (fixture) {
          const key = caseKey(record);
          expect(expected.has(key), `baseline fixture is missing ${key}`).toBe(true);
          expect(actualHash, `world-generation hash changed for ${key}`).toBe(expected.get(key));
        }
      }
    }
  }

  if (!fixture) {
    const baseline = {
      gameVersion: '12.5.0',
      saveSchema: 11,
      algorithm: 'sha256-json-v1',
      sourceCommit: SOURCE_COMMIT,
      cases: generatedCases
    };
    console.log('WORLD_GENERATION_BASELINE_JSON_BEGIN');
    console.log(JSON.stringify(baseline, null, 2));
    console.log('WORLD_GENERATION_BASELINE_JSON_END');
  }

  expect(fixture, 'baseline fixture must be captured from the unchanged v12.5.0 generator; JSON output above contains actual values').not.toBeNull();
  expect(generatedCases).toHaveLength(36);
  expect(pageErrors).toEqual([]);
});


test('world feature modules are importable and seeded chunk snapshots are order-independent', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof window.KubomirTestAPI?.generateChunkSnapshot === 'function');

  const modules = await page.evaluate(async () => {
    const world = await import(new URL('./src/world/index.js', location.href).href);
    const noise = world.makeNoise(918273);
    return {
      makeNoise: typeof world.makeNoise,
      hash2: typeof world.hash2,
      createWorldClass: typeof world.createWorldClass,
      createWorldChunkMethods: typeof world.createWorldChunkMethods,
      createWorldStructureMethods: typeof world.createWorldStructureMethods,
      createFluidSystem: typeof world.createFluidSystem,
      chunkKey: world.chunkKey(0, 0),
      noiseSample: noise.n2(12.5, -4.25),
      hashSample: world.hash2(-41, 29, 20261206)
    };
  });
  expect(modules.makeNoise).toBe('function');
  expect(modules.hash2).toBe('function');
  expect(modules.createWorldClass).toBe('function');
  expect(modules.createWorldChunkMethods).toBe('function');
  expect(modules.createWorldStructureMethods).toBe('function');
  expect(modules.createFluidSystem).toBe('function');
  expect(modules.chunkKey).toBe((4096 * 8192) + 4096);
  expect(Number.isFinite(modules.noiseSample)).toBe(true);
  expect(Number.isFinite(modules.hashSample)).toBe(true);

  const descriptors = await page.evaluate(() => window.KubomirTestAPI.worldMethodDescriptors());
  expect(descriptors).not.toBeNull();
  expect(descriptors).toHaveLength(9);
  expect(descriptors.every(method => method.exists && method.enumerable === false)).toBe(true);


  const inputs = [
    { seed:20261206, dimension:'overworld', cx:0, cz:0 },
    { seed:123456789, dimension:'nether', cx:12, cz:-7 },
    { seed:1, dimension:'aether', cx:-41, cz:29 }
  ];
  const generate = input => page.evaluate(
    value => window.KubomirTestAPI.generateChunkSnapshot(value.seed, value.dimension, value.cx, value.cz),
    input
  );
  const firstPass = [];
  for (const input of inputs) firstPass.push(await generate(input));
  const secondPass = [];
  for (const input of [...inputs].reverse()) secondPass.push(await generate(input));
  expect(secondPass.reverse()).toEqual(firstPass);
  expect(await generate(inputs[0])).toEqual(firstPass[0]);
});
