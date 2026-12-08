'use strict';

const { test, expect } = require('@playwright/test');

async function loadRegistry(page) {
  await page.goto('/', {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.KubomirStartupAudit?.snapshot?.().ready === true &&
    !!window.KubomirCoreState?.registries?.blocks && !!window.KubomirCoreState?.registries?.ids,
    null,{timeout:90000});
  return page.evaluate(async () => {
    const [{DEFAULT_SAVE_SCHEMA},{createCreativeCategoryFilter}] = await Promise.all([
      import(new URL('./src/core/state.js',location.href).href),
      import(new URL('./src/ui/catalog-filter.js',location.href).href)
    ]);
    const core=window.KubomirCoreState,registries=core.registries;
    const defs=registries.blocks,items=registries.items,ID=registries.ids;
    const itemDefs=Object.keys(items).map(rawId=>{
      const id=Number(rawId),item=items[rawId];
      return {
        id,name:item.name,stack:item.stack||64,
        placeBlock:Number.isInteger(item.placeBlock)?item.placeBlock:null,
        category:item.category||null,tool:item.tool||null,
        armor:item.armor===undefined?null:item.armor,
        potion:!!item.potion,enchantment:!!item.enchantment,
        enchantKey:item.enchantKey||null,
        food:Number.isFinite(item.food)?item.food:null,
        dur:Number.isFinite(item.dur)?item.dur:null
      };
    });
    const blocks=defs.map((d,id)=>d?{
      id,name:d.name,top:d.top,bot:d.bot,side:d.side,
      solid:!!d.solid,opaque:!!d.opaque,liquid:!!d.liquid,
      part:!!d.part,cross:!!d.cross,shape:d.shape||null,
      dropItemId:d.dropItemId||null,hard:d.hard
    }:null).filter(Boolean);
    const recipes=registries.recipes.map(recipe=>({
      out:recipe.out,n:recipe.n||1,w:recipe.w,h:recipe.h,rows:recipe.rows||null
    }));
    const filter=createCreativeCategoryFilter({items,defs,getInfo:id=>defs[id]||items[id]});
    const v8=window.KubomirV8||{};
    const v9=window.KubomirV9||{};
    return {
      version:core.app.version,saveSchema:core.app.saveSchema,
      saveSchemaConstant:DEFAULT_SAVE_SCHEMA,
      ids:ID,itemIds:registries.itemIds,textures:registries.textures,
      blocks,itemDefs,recipes,
      content:v8.content||null,
      v8:{version:v8.version||null,hasContent:!!v8.content,hasMigrator:typeof v8.migrateLegacySave==='function'},
      adventure:{
        version:v9.version||null,
        functions:Object.keys(v9).filter(key=>typeof v9[key]==='function'),
        installError:window.__kubomirV9InstallError||null,
        dungeonArchetypes:Array.isArray(v9.dungeonArchetypes)
          ?v9.dungeonArchetypes.map(d=>({key:d.key,name:d.name,dimension:d.dimension})):[],
        snapshot:typeof v9.snapshot==='function'?v9.snapshot():null
      },
      categoryMatches:(id,isBlock,tab)=>filter(id,isBlock,tab)
    };
  });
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
  expect(registry.content.activeBiomes.length).toBeGreaterThanOrEqual(42);
});

test('all registered custom block geometry is renderable, finite and contained in its voxel', async ({ page }) => {
  const registry = await loadRegistry(page);
  const partIds = registry.blocks.filter(block => block.part && !block.cross).map(block => block.id);
  const geometry = await page.evaluate(async ids => {
    const {createPartBoxes}=await import(new URL('./src/rendering/block-geometry.js',location.href).href);
    const state=window.KubomirCoreState.registries,defs=state.blocks,ID=state.ids;
    const SOLID=new Uint8Array(defs.length),OPAQUE=new Uint8Array(defs.length),PART=new Uint8Array(defs.length);
    for(let id=0;id<defs.length;id++)if(defs[id]){
      SOLID[id]=defs[id].solid?1:0;OPAQUE[id]=defs[id].opaque?1:0;PART[id]=defs[id].part?1:0;
    }
    const boxes=createPartBoxes({defs,ID,FD:[[0,-1],[1,0],[0,1],[-1,0]],SOLID,OPAQUE,PART});
    return ids.map(id=>({id,boxes:boxes(id,0,0,0,()=>ID.AIR,true)}));
  }, partIds);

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
  const stationGeometry = await page.evaluate(async ids => {
    const {createPartBoxes}=await import(new URL('./src/rendering/block-geometry.js',location.href).href);
    const state=window.KubomirCoreState.registries,defs=state.blocks,ID=state.ids;
    const SOLID=new Uint8Array(defs.length),OPAQUE=new Uint8Array(defs.length),PART=new Uint8Array(defs.length);
    for(let id=0;id<defs.length;id++)if(defs[id]){
      SOLID[id]=defs[id].solid?1:0;OPAQUE[id]=defs[id].opaque?1:0;PART[id]=defs[id].part?1:0;
    }
    const boxes=createPartBoxes({defs,ID,FD:[[0,-1],[1,0],[0,1],[-1,0]],SOLID,OPAQUE,PART});
    return ids.map(id=>boxes(id,0,0,0,()=>ID.AIR,true).length);
  },stations.map(key=>blockIds[key]));
  expect(stationGeometry).toHaveLength(stations.length);
  expect(stationGeometry.every(count=>count>=3)).toBe(true);
});

