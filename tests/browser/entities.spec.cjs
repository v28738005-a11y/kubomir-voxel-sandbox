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

test('boss system schedules one encounter per uncompleted site and respects dimension gates', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const report=await page.evaluate(async () => {
    const {createBossSystem}=await import(new URL('./src/entities/bosses.js',location.href).href);
    const mobs=[];
    const sites=[{key:'dragon-1',x:10,y:65,z:5}];
    const world={_bossSites:sites};
    const player={x:10,y:65,z:5};
    let dimension='end',spawned=[];
    const system=createBossSystem({
      mobs,definitions:{end_dragon:{boss:true},aether_queen:{boss:true}},
      updateBossZones(){},updateBoss(){},
      spawnDragon:site=>{spawned.push(site.key);mobs.push({type:'end_dragon',x:site.x,y:site.y,z:site.z});},
      getWorld:()=>world,getPlayer:()=>player,getDimension:()=>dimension,
      isDead:()=>false,isSurvival:()=>true,isDefeated:()=>false
    });
    system.update(.016);
    system.update(.016);
    const afterFirstDimension=spawned.slice();
    mobs.length=0;dimension='overworld';system.update(.016);
    return {afterFirstDimension,afterOverworld:spawned.slice(),snapshot:system.snapshot()};
  });
  expect(report.afterFirstDimension).toEqual(['dragon-1']);
  expect(report.afterOverworld).toEqual(['dragon-1']);
  expect(report.snapshot).toEqual({dimension:'overworld',active:0,types:[]});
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
      villagers,spawnVillager:(key,x,y,z,job)=>({key,x,y,z,job}),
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


test('projectile factory advances arrows, resolves pearl landings and cleans expired meshes', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createProjectileSystem}=await import(new URL('./src/entities/projectiles.js',location.href).href);
    const arrows=[];
    let removed=0,landed=0,damage=0,geometryDisposed=0,materialDisposed=0;
    let water=true;
    const world={get:()=>water?4:0};
    const mob={x:.2,y:0,z:0,hw:.3,h:1};
    const mesh=()=>{
      const point={set(x,y,z){this.value=[x,y,z];}};
      return {
        position:point,
        geometry:{dispose(){geometryDisposed++;}},
        material:{dispose(){materialDisposed++;}},
        lookAt(){},
        traverse(fn){fn(this);}
      };
    };
    const pearl={enderPearl:true,x:0,y:2,z:0,vx:0,vy:0,vz:0,age:0,m:mesh()};
    arrows.push(pearl);
    const system=createProjectileSystem({
      scene:{remove(){removed++;}},arrows,getWorld:()=>world,getPlayer:()=>({x:100,y:0,z:0,effects:{}}),
      getMobList:()=>[mob],
      IDs:{WATER:4,LAVA:5},SOLID:[],LIQ:[],
      landEnderPearl(){landed++;},
      applyPlayerArrowMobHit(){damage++;return true;},
      solidAtPoint:()=>false
    });
    system.updateArrows(.1);
    const afterPearl={arrows:arrows.length,landed,owned:system.diagnostics().owned};
    water=false;
    const ownArrow={own:true,x:0,y:.5,z:0,vx:1,vy:0,vz:0,age:0,stuck:0,dmg:4,m:mesh()};
    arrows.push(ownArrow);
    // Air for the travel check; the test mob is placed on the arrow path.
    system.updateArrows(.1);
    return {
      afterPearl,arrows:arrows.length,landed,removed,
      geometryDisposed,materialDisposed,
      diagnostics:system.diagnostics(),damage,mob
    };
  });
  expect(result.afterPearl).toEqual({arrows:0,landed:1,owned:0});
  expect(result.arrows).toBe(0);
  expect(result.landed).toBe(1);
  expect(result.removed).toBe(2);
  expect(result.geometryDisposed).toBe(2);
  expect(result.materialDisposed).toBe(2);
  expect(result.diagnostics.owned).toBe(0);
  expect(result.damage).toBe(1);
});

test('projectile factory owns TNT fuse, gravity, visual updates and explosion cleanup', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createProjectileSystem}=await import(new URL('./src/entities/projectiles.js',location.href).href);
    const arrows=[],tnts=[];
    let blockRemoved=null,explosion=null,visuals=null,added=0,removed=0,primeSound=0;
    const sharedGeometry={dispose(){throw new Error('shared TNT geometry disposed');}};
    const sharedMaterial={dispose(){throw new Error('shared TNT material disposed');}};
    const mesh=()=>{
      const position={set(x,y,z){this.value=[x,y,z];}};
      const scale={setScalar(value){this.value=value;}};
      return {position,scale,geometry:sharedGeometry,material:sharedMaterial};
    };
    const system=createProjectileSystem({
      scene:{add(){added++;},remove(){removed++;}},
      arrows,tnts,getWorld:()=>({setBlock(x,y,z,id){blockRemoved={x,y,z,id};}}),
      IDs:{AIR:0},sharedGeometry:[sharedGeometry],sharedMaterials:[sharedMaterial],
      createTntMesh:mesh,isSolidAt:()=>false,
      setTntVisual:(entity,blink,value)=>{visuals={blink,value};},
      explode:(x,y,z,radius)=>{explosion={x,y,z,radius};},
      onTntPrime:()=>primeSound++
    });
    const entity=system.primeTnt(3,4,5,.05);
    const afterPrime={count:tnts.length,tracked:system.diagnostics().owned,blockRemoved};
    system.updateTnt(.1);
    return {
      afterPrime,entityCleared:entity.m===null,
      tntCount:tnts.length,diagnostics:system.diagnostics(),
      explosion,visuals,added,removed,primeSound
    };
  });
  expect(result.afterPrime).toEqual({count:1,tracked:1,blockRemoved:{x:3,y:4,z:5,id:0}});
  expect(result.entityCleared).toBe(true);
  expect(result.tntCount).toBe(0);
  expect(result.diagnostics).toMatchObject({owned:0,tnts:0});
  expect(result.explosion).toEqual({x:3.5,y:4.26,z:5.5,radius:4});
  expect(result.visuals).toEqual({blink:false,value:1.189});
  expect(result.added).toBe(1);
  expect(result.removed).toBe(1);
  expect(result.primeSound).toBe(1);
});

test('projectile disposeAll clears tracked arrows and TNT together', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createProjectileSystem}=await import(new URL('./src/entities/projectiles.js',location.href).href);
    const removed=[];
    const system=createProjectileSystem({scene:{remove(mesh){removed.push(mesh.id);}}});
    const arrow={m:{id:'arrow'}},tnt={m:{id:'tnt'}};
    system.track(arrow);
    system.track(tnt);
    const disposed=system.disposeAll();
    return {
      disposed,removed,arrow:arrow.m,tnt:tnt.m,
      diagnostics:system.diagnostics()
    };
  });
  expect(result.disposed).toBe(2);
  expect(result.removed).toEqual(['arrow','tnt']);
  expect(result.arrow).toBe(null);
  expect(result.tnt).toBe(null);
  expect(result.diagnostics.owned).toBe(0);
});
