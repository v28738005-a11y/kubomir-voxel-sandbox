'use strict';

const { test, expect } = require('@playwright/test');

async function loadApi(page) {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.KubomirTestAPI?.portals);
  return page.evaluate(() => window.KubomirTestAPI.registries.snapshot());
}

function frameRing(center, u, v) {
  const ring = [];
  for (let b=-2;b<=2;b++) for (let a=-2;a<=2;a++) {
    if ((Math.abs(a)===2 || Math.abs(b)===2) && !(Math.abs(a)===2 && Math.abs(b)===2)) {
      ring.push([
        center[0]+a*u[0]+b*v[0],
        center[1]+a*u[1]+b*v[1],
        center[2]+a*u[2]+b*v[2]
      ]);
    }
  }
  return ring;
}

test('End and Aether frame detection supports every perimeter position and plane', async ({ page }) => {
  const registry = await loadApi(page);
  const center = [40,50,60];
  const planes = [
    [[1,0,0],[0,1,0]],
    [[1,0,0],[0,0,1]],
    [[0,1,0],[0,0,1]]
  ];

  for (const [u,v] of planes) {
    const ring = frameRing(center,u,v);
    expect(ring).toHaveLength(12);
    for (const point of ring) {
      const candidates = await page.evaluate(
        p => window.KubomirTestAPI.portals.candidateCenters(...p), point
      );
      expect(candidates.some(c =>
        c.cx===center[0] && c.cy===center[1] && c.cz===center[2] &&
        c.u.join(',')===u.join(',') && c.v.join(',')===v.join(',')
      )).toBe(true);
    }

    for (const type of ['end','aether']) {
      const results = [];
      for (const point of ring) {
        results.push(await page.evaluate(
          input => window.KubomirTestAPI.portals.activateFrame(input),
          {type,ring,activate:point}
        ));
      }
      for (const result of results) {
        expect(result.result).toBe(true);
        expect(result.portalCount).toBe(9);
        expect(result.portalAwaitExit).toBe(false);
        expect(result.portalTimer).toBe(0);
      }
    }
  }

  expect(registry.ids.END_PORTAL_FRAME_BLOCK).toBeTruthy();
  expect(registry.ids.AETHER_PORTAL_STONE).toBeTruthy();
});

test('portal trigger dwell time is dimension-aware', async ({ page }) => {
  const registry = await loadApi(page);
  const delays = await page.evaluate(ids => ({
    nether:window.KubomirTestAPI.portals.entryDelay(ids.NETHER_PORTAL),
    end:window.KubomirTestAPI.portals.entryDelay(ids.END_PORTAL_TILE),
    aether:window.KubomirTestAPI.portals.entryDelay(ids.AETHER_PORTAL_TILE)
  }), registry.ids);
  expect(delays.nether).toBe(1.4);
  expect(delays.end).toBe(.08);
  expect(delays.aether).toBe(.08);
});


test('Nether portal activation detects a complete rectangular obsidian frame', async ({ page }) => {
  await loadApi(page);
  const result = await page.evaluate(() => {
    const ids=window.KubomirTestAPI.registries.snapshot().ids;
    const blocks=[];
    const z=0;
    for(let y=0;y<=4;y++){
      blocks.push([0,y,z,ids.OBSIDIAN],[3,y,z,ids.OBSIDIAN]);
    }
    for(let x=1;x<=2;x++){
      blocks.push([x,0,z,ids.OBSIDIAN],[x,4,z,ids.OBSIDIAN]);
    }
    return window.KubomirTestAPI.portals.activateNetherPortal({
      x:0,y:2,z,blocks
    });
  });
  expect(result.result).toBe(true);
  expect(result.portalCount).toBe(6);
  for (const [key,id] of result.blocks) {
    if (key === '1,1,0' || key === '1,2,0' || key === '1,3,0' ||
        key === '2,1,0' || key === '2,2,0' || key === '2,3,0') {
      expect(id).toBeTruthy();
    }
  }
});
