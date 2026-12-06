'use strict';

const { test, expect } = require('@playwright/test');

async function loadApi(page) {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.KubomirTestAPI?.fluids);
  return page.evaluate(() => window.KubomirTestAPI.registries.snapshot());
}

test('fluid collection follows one connected pool and respects independent sources and safety cap', async ({ page }) => {
  const registry = await loadApi(page);
  const water = registry.ids.WATER;
  const input = {
    x:0,y:10,z:0,liquid:water,maxCells:20,
    blocks:[
      [0,10,0,water],[1,10,0,water],[1,11,0,water],[2,10,0,water],
      [10,10,0,water]
    ],
    flows:[
      ['0,10,0',{b:water,source:true,pool:'pool-a'}],
      ['1,10,0',{b:water,pool:'pool-a'}],
      ['1,11,0',{b:water}],
      ['2,10,0',{b:water,source:true,pool:'pool-b'}],
      ['10,10,0',{b:water,source:true,pool:'pool-c'}]
    ]
  };
  const collected = await page.evaluate(value => window.KubomirTestAPI.fluids.collectPool(value),input);
  expect(collected.pool).toBe('pool-a');
  expect(collected.cells).toHaveLength(3);
  expect(collected.cells).toContainEqual([0,10,0]);
  expect(collected.cells).toContainEqual([1,10,0]);
  expect(collected.cells).toContainEqual([1,11,0]);
  expect(collected.cells).not.toContainEqual([2,10,0]);
  expect(collected.cells).not.toContainEqual([10,10,0]);

  const limited = await page.evaluate(value => window.KubomirTestAPI.fluids.collectPool(value),{...input,maxCells:2});
  expect(limited.cells).toHaveLength(2);
});

test('four bed orientations place paired blocks and breaking one half clears respawn anchor', async ({ page }) => {
  const registry = await loadApi(page);
  for (let direction=0;direction<4;direction++) {
    const result = await page.evaluate(direction => window.KubomirTestAPI.beds.place({direction}),direction);
    expect(result.placed).toBe(true);
    expect(result.foot).toBe(registry.ids.BED_FOOT_0+direction);
    expect(result.head).toBe(registry.ids.BED_HEAD_0+direction);
    expect(result.spawnCleared).toBe(true);
    const blocks = new Map(result.blocks);
    const mate = direction===0?'20,6,19':direction===1?'21,6,20':direction===2?'20,6,21':'19,6,20';
    expect(blocks.get(mate)).toBe(registry.ids.AIR);
  }
});

test('beds reject liquid cells and missing solid support without partial placement', async ({ page }) => {
  const registry = await loadApi(page);
  const blocked = await page.evaluate(({water}) => window.KubomirTestAPI.beds.place({
    direction:0,extraBlocks:[[20,6,19,water]]
  }),{water:registry.ids.WATER});
  expect(blocked.placed).toBe(false);
  expect(blocked.foot).toBe(registry.ids.AIR);

  const unsupported = await page.evaluate(({air}) => window.KubomirTestAPI.beds.place({
    direction:0,floorId:air
  }),{air:registry.ids.AIR});
  expect(unsupported.placed).toBe(false);
  expect(unsupported.foot).toBe(registry.ids.AIR);
});

test('device-aware renderer limits and WebGL configuration match the startup budget', async ({ page }) => {
  await loadApi(page);
  await page.waitForFunction(() => window.KubomirStartupAudit.snapshot().chunks > 0);
  const snapshot = await page.evaluate(() => window.KubomirTestAPI.performance.snapshot());
  const expectedDistance = snapshot.deviceMemory<=2?4:snapshot.deviceMemory<=4?6:8;
  const expectedRatio = snapshot.deviceMemory<=2?1:snapshot.deviceMemory<=4?1.1:1.25;
  expect(snapshot.maxRenderDistance).toBe(expectedDistance);
  expect(snapshot.maxDevicePixelRatio).toBe(expectedRatio);
  expect(snapshot.renderDistance).toBeLessThanOrEqual(snapshot.maxRenderDistance);
  expect(snapshot.contextAttributes.antialias).toBe(false);
});

test('low, medium and high memory environments select bounded render budgets', async ({ browser }) => {
  for (const fixture of [
    {memory:1,distance:4,ratio:1},
    {memory:4,distance:6,ratio:1.1},
    {memory:8,distance:8,ratio:1.25}
  ]) {
    const context = await browser.newContext();
    try {
      await context.addInitScript(memory => {
        Object.defineProperty(navigator,'deviceMemory',{value:memory,configurable:true});
      },fixture.memory);
      const page = await context.newPage();
      await page.goto('/?test-api=1',{waitUntil:'domcontentloaded'});
      await page.waitForFunction(() => !!window.KubomirTestAPI?.performance);
      const snapshot = await page.evaluate(() => window.KubomirTestAPI.performance.snapshot());
      expect(snapshot.deviceMemory).toBe(fixture.memory);
      expect(snapshot.maxRenderDistance).toBe(fixture.distance);
      expect(snapshot.maxDevicePixelRatio).toBe(fixture.ratio);
    } finally {
      await context.close();
    }
  }
});
