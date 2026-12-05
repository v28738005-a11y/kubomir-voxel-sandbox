'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const project = path.resolve(__dirname, '../..');
const expansionSource = fs.readFileSync(path.join(project, 'src/content/registries-expansion.js'), 'utf8');
const gameSource = fs.readFileSync(path.join(project, 'src/core/game.js'), 'utf8');
function extractObject(name) {
  const start = gameSource.indexOf(`const ${name}={`);
  assert(start >= 0, `${name} declaration must exist`);
  const end = gameSource.indexOf('};', start);
  assert(end > start, `${name} declaration must terminate`);
  const source = gameSource.slice(start, end + 2).replace(`const ${name}=`, `this.${name}=`);
  const context = {};
  vm.runInNewContext(source, context, { filename: `${name}.js` });
  return context[name];
}
const coreID = extractObject('ID');
const coreIT = extractObject('IT');
const coreT = extractObject('T');
const coreBiome = extractObject('BIOME');
function extractArray(name) {
  const start = gameSource.indexOf(`const ${name}=[`);
  assert(start >= 0, `${name} declaration must exist`);
  const end = gameSource.indexOf('];', start);
  assert(end > start, `${name} declaration must terminate`);
  const source = gameSource.slice(start, end + 2).replace(`const ${name}=`, `this.${name}=`);
  const context = {}; vm.runInNewContext(source, context, { filename: `${name}.js` }); return context[name];
}
const coreBname = extractArray('BNAME');

class FakeNode {
  constructor(tag = 'div') {
    this.tag = tag; this.children = []; this.dataset = {}; this.style = {}; this.className = '';
    this.value = ''; this.textContent = ''; this.innerHTML = ''; this.attributes = {};
    this.classList = { add(){}, remove(){}, toggle(){}, contains(){return false;} };
  }
  appendChild(n) { this.children.push(n); return n; }
  addEventListener() {}
  querySelector() { return new FakeNode(); }
  querySelectorAll() { return []; }
  focus() {}
  setAttribute(k,v) { this.attributes[k] = v; }
  remove() {}
}
const ctx2d = {
  createImageData(w,h) { return { data: new Uint8ClampedArray(w*h*4) }; },
  putImageData(){}, fillRect(){}, beginPath(){}, moveTo(){}, lineTo(){}, stroke(){}, fill(){},
  getImageData(){ return { data: new Uint8ClampedArray(32*32*4) }; }
};
const document = {
  head: new FakeNode('head'), body: new FakeNode('body'),
  createElement(tag) { const n = new FakeNode(tag); if (tag === 'canvas') { n.width=0; n.height=0; n.getContext=()=>ctx2d; } return n; },
  querySelector(){ return null; }, getElementById(){ return null; }, addEventListener(){}
};
const backupWrites=[];
const sandbox = { document, console, Uint8Array, Uint16Array, Uint8ClampedArray, Int16Array, Float32Array,
  Math, Object, Array, Set, Map, Promise, Number, String, RegExp, parseInt,
  localStorage:{ setItem(k,v){ backupWrites.push(k); } }, window:null };
sandbox.window=sandbox;
vm.runInNewContext(expansionSource, sandbox, { filename:'v8-expansion.js' });

const defs = [], items = {}, recipeList=[];
const BIOME=Object.assign({},coreBiome);
const BNAME=coreBname.slice();
class FakeWorld {
  constructor(dimension='overworld') { this.dimension=dimension; this.seed=12345; this.tiles=new Map(); }
  fbm(x,z,oct=2) { return Math.sin(x*2.7+z*1.9)*.8; }
  column(x,z) {
    if(this.dimension==='nether') { const ids=[13,14,15,16,17]; const biome=ids[(Math.abs(Math.floor(x/32)+Math.floor(z/32))%ids.length)]; const h=60+Math.floor(Math.sin(x*.08)*2+Math.cos(z*.08)*2); return {biome,h,surf:coreID.NETHERRACK||coreID.STONE,sub:coreID.NETHERRACK||coreID.STONE,temp:.1,cont:.4,deepOcean:false,lavaBasin:.4,lavaLake:false,lavaLevel:64}; }
    const bases=[BIOME.PLAINS,BIOME.FOREST,BIOME.TAIGA,BIOME.SAVANNA,BIOME.JUNGLE,BIOME.DESERT,BIOME.MOUNTAIN,BIOME.OCEAN,BIOME.SWAMP,BIOME.BIRCH];
    const n=(Math.floor(x/96)+Math.floor(z/96)); const biome=bases[((n%bases.length)+bases.length)%bases.length];
    return {biome,h:biome===BIOME.OCEAN?40:60,surf:biome===BIOME.DESERT?coreID.SAND:coreID.GRASS,sub:biome===BIOME.DESERT?coreID.SAND:coreID.DIRT,temp:biome===BIOME.OCEAN?-.1:(biome===BIOME.MOUNTAIN?-.25:.1),cont:.4,deepOcean:false};
  }
  genChunk(cx,cz) {
    if(this.dimension==='nether') return this.genNetherChunk(cx,cz);
    const d=new Uint16Array(16*16*128);
    for(let z=0;z<16;z++) for(let x=0;x<16;x++) for(let y=0;y<=60;y++) d[x+z*16+y*256]=y===60?coreID.GRASS:coreID.STONE;
    // Fill deeper test strata too, so every configured ore Y-range is exercisable.
    for(let z=0;z<16;z++) for(let x=0;x<16;x++) for(let y=61;y<120;y++) d[x+z*16+y*256]=coreID.STONE;
    return {cx,cz,d,top:new Int16Array(256).fill(60),lights:[],mesh:null,wmesh:null,meshed:false};
  }
  genNetherChunk(cx,cz) {
    const d=new Uint16Array(16*16*128),top=new Int16Array(256);
    for(let z=0;z<16;z++)for(let x=0;x<16;x++){const col=this.column(cx*16+x,cz*16+z),h=col.h;top[x+z*16]=h;for(let y=0;y<=h;y++)d[x+z*16+y*256]=coreID.NETHERRACK;}
    return {cx,cz,d,top,lights:[],mesh:null,wmesh:null,meshed:false};
  }
}
const api = {
  ID:Object.assign({},coreID), IT:Object.assign({},coreIT), T:Object.assign({},coreT), defs, items, RECIPES:recipeList,
  BIOME, BNAME, TREE:{}, PLANTS:{}, H:128, CS:16, SEA:48, World:FakeWorld,
  SOLID:new Uint8Array(1024), OPAQUE:new Uint8Array(1024), LIQ:new Uint8Array(1024), PART:new Uint8Array(1024), WOOLS:{}, SMELT:{},
  atlasCv:{getContext(){return ctx2d;}}, atlasTex:{needsUpdate:false}, avgCol:[],
  def(id,name,top,bot,side,opts){ defs[id]=Object.assign({id,name,top,bot,side,solid:true,opaque:true},opts||{}); },
  item(id,name,opts){ items[id]=Object.assign({id,name,stack:64},opts||{}); },
  shaped(rows,map,out,n){
    const h=rows.length,w=Math.max(...rows.map(r=>r.length));
    const cells=rows.map(row=>Array.from({length:w},(_,x)=>row[x]&&row[x]!==' '?map[row[x]]:null));
    recipeList.push({rows,map,cells,w,h,out,n:n||1});
  },
  initStorage:async()=>{}, getSaveRaw:()=>null, getIdb:()=>null, idbPut:async()=>{},
  saveKey:'kubomir-save-v3', saveSchema:11,
  infoName(id){return (defs[id]||items[id]||{}).name||String(id);},
  buildBook(){}, setBuildBook(fn){this.buildBook=fn;}, openBook(){}, showMsg(){}
};
for (const id of Object.values(coreID)) if (Number.isInteger(id) && id >= 0 && !defs[id]) defs[id]={id,name:`Блок ${id}`,solid:true,opaque:true};
for(let i=0;i<4;i++)if(!defs[coreID.STAIRC+i])defs[coreID.STAIRC+i]={id:coreID.STAIRC+i,name:`Каменная ступенька ${i}`,solid:true,opaque:false,part:true};
for(let i=0;i<4;i++){
  if(!defs[coreID.DOORL+i*2])defs[coreID.DOORL+i*2]={id:coreID.DOORL+i*2,name:`Дверь нижняя ${i}`,solid:false,opaque:false,part:true};
  if(!defs[coreID.DOORH+i*2])defs[coreID.DOORH+i*2]={id:coreID.DOORH+i*2,name:`Дверь верхняя ${i}`,solid:false,opaque:false,part:true};
}
for (const id of new Set(Object.values(coreIT).filter(v=>Number.isInteger(v)&&v>0))) items[id]={id,name:`Предмет ${id}`,stack:64};
sandbox.KubomirV8.install(api);

