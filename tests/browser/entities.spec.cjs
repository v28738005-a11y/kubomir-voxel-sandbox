'use strict';

const { test, expect } = require('@playwright/test');

test('entity modules expose explicit mob, boss, villager and projectile factories', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const [mobs, bosses, villagers, projectiles] = await Promise.all([
      import(new URL('./src/entities/mobs.js', location.href).href),
      import(new URL('./src/entities/bosses.js', location.href).href),
      import(new URL('./src/entities/villagers.js', location.href).href),
      import(new URL('./src/entities/projectiles.js', location.href).href)
    ]);
    return {
      mobs: typeof mobs.createMobSystem,
      bosses: typeof bosses.createBossSystem,
      villagers: typeof villagers.createVillagerSystem,
      projectiles: typeof projectiles.createProjectileSystem
    };
  });
  expect(result).toEqual({
    mobs:'function',
    bosses:'function',
    villagers:'function',
    projectiles:'function'
  });
});

test('projectile cleanup removes its mesh and disposes every owned geometry/material', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { createProjectileSystem } = await import(new URL('./src/entities/projectiles.js', location.href).href);
    let removed = 0, geometries = 0, materials = 0;
    const scene = { remove() { removed++; } };
    const projectile = {
      mesh: {
        geometry: { dispose() { geometries++; } },
        material: [{dispose() { materials++; }},{dispose() { materials++; }}]
      }
    };
    const system = createProjectileSystem({scene});
    system.disposeProjectile(projectile);
    return {
      removed,geometries,materials,
      mesh:projectile.mesh || null
    };
  });
  expect(result).toEqual({removed:1,geometries:1,materials:2,mesh:null});
});

test('registered mob and boss types remain available in all world runtimes', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.KubomirTestAPI?.entities);
  const report = await page.evaluate(() => window.KubomirTestAPI.entities.snapshot());
  expect(report.mobs).toContain('enderman');
  expect(report.mobs).toContain('end_dragon');
  expect(report.mobs).toContain('aether_queen');
  expect(report.bosses).toContain('end_dragon');
  expect(report.bosses).toContain('aether_queen');
  expect(report.models).toContain('end_dragon');
  expect(report.models).toContain('aether_queen');
});
