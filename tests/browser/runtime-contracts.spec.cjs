'use strict';

const { test, expect } = require('@playwright/test');

async function loadRegistry(page) {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.KubomirTestAPI?.registries?.snapshot);
  return page.evaluate(() => window.KubomirTestAPI.registries.snapshot());
}

test('release registries retain stable IDs, valid aliases and content metadata', async ({ page }) => {
  const registry = await loadRegistry(page);
  expect(registry.version).toBe('12.5.0');
  expect(registry.saveSchema).toBe(11);
  expect(registry.saveSchemaConstant).toBe(11);
  expect(registry.blocks.length).toBeGreaterThanOrEqual(480);
  expect(registry.itemDefs.length).toBeGreaterThanOrEqual(380);
  expect(registry.recipes.length).toBeGreaterThanOrEqual(320);

  const blockIds = new Set(registry.blocks.map(item => item.id));
  const itemIds = registry.itemDefs.map(item => item.id);
  expect(new Set(itemIds).size).toBe(itemIds.length);
  for (const item of registry.itemDefs) {
    if (item.placeBlock !== null) expect(blockIds.has(item.placeBlock), item.name).toBe(true);
  }
  for (const recipe of registry.recipes) {
    expect(Number.isInteger(recipe.out)).toBe(true);
    expect(blockIds.has(recipe.out) || itemIds.includes(recipe.out), `recipe output ${recipe.out}`).toBe(true);
  }
  expect(registry.ids.BED_FOOT_0).toBe(240);
  expect(registry.ids.BED_HEAD_3).toBe(247);
  expect(registry.content.activeBiomes).toBeGreaterThanOrEqual(42);
});

test('all registered custom block geometry is renderable, finite and contained in its voxel', async ({ page }) => {
  const registry = await loadRegistry(page);
  const partIds = registry.blocks.filter(block => block.part && !block.cross).map(block => block.id);
  const geometry = await page.evaluate(ids => ids.map(id => ({
    id, boxes:window.KubomirTestAPI.geometry.partBoxes(id,true)
  })), partIds);

  expect(geometry.length).toBeGreaterThan(40);
  for (const item of geometry) {
    expect(item.boxes.length, `block ${item.id} has geometry`).toBeGreaterThan(0);
    for (const box of item.boxes) {
      expect(box).toHaveLength(6);
      expect(box.every(Number.isFinite)).toBe(true);
      expect(box.every(value => value >= 0 && value <= 1)).toBe(true);
      expect(box[0]).toBeLessThan(box[3]);
      expect(box[1]).toBeLessThan(box[4]);
      expect(box[2]).toBeLessThan(box[5]);
    }
  }

  const stations = [
    'FURNACE_BLAST','SMOKER_BLOCK','STONECUTTER_BLOCK','SMITHING_TABLE_BLOCK',
    'ENCHANTING_TABLE_BLOCK','BREWING_STAND_BLOCK','ANVIL_BLOCK','LOOM_BLOCK',
    'CARTOGRAPHY_TABLE_BLOCK','FLETCHING_TABLE_BLOCK','GRINDSTONE_BLOCK','LECTERN_BLOCK'
  ];
  const blockIds = registry.content.blockIds;
  const stationGeometry = await page.evaluate(ids => ids.map(id =>
    window.KubomirTestAPI.geometry.partBoxes(id,true).length
  ), stations.map(key => blockIds[key]));
  expect(stationGeometry).toHaveLength(stations.length);
  expect(stationGeometry.every(count => count >= 3)).toBe(true);
});

test('all registered block and item icons render visible pixels', async ({ page }) => {
  test.setTimeout(300_000);
  await loadRegistry(page);
  await page.waitForFunction(() => {
    try { return window.KubomirStartupAudit.snapshot().ready === true; }
    catch { return false; }
  }, null, { timeout: 90_000 });
  const audit = await page.evaluate(() => window.KubomirTestAPI.icons.audit());
  expect(audit.ok).toBe(true);
  expect(audit.failures).toEqual([]);
  expect(audit.blocks).toBeGreaterThan(480);
  expect(audit.items).toBeGreaterThan(380);
  expect(audit.visiblePixels).toBeGreaterThan(0);
});

test('creative catalogue filters expose stations, potions, enchantments and decor', async ({ page }) => {
  const registry = await loadRegistry(page);
  const visible = await page.evaluate(data => {
    const api=window.KubomirTestAPI,content=data.content;
    return {
      stations:content.stations.every(id=>api.icons.categoryMatches(id,false,'stations')),
      potions:content.potionCatalog.every(item=>api.icons.categoryMatches(item.itemId,false,'potions')),
      enchantments:content.enchantments.every(item=>api.icons.categoryMatches(item.itemId,false,'enchantments')),
      decor:content.decor.every(id=>api.icons.categoryMatches(id,false,'decor')),
      all:data.itemDefs.every(item=>api.icons.categoryMatches(item.id,false,'all'))
    };
  }, registry);
  expect(visible.stations).toBe(true);
  expect(visible.potions).toBe(true);
  expect(visible.enchantments).toBe(true);
  expect(visible.decor).toBe(true);
  expect(visible.all).toBe(true);
});

test('V8 and Adventure extension APIs are installed and preserve v11 dungeon catalog', async ({ page }) => {
  const registry = await loadRegistry(page);
  const result = await page.evaluate(() => ({
    v8:window.KubomirTestAPI.extensions.version8(),
    adventure:window.KubomirTestAPI.adventure.snapshot()
  }));
  expect(result.v8.version).toBe('12.5.0');
  expect(result.v8.hasContent).toBe(true);
  expect(result.v8.hasMigrator).toBe(true);
  expect(result.adventure.version).toBe('12.5.0');
  expect(result.adventure.installError).toBeNull();
  expect(
    result.adventure.functions,
    `Adventure installation error: ${result.adventure.installError || 'no diagnostic'}`
  ).not.toEqual(['install']);
  for (const method of [
    'applyPotion','modifyAttackDamage','modifyIncomingDamage','modifyBlockDrops',
    'noteDimensionVisit','snapshot','load','tameTarget','update','updateBoat'
  ]) {
    expect(result.adventure.functions, `Adventure public method ${method}`).toContain(method);
  }

  const dungeons = result.adventure.dungeonArchetypes;
  expect(dungeons).toHaveLength(12);
  for (const dimension of ['overworld','nether','end','aether']) {
    expect(dungeons.filter(dungeon=>dungeon.dimension===dimension)).toHaveLength(3);
  }
  expect(registry.content.activeBiomes).toBeGreaterThanOrEqual(42);
});

test('legacy saves migrate stack IDs without rewriting schema-11 saves', async ({ page }) => {
  await loadRegistry(page);
  const result = await page.evaluate(() => {
    const api=window.KubomirTestAPI.extensions;
    const old=api.migrateLegacySave({
      v:7,seed:123,inv:[{id:239,n:1}],armor:[],off:{id:254,n:1},tiles:[],drops:[]
    });
    const current=api.migrateLegacySave({v:10,seed:123,inv:[{id:700,n:1}],mods:[]});
    return {old,current};
  });
  expect(result.old.v).toBe(10);
  expect(result.old.inv[0].id).toBe(700);
  expect(result.old.off.id).toBe(730);
  expect(result.current.v).toBe(10);
  expect(result.current.inv[0].id).toBe(700);
});