// The frame block IDs must be exported into the same registry used by game.js
// click handling, not only kept in the expansion module's private byKey map.
const installedContent=sandbox.KubomirV8.content;
assert.strictEqual(api.ID.END_PORTAL_FRAME_BLOCK, installedContent.blockIds.END_PORTAL_FRAME_BLOCK,
  'End portal frame block is exposed to the core interaction registry');
assert.strictEqual(api.ID.AETHER_PORTAL_STONE, installedContent.blockIds.AETHER_PORTAL_STONE,
  'Aether portal frame block is exposed to the core interaction registry');

// Exercise the production activation function against a complete 12-frame ring.
const activationStart=gameSource.indexOf('function dimensionPortalCandidateCenters(');
const activationEnd=gameSource.indexOf('function ensureArrivalChunks',activationStart);
assert.ok(activationStart>=0&&activationEnd>activationStart,'dimension frame activation function exists');
const activationSource=gameSource.slice(activationStart,activationEnd);
function checkPortalActivation(type){
  const end=type==='end';
  const frameId=end?api.ID.END_PORTAL_FRAME_BLOCK:api.ID.AETHER_PORTAL_STONE;
  const filledId=end?api.ID.END_FRAME_FILLED:api.ID.AETHER_FRAME_FILLED;
  const portalId=end?api.ID.END_PORTAL_TILE:api.ID.AETHER_PORTAL_TILE;
  const eyeId=end?api.IT.ENDER_EYE:api.IT.AETHER_EYE;
  const key=(x,y,z)=>`${x},${y},${z}`;
  const framePoints=[];
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)
    if((Math.abs(dx)===2||Math.abs(dz)===2)&&(Math.abs(dx)!==2||Math.abs(dz)!==2))framePoints.push([dx,dz]);
  assert.strictEqual(framePoints.length,12);
  for(const [lastX,lastZ] of framePoints){
    const blocks=new Map();
    for(const [dx,dz] of framePoints)blocks.set(key(dx,64,dz),(dx===lastX&&dz===lastZ)?frameId:filledId);
    const portalWorld={
      get(x,y,z){return blocks.get(key(x,y,z))||api.ID.AIR;},
      setBlock(x,y,z,id){const k=key(x,y,z),old=blocks.get(k)||api.ID.AIR;if(old===id)return false;blocks.set(k,id);return true;}
    };
    const activationContext={ID:api.ID,IT:api.IT,defs,world:portalWorld,
      held(){return {id:eyeId};},survival(){return false;},showMsg(){},sfx(){},questProgress(){},saveGame(){}};
    vm.createContext(activationContext);
    vm.runInContext(activationSource+'\nthis.activateDimensionFrame=activateDimensionFrame;',activationContext,
      {filename:'activateDimensionFrame.js',timeout:3000});
    assert.strictEqual(activationContext.activateDimensionFrame(type,lastX,64,lastZ),true,
      `${type} portal activates when the final eye is inserted at ${lastX},${lastZ}`);
    let portalCells=0;
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)
      if(portalWorld.get(dx,64,dz)===portalId)portalCells++;
    assert.strictEqual(portalCells,9,`${type} portal fills the complete 3x3 opening`);
    assert.strictEqual(portalWorld.get(lastX,64,lastZ),filledId,`${type} clicked frame is marked as filled`);
  }
}
checkPortalActivation('end');
checkPortalActivation('aether');

