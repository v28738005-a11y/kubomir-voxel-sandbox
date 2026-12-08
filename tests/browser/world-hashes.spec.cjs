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

  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.KubomirStartupAudit?.snapshot?.().ready === true && !!window.KubomirCoreState?.world?.instance, null, { timeout: 90_000 });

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
        const snapshot = await page.evaluate(input => {
          const activeWorld=window.KubomirCoreState.world.instance;
          const world=new activeWorld.constructor(input.seed,input.dimension);
          const chunk=world.genChunk(input.cx,input.cz);
          const entriesForChunk=map=>Array.from(map.entries())
            .filter(([key])=>{
              const parts=String(key).split(',');
              if(parts.length<3)return false;
              const x=Number(parts[0]),z=Number(parts[2]);
              return Number.isInteger(x)&&Number.isInteger(z)&&
                (x>>4)===input.cx&&(z>>4)===input.cz;
            })
            .sort(([a],[b])=>String(a).localeCompare(String(b)))
            .map(([key,value])=>[String(key),value]);
          const jsonSafe=value=>JSON.parse(JSON.stringify(value));
          return {
            seed:world.seed,dimension:world.dimension,cx:input.cx,cz:input.cz,
            blocks:Array.from(chunk.d),top:Array.from(chunk.top),
            lights:chunk.lights.map(light=>light.slice()),
            tiles:jsonSafe(entriesForChunk(world.tiles)),
            crops:jsonSafe(entriesForChunk(world.crops)),
            flows:jsonSafe(entriesForChunk(world.flows))
          };
        },{seed,dimension,cx,cz});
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
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.KubomirStartupAudit?.snapshot?.().ready === true && !!window.KubomirCoreState?.world?.instance, null, { timeout: 90_000 });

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

  const descriptors = await page.evaluate(() => {
    const prototype=window.KubomirCoreState.world.instance.constructor.prototype;
    return ['genChunk','get','loaded','mark','setBlock','raycast','villagePlan','minePlan','paintStructures']
      .map(name=>{
        const descriptor=Object.getOwnPropertyDescriptor(prototype,name);
        return {name,exists:!!descriptor,enumerable:descriptor?descriptor.enumerable:null};
      });
  });
  expect(descriptors).not.toBeNull();
  expect(descriptors).toHaveLength(9);
  expect(descriptors.every(method => method.exists && method.enumerable === false)).toBe(true);


  const inputs = [
    { seed:20261206, dimension:'overworld', cx:0, cz:0 },
    { seed:123456789, dimension:'nether', cx:12, cz:-7 },
    { seed:1, dimension:'aether', cx:-41, cz:29 }
  ];
  const generate = input => page.evaluate(value => {
    const activeWorld=window.KubomirCoreState.world.instance;
    const world=new activeWorld.constructor(value.seed,value.dimension);
    const chunk=world.genChunk(value.cx,value.cz);
    const entriesForChunk=map=>Array.from(map.entries())
      .filter(([key])=>{
        const parts=String(key).split(',');
        if(parts.length<3)return false;
        const x=Number(parts[0]),z=Number(parts[2]);
        return Number.isInteger(x)&&Number.isInteger(z)&&
          (x>>4)===value.cx&&(z>>4)===value.cz;
      })
      .sort(([a],[b])=>String(a).localeCompare(String(b)))
      .map(([key,item])=>[String(key),item]);
    const jsonSafe=item=>JSON.parse(JSON.stringify(item));
    return {
      seed:world.seed,dimension:world.dimension,cx:value.cx,cz:value.cz,
      blocks:Array.from(chunk.d),top:Array.from(chunk.top),
      lights:chunk.lights.map(light=>light.slice()),
      tiles:jsonSafe(entriesForChunk(world.tiles)),
      crops:jsonSafe(entriesForChunk(world.crops)),
      flows:jsonSafe(entriesForChunk(world.flows))
    };
  },input);
  const firstPass = [];
  for (const input of inputs) firstPass.push(await generate(input));
  const secondPass = [];
  for (const input of [...inputs].reverse()) secondPass.push(await generate(input));
  expect(secondPass.reverse()).toEqual(firstPass);
  expect(await generate(inputs[0])).toEqual(firstPass[0]);
});
