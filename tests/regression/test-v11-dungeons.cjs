'use strict';
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const assert = require('assert');
const root = path.resolve(__dirname, '../..');
const source = fs.readFileSync(path.join(root, 'src/systems/adventure.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
assert.match(source, /const VERSION = '12\.5\.0'/);
assert.match(html, /Кубомир v12\.5\.0/);
assert.match(readme, /Кубомир v12\.5\.0/);

const window = {};
const document = { addEventListener() {}, querySelector() { return null; } };
vm.createContext({ window, document, console, Math, Date, Set, Map, Object, Array, Number, String, RegExp, JSON });
const context = vm.createContext({ window, document, console, Math, Date, Set, Map, Object, Array, Number, String, RegExp, JSON });
vm.runInContext(source, context, { timeout: 5000 });
const I = {
  AIR:0, STONE:3, COBBLE:4, GLOW:16, IRONB:39, CHEST:44, TNT:45, QUARTZ_BLOCK:230,
  NETHER_BRICK:224, BLACKSTONE:225, SHROOMLIGHT:229, BASALT:228, OBSIDIAN:220, CRYSTAL:68,
  END_STONE:301, PURPUR_BLOCK:302, BED_FOOT_0:240, BED_HEAD_0:244, STAIRC:74,
  SOUL_SAND:222, LAVA:33, GOLD:31, DIAMOND:32, STAIRC:74
};
const itemBase = { FEATHER:1, STRING:2, NETHERITE_INGOT:3, SAPPHIRE:4, GOLD:5, DIAMOND:6, GAPPLE:7, NETHERITE_SCRAP:8,
  EMERALD:9, GOLD_NUGGET:10, GLOW_BERRIES:11, BONE:12, IRON:13, QUARTZ:14, COMPASS:15, MAP:16, BLAZE_ROD:17,
  ENDER_PEARL:18, END_CRYSTAL:19, DRAGON_BONE:20, PHANTOM_MEMBRANE:21, AETHER_CRYSTAL:22, SILVER_INGOT:23,
  RUBY:24, TOTEM:25, BLAZE_POWDER:26, GHAST_TEAR:27, STRING:2, SNOWBALL:28, LEATHER:29 };
const defs = new Array(2200).fill(null).map(()=>({}));
const items = {};
const api = {
  ID:I, IT:itemBase, defs, items, RECIPES:[], MOBS:{}, MODEL:{}, QUEST_DEF:{}, QUEST_STORY:[], inventory:[], armor:[], mobs:[], villagers:[],
  item(id,name,meta){items[id]=Object.assign({name},meta||{});}, shaped(){}, getPlayer(){return {x:0,y:70,z:0,yaw:0,pitch:0,hp:20,food:20,level:20,effects:{},vx:0,vy:0,vz:0,ground:true};},
  getWorld(){return null;}, getDimension(){return 'overworld';}, getSeed(){return 12345;}, getSpawn(){return {x:0,z:0};}, chunkKey(x,z){return `${x},${z}`;},
  countItem(){return 0;}, consumeItem(){}, addItem(){}, getQuestState(){return {};}, setInventoryDirty(){}, setStatsDirty(){}, showMsg(){}, isSurvival(){return true;}, isGameActive(){return false;},
  enterAddonPanel(){return false;}, exitAddonPanel(){}, openJournal(){}, canSpawnHostiles(){return true;}, spawnMob(type,x,y,z){return {type,x,y,z};}, biomeName(){return '';}, addXP(){}, hurtPlayer(){}, damageMob(){}, saveGame(){},
  inWater(){return false;}, getHeldStack(){return null;}, getMobTarget(){return null;}, consumeHeld(){}, isBlockItem(){return false;}, questProgress(){}, questSetProgress(){}, unlockAchievement(){}, spawnItem(){}, setInventoryDirty(){},
  SEA:48, H:192, defs, content:{blockIds:{},materials:[],enchantments:[],potionCatalog:[],boats:[]}
};
const installed = window.KubomirV9.install(api);
assert.strictEqual(installed.version, '12.5.0');
assert.strictEqual(installed.dungeonArchetypes.length, 12);
assert.strictEqual(new Set(installed.dungeonArchetypes.map(x=>x.key)).size, 12);
for (const dim of ['overworld','nether','end','aether']) assert.strictEqual(installed.dungeonArchetypes.filter(x=>x.dimension===dim).length, 3);


// Site placement is deterministic and keeps three distinct complexes per dimension.
for (const dim of ['overworld','nether','end','aether']) {
  const world = { dimension:dim, column(x,z) { return { h:dim==='aether'?108:dim==='end'?68:70, island:(dim==='end'||dim==='aether')?{cx:x,cz:z}:null }; } };
  const a = installed.dungeonArchetypes.filter(x=>x.dimension===dim);
  const sites1 = a.map((arch,slot)=>installed.debugChooseDungeonSite(world,arch,slot));
  const sites2 = a.map((arch,slot)=>installed.debugChooseDungeonSite(world,arch,slot));
  assert.deepStrictEqual(JSON.parse(JSON.stringify(sites1)),JSON.parse(JSON.stringify(sites2)),`${dim} sites deterministic`);
  for(let i=0;i<sites1.length;i++)for(let j=i+1;j<sites1.length;j++)
    assert(Math.hypot(sites1[i].x-sites1[j].x,sites1[i].z-sites1[j].z)>100,`${dim} sites spaced apart`);
}

// v10 had one entry per dimension; migration preserves it and marks it legacy.
installed.load({
  version:'10.0.0',
  dungeons:{
    overworld:{site:{x:12,y:68,z:34,variant:3},built:true,locked:false,cleared:true},
    nether:{site:{x:45,y:70,z:-20,variant:4},built:true,locked:false,cleared:false}
  },
  pets:[], relics:2, events:{next:120,active:null,left:0}
});
const migrated = installed.getState().dungeons;
assert(migrated['overworld:legacy'] && migrated['overworld:legacy'].legacy === true,'v10 overworld dungeon is preserved as legacy');
assert.strictEqual(migrated['overworld:legacy'].gateZ,43,'legacy gate offset is preserved');
assert.strictEqual(migrated['overworld:legacy'].cleared,true,'legacy completion state survives');
assert(migrated['nether:legacy'] && migrated['nether:legacy'].legacy === true,'v10 nether dungeon is preserved as legacy');

const results=[];
for (let variant=0; variant<12; variant++) {
  const dimension = installed.dungeonArchetypes[variant].dimension;
  const blocks = new Map();
  const world = {
    dimension,
    chunks:new Set(), tiles:new Map(),
    genChunk(cx,cz){this.chunks.add(`${cx},${cz}`);},
    setBlock(x,y,z,id){blocks.set(`${x},${y},${z}`,id);return true;}
  };
  const dungeon = installed.debugBuildDungeon(world,{x:0,y:70,z:0,variant});
  assert.strictEqual(dungeon.archetype, installed.dungeonArchetypes[variant].key);
  assert.strictEqual(dungeon.name, installed.dungeonArchetypes[variant].name);
  assert.strictEqual(dungeon.locked,true);
  assert.strictEqual(dungeon.gateZ,15);
  assert(blocks.size>250, `${dungeon.name} must build a substantial structure`);
  assert.strictEqual(world.tiles.size,3, `${dungeon.name} must contain exactly three treasure chests`);
  assert([...blocks.values()].includes(I.CHEST), `${dungeon.name} chest blocks exist`);
  const chestEntries=[...world.tiles.entries()];
  for(const [key,tile] of chestEntries){
    const coords=key.split(',').map(Number);
    assert.strictEqual(blocks.get(key),I.CHEST,`${dungeon.name} chest container must sit on a chest block`);
    assert(tile&&Array.isArray(tile.slots)&&tile.slots.length>=27,`${dungeon.name} chest has a full container inventory`);
  }
  const chestYs=chestEntries.map(([k])=>Number(k.split(',')[1])-70);
  assert(chestYs.every(y=>y>=-1&&y<=13), `${dungeon.name} chests must not be buried deep below the floor`);
  const frontWalls=[10,10,14,13,13,11,16,14,null,13,15,10];
  const front=frontWalls[variant];
  if(Number.isInteger(front)){
    const doorwayZ=front===15?14:front;
    for(let dx=-1;dx<=1;dx++)for(let dy=0;dy<=3;dy++)
      assert.strictEqual(blocks.get(`${dx},${70+dy},${doorwayZ}`)||0,0,`${dungeon.name} has a clear ${dy}-high entrance at x=${dx}`);
  }
  for(let dy=0;dy<=2;dy++)assert.notStrictEqual(blocks.get(`0,${70+dy},15`),undefined,`${dungeon.name} has a built gate frame`);
  results.push({name:dungeon.name, dimension, blocks:blocks.size, chests:world.tiles.size, chestYRange:[Math.min(...chestYs),Math.max(...chestYs)]});
}
assert(new Set(results.map(r=>r.blocks)).size>=8,'blueprints should not all share one geometry');
assert(results.every(r=>r.chestYRange[0]>=-1),'no dungeon chest is buried more than one block below the floor');
const dungeonReport={release:'12.5.0',dungeonBlueprints:results.length,entrancePassages:true,threeChestsPerBlueprint:true,chestBlocksAndContainersVerified:true,chestHeightsInRange:true,v10DungeonMigration:true,deterministicSitePlacement:true,byDimension:Object.fromEntries(['overworld','nether','end','aether'].map(d=>[d,results.filter(r=>r.dimension===d).length])),structures:results};
fs.writeFileSync(path.join(root,'docs/reports/DUNGEON_QUALITY_REPORT_12_5_0.json'),JSON.stringify(dungeonReport,null,2)+'\n');
console.log(JSON.stringify(dungeonReport,null,2));