const content=sandbox.KubomirV8.content;
const counts=sandbox.KubomirV8.installReport;
// Every special block has explicit rendering/collision semantics; leaf and plant atlas tiles retain cutout alpha.
const blockSemantics=new Map((content.blockSemantics||[]).map(b=>[b.key,b]));
const requiredShapeKeys=['MOSS_CARPET_BLOCK','SNOW_LAYER_BLOCK','PETAL_BLOCK','GLOWING_MOSS_BLOCK','POINTED_DRIPSTONE','AMETHYST_BUD_SMALL','AMETHYST_BUD_MEDIUM','AMETHYST_BUD_LARGE','AMETHYST_CLUSTER','BAMBOO_BLOCK','SUGAR_CANE_BLOCK','LILY_PAD_BLOCK','TURTLE_EGG_BLOCK','SEA_PICKLE_BLOCK','ICE_SPIKE_BLOCK','BASALT_PEBBLES_BLOCK','ASH_PILE_BLOCK','CRYSTAL_SHARD_BLOCK','CLOUD_PILLAR_BLOCK','CRYSTAL_LAMP_BLOCK','AMBER_LAMP_BLOCK','GLOW_LICHEN','SCULK_VEIN'];
for(const key of requiredShapeKeys) assert(blockSemantics.get(key)&&blockSemantics.get(key).part&&blockSemantics.get(key).shape,`${key} has a dedicated non-cubic shape`);
const crossPlantKeys=['AZALEA_BUSH_BLOCK','DEAD_BUSH_BLOCK','COBWEB_BLOCK','SEAGRASS_BLOCK','KELP_BLOCK','SOUL_FIRE_BLOCK','AETHER_VINE_BLOCK','ENDER_VINE_BLOCK','PURPLE_FIRE_BLOCK','BLOSSOM_BLOCK','GLOW_BERRY_VINE','HANGING_ROOTS','CRIMSON_ROOTS','WARPED_ROOTS','NETHER_SPROUTS'];
for(const key of crossPlantKeys){
  const b=blockSemantics.get(key);assert(b&&b.cross&&!b.solid&&!b.opaque,`${key} is a non-solid cutout plant/flame`);
  const mask=content.textureMaskStats&&content.textureMaskStats[b.id];assert(mask&&mask.transparentPixels>0&&mask.transparentPixels<mask.totalPixels,`${key} texture contains real transparent cutout pixels`);
}
for(const key of ['GOLDEN_OAK_LEAVES','SILVER_OAK_LEAVES','AETHER_LEAVES','AZALEA_LEAVES']){
  const b=(content.blocks||[]).find(x=>x.key===key);if(!b)continue;
  const m=content.textureMaskStats&&content.textureMaskStats[b.id];assert(m&&m.transparentPixels>0,`${key} texture has transparent leaf cutouts`);
}
const coralFan=(content.blocks||[]).find(x=>x.key==='CORAL_FAN_0');
assert(coralFan&&content.textureMaskStats[coralFan.id].transparentPixels>0,'coral fan texture has transparent cutouts');
const oreDropAudit=['EMERALD_ORE_V8','LAPIS_ORE_V8','REDSTONE_ORE_V8','AMETHYST_ORE_V8','SILVER_ORE','MYTHRIL_ORE','SULFUR_ORE','TIN_ORE','NICKEL_ORE','RUBY_ORE','SAPPHIRE_ORE','GLOWSTONE_ORE'].map(key=>{
  const b=blockSemantics.get(key);assert(b&&Array.isArray(b.drops)&&b.drops.length,`${key} has a real resource drop`);
  assert(b.drops[0][0]!==coreIT.IRON,`${key} must not all drop iron`);return {key,drop:b.drops[0][0]};
});
const extendedBlockByKey=new Map((content.blocks||[]).map(b=>[b.key,b.id]));
const treeFamilySpecs=[
  ['BLOOMING_GROVE','cherry','CHERRY_LOG','CHERRY_LEAVES'],
  ['AZALEA_GROVE','oak','LOG','AZALEA_LEAVES'],
  ['DARK_FOREST','darkOak','DARK_OAK_LOG','DARK_OAK_LEAVES'],
  ['MANGROVE_SWAMP','mangrove','MANGROVE_LOG','MANGROVE_LEAVES'],
  ['BAMBOO_JUNGLE','bamboo','BAMBOO_LOG','BAMBOO_LEAVES'],
  ['BAMBOO_GROVE','bamboo','BAMBOO_LOG','BAMBOO_LEAVES'],
  ['OASIS','acacia','ACACIA_LOG','ACACIA_LEAVES'],
  ['SAVANNA_PLATEAU','acacia','ACACIA_LOG','ACACIA_LEAVES'],
  ['FLOWER_FIELD','birch','BLOG','BLEAVES'],
  ['BIRCH_HIGHLANDS','birch','BLOG','BLEAVES']
];
const treeFamilyCoverage=treeFamilySpecs.map(([biome,kind,logKey,leavesKey])=>{
  const cfg=api.TREE[api.BIOME[biome]];
  const logId=logKey==='LOG'?api.ID.LOG:logKey==='BLOG'?api.ID.BLOG:extendedBlockByKey.get(logKey);
  const leavesId=leavesKey==='BLEAVES'?api.ID.BLEAVES:extendedBlockByKey.get(leavesKey);
  return {biome,ok:!!cfg&&cfg.kind===kind&&cfg.logId===logId&&cfg.leavesId===leavesId};
});
const blockIds=Object.keys(defs).map(Number).filter(Number.isInteger);
const itemIds=Object.keys(items).map(Number).filter(Number.isInteger);
const itemBlockCollisions=blockIds.filter(id=>items[id]);
const recipeOutputsMissing=recipeList.filter(r=>!items[r.out]&&!defs[r.out]);
const recipeInputsMissing=[];
for(let ri=0;ri<recipeList.length;ri++) for(const row of recipeList[ri].cells) for(const id of row) {
  if(id!==null&&id!==undefined&&id!=='#log'&&id!=='#wool'&&!items[id]&&!defs[id]) recipeInputsMissing.push({recipe:ri,id});
}
const blockIdsOutOfRange=blockIds.filter(id=>id<0||id>=1024);
const itemIdsOutOfRange=itemIds.filter(id=>id<0||id>65535);
const newItemIds=content.itemIds;
const newItemsMissingMetadata=newItemIds.filter(id=>!items[id]||!items[id].name||(!items[id].category&&!items[id].tool));
const creativeIds=[],creativeSeen=new Set();
for(let id=1;id<1024;id++) if(defs[id]&&!creativeSeen.has(id)){creativeIds.push(id);creativeSeen.add(id);}
for(const id of itemIds) if(id>0&&!creativeSeen.has(id)){creativeIds.push(id);creativeSeen.add(id);}
const creativePaletteMissingItems=newItemIds.filter(id=>!creativeSeen.has(id));

// Run the real production item renderer for every added item.
const iconStart=gameSource.indexOf('function drawExtendedItemIcon(');
const iconEnd=gameSource.indexOf('\n// Порядок:',iconStart);
const itemCanvasStart=gameSource.indexOf('function itemCanvas(id){');
const itemCanvasEnd=gameSource.indexOf('\nfunction iconFor(id){',itemCanvasStart);
assert(iconStart>=0&&iconEnd>iconStart,'extended item icon renderer exists');
assert(itemCanvasStart>=0&&itemCanvasEnd>itemCanvasStart,'core itemCanvas exists');
const tierMatch=gameSource.match(/const TIERCOL=(\[[^\n]+\]);/);
const iconSandbox={Math,Number,String,RegExp,parseInt,Object,Array,items,hash2:()=>.5,
  document:{createElement(tag){
    const canvas={width:0,height:0,drawCount:0,getContext(){return {fillStyle:'',strokeStyle:'',lineWidth:1,fillRect(){canvas.drawCount++;},beginPath(){},moveTo(){},lineTo(){},stroke(){},fill(){},arc(){},closePath(){},save(){},restore(){}};}};
    return canvas;
  }}
};
iconSandbox.IT=coreIT;
const rendererSource=`this.TIERCOL=${tierMatch[1]}; const itemCv={};\n`+
  gameSource.slice(iconStart,iconEnd)+'\n'+gameSource.slice(itemCanvasStart,itemCanvasEnd)+'\nthis.renderItemCanvas=itemCanvas;';