test('all registered block and item icons render visible pixels', async ({ page }) => {
  test.setTimeout(300_000);
  await loadRegistry(page);
  const audit = await page.evaluate(() => window.KubomirIconAudit.run());
  expect(audit.ok).toBe(true);
  expect(audit.failures).toEqual([]);
  expect(audit.blocks).toBeGreaterThan(480);
  expect(audit.items).toBeGreaterThan(380);
  expect(audit.visiblePixels).toBeGreaterThan(0);
});

test('creative catalogue filters expose stations, potions, enchantments and decor', async ({ page }) => {
  const registry=await loadRegistry(page);
  const visible=await page.evaluate(async () => {
    const {createCreativeCategoryFilter}=await import(new URL('./src/ui/catalog-filter.js',location.href).href);
    const content=window.KubomirV8.content;
    const {items,blocks}=window.KubomirCoreState.registries;
    const filter=createCreativeCategoryFilter({items,defs:blocks,getInfo:id=>blocks[id]||items[id]});
    const match=(id,isBlock,tab)=>filter(id,isBlock,tab);
    return {
      stations:content.stations.every(id=>match(id,false,'stations')),
      potions:content.potionCatalog.every(item=>match(item.itemId,false,'potions')),
      enchantments:content.enchantments.every(item=>match(item.itemId,false,'enchantments')),
      decor:content.decor.every(id=>match(id,false,'decor')),
      all:Object.keys(items).every(id=>match(Number(id),false,'all'))
    };
  });
  expect(visible.stations).toBe(true);
  expect(visible.potions).toBe(true);
  expect(visible.enchantments).toBe(true);
  expect(visible.decor).toBe(true);
  expect(visible.all).toBe(true);
});

test('V8 and Adventure extension APIs are installed and preserve v11 dungeon catalog', async ({ page }) => {
  const registry=await loadRegistry(page);
  expect(registry.v8.version).toBe('12.5.0');
  expect(registry.v8.hasContent).toBe(true);
  expect(registry.v8.hasMigrator).toBe(true);
  expect(registry.adventure.version).toBe('12.5.0');
  expect(registry.adventure.installError).toBeNull();
  for(const method of [
    'applyPotion','modifyAttackDamage','modifyIncomingDamage','modifyBlockDrops',
    'noteDimensionVisit','snapshot','load','tameTarget','update','updateBoat'
  ])expect(registry.adventure.functions).toContain(method);
  const dungeons=registry.adventure.dungeonArchetypes;
  expect(dungeons).toHaveLength(12);
  for(const dimension of ['overworld','nether','end','aether']){
    expect(dungeons.filter(dungeon=>dungeon.dimension===dimension)).toHaveLength(3);
  }
  expect(registry.content.activeBiomes.length).toBeGreaterThanOrEqual(42);
});

test('legacy saves migrate stack IDs without rewriting schema-11 saves', async ({ page }) => {
  const registry=await loadRegistry(page);
  const result=await page.evaluate(() => {
    const old=window.KubomirV8.migrateLegacySave({
      v:7,seed:123,inv:[{id:239,n:1}],armor:[],off:{id:254,n:1},tiles:[],drops:[]
    });
    const current=window.KubomirV8.migrateLegacySave({v:10,seed:123,inv:[{id:700,n:1}],mods:[]});
    return {old,current};
  });
  expect(result.old.v).toBe(10);
  expect(result.old.inv[0].id).toBe(700);
  expect(result.old.off.id).toBe(730);
  expect(result.current.v).toBe(10);
  expect(result.current.inv[0].id).toBe(700);
});
