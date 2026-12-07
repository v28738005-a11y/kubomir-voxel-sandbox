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


test('mob, boss and villager factories route spawn, update, trade and removal through injected services', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const [mobModule,bossModule,villagerModule]=await Promise.all([
      import(new URL('./src/entities/mobs.js',location.href).href),
      import(new URL('./src/entities/bosses.js',location.href).href),
      import(new URL('./src/entities/villagers.js',location.href).href)
    ]);
    const mobs=[];
    const mobSystem=mobModule.createMobSystem({
      mobs,definitions:{zombie:{hostile:true},end_dragon:{boss:true}},
      spawnMob:(type,x,y,z)=>({type,x,y,z}),removeMob(){},
      updateMobs(){},getPlayer:()=>({x:0,y:0,z:0}),getWorld:()=>({})
    });
    const zombie=mobSystem.spawn('zombie',1,2,3);
    const nearest=mobSystem.nearest(0,0,0);
    const bosses=bossModule.createBossSystem({
      mobs,definitions:{end_dragon:{boss:true}},
      updateBossZones(){},updateBoss(){},getDimension:()=>'end'
    });
    let trades=0;
    const villagers=[];
    const villagerSystem=villagerModule.createVillagerSystem({
      villagers,spawnVillager:(key,x,y,z,job)=>{
        const value={key,x,y,z,job};villagers.push(value);return value;
      },
      removeVillager(){},updateVillagers(){},syncVillagers(){},
      openTrade(){trades++;},getDimension:()=>'overworld'
    });
    const villager=villagerSystem.spawn('v:0',4,5,6,'merchant');
    const trade=villagerSystem.trade(villager);
    const bossSnapshot=bosses.snapshot();
    const mobSnapshot=mobSystem.snapshot();
    mobSystem.remove(zombie);
    villagerSystem.remove(villager);
    return {
      nearest:nearest&&nearest.mob===zombie,
      mobSnapshot,bossSnapshot,trade,trades,
      mobCount:mobSystem.count(),
      villagers:villagerSystem.list().length
    };
  });
  expect(result.nearest).toBe(true);
  expect(result.mobSnapshot.byType.zombie).toBe(1);
  expect(result.bossSnapshot).toEqual({dimension:'end',active:0,types:[]});
  expect(result.trade).toBe(true);
  expect(result.trades).toBe(1);
  expect(result.mobCount).toBe(0);
  expect(result.villagers).toBe(0);
});