vm.runInNewContext(rendererSource,iconSandbox,{filename:'production-item-canvas.js'});
const iconsWithoutDrawCalls=[];
for(const id of newItemIds){const canvas=iconSandbox.renderItemCanvas(id);if(!canvas||canvas.drawCount<1)iconsWithoutDrawCalls.push({id,name:items[id]&&items[id].name});}

// Legacy item IDs must migrate stack references but not block IDs inside chunk data.
const slots=()=>Array.from({length:27},()=>null);
const v7Save={v:7,inv:[239,240,241,242,243,250,251,252,253,254,255,256,257,258,259,260,270,271,272,273,274,275,276,277,280,281,282,283].map(id=>({id,n:1})),
  armor:[{id:280,n:1}],off:{id:243,n:1},
  tiles:[['1,2,3',{chest:true,slots:[{id:239,n:1},...slots().slice(1)]}],['2,2,2',{in:{id:250,n:1},fuel:{id:255,n:1},out:{id:280,n:1}}]],
  drops:[[255,1,0,0,1,0,0,0,0,0,0,0]],
  dims:{nether:{tiles:[['4,5,6',{chest:true,slots:[{id:243,n:1},...slots().slice(1)]}]],drops:[[250,1,0,0,1,0,0,0,0,0,0,0]]}},
  mods:[[0,0,[[7,254],[8,255]]]]};
sandbox.KubomirV8.migrateLegacySave(v7Save);
const v9Save={v:9,inv:[{id:284,n:1},{id:293,n:1},{id:256,n:1},{id:275,n:1}],mods:[[0,0,[[7,255],[8,256]]]]};
sandbox.KubomirV8.migrateLegacySave(v9Save);
const v8Save={v:8,inv:[{id:239,n:1},{id:256,n:1}],mods:[[0,0,[[7,239],[8,256]]]]};
sandbox.KubomirV8.migrateLegacySave(v8Save);
const migrationChecks={
  v7Inventory:v7Save.inv[0].id===700&&v7Save.inv[9].id===730&&v7Save.inv[10].id===709&&v7Save.inv[11].id===710&&v7Save.inv[27].id===733,
  v7Containers:v7Save.tiles[0][1].slots[0].id===700&&v7Save.tiles[1][1].in.id===705&&v7Save.tiles[1][1].fuel.id===709,
  v7ArmorOffhandDrops:v7Save.armor[0].id===730&&v7Save.off.id===704&&v7Save.drops[0][0]===709,
  dimensionStacks:v7Save.dims.nether.tiles[0][1].slots[0].id===704&&v7Save.dims.nether.drops[0][0]===705,
  placedBlocksUnchanged:v7Save.mods[0][2].map(q=>q[1]).join(',')==='254,255',
  v9Inventory:v9Save.inv.map(s=>s.id).join(',')==='700,709,710,725',
  v9PlacedBlocksUnchanged:v9Save.mods[0][2].map(q=>q[1]).join(',')==='255,256',
  v8AmbiguousIdsPreserved:v8Save.inv[0].id===239&&v8Save.mods[0][2][0][1]===239&&v8Save.inv[1].id===710,
  allMigratedToSchema10:[v7Save,v8Save,v9Save].every(s=>s.v===10)
};

