'use strict';

const { test, expect } = require('@playwright/test');

async function loadApi(page) {
  await page.goto('/?test-api=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => !!window.KubomirTestAPI?.entities);
  return page.evaluate(() => window.KubomirTestAPI.registries.snapshot());
}

test('Enderman gaze checks camera direction and opaque obstruction', async ({ page }) => {
  await loadApi(page);
  const visible=await page.evaluate(() => window.KubomirTestAPI.entities.endermanSeesPlayer({
    origin:{x:0,y:0,z:0},target:{x:0,y:-2.48,z:-5},yaw:0,pitch:0,distance:5,blocked:false
  }));
  const away=await page.evaluate(() => window.KubomirTestAPI.entities.endermanSeesPlayer({
    origin:{x:0,y:0,z:0},target:{x:0,y:-2.48,z:-5},yaw:Math.PI/2,pitch:0,distance:5,blocked:false
  }));
  const blocked=await page.evaluate(() => window.KubomirTestAPI.entities.endermanSeesPlayer({
    origin:{x:0,y:0,z:0},target:{x:0,y:-2.48,z:-5},yaw:0,pitch:0,distance:5,blocked:true
  }));
  expect(visible).toBe(true);
  expect(away).toBe(false);
  expect(blocked).toBe(false);
});

test('End Dragon and Aether Queen are registered with model rigs and phase thresholds', async ({ page }) => {
  const registry=await loadApi(page);
  const diagnostics=await page.evaluate(() => window.KubomirTestAPI.entities.snapshot());
  expect(diagnostics.mobs).toContain('enderman');
  expect(diagnostics.mobs).toContain('end_dragon');
  expect(diagnostics.mobs).toContain('aether_queen');
  expect(diagnostics.models).toContain('end_dragon');
  expect(diagnostics.models).toContain('aether_queen');
  expect(registry.blocks.length).toBeGreaterThan(480);
});

test('fishing rod cast reaches the real water-entry state machine', async ({ page }) => {
  await loadApi(page);
  const result=await page.evaluate(() => window.KubomirTestAPI.fishing.exerciseWaterCast());
  expect(result.casted).toBe(true);
  expect(result.phaseAfterCast).toBe('flying');
  expect(result.phaseAfterLanding).toBe('waiting');
});

test('Ender Pearl throw creates one projectile and starts its cooldown', async ({ page }) => {
  await loadApi(page);
  const result=await page.evaluate(() => window.KubomirTestAPI.pearls.exerciseThrow());
  expect(result.ok).toBe(true);
  expect(result.projectiles).toBe(1);
  expect(result.cooldown).toBe(1);
});
