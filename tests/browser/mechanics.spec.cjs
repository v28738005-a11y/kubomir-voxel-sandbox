'use strict';

const { test, expect } = require('@playwright/test');

async function loadRuntime(page) {
  await page.goto('/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.KubomirStartupAudit?.snapshot?.().ready === true);
  return page.evaluate(() => ({
    ids:window.KubomirCoreState.registries.ids,
    blockCount:Object.keys(window.KubomirCoreState.registries.blocks||{}).length,
    entityCatalog:window.KubomirStartupAudit.snapshot().entityCatalog
  }));
}

test('Enderman gaze checks camera direction and opaque obstruction through the mob visibility helper', async ({ page }) => {
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const results=await page.evaluate(async () => {
    const {isTargetVisible}=await import(new URL('./src/entities/index.js',location.href).href);
    const origin={x:0,y:0,z:0},target={x:0,y:0,z:-5};
    const forward={x:0,y:0,z:-1},away={x:1,y:0,z:0};
    return {
      visible:isTargetVisible({origin,target,direction:forward,raycast:()=>null}),
      away:isTargetVisible({origin,target,direction:away,raycast:()=>null}),
      blocked:isTargetVisible({origin,target,direction:forward,raycast:()=>({t:4})})
    };
  });
  expect(results.visible).toBe(true);
  expect(results.away).toBe(false);
  expect(results.blocked).toBe(false);
});
test('End Dragon and Aether Queen remain registered in the runtime entity catalog', async ({ page }) => {
  const diagnostics=await loadRuntime(page);
  expect(diagnostics.entityCatalog.mobs).toContain('enderman');
  expect(diagnostics.entityCatalog.mobs).toContain('end_dragon');
  expect(diagnostics.entityCatalog.mobs).toContain('aether_queen');
  expect(diagnostics.entityCatalog.bosses).toContain('end_dragon');
  expect(diagnostics.entityCatalog.bosses).toContain('aether_queen');
  expect(diagnostics.entityCatalog.models).toContain('end_dragon');
  expect(diagnostics.entityCatalog.models).toContain('aether_queen');
  expect(diagnostics.blockCount).toBeGreaterThan(480);
});

test('Ender Pearl launcher tracks one projectile, consumes in survival and starts its cooldown', async ({ page }) => {
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createPearlLauncher}=await import(new URL('./src/entities/index.js',location.href).href);
    let cooldown=0,projectiles=[],consumed=0,sounds=[],messages=[],swings=0;
    const mesh={position:{set(x,y,z){this.value=[x,y,z];}}};
    const launcher=createPearlLauncher({
      getHeld:()=>({id:12}),
      itemId:12,
      getCooldown:()=>cooldown,
      setCooldown:value=>{cooldown=value;},
      getAim:()=>({origin:{x:1,y:2,z:3},yaw:0,pitch:0}),
      createMesh:()=>mesh,
      trackProjectile:projectile=>projectiles.push(projectile),
      isSurvival:()=>true,
      consumeHeld:amount=>{consumed+=amount;},
      onMessage:value=>messages.push(value),
      onSound:(...args)=>sounds.push(args),
      onSwing:()=>swings++
    });
    const first=launcher.launch();
    const snapshot={cooldown,projectileCount:projectiles.length,projectile:projectiles[0],consumed,sounds,swings,meshPosition:mesh.position.value};
    const second=launcher.launch();
    let wrongTracked=0,wrongCooldown=0,wrongConsumed=0;
    const wrongLauncher=createPearlLauncher({
      getHeld:()=>({id:13}),itemId:12,getCooldown:()=>0,setCooldown:value=>{wrongCooldown=value;},
      getAim:()=>({origin:{x:0,y:0,z:0},yaw:0,pitch:0}),
      createMesh:()=>mesh,trackProjectile:()=>{wrongTracked++;},isSurvival:()=>true,
      consumeHeld:()=>{wrongConsumed++;}
    });
    const wrongItem=wrongLauncher.launch();
    return {first,second,wrongItem,wrongTracked,wrongCooldown,wrongConsumed,snapshot,cooldownAfterSecond:cooldown,messages};
  });
  expect(result.first).toBe(true);
  expect(result.second).toBe(false);
  expect(result.snapshot.cooldown).toBe(1);
  expect(result.snapshot.projectileCount).toBe(1);
  expect(result.snapshot.projectile).toMatchObject({enderPearl:true,vy:1.1,vz:-15,age:0,stuck:0,own:true});
  expect(Math.abs(result.snapshot.projectile.vx)).toBeCloseTo(0,12);
  expect(result.snapshot.consumed).toBe(1);
  expect(result.snapshot.swings).toBe(1);
  expect(result.cooldownAfterSecond).toBe(1);
  expect(result.wrongItem).toBe(false);
  expect(result.wrongTracked).toBe(0);
  expect(result.wrongCooldown).toBe(0);
  expect(result.wrongConsumed).toBe(0);
  expect(result.messages).toContain('Жемчуг ещё не готов');
});