// Run the real chunk wrappers to catch out-of-range typed array writes and invalid biome IDs.
const world=new FakeWorld('overworld');
const colSamples=[];
for(let x=-400;x<=400;x+=25) for(let z=-400;z<=400;z+=25){
  const col=world.column(x,z); colSamples.push(col.biome);
  assert(Number.isInteger(col.biome)&&col.biome>=0&&col.biome<64,`invalid biome id ${col.biome}`);
}
const testChunk=world.genChunk(0,0);
assert(testChunk.d instanceof Uint16Array,'chunks use Uint16Array');
assert(testChunk.d.length===16*16*128,'chunk voxel buffer has expected size');
assert([...testChunk.d].every(id=>id<1024), 'generated block ID fits registry');
const oreIds=content.blocks.filter(b=>/ORE|DEBRIS/.test(b.key)).map(b=>b.id);
const generatedWorld={chunks:0,oreBlocks:0,structures:0,newBiomeSamples:new Set()};
for(let cx=-8;cx<8;cx++) for(let cz=-8;cz<8;cz++){
  const c=world.genChunk(cx,cz); generatedWorld.chunks++;
  for(let i=0;i<c.d.length;i++) if(oreIds.includes(c.d[i])) generatedWorld.oreBlocks++;
  if(world.tiles.size) generatedWorld.structures=world.tiles.size;
  for(let z=0;z<16;z+=4) for(let x=0;x<16;x+=4){const co=world.column(cx*16+x,cz*16+z);if(co.biome>=23)generatedWorld.newBiomeSamples.add(co.biome);}
}
const netherWorld=new FakeWorld('nether');
const netherOreIds=[api.ID.NETHER_GOLD_ORE,api.ID.ANCIENT_DEBRIS].filter(Number.isInteger);
let netherOreBlocks=0,netherStructureBlocks=0;const netherBiomes=new Set();const netherMasonryIds=content.blocks.filter(b=>['ASHEN_BRICKS','BASALT_PILLAR','GOLD_TRIMMED_NETHER_BRICKS','SOUL_CRYPT_BRICKS'].includes(b.key)).map(b=>b.id);
for(let cx=-14;cx<6;cx++) for(let cz=30;cz<46;cz++){const c=netherWorld.genChunk(cx,cz);for(let i=0;i<c.d.length;i++){if(netherOreIds.includes(c.d[i]))netherOreBlocks++;if(netherMasonryIds.includes(c.d[i])||[api.ID.OBSIDIAN,api.ID.NETHER_BRICK,api.ID.BLACKSTONE,api.ID.QUARTZ_BLOCK].includes(c.d[i]))netherStructureBlocks++;}for(let z=0;z<16;z+=4)for(let x=0;x<16;x+=4)netherBiomes.add(netherWorld.column(cx*16+x,cz*16+z).biome);}
const sampledNetherChests=[...netherWorld.tiles.values()].filter(t=>t&&t.chest);let netherChestCount=sampledNetherChests.length;let netherUniqueLoot=sampledNetherChests.some(t=>(t.slots||[]).some(st=>st&&(st.id===coreIT.GHAST_TEAR||st.id===coreIT.BONE||st.id===coreID.OBSIDIAN)));
function netherHash(x,y,seed){let h=Math.imul(x+seed*11,374761393)^Math.imul(y+seed*29,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;}
const structureCells={};let netherPlannedCellCount=0;
for(let rz=-32;rz<=32;rz++)for(let rx=-32;rx<=32;rx++){
  if(netherHash(rx,rz,12345+7200)>.12)continue;
  netherPlannedCellCount++;
  const type=Math.min(5,Math.floor(netherHash(rx,rz,12345+7203)*6));
  if(!structureCells[type])structureCells[type]=[rx,rz];
}
const netherArchetypeCoverage=[];const archetypeLoot=[];
for(let type=0;type<6;type++){
  const cell=structureCells[type];if(!cell)continue;
  const [rx,rz]=cell,sx=rx*384+96+Math.floor((netherHash(rx,rz,12345+7201)-.5)*116),sz=rz*384+96+Math.floor((netherHash(rx,rz,12345+7202)-.5)*116);
  const w=new FakeWorld('nether');let masonry=0;const siteChunks=[];
  for(let cx=Math.floor((sx-24)/16);cx<=Math.floor((sx+24)/16);cx++)for(let cz=Math.floor((sz-24)/16);cz<=Math.floor((sz+24)/16);cz++){
    const c=w.genChunk(cx,cz);siteChunks.push(c);for(const id of c.d)if(id!==coreID.NETHERRACK&&id!==0)masonry++;
  }
  const stairIds=Array.from({length:4},(_,i)=>coreID.STAIRC+i);
  const stairBlocks=type===5?siteChunks.reduce((n,c)=>n+c.d.reduce((a,id)=>a+(stairIds.includes(id)?1:0),0),0):0;
  const radius=type===2?13:(type===3||type===5)?8:12;
  const sampleOffsets=[[0,0],[-radius,0],[radius,0],[0,-radius],[0,radius],[-radius,-radius],[-radius,radius],[radius,-radius],[radius,radius]];
  const baseY=Math.max(...sampleOffsets.map(([dx,dz])=>w.column(sx+dx,sz+dz).h))+1;
  const siteBlock=(wx,wy,wz)=>{const c=siteChunks.find(q=>q.cx===(wx>>4)&&q.cz===(wz>>4));return c?c.d[(wx&15)+((wz&15)*16)+wy*256]:-1;};
  const roofExitAccessible=type===5?siteBlock(sx+1,baseY+13,sz)===0&&siteBlock(sx-4,baseY+13,sz)!==0:false;
  const floorKeys=['SOUL_SOIL','BLACKSTONE_BRICKS','BLACKSTONE_BRICKS','BASALT_BRICKS','QUARTZ_BRICKS','ASH_BLOCK'];
  const floorFallbacks=[coreID.SOUL_SAND,coreID.BLACKSTONE,coreID.BLACKSTONE,coreID.BASALT,coreID.QUARTZ_BLOCK,coreID.NETHERRACK];
  const floorId=extendedBlockByKey.get(floorKeys[type])||floorFallbacks[type],groundY=w.column(sx,sz).h;
  let centerFooting=siteBlock(sx,baseY,sz)===floorId;
  for(let yy=groundY+1;yy<baseY;yy++)if(siteBlock(sx,yy,sz)!==floorId)centerFooting=false;
  const doorIds=[coreID.DOORL,coreID.DOORL+2,coreID.DOORL+4,coreID.DOORL+6,coreID.DOORH,coreID.DOORH+2,coreID.DOORH+4,coreID.DOORH+6];
  const doorBlocks=siteChunks.reduce((n,c)=>n+c.d.reduce((a,id)=>a+(doorIds.includes(id)?1:0),0),0);
  const gildedId=extendedBlockByKey.get('GILDED_BLACKSTONE');
  const gildedBlocks=siteChunks.reduce((n,c)=>n+c.d.reduce((a,id)=>a+(id===coreID.GOLDB||(gildedId&&id===gildedId)?1:0),0),0);
  const localChests=[...w.tiles.values()].filter(t=>t&&t.chest);archetypeLoot.push(...localChests);
  netherArchetypeCoverage.push({type,cell:rx+','+rz,masonry,stairBlocks,roofExitAccessible,chests:localChests.length,doorBlocks,centerFooting,gildedBlocks});
}
netherChestCount=archetypeLoot.length;
netherUniqueLoot=archetypeLoot.some(t=>(t.slots||[]).some(st=>st&&[coreIT.GHAST_TEAR,coreIT.BONE,coreIT.BLAZE_ROD,coreIT.MAGMA_CREAM,coreIT.FIRE_CHARGE,coreIT.NETHERITE_SCRAP,coreIT.QUARTZ,coreIT.GOLD_NUGGET].includes(st.id)));
// A given chunk must be byte-identical regardless of whether its neighbours were loaded first.
const [orderRx,orderRz]=structureCells[0],orderSX=orderRx*384+96+Math.floor((netherHash(orderRx,orderRz,12345+7201)-.5)*116),orderSZ=orderRz*384+96+Math.floor((netherHash(orderRx,orderRz,12345+7202)-.5)*116);
const orderCx=Math.floor(orderSX/16),orderCz=Math.floor(orderSZ/16);
const orderWorldA=new FakeWorld('nether'),orderWorldB=new FakeWorld('nether');
const orderChunkA=orderWorldA.genChunk(orderCx,orderCz);
for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(dx||dz)orderWorldB.genChunk(orderCx+dx,orderCz+dz);
const orderChunkB=orderWorldB.genChunk(orderCx,orderCz);
const netherChunkOrderDeterministic=Array.from(orderChunkA.d).every((id,i)=>id===orderChunkB.d[i]);
const smeltCount=Object.keys(api.SMELT).length;
const biomeCount=content.activeBiomes.length;
const textureTileOutOfRange=content.blocks.filter(b=>!Number.isInteger(b.tile)||b.tile<0||b.tile>=1024);

// Exercise the production World class for the two new dimensions, not a mock generator.
function auditMultiverseGeneration(){
  const classStart=gameSource.indexOf('class World{');
  const classEnd=gameSource.indexOf('\n}\n',classStart);
  assert(classStart>=0&&classEnd>classStart,'production World class is present');
  const classSource=gameSource.slice(classStart,classEnd+2);
  const noiseStart=gameSource.indexOf('function makeNoise(seed){');
  const noiseEnd=gameSource.indexOf('\nfunction hash2(',noiseStart);
  assert(noiseStart>=0&&noiseEnd>noiseStart,'production noise generator is present');
  const noiseSource=gameSource.slice(noiseStart,noiseEnd);
  const genDefs=api.defs;
  for(let id=0;id<1024;id++)if(!genDefs[id])genDefs[id]={id,name:`block ${id}`,solid:false,opaque:false,lr:0};
  const opaque=new Uint8Array(1024),solid=new Uint8Array(1024),liq=new Uint8Array(1024);
  for(let id=0;id<1024;id++){opaque[id]=genDefs[id].opaque?1:0;solid[id]=genDefs[id].solid?1:0;liq[id]=genDefs[id].liquid?1:0;}
  const ctx={CS:16,H:192,CH:16*16*192,SEA:48,BIOME:api.BIOME,ID:api.ID,IT:api.IT,defs:genDefs,OPAQUE:opaque,SOLID:solid,LIQ:liq,
    TREE:api.TREE,PLANTS:api.PLANTS,BAND:[],LOOT:[],VC:512,MC:384,K:(x,z)=>`${x},${z}`,
    hash2(x,z,s){let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(s|0,2147483629);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;},
    smooth(t){return t<=0?0:t>=1?1:t*t*(3-2*t);},Uint16Array,Int16Array,Uint8Array,Math,Number,Object,Array,Map,Set};
  vm.createContext(ctx);
  vm.runInContext(noiseSource+'\n'+classSource+'\nthis.World=World;',ctx,{timeout:10000});
  const EW=ctx.World,ID=api.ID,IT=api.IT;
  // The streaming path advances the production overworld generator in bounded
  // resumable steps and must produce the exact same deterministic chunk data.
  const syncWorld=new EW(24680,'overworld');
  const syncChunk=syncWorld.genChunk(0,0);
  const slicedWorld=new EW(24680,'overworld');
  const iterator=slicedWorld.genChunkSteps(0,0);let yielded=0,incrementalChunk=null;
  while(true){const step=iterator.next();if(step.done){incrementalChunk=step.value;break;}yielded++;}
  assert(yielded>=700,'overworld generation yields repeatedly instead of monopolizing one frame');
  assert.deepStrictEqual(Array.from(incrementalChunk.d),Array.from(syncChunk.d),'incremental generation preserves deterministic block output');
  assert.deepStrictEqual(Array.from(incrementalChunk.top),Array.from(syncChunk.top),'incremental generation preserves height maps');
  assert.deepStrictEqual(incrementalChunk.lights,syncChunk.lights,'incremental generation preserves block lights');
  const end=new EW(12345,'end');
  const centre=end.column(0,0);
  assert(centre.island&&centre.island.center&&centre.biome===api.BIOME.END_CENTER,'End central island exists at the expected location');
  assert(centre.h>=60&&centre.h<=70,'End central island is generated near Y=60–70');
  const outerSite=end._endOuterIsland(1,0),outer=end.column(Math.round(outerSite.cx),Math.round(outerSite.cz));
  assert(outer.island&&!outer.island.center&&outer.biome===api.BIOME.END_OUTER,'guaranteed outer End island exists');
  let endCrystalCount=0,endCentralBlocks=0;
  const endCoreChunks=[];
  for(let cx=-3;cx<=2;cx++)for(let cz=-3;cz<=2;cz++){
    const c=end.genChunk(cx,cz);endCoreChunks.push(c);
    for(const b of c.d){if(b===ID.END_CRYSTAL_BLOCK)endCrystalCount++;if(b===ID.END_STONE_BRICKS||b===ID.END_STONE)endCentralBlocks++;}
  }
  const endCityX=Math.floor(outerSite.cx),endCityZ=Math.floor(outerSite.cz);
  for(let cx=Math.floor((endCityX-8)/16);cx<=Math.floor((endCityX+74)/16);cx++)for(let cz=Math.floor((endCityZ-10)/16);cz<=Math.floor((endCityZ+10)/16);cz++)end.genChunk(cx,cz);
  const endCityBlocks=end.chunks.size?Array.from(end.chunks.values()).reduce((n,c)=>n+c.d.reduce((a,b)=>a+(b===(ID.END_CITY_BRICKS||ID.END_STONE)?1:0),0),0):0;
  const endChests=Array.from(end.tiles.values()).filter(t=>t&&t.chest).length;
  const chunkStorageLength=endCoreChunks[0].d.length;
  const endA=new EW(12345,'end'),endB=new EW(12345,'end'),endCx=0,endCz=0;
  const orderA=endA.genChunk(endCx,endCz);for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)if(dx||dz)endB.genChunk(endCx+dx,endCz+dz);
  const orderB=endB.genChunk(endCx,endCz);
  const endChunkOrderDeterministic=Array.from(orderA.d).every((v,i)=>v===orderB.d[i]);

  const aether=new EW(12345,'aether');
  const home=aether.column(0,0);
  assert(home.island&&home.island.center&&home.h>=90&&home.h<=100,'Aether home island exists around Y=95');
  const villageSite=aether._aetherOuterIsland(2,0),shrineSite=aether._aetherOuterIsland(-2,1);
  assert(villageSite&&shrineSite,'guaranteed Aether village and shrine island plans exist');
  let minAether=999,maxAether=-1,highIslandSeed=null;
  for(let seed=1;seed<=96;seed++){
    const w=new EW(seed,'aether'),site=w._aetherOuterIsland(2,0),col=w.column(Math.round(site.cx),Math.round(site.cz));
    minAether=Math.min(minAether,col.h);maxAether=Math.max(maxAether,col.h);if(col.h>=160)highIslandSeed=seed;
  }
  assert(minAether>=80&&maxAether<=180&&maxAether>=160,'Aether island generator supports the requested Y=80–180 height range');
  assert(highIslandSeed!==null,'at least one deterministic seed produces a high Aether island above Y=160');
  let aetherBlocks=0,aetherChests=0;
  for(let cx=-1;cx<=0;cx++)for(let cz=-1;cz<=0;cz++){const c=aether.genChunk(cx,cz);for(const b of c.d)if(b===ID.AETHER_BRICKS||b===ID.AETHER_PILLAR||b===ID.CRYSTAL_BLOCK)aetherBlocks++;}
  const makeSiteChunks=(site)=>{const sx=Math.round(site.cx),sz=Math.round(site.cz);for(let cx=Math.floor((sx-20)/16);cx<=Math.floor((sx+20)/16);cx++)for(let cz=Math.floor((sz-20)/16);cz<=Math.floor((sz+20)/16);cz++){const c=aether.genChunk(cx,cz);for(const b of c.d)if(b===ID.CLOUD_BRICKS||b===ID.AETHER_BRICKS||b===ID.AETHER_CRYSTAL_BRICKS||b===ID.AETHER_PILLAR)aetherBlocks++;}};
  makeSiteChunks(villageSite);makeSiteChunks(shrineSite);
  aetherChests=Array.from(aether.tiles.values()).filter(t=>t&&t.chest).length;
  const cloudId=ID.CLOUD_BLOCK||ID.AETHER_CLOUD;
  let cloudBlocks=0;for(const c of aether.chunks.values())for(const b of c.d)if(b===cloudId)cloudBlocks++;
  const aetherA=new EW(12345,'aether'),aetherB=new EW(12345,'aether');
  const aa=aetherA.genChunk(0,0);for(const [cx,cz] of [[-1,0],[0,-1],[-1,-1],[1,0],[0,1]])aetherB.genChunk(cx,cz);const ab=aetherB.genChunk(0,0);
  const aetherChunkOrderDeterministic=Array.from(aa.d).every((v,i)=>v===ab.d[i]);

  const portalChecks={
    fourDimensionKeys:gameSource.includes("dimWorlds={overworld:null,nether:null,end:null,aether:null}")&&gameSource.includes("dimDrops={overworld:[],nether:[],end:[],aether:[]}"),
    dimensionSwitch:gameSource.includes("const allowed=['overworld','nether','end','aether']"),
    frameActivation:gameSource.includes('function activateDimensionFrame(type,x,y,z)')&&gameSource.includes('dimensionPortalCandidateCenters(x,y,z)'),
    portalUseDuration:gameSource.includes('portalTimer>=dimensionPortalEntryDelay(portalBlock)')&&gameSource.includes('portalBlock===ID.NETHER_PORTAL?1.4:.08'),
    cooldownAndExit:gameSource.includes('portalCooldown=1.25;portalAwaitExit=true;'),
    endLowerAndUpperVoid:gameSource.includes("P.y<0||P.y>128"),
    aetherVoid:gameSource.includes("P.y<-14"),
    schema11:Number((gameSource.match(/const SAVE_SCHEMA=(\d+);/)||[])[1])===11,
    chunkHeight192:gameSource.includes('const CS=16,H=192,SEA=48,CH=CS*CS*H;')&&chunkStorageLength===16*16*192,
    aetherEyeRecipeExact:recipeList.some(r=>r.out===IT.AETHER_EYE&&r.n===1&&r.rows.join('|')==='CE'),
    endFrameRecipe:recipeList.some(r=>r.out===ID.END_PORTAL_FRAME_BLOCK&&r.n===4),
    aetherFrameRecipe:recipeList.some(r=>r.out===ID.AETHER_PORTAL_STONE&&r.n===4),
    saveAllDimensions:gameSource.includes('["overworld","nether","end","aether"]'),
    dragonPhases:gameSource.includes('function updateEndDragonAI')&&gameSource.includes("end_dragon:['Полёт','Пикирование','Ярость пустоты']"),
    queenPhases:gameSource.includes('function updateAetherQueenAI')&&gameSource.includes("aether_queen:['Кристальные стрелы','Призыв духов','Подъём облаков']"),
    storyQuests:gameSource.includes('end_portal:')&&gameSource.includes('aether_queen:')
  };
  return {end:{centralHeight:centre.h,outerHeight:outer.h,crystals:endCrystalCount,centralPlatformBlocks:endCentralBlocks,cityBlocks:endCityBlocks,chests:endChests,chunkStorageLength,chunkOrderDeterministic:endChunkOrderDeterministic},
    aether:{homeHeight:home.h,lowestSampledHeight:minAether,highestSampledHeight:maxAether,highIslandSeed,aetherStructureBlocks:aetherBlocks,chests:aetherChests,cloudBlocks,chunkOrderDeterministic:aetherChunkOrderDeterministic},portalChecks};
}
const multiverseAudit=auditMultiverseGeneration();


