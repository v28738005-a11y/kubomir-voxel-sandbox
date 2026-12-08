'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

async function main() {
  const { DUNGEON_ARCHETYPES, createAdventureDungeons } = await import('../../src/systems/adventure/dungeons.js');
  const { createAdventurePersistence } = await import('../../src/systems/adventure/persistence.js');

  const I = {
    AIR:0, STONE:3, COBBLE:4, GLOW:16, IRONB:39, CHEST:44, TNT:45, QUARTZ_BLOCK:230,
    NETHER_BRICK:224, BLACKSTONE:225, SHROOMLIGHT:229, BASALT:228, OBSIDIAN:220, CRYSTAL:68,
    END_STONE:301, PURPUR_BLOCK:302, BED_FOOT_0:240, BED_HEAD_0:244, STAIRC:74,
    SOUL_SAND:222, LAVA:33, GOLD:31, DIAMOND:32
  };
  const itemBase = {
    FEATHER:1, STRING:2, NETHERITE_INGOT:3, SAPPHIRE:4, GOLD:5, DIAMOND:6, GAPPLE:7, NETHERITE_SCRAP:8,
    EMERALD:9, GOLD_NUGGET:10, GLOW_BERRIES:11, BONE:12, IRON:13, QUARTZ:14, COMPASS:15, MAP:16,
    BLAZE_ROD:17, ENDER_PEARL:18, END_CRYSTAL:19, DRAGON_BONE:20, PHANTOM_MEMBRANE:21,
    AETHER_CRYSTAL:22, SILVER_INGOT:23, RUBY:24, TOTEM:25, BLAZE_POWDER:26, GHAST_TEAR:27,
    SNOWBALL:28, LEATHER:29
  };
  const defs = new Array(2200).fill(null).map(() => ({}));
  const api = {
    ID: I, IT: itemBase, defs, items: {}, MOBS: {}, mobs: [], villagers: [],
    SEA:48, H:192, chunkKey(x,z) { return String(x) + ',' + String(z); },
    getSeed() { return 12345; }, getSpawn() { return {x:0,z:0}; },
    getQuestState() { return {}; }, questSetProgress() {}, isSurvival() { return false; },
    canSpawnHostiles() { return true; }, spawnMob(type,x,y,z) { return {type,x,y,z}; },
    showMsg() {}, questProgress() {}, saveGame() {}, setInventoryDirty() {}
  };
  const IDs = {
    relic:1800, meteor:1801, key:1802, elytra:1803, lapis:1804, relicBlade:1805,
    core:1806, spiderEye:1807, fermentedEye:1808, sugar:1809, paper:1810, compass:1811
  };
  const state = { discovered:{}, dungeons:{} };
  const system = createAdventureDungeons({
    api, state, IDs, content:{blockIds:{}}, crystalId:1800,
    dimension:()=>'overworld', player:()=>({x:0,y:70,z:0}), world:()=>null
  });

  assert.strictEqual(DUNGEON_ARCHETYPES.length, 12);
  assert.strictEqual(new Set(DUNGEON_ARCHETYPES.map(x=>x.key)).size, 12);
  for (const dim of ['overworld','nether','end','aether']) {
    assert.strictEqual(DUNGEON_ARCHETYPES.filter(x=>x.dimension===dim).length, 3);
  }

  for (const dim of ['overworld','nether','end','aether']) {
    const world = {
      dimension:dim,
      column(x,z) {
        return {
          h:dim==='aether'?108:dim==='end'?68:70,
          island:(dim==='end'||dim==='aether')?{cx:x,cz:z}:null
        };
      }
    };
    const archetypes = DUNGEON_ARCHETYPES.filter(x=>x.dimension===dim);
    const sites1 = archetypes.map((arch,slot)=>system.chooseDungeonSite(world,arch,slot));
    const sites2 = archetypes.map((arch,slot)=>system.chooseDungeonSite(world,arch,slot));
    assert.deepStrictEqual(JSON.parse(JSON.stringify(sites1)),JSON.parse(JSON.stringify(sites2)),dim+' sites deterministic');
    for(let i=0;i<sites1.length;i++) for(let j=i+1;j<sites1.length;j++) {
      assert(Math.hypot(sites1[i].x-sites1[j].x,sites1[i].z-sites1[j].z)>100,dim+' sites spaced apart');
    }
  }

  const persistenceState = {};
  const persistence = createAdventurePersistence({
    api:{...api, armor:[], mobs:[], MOBS:{}, items:{}, scene:null},
    state:persistenceState, version:'12.5.0', content:{boats:[]}, world:()=>null,
    clearCaravanVisual(){}, spawnCaravanVisual(){}
  });
  persistence.load({
    version:'10.0.0',
    dungeons:{
      overworld:{site:{x:12,y:68,z:34,variant:3},built:true,locked:false,cleared:true},
      nether:{site:{x:45,y:70,z:-20,variant:4},built:true,locked:false,cleared:false}
    },
    pets:[], relics:2, events:{next:120,active:null,left:0}
  });
  const migrated = persistenceState.dungeons;
  assert(migrated['overworld:legacy'] && migrated['overworld:legacy'].legacy === true,'v10 overworld dungeon is preserved as legacy');
  assert.strictEqual(migrated['overworld:legacy'].gateZ,43,'legacy gate offset is preserved');
  assert.strictEqual(migrated['overworld:legacy'].cleared,true,'legacy completion state survives');
  assert(migrated['nether:legacy'] && migrated['nether:legacy'].legacy === true,'v10 nether dungeon is preserved as legacy');

  const results=[];
  for (let variant=0; variant<12; variant++) {
    const dimension = DUNGEON_ARCHETYPES[variant].dimension;
    const blocks = new Map();
    const world = {
      dimension, chunks:new Set(), tiles:new Map(),
      genChunk(cx,cz) { this.chunks.add(String(cx)+','+String(cz)); },
      setBlock(x,y,z,id) { blocks.set(String(x)+','+String(y)+','+String(z),id); return true; }
    };
    const dungeon = system.buildDungeon(world,{x:0,y:70,z:0,variant});
    assert.strictEqual(dungeon.archetype,DUNGEON_ARCHETYPES[variant].key);
    assert.strictEqual(dungeon.name,DUNGEON_ARCHETYPES[variant].name);
    assert.strictEqual(dungeon.locked,true);
    assert.strictEqual(dungeon.gateZ,15);
    assert(blocks.size>250,dungeon.name+' must build a substantial structure');
    assert.strictEqual(world.tiles.size,3,dungeon.name+' must contain exactly three treasure chests');
    assert([...blocks.values()].includes(I.CHEST),dungeon.name+' chest blocks exist');
    const chestEntries=[...world.tiles.entries()];
    for(const [key,tile] of chestEntries) {
      assert.strictEqual(blocks.get(key),I.CHEST,dungeon.name+' chest container must sit on a chest block');
      assert(tile&&Array.isArray(tile.slots)&&tile.slots.length>=27,dungeon.name+' chest has a full container inventory');
    }
    const chestYs=chestEntries.map(([key])=>Number(key.split(',')[1])-70);
    assert(chestYs.every(y=>y>=-1&&y<=13),dungeon.name+' chests must not be buried deep below the floor');
    const frontWalls=[10,10,14,13,13,11,16,14,null,13,15,10];
    const front=frontWalls[variant];
    if(Number.isInteger(front)) {
      const doorwayZ=front===15?14:front;
      for(let dx=-1;dx<=1;dx++) for(let dy=0;dy<=3;dy++) {
        assert.strictEqual(blocks.get(String(dx)+','+String(70+dy)+','+String(doorwayZ))||0,0,dungeon.name+' has a clear entrance');
      }
    }
    for(let dy=0;dy<=2;dy++) {
      assert.notStrictEqual(blocks.get('0,'+String(70+dy)+',15'),undefined,dungeon.name+' has a built gate frame');
    }
    results.push({
      name:dungeon.name, dimension, blocks:blocks.size, chests:world.tiles.size,
      chestYRange:[Math.min(...chestYs),Math.max(...chestYs)]
    });
  }
  assert(new Set(results.map(r=>r.blocks)).size>=8,'blueprints should not all share one geometry');
  assert(results.every(r=>r.chestYRange[0]>=-1),'no dungeon chest is buried more than one block below the floor');

  const report = {
    release:'12.5.0', dungeonBlueprints:results.length, entrancePassages:true,
    threeChestsPerBlueprint:true, chestBlocksAndContainersVerified:true,
    chestHeightsInRange:true, v10DungeonMigration:true, deterministicSitePlacement:true,
    byDimension:Object.fromEntries(['overworld','nether','end','aether'].map(d=>[d,results.filter(r=>r.dimension===d).length])),
    structures:results
  };
  fs.writeFileSync(path.join(__dirname,'../../docs/reports/DUNGEON_QUALITY_REPORT_12_5_0.json'),JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