(async function main(){
  backupWrites.length=0;
  api.getSaveRaw=()=>JSON.stringify({v:9,seed:1});
  await sandbox.KubomirV8.backupLegacySave();
  const backupKeysForV9=[...backupWrites];
  backupWrites.length=0;
  api.getSaveRaw=()=>JSON.stringify({v:10,seed:1});
  await sandbox.KubomirV8.backupLegacySave();
  const backupForV10=backupWrites.length;
  const saveSchema=Number((gameSource.match(/const SAVE_SCHEMA=(\d+);/)||[])[1]);
  const itValues=Object.entries(coreIT);
  const duplicateCoreItemIds=itValues.filter(([k,v],i)=>itValues.findIndex(([,n])=>n===v)!==i);
  assert.strictEqual(sandbox.KubomirV8.version,'12.5.0','content registry reports the actual release version');
  const report={
    version:sandbox.KubomirV8.version,
    counts,
    itemBlockCollisions,
    duplicateCoreItemIds,
    recipeOutputsMissing:recipeOutputsMissing.length,
    recipeInputsMissing:recipeInputsMissing.length,
    blockIdsOutOfRange,
    itemIdsOutOfRange,
    newItemsMissingMetadata,
    creativePaletteMissingItems,
    iconAudit:{checked:newItemIds.length,iconsWithoutDrawCalls},
    blockQualityAudit:{shapeCount:requiredShapeKeys.length,crossPlantCount:15,transparentTextures:Object.keys(content.textureMaskStats||{}).length,oreDropAudit},
    treeFamilyCoverage,
    migrationChecks,
    chunkAudit:{typedArray:testChunk.d.constructor.name,length:testChunk.d.length,maxId:Math.max(...testChunk.d),biomeSamples:colSamples.length,extraBiomeIds:Object.keys(BIOME).filter(k=>Number.isInteger(BIOME[k])&&BIOME[k]>=23).length,generatedWorld:{chunks:generatedWorld.chunks,oreBlocks:generatedWorld.oreBlocks,structures:generatedWorld.structures,newBiomeCount:generatedWorld.newBiomeSamples.size},netherOreBlocks,netherStructureBlocks,netherChestCount,netherUniqueLoot,netherArchetypeCoverage,netherChunkOrderDeterministic,netherBiomeIds:[...netherBiomes].sort((a,b)=>a-b),netherBiomeCount:netherBiomes.size,netherPlannedCellCount,smeltCount,biomeCount,textureTileOutOfRange:textureTileOutOfRange.length},multiverseAudit,
    atlasUpdated:api.atlasTex.needsUpdate,
    backupKeysForV9,
    backupForV10,
    saveSchema
  };
  console.log(JSON.stringify(report,null,2));
  fs.writeFileSync(path.join(project,'docs/reports/TEST_REPORT_12_5_0.json'),JSON.stringify(report,null,2)+'\n');
  assert.ok(counts.blocks>=480,`expected at least 480 total blocks, got ${counts.blocks}`);
  assert.ok(counts.newBlocks>=250,`expected at least 250 new blocks, got ${counts.newBlocks}`);
  assert.ok(counts.items>=380,`expected at least 380 total items, got ${counts.items}`);
  assert.ok(counts.newRecipes>=320,`expected at least 320 new recipes, got ${counts.newRecipes}`);
  assert.strictEqual(itemBlockCollisions.length,0);
  assert.strictEqual(duplicateCoreItemIds.length,0);
  assert.strictEqual(recipeOutputsMissing.length,0);
  assert.strictEqual(recipeInputsMissing.length,0);
  assert.strictEqual(blockIdsOutOfRange.length,0);
  assert.strictEqual(itemIdsOutOfRange.length,0);
  assert.strictEqual(newItemsMissingMetadata.length,0);
  assert.strictEqual(creativePaletteMissingItems.length,0);
  assert.strictEqual(iconsWithoutDrawCalls.length,0);
  assert.strictEqual(oreDropAudit.length,12);
  assert.ok(treeFamilyCoverage.every(t=>t.ok),'all newly registered forest biomes must use their specific log and leaf blocks');
  assert.ok(gameSource.includes("cfg.kind==='jungle'?ID.JLOG"),'legacy jungle trees must retain jungle wood');
  assert.ok(gameSource.includes("cfg.kind==='cherry'?ID.BLOG") || gameSource.includes("cfg.kind==='birch'||cfg.kind==='cherry'"),'legacy cherry trees must retain their original trunk palette');
  assert.ok(Object.values(migrationChecks).every(Boolean));
  assert.strictEqual(api.atlasTex.needsUpdate,true);
  assert.strictEqual(saveSchema,11);
  assert.ok(Object.values(multiverseAudit.portalChecks).every(Boolean),'all portal, dimension, void, save and boss integration checks must pass');
  assert.strictEqual(multiverseAudit.end.crystals,8,'End central arena must generate eight crystal pillars');
  assert.strictEqual(multiverseAudit.end.chunkStorageLength,16*16*192,'production chunks must use the 192-block vertical range');
  assert.ok(multiverseAudit.end.centralPlatformBlocks>0&&multiverseAudit.end.cityBlocks>0&&multiverseAudit.end.chests>=2,'End central island, city and ship loot must generate');
  assert.ok(multiverseAudit.end.chunkOrderDeterministic,'End chunk generation must be independent of chunk load order');
  assert.ok(multiverseAudit.aether.aetherStructureBlocks>100&&multiverseAudit.aether.chests>=3,'Aether temple, village, shrine and treasure chests must generate');
  assert.ok(multiverseAudit.aether.cloudBlocks>0,'Aether cloud sea must generate cloud blocks');
  assert.ok(multiverseAudit.aether.chunkOrderDeterministic,'Aether chunk generation must be independent of chunk load order');
  assert.ok(content.structures.includes('Склеп душ')&&content.structures.includes('Разрушенный портал'),'Nether structures must be exposed in codex catalog');
  assert.ok(gameSource.includes("wither_skeleton:{name:'Визер-скелет'")&&gameSource.includes("magma_cube:{name:'Магмовый куб'")&&gameSource.includes('MODEL.wither_skeleton=')&&gameSource.includes('MODEL.magma_cube='),'Nether-specific mobs must have gameplay definitions and model rigs');
  assert.ok(generatedWorld.chunks>=200);
  assert.ok(generatedWorld.oreBlocks>0,'overworld ores must spawn in sampled chunks');
  assert.ok(netherOreBlocks>0,'Nether ores must spawn in sampled chunks');
  assert.ok(netherStructureBlocks>0,'Nether structure masonry must appear in generated chunks');
  assert.ok(netherChestCount>0,'Nether structures must register loot chests');
  assert.ok(netherUniqueLoot,'Nether structure chests must expose at least one unique Nether loot signature');
  assert.strictEqual(netherArchetypeCoverage.length,6,'all six deterministic Nether structure archetypes must be sampled');
  assert.ok(netherPlannedCellCount>400,'rare Nether structure placement must remain active across the larger sampled planning grid');
  assert.ok(netherArchetypeCoverage.every(s=>s.masonry>10&&s.chests>0),'each Nether structure archetype must generate masonry and a loot chest');
  assert.ok(netherArchetypeCoverage.every(s=>s.doorBlocks>=2),'all six Nether structure archetypes must have functional two-block doors');
  assert.ok(netherArchetypeCoverage.every(s=>s.centerFooting),'all six Nether structure archetypes must have a continuous footing to sloped terrain');
  assert.ok(netherArchetypeCoverage.every(s=>s.gildedBlocks<=2),'gilded blocks must be rare decorative accents rather than dominant structure materials');
  assert.ok(netherArchetypeCoverage.find(s=>s.type===5).stairBlocks===12,'Ashen watchtower must contain all twelve stair blocks');
  assert.ok(netherArchetypeCoverage.find(s=>s.type===5).roofExitAccessible,'Ashen watchtower must have both a roof stair exit and remaining roof deck');
  assert.ok(netherChunkOrderDeterministic,'Nether generation must not depend on chunk load order');
  assert.ok(netherBiomes.size>=3,'Nether variants must be selected by the biome classifier');
  assert.ok(generatedWorld.structures>0,'at least one new structure should generate in sampled chunks');
  assert.ok(smeltCount>=5,'all five new smelting recipes must be registered');
  assert.ok(biomeCount>=42,'active biome registry must contain at least 42 entries');
  assert.strictEqual(biomeCount,coreBname.length+29,'active biome registry should include every core and extended biome name');
  assert.strictEqual(textureTileOutOfRange.length,0);
  assert.strictEqual(v7Save.inv[9].id,730,'legacy id 254 helmet alias must migrate');
  assert.ok(generatedWorld.newBiomeSamples.size>0,'sampled terrain should select newly registered biomes');
  assert.strictEqual(backupForV10,2,'schema 10 saves must be preserved before migration to schema 11');
  assert.ok(backupKeysForV9.length>=1);
})().catch(err=>{console.error(err);process.exit(1);});
