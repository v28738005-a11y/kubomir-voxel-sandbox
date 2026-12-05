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
    this.value = ''; this.textContent = ''; this._innerHTML = ''; this.attributes = {}; this.listeners = {}; this.queries = new Map(); this.isConnected = false;
    const classes = new Set();
    this.classList = { add:(...xs)=>xs.forEach(x=>classes.add(x)), remove:(...xs)=>xs.forEach(x=>classes.delete(x)), toggle:(x,force)=>{const on=force===undefined?!classes.has(x):!!force;if(on)classes.add(x);else classes.delete(x);return on;}, contains:(x)=>classes.has(x) };
  }
  set innerHTML(v) { this._innerHTML = String(v); this.children = []; }
  get innerHTML() { return this._innerHTML; }
  appendChild(n) { this.children.push(n); n.isConnected = true; return n; }
  append(...nodes) { nodes.forEach(n=>this.appendChild(n)); }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  click() { for (const fn of this.listeners.click || []) fn({target:this,preventDefault(){},stopPropagation(){}}); }
  querySelector(sel) { if(!this.queries.has(sel)){const n=new FakeNode(sel.startsWith('#')?'div':'div');if(sel.startsWith('#'))n.id=sel.slice(1);this.queries.set(sel,n);this.appendChild(n);}return this.queries.get(sel); }
  querySelectorAll(sel) { const out=[]; const walk=n=>{for(const c of n.children){if(sel==='select'&&c.tag==='select')out.push(c);if(sel==='button'&&c.tag==='button')out.push(c);walk(c);}};walk(this);return out; }
  focus() {}
  setAttribute(k,v) { this.attributes[k] = v; }
  remove() { this.isConnected = false; }
}
const ctx2d = {
  createImageData(w,h) { return { data: new Uint8ClampedArray(w*h*4) }; },
  putImageData(){}, fillRect(){}, clearRect(){}, beginPath(){}, moveTo(){}, lineTo(){}, stroke(){}, fill(){}, arc(){}, fillText(){},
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


const v9Source = fs.readFileSync(path.join(project, 'src/systems/adventure.js'), 'utf8');
const player = { x: 0, y: 64, z: 0, yaw: 0, pitch: 0, hp: 10, food: 20, level: 20, xp: 0, effects: {}, ground: true, vx:0, vy:0, vz:0 };
const inventory = new Array(36).fill(null);
const armor = new Array(4).fill(null);
const spawned = [], damageTaken = [], messages = [], mobDamage = [];
const offhand = [null]; let playerInWater=false, survivalMode=true;
const runtimeWorld = new FakeWorld('overworld');
Object.assign(api, {
  MOBS: { spider: { name:'Паук', hp:16, hostile:true, drops:[] } }, MODEL:{}, mobs:[], villagers:[], inventory, armor,
  getPlayer:()=>player, getWorld:()=>runtimeWorld, getDimension:()=>runtimeWorld.dimension, getSeed:()=>runtimeWorld.seed, getOffhandStack:()=>offhand[0],
  getSpawn:()=>({x:0,z:0}), getMobTarget:()=>null, getHeldStack:()=>inventory[0],
  isSurvival:()=>survivalMode, isGameActive:()=>true, isBlockItem:id=>!!defs[id]||!!(items[id]&&Number.isInteger(items[id].placeBlock)&&defs[items[id].placeBlock]),
  countItem(id){return inventory.reduce((n,s)=>n+(s&&s.id===id?s.n:0),0);},
  consumeItem(id,n){let left=n;for(let i=0;i<inventory.length&&left>0;i++){const s=inventory[i];if(s&&s.id===id){const q=Math.min(s.n,left);s.n-=q;left-=q;if(!s.n)inventory[i]=null;}}return left===0;},
  addItem(id,n){let left=n,mx=(items[id]&&items[id].stack)||(defs[id]?64:1);if(mx>1)for(const s of inventory)if(s&&s.id===id&&s.n<mx){const q=Math.min(mx-s.n,left);s.n+=q;left-=q;}for(let i=0;i<inventory.length&&left>0;i++)if(!inventory[i]){const q=Math.min(mx,left);inventory[i]={id,n:q,d:0};left-=q;}return left;},
  canAddItem(id,n){let left=n,mx=(items[id]&&items[id].stack)||(defs[id]?64:1);if(mx>1)for(const s of inventory)if(s&&s.id===id)left-=Math.max(0,mx-s.n);for(const s of inventory)if(!s)left-=mx;return left<=0;},
  consumeHeld(n){const s=inventory[0];if(s){s.n-=n;if(s.n<=0)inventory[0]=null;}},
  addXP(n){player.xp+=n;}, showMsg(t){messages.push(String(t));}, spawnMob(){return null;}, spawnItem(x,y,z,id,n,vx,vz,delay,dur){spawned.push({x,y,z,id,n,vx,vz,delay,dur});},
  hurtPlayer(n,fx,fz,why){damageTaken.push({n,why});player.hp-=n;}, damageMob(m,n){mobDamage.push({type:m&&m.type,n});if(m)m.hp-=n;}, questProgress(){}, questSetProgress(){}, getQuestState:()=>({}), unlockAchievement(){},
  setInventoryDirty(){}, setStatsDirty(){}, saveGame(){}, biomeName(){return 'Равнина';}, inWater(){return playerInWater;},
  openJournal(){}, closeAddonPanel(){}, enterAddonPanel(){return true;}, exitAddonPanel(){},
  scene:null, THREE:null, setInWater(v){playerInWater=!!v;}

});
vm.runInNewContext(v9Source, sandbox, { filename:'v9-adventure.js' });
const v9 = sandbox.KubomirV9.install(api);
const content = sandbox.KubomirV8.content;

// Exercise the production block/item icon code for all registered blocks and placeable aliases.
const partSourceStart=gameSource.indexOf('function partBoxes('),partSourceEnd=gameSource.indexOf('const gW=',partSourceStart);
const blockIconStart=gameSource.indexOf('function blockIcon(id){'),blockIconEnd=gameSource.indexOf('const itemCv={},iconCache2={},itemTexCache={}',blockIconStart);
const iconStart=gameSource.indexOf('function iconFor(id){'),iconEnd=gameSource.indexOf('function itemTex(id)',iconStart);
assert.ok(partSourceStart>=0&&partSourceEnd>partSourceStart&&blockIconStart>=0&&blockIconEnd>blockIconStart&&iconStart>=0&&iconEnd>iconStart,'production geometry and icon renderer functions exist');
let iconDrawCalls=0;
function fakeIconCanvas(){
  const context={imageSmoothingEnabled:false,fillStyle:'',save(){},setTransform(){},drawImage(){iconDrawCalls++;},restore(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){}};
  return {width:44,height:44,getContext(){return context;},toDataURL(){return 'data:image/png;base64,KUBOMIR_ICON';}};
}
const iconCtx={defs,items,ID:api.ID,NB:1024,TS:32,FD:[[0,-1],[1,0],[0,1],[-1,0]],SOLID:api.SOLID,OPAQUE:api.OPAQUE,PART:api.PART,
  atlasCv:{width:1024,height:1024},iconCache:{},iconCache2:{},document:{createElement(){return fakeIconCanvas();}},itemCanvas:id=>fakeIconCanvas()};
vm.runInNewContext(gameSource.slice(partSourceStart,partSourceEnd)+gameSource.slice(blockIconStart,blockIconEnd)+gameSource.slice(iconStart,iconEnd)+'this.partBoxes=partBoxes;this.blockIcon=blockIcon;this.resolveIcon=iconFor;',iconCtx);
let renderedBlockIcons=0;
for(let id=1;id<1024;id++)if(defs[id]){
  const before=iconDrawCalls,rendered=iconCtx.blockIcon(id);
  assert.ok(rendered&&rendered.width===44&&rendered.height===44,`block ${defs[id].name} returns a 44px icon canvas`);
  assert.ok(iconDrawCalls>before,`block ${defs[id].name} draws its texture/geometry into the icon`);
  renderedBlockIcons++;
}
let aliasedIcons=0,renderedItemIcons=0;
for(const [rawId,meta] of Object.entries(items)){
  const id=Number(rawId),before=iconDrawCalls,rendered=iconCtx.resolveIcon(id);
  assert.ok(rendered&&rendered.width===44&&rendered.height===44,`item ${meta.name} returns a 44px icon canvas`);
  if(Number.isInteger(meta.placeBlock)){
    assert.ok(defs[meta.placeBlock],`icon target block exists for ${meta.name}`);
    assert.strictEqual(rendered,iconCtx.iconCache[meta.placeBlock],`inventory icon for ${meta.name} reuses its target block render`);
    aliasedIcons++;
  }else if(defs[id]){
    assert.strictEqual(rendered,iconCtx.iconCache[id],`block-backed item ${meta.name} reuses its block icon`);
  }else{
    assert.ok(iconDrawCalls>before,`standalone item ${meta.name} performs an icon draw`);
  }
  renderedItemIcons++;
}
assert.ok(renderedBlockIcons>=540,'all registered non-air blocks are rendered into icon canvases');
assert.ok(renderedItemIcons>=445,'all registered items have non-empty icon drawing paths');
assert.ok(aliasedIcons>=100,'new placeable block aliases have visible inventory icons');

// Exercise the exact DOM icon path used by renderInv: item/block -> iconURL -> iconFor -> CSS background.
const menuIconStart=gameSource.indexOf('const iconURLs={};'),menuIconEnd=gameSource.indexOf('function vib(',menuIconStart);
assert.ok(menuIconStart>=0&&menuIconEnd>menuIconStart,'production inventory menu icon adapter exists');
const menuIconCtx={iconFor:id=>iconCtx.resolveIcon(id),document:{createElement(){return {className:'',style:{backgroundImage:''}};}}};
vm.runInNewContext(gameSource.slice(menuIconStart,menuIconEnd)+'this.mkIcon=mkIcon;this.iconURL=iconURL;',menuIconCtx);
let menuIconsVerified=0;
for(const rawId of Object.keys(items)){
  const id=Number(rawId),node=menuIconCtx.mkIcon(id);
  assert.match(node.style.backgroundImage,/^url\(data:image\/png;base64,KUBOMIR_ICON\)$/,'new item '+items[id].name+' receives a non-empty CSS icon URL');
  menuIconsVerified++;
}
assert.match(gameSource,/el\.appendChild\(mkIcon\(id\)\)/,'creative catalogue inserts the shared production icon adapter');
assert.ok(menuIconsVerified>=445,'menu icon path is exercised for the full item registry');

// Exercise the exact creative-menu tab filter so all registered items are reachable from the UI.
const categoryStart=gameSource.indexOf('function creativeCategoryMatches('),categoryEnd=gameSource.indexOf('function ',categoryStart+12);
assert.ok(categoryStart>=0&&categoryEnd>categoryStart,'production creative category filter exists');
const categoryCtx={items,defs,infoName:id=>(defs[id]||items[id]||{}).name||String(id)};
vm.runInNewContext(gameSource.slice(categoryStart,categoryEnd)+'this.matches=creativeCategoryMatches;',categoryCtx);
for(const itemId of content.stations)assert.ok(categoryCtx.matches(itemId,false,'stations'),`station ${items[itemId].name} is visible in Stations tab`);
for(const row of content.potionCatalog)assert.ok(categoryCtx.matches(row.itemId,false,'potions'),`potion ${row.name} is visible in Potions tab`);
for(const row of content.enchantments)assert.ok(categoryCtx.matches(row.itemId,false,'enchantments'),`enchantment ${row.name} is visible in Enchantments tab`);
for(const itemId of content.decor)assert.ok(categoryCtx.matches(itemId,false,'decor'),`decor ${items[itemId].name} is visible in Decor tab`);
for(const [rawId,meta] of Object.entries(items))assert.ok(categoryCtx.matches(Number(rawId),false,'all'),`catalog item ${meta.name} is visible in All tab`);
for(let id=1;id<1024;id++)if(defs[id]&&!defs[id].hid&&id!==api.ID.WATER&&id!==api.ID.LAVA&&id!==api.ID.BEDROCK&&id!==api.ID.FURNACE_ON)
  assert.ok(categoryCtx.matches(id,true,'blocks'),`block ${defs[id].name} is visible in Blocks tab`);

// All twelve workstations have authored non-cubic geometry shared by world, icon and collision code.
const shapeCtx=iconCtx;

const stationShapeKeys=['FURNACE_BLAST','SMOKER_BLOCK','STONECUTTER_BLOCK','SMITHING_TABLE_BLOCK','ENCHANTING_TABLE_BLOCK','BREWING_STAND_BLOCK','ANVIL_BLOCK','LOOM_BLOCK','CARTOGRAPHY_TABLE_BLOCK','FLETCHING_TABLE_BLOCK','GRINDSTONE_BLOCK','LECTERN_BLOCK'];
const stationShapes=[];
for(const key of stationShapeKeys){
  const blockId=content.blockIds[key],d=defs[blockId];
  assert.ok(d&&d.shape&&d.part&&api.PART[blockId],`${key} is registered as a non-cubic station`);
  const boxes=shapeCtx.partBoxes(blockId,0,0,0,()=>0,true);
  assert.ok(boxes.length>=3,`${key} has a multi-part 3D model`);
  for(const box of boxes){
    assert.strictEqual(box.length,6,`${key} cuboid has six coordinates`);
    assert.ok(box.every(Number.isFinite),`${key} cuboid coordinates are finite`);
    assert.ok(box.every(v=>v>=0&&v<=1),`${key} cuboid stays inside its voxel cell`);
    assert.ok(box[0]<box[3]&&box[1]<box[4]&&box[2]<box[5],`${key} cuboid has positive volume`);
  }
  stationShapes.push({key,shape:d.shape,parts:boxes.length});
}
assert.ok(stationShapes.find(s=>s.key==='ANVIL_BLOCK').parts>=5,'anvil has a base, waist and broad horned striking surface');

// Every decorative non-cubic block must have real, finite, non-degenerate geometry.
const decorativeShapeKeys=['MOSS_CARPET_BLOCK','SNOW_LAYER_BLOCK','PETAL_BLOCK','GLOWING_MOSS_BLOCK','POINTED_DRIPSTONE','AMETHYST_BUD_SMALL','AMETHYST_BUD_MEDIUM','AMETHYST_BUD_LARGE','AMETHYST_CLUSTER','BAMBOO_BLOCK','SUGAR_CANE_BLOCK','LILY_PAD_BLOCK','TURTLE_EGG_BLOCK','SEA_PICKLE_BLOCK','ICE_SPIKE_BLOCK','BASALT_PEBBLES_BLOCK','ASH_PILE_BLOCK','CRYSTAL_SHARD_BLOCK','CLOUD_PILLAR_BLOCK','CRYSTAL_LAMP_BLOCK','AMBER_LAMP_BLOCK','GLOW_LICHEN','SCULK_VEIN'];
const decorativeShapes=[];
for(const key of decorativeShapeKeys){
  const blockId=content.blockIds[key],d=defs[blockId];
  assert.ok(d&&d.part&&d.shape&&api.PART[blockId],`${key} is registered for custom geometry`);
  const boxes=shapeCtx.partBoxes(blockId,0,0,0,()=>0,true);
  assert.ok(boxes.length>0,`${key} has visible geometry, not an invisible/empty part`);
  for(const box of boxes){
    assert.strictEqual(box.length,6,`${key} cuboid has six coordinates`);
    assert.ok(box.every(Number.isFinite),`${key} cuboid coordinates are finite`);
    assert.ok(box.every(v=>v>=0&&v<=1),`${key} cuboid stays inside its voxel cell`);
    assert.ok(box[0]<box[3]&&box[1]<box[4]&&box[2]<box[5],`${key} cuboid has positive volume`);
  }
  decorativeShapes.push({key,shape:d.shape,parts:boxes.length});
}
const crossPlantKeys=['AZALEA_BUSH_BLOCK','DEAD_BUSH_BLOCK','COBWEB_BLOCK','SEAGRASS_BLOCK','KELP_BLOCK','SOUL_FIRE_BLOCK','AETHER_VINE_BLOCK','ENDER_VINE_BLOCK','PURPLE_FIRE_BLOCK','BLOSSOM_BLOCK','GLOW_BERRY_VINE','HANGING_ROOTS','CRIMSON_ROOTS','WARPED_ROOTS','NETHER_SPROUTS'];
for(const key of crossPlantKeys){
  const blockId=content.blockIds[key],d=defs[blockId];
  assert.ok(d&&d.cross&&!d.solid&&!d.opaque,`${key} uses cutout cross geometry and non-solid collision`);
}

// Audit every non-cross PART block in the registry, including legacy doors/stairs/fences.
const allPartBlocks=[];
for(let id=1;id<defs.length;id++){
  const d=defs[id];if(!d||!d.part||d.cross)continue;
  const boxes=shapeCtx.partBoxes(id,0,0,0,()=>0,true);
  assert.ok(Array.isArray(boxes)&&boxes.length>0,`PART block ${d.name||id} has a renderable model`);
  for(const box of boxes){
    assert.ok(box.length===6&&box.every(Number.isFinite),`PART block ${d.name||id} has finite six-coordinate geometry`);
    assert.ok(box.every(v=>v>=0&&v<=1),`PART block ${d.name||id} stays within its voxel cell`);
    assert.ok(box[0]<box[3]&&box[1]<box[4]&&box[2]<box[5],`PART block ${d.name||id} has positive geometry volume`);
  }
  allPartBlocks.push({id,name:d.name||String(id),parts:boxes.length});
}

// Run the exact production texture-detail pass against a deterministic in-memory atlas.
const textureStart=gameSource.indexOf('function enrichRegisteredBlockTextures(){'),textureEnd=gameSource.indexOf('const kubomirVisualReport=',textureStart);
assert.ok(textureStart>=0&&textureEnd>textureStart,'global block texture detailing pass exists');
const texturePixels=new Uint8ClampedArray(32*32*4);
for(let i=0;i<texturePixels.length;i+=4){texturePixels[i]=120;texturePixels[i+1]=122;texturePixels[i+2]=126;texturePixels[i+3]=((i/4)%7===0)?0:255;}
const textureStore=new Map(),atlasCtx={getImageData(x,y,w,h){return {data:new Uint8ClampedArray(texturePixels)};},putImageData(img,x,y){textureStore.set(`${x},${y}`,img.data);}};
const atlasTexStub={needsUpdate:false},avgColStub=[];
const textureCtx={atlasCv:{getContext:()=>atlasCtx},defs,NB:1024,TS:32,hash2:(x,z,seed)=>{let n=Math.sin(x*127.1+z*311.7+seed*74.7)*43758.5453;return n-Math.floor(n);},atlasTex:atlasTexStub,avgCol:avgColStub};
vm.runInNewContext(gameSource.slice(textureStart,textureEnd)+'this.enrich=enrichRegisteredBlockTextures;',textureCtx);
const detailed=textureCtx.enrich();
const referencedTiles=new Set();for(const d of defs)if(d)for(const t of [d.top,d.bot,d.side])if(Number.isInteger(t)&&t>=0&&t<1024)referencedTiles.add(t);
assert.strictEqual(detailed.uniqueTiles,referencedTiles.size,'texture pass visits every tile referenced by every registered block');
assert.strictEqual(detailed.enhancedTiles,referencedTiles.size,'every referenced tile receives material-specific detailing');
assert.ok(detailed.processedPixels>0,'texture pass actually modifies material pixels');
assert.strictEqual(atlasTexStub.needsUpdate,true,'updated atlas is pushed to the GPU texture');
assert.ok(textureStore.size===referencedTiles.size,'all detailed tiles are written back into the atlas');
let changedTexturePixels=0,alphaChanges=0;
for(const pixels of textureStore.values())for(let i=0;i<pixels.length;i+=4){
  if(pixels[i]!==120||pixels[i+1]!==122||pixels[i+2]!==126)changedTexturePixels++;
  const expectedAlpha=((i/4)%7===0)?0:255;if(pixels[i+3]!==expectedAlpha)alphaChanges++;
}
assert.ok(changedTexturePixels>0,'material detail pass changes actual RGB pixel values');
assert.strictEqual(alphaChanges,0,'detail overlays preserve transparent and opaque alpha values');
assert.ok(detailed.transparentPixelsPreserved>0,'overlays skip transparent atlas pixels');

// All station, decor, and building-family catalog items must resolve to real blocks.
for (let i=0;i<content.stations.length;i++) {
  const itemId=content.stations[i], blockId=items[itemId].placeBlock;
  assert.ok(Number.isInteger(blockId)&&defs[blockId],`station ${items[itemId].name} must map to a real block`);
  assert.strictEqual(defs[blockId].dropItemId,itemId,`breaking ${items[itemId].name} must return the station item`);
}
for (let i=0;i<content.decor.length;i++) assert.ok(defs[items[content.decor[i]].placeBlock],`decor ${items[content.decor[i]].name} must be placeable`);
for (const [family, ids] of Object.entries(content.families)) for (const id of ids) assert.ok(defs[items[id].placeBlock],`${family} item ${items[id].name} must be placeable`);

// Exercise the actual core resolver and placeBlock() with one station item and one decor item.
const resolverStart=gameSource.indexOf('function placeableBlockId('), resolverEnd=gameSource.indexOf('function matId',resolverStart);
const placeStart=gameSource.indexOf('function placeBlock(){'), placeEnd=gameSource.indexOf('function yawFace()',placeStart);
assert.ok(resolverStart>=0&&resolverEnd>resolverStart&&placeStart>=0&&placeEnd>placeStart,'core placement functions exist');
function simulateAliasPlacement(itemId){
  let placed=null, consumed=0; const heldStack={id:itemId,n:1};
  const c={defs,items,ID:api.ID,H:192,SOLID:api.SOLID,LIQ:api.LIQ,PART:api.PART,P:{x:80,y:64,z:80},target:{x:1,y:64,z:1,nx:0,ny:1,nz:0},
    world:{get(){return api.ID.AIR;},setBlock(x,y,z,id){placed={x,y,z,id};return true;}},
    held:()=>heldStack,itemMetaSafe:id=>items[id]||null,survival:()=>true,consumeHeld:n=>{consumed+=n;},sfx(){},showMsg(){},questProgress(){},
    swing:0,FD:[[0,-1],[-1,0],[0,1],[1,0]],yawFace:()=>0};
  vm.runInNewContext(gameSource.slice(resolverStart,resolverEnd)+gameSource.slice(placeStart,placeEnd)+'this.placeBlock=placeBlock;this.placeableBlockId=placeableBlockId;',c);
  c.placeBlock();
  return {placed,consumed};
}
for (const id of [content.stations[4],content.decor[0]]) {
  const result=simulateAliasPlacement(id), expected=items[id].placeBlock;
  assert.ok(result.placed&&result.placed.id===expected,`core must place mapped block ${expected} for item ${id}`);
  assert.strictEqual(result.consumed,1,'survival placement consumes exactly one item');
}

// The twelve physical station blocks must all open their dedicated interfaces.
const stationKeys=['FURNACE_BLAST','SMOKER_BLOCK','STONECUTTER_BLOCK','SMITHING_TABLE_BLOCK','ENCHANTING_TABLE_BLOCK','BREWING_STAND_BLOCK','ANVIL_BLOCK','LOOM_BLOCK','CARTOGRAPHY_TABLE_BLOCK','FLETCHING_TABLE_BLOCK','GRINDSTONE_BLOCK','LECTERN_BLOCK'];
const expectedKinds=['blast','smoker','stonecutter','smithing','enchanting','brewing','anvil','loom','cartography','fletching','grindstone','lectern'];
for(let i=0;i<stationKeys.length;i++){
  const blockId=content.blockIds[stationKeys[i]];
  assert.ok(Number.isInteger(blockId)&&defs[blockId],`station block ${stationKeys[i]} exists`);
  assert.strictEqual(v9.openStation(blockId),true,`${stationKeys[i]} opens its UI`);
  assert.strictEqual(v9.getState().panelStation,expectedKinds[i],`${stationKeys[i]} opens the correct station UI`);
}

// Every potion is wired to its own valid effect and can be consumed by the production potion handler.
const potionSpecs=v9.potionEffects;
assert.strictEqual(content.potionCatalog.length,28);
for(let i=0;i<content.potionCatalog.length;i++){
  const entry=content.potionCatalog[i], meta=items[entry.itemId], spec=potionSpecs[i];
  assert.ok(meta&&meta.potion&&meta.effect===spec[1],`potion ${entry.name} has the configured effect`);
  player.hp=4; player.effects={};
  const beforeXp=player.xp;
  assert.strictEqual(v9.applyPotion(meta),true,`potion ${entry.name} is consumable`);
  if(spec[1]==='heal') assert.ok(player.hp>4,`potion ${entry.name} heals`);
  else if(spec[1]==='xp') assert.ok(player.xp>beforeXp,`potion ${entry.name} grants experience`);
  else {
    const secondary={clarity:['night'],ethereal:['night','water'],crystal:['resistance'],portal:['speed','jump'],ash:['fire','speed']};
    const keys=secondary[spec[1]]||[spec[1]];
    assert.ok(keys.some(k=>player.effects[k]>0),`potion ${entry.name} activates an effect`);
  }
}
assert.strictEqual(items[content.potionCatalog[15].itemId].effectPower,2,'poison II has enhanced potency');

// Apply a working enchantment through the actual station UI click handler.
for(let i=0;i<inventory.length;i++)inventory[i]=null;
const swordId=api.IT.SWORD+3, sharpBook=content.enchantments.find(e=>e.name==='Острота').itemId;
items[swordId]=Object.assign({},items[swordId],{tool:'sword',tier:3,dur:1561});
inventory[0]={id:swordId,n:1,d:0};inventory[1]={id:sharpBook,n:1,d:0};inventory[2]={id:v9.ids.lapis,n:1,d:0};player.level=20;
assert.strictEqual(v9.openStation(content.blockIds.ENCHANTING_TABLE_BLOCK),true);
let body=sandbox.document.body.children.find(n=>n.id==='v9Panel').querySelector('#v9Body');
let selects=[];const walk=n=>{for(const c of n.children){if(c.tag==='select')selects.push(c);walk(c);}};walk(body);
assert.ok(selects.length>=2,'enchant UI renders gear and book selectors');selects[0].value='0';selects[1].value='1';
let buttons=[];const walkButtons=n=>{for(const c of n.children){if(c.tag==='button')buttons.push(c);walkButtons(c);}};walkButtons(body);
const applyButton=buttons.find(b=>b.textContent==='Применить зачарование');assert.ok(applyButton,'enchant action button rendered');applyButton.click();
assert.strictEqual(inventory[0].ench.sharpness,1,'enchant is applied to the selected sword');
assert.strictEqual(inventory[1],null,'enchantment book is consumed');
assert.strictEqual(inventory[2],null,'lapis dust is consumed');
assert.strictEqual(player.level,18,'enchantment spends the required XP levels');
assert.ok(v9.modifyAttackDamage(10,inventory[0],'zombie')>10,'sharpness modifies real combat damage');
assert.ok(v9.modifyBreakTime(10,{ench:{efficiency:5}})<10,'efficiency modifies mining time');
assert.ok(v9.modifyIncomingDamage(10,'обычная атака')<10 || v9.modifyIncomingDamage(10,'обычная атака')===10,'damage hook returns a valid amount');

// Brew a potion through the brewing stand UI and ensure the resource is only spent when output fits.
for(let i=0;i<inventory.length;i++)inventory[i]=null;
inventory[0]={id:api.IT.APPLE,n:2,d:0};player.level=5;
assert.strictEqual(v9.openStation(content.blockIds.BREWING_STAND_BLOCK),true);
body=sandbox.document.body.children.find(n=>n.id==='v9Panel').querySelector('#v9Body');selects=[];walk(body);
assert.ok(selects.length>=1,'brewing UI renders a potion selector');selects[0].value=String(content.potionCatalog[0].itemId);
buttons=[];walkButtons(body);const brewButton=buttons.find(b=>b.textContent==='Сварить зелье');assert.ok(brewButton,'brewing action button rendered');brewButton.click();
assert.strictEqual(api.countItem(api.IT.APPLE),1,'brewing consumes one selected ingredient');
assert.strictEqual(api.countItem(content.potionCatalog[0].itemId),1,'brewing produces a real potion item');

// Stonecutter has only registered input/output block IDs and executes one recipe.
for(let i=0;i<inventory.length;i++)inventory[i]=null;
inventory[0]={id:api.ID.STONE,n:1,d:0};
assert.strictEqual(v9.openStation(content.blockIds.STONECUTTER_BLOCK),true);
body=sandbox.document.body.children.find(n=>n.id==='v9Panel').querySelector('#v9Body');buttons=[];walkButtons(body);
const stoneButton=buttons.find(b=>b.textContent.includes('Камень → гладкий камень'));
assert.ok(stoneButton,'stonecutter exposes a valid stone recipe');stoneButton.click();
assert.strictEqual(api.countItem(api.ID.STONE),0,'stonecutter consumes the input');
assert.strictEqual(api.countItem(content.blockIds.SMOOTH_STONE),1,'stonecutter creates the registered output');

// Potion ticking tests: regeneration heals; poison II causes stronger damage.
player.hp=8;player.effects={regen:6};damageTaken.length=0;v9.updateEffects(3);
assert.ok(player.hp>8,'regeneration restores health over time');
player.effects={poison:6,poisonPower:2};damageTaken.length=0;v9.updateEffects(2);
assert.ok(damageTaken.some(d=>d.n===2),'poison II damages more than poison I');

// A full inventory must prevent a station craft before its ingredients are consumed.
for(let i=0;i<inventory.length;i++)inventory[i]={id:api.IT.STICK,n:64,d:0};
inventory[0]={id:api.IT.APPLE,n:1,d:0};player.level=5;
assert.strictEqual(v9.openStation(content.blockIds.BREWING_STAND_BLOCK),true);
body=sandbox.document.body.children.find(n=>n.id==='v9Panel').querySelector('#v9Body');selects=[];walk(body);selects[0].value=String(content.potionCatalog[0].itemId);buttons=[];walkButtons(body);buttons.find(b=>b.textContent==='Сварить зелье').click();
assert.strictEqual(api.countItem(api.IT.APPLE),1,'full inventory leaves the brewing ingredient untouched');


// Validate every brewing ingredient against the live registry and execute all 28 brewing recipes.
for (let i=0;i<content.potionCatalog.length;i++) {
  const ingredient=v9.potionIngredient({index:i});
  assert.ok(Number.isInteger(ingredient)&&(items[ingredient]||defs[ingredient]),`potion ingredient ${i} resolves to a real item/block`);
  for(let j=0;j<inventory.length;j++)inventory[j]=null;
  inventory[0]={id:ingredient,n:1,d:0};player.level=12;
  v9.openStation(content.blockIds.BREWING_STAND_BLOCK);
  body=sandbox.document.body.children.find(n=>n.id==='v9Panel').querySelector('#v9Body');selects=[];walk(body);
  selects[0].value=String(content.potionCatalog[i].itemId);buttons=[];walkButtons(body);
  const button=buttons.find(b=>b.textContent==='Сварить зелье');assert.ok(button,`brewing action exists for potion ${i}`);button.click();
  assert.strictEqual(api.countItem(content.potionCatalog[i].itemId),1,`brewing produces potion ${i}`);
  assert.strictEqual(api.countItem(ingredient),0,`brewing consumes ingredient for potion ${i}`);
}

// Every enchantment book is registered and has a real supported category.
assert.strictEqual(content.enchantments.length,32);
for(const e of content.enchantments){
  const book=items[e.itemId];assert.ok(book,`enchantment book ${e.name} exists`);
  assert.ok(book.enchantKey&&v9.enchantments.some(x=>x.key===book.enchantKey),`enchantment ${e.name} maps to a runtime effect`);
}

function clearInventory(){for(let i=0;i<inventory.length;i++)inventory[i]=null;}
function panelBody(){return sandbox.document.body.children.find(n=>n.id==='v9Panel').querySelector('#v9Body');}
function getButtons(){buttons=[];walkButtons(panelBody());return buttons;}
function openStation(key){assert.strictEqual(v9.openStation(content.blockIds[key]),true,`${key} station opens`);return panelBody();}
function clickButton(label){const bs=getButtons(),b=bs.find(x=>typeof label==='function'?label(x.textContent):x.textContent===label);assert.ok(b,`station action button found: ${String(label)}`);b.click();return b;}

// Anvil repairs damaged equipment and charges the correct material + XP.
clearInventory();inventory[0]={id:swordId,n:1,d:800};inventory[1]={id:api.IT.DIAMOND,n:1,d:0};player.level=10;
body=openStation('ANVIL_BLOCK');selects=[];walk(body);selects[0].value='0';clickButton('Починить выбранный предмет');
assert.ok(inventory[0].d<800&&inventory[0].d>=0,'anvil repairs durability');
assert.strictEqual(api.countItem(api.IT.DIAMOND),0,'anvil consumes repair material');assert.strictEqual(player.level,8,'anvil consumes two XP levels');
// Low-tier repairs use block materials; the station accepts both item registry and block registry IDs.
items[api.IT.PICK]=Object.assign({},items[api.IT.PICK],{name:'Деревянная кирка',tool:'pick',tier:0,dur:59});
items[api.IT.PICK+1]=Object.assign({},items[api.IT.PICK+1],{name:'Каменная кирка',tool:'pick',tier:1,dur:131});
clearInventory();inventory[0]={id:api.IT.PICK,n:1,d:50};inventory[1]={id:api.ID.PLANKS,n:1,d:0};player.level=10;
body=openStation('ANVIL_BLOCK');selects=[];walk(body);selects[0].value='0';clickButton('Починить выбранный предмет');
assert.ok(inventory[0].d<50,'wood tool repairs using plank block material');assert.strictEqual(api.countItem(api.ID.PLANKS),0,'wood repair consumes planks');
clearInventory();inventory[0]={id:api.IT.PICK+1,n:1,d:110};inventory[1]={id:api.ID.COBBLE,n:1,d:0};player.level=10;
body=openStation('ANVIL_BLOCK');selects=[];walk(body);selects[0].value='0';clickButton('Починить выбранный предмет');
assert.ok(inventory[0].d<110,'stone tool repairs using cobblestone block material');assert.strictEqual(api.countItem(api.ID.COBBLE),0,'stone repair consumes cobblestone');

// Anvil merge correctly combines durability and same-level enchantments.
clearInventory();inventory[0]={id:swordId,n:1,d:1500,ench:{sharpness:1}};inventory[1]={id:swordId,n:1,d:1500,ench:{sharpness:1}};player.level=10;
body=openStation('ANVIL_BLOCK');selects=[];walk(body);selects[1].value='0';selects[2].value='1';clickButton('Объединить предметы');
assert.strictEqual(inventory[0].ench.sharpness,2,'anvil combines equal enchantment levels');
assert.ok(inventory[0].d>0&&inventory[0].d<1500,'anvil uses remaining durability of both inputs instead of resetting damage');
assert.strictEqual(inventory[1],null,'anvil consumes second item');

// Smithing preserves the old tool's enchantments and relative durability.
clearInventory();const diamondPick=api.IT.PICK+3;items[diamondPick]=Object.assign({},items[diamondPick],{tool:'pick',tier:3,dur:1561});
items[api.IT.NPICK]=Object.assign({},items[api.IT.NPICK],{dur:1872});
inventory[0]={id:diamondPick,n:1,d:390,ench:{efficiency:2}};inventory[1]={id:api.IT.NETHERITE_INGOT,n:1,d:0};
body=openStation('SMITHING_TABLE_BLOCK');clickButton(t=>t.includes('→ '+items[api.IT.NPICK].name));
const upgraded=inventory.find(x=>x&&x.id===api.IT.NPICK);assert.ok(upgraded,'smithing creates netherite pick');
assert.strictEqual(upgraded.ench.efficiency,2,'smithing preserves enchantments');assert.ok(upgraded.d>0&&upgraded.d<500,'smithing preserves relative wear');

// Grindstone removes enchantments and returns their XP levels.
clearInventory();inventory[0]={id:swordId,n:1,d:10,ench:{sharpness:2,unbreaking:1}};player.level=4;
body=openStation('GRINDSTONE_BLOCK');selects=[];walk(body);selects[0].value='0';clickButton('Очистить предмет');
assert.strictEqual(inventory[0].ench,undefined,'grindstone removes all enchantments');assert.strictEqual(player.level,7,'grindstone refunds enchantment levels');
// Grindstone must never remove binding/vanishing curses, and refunds only normal enchantments.
clearInventory();inventory[0]={id:api.IT.ARM_I,n:1,d:0,ench:{protection:2,curse_binding:1,curse_vanish:1}};player.level=0;
body=openStation('GRINDSTONE_BLOCK');selects=[];walk(body);selects[0].value='0';clickButton('Очистить предмет');
assert.deepStrictEqual(Object.keys(inventory[0].ench).sort(),['curse_binding','curse_vanish'],'grindstone retains both curses');assert.strictEqual(player.level,2,'grindstone refunds only removable enchantment levels');
clearInventory();inventory[0]={id:api.IT.ARM_I,n:1,d:0,ench:{curse_binding:1}};player.level=0;
body=openStation('GRINDSTONE_BLOCK');selects=[];walk(body);selects[0].value='0';clickButton('Очистить предмет');
assert.strictEqual(inventory[0].ench.curse_binding,1,'cursed-only item remains unchanged');assert.strictEqual(player.level,0,'cursed-only item does not grant free XP');

// Fletching, loom, blast furnace and smoker all consume inputs and produce actual registered outputs.
clearInventory();inventory[0]={id:api.IT.FLINT,n:1,d:0};inventory[1]={id:api.IT.STICK,n:1,d:0};inventory[2]={id:api.IT.FEATHER,n:1,d:0};
body=openStation('FLETCHING_TABLE_BLOCK');clickButton('Сделать 8 стрел');assert.strictEqual(api.countItem(api.IT.ARROW),8,'fletching crafts eight arrows');
clearInventory();const bannerId=content.families.banner[0],bannerDye=content.dyes[0];
assert.ok(Number.isInteger(bannerDye),'loom dye id exists');inventory[0]={id:api.ID.WOOLW,n:1,d:0};inventory[1]={id:bannerDye,n:1,d:0};
body=openStation('LOOM_BLOCK');clickButton(items[bannerId].name);assert.strictEqual(api.countItem(bannerId),1,'loom creates selected banner');
clearInventory();inventory[0]={id:api.ID.IRON,n:1,d:0};body=openStation('FURNACE_BLAST');clickButton(t=>t.includes('Железная руда → железный слиток'));assert.strictEqual(api.countItem(api.IT.IRON),1,'blast furnace converts ore block into ingot');
clearInventory();inventory[0]={id:api.IT.BEEF,n:1,d:0};body=openStation('SMOKER_BLOCK');clickButton('Приготовить говядину');assert.strictEqual(api.countItem(api.IT.STEAK),1,'smoker cooks beef');

// Cartography table creates physical maps, surveys areas, and stores named waypoints.
clearInventory();inventory[0]={id:v9.ids.paper,n:8,d:0};inventory[1]={id:v9.ids.compass,n:1,d:0};
body=openStation('CARTOGRAPHY_TABLE_BLOCK');clickButton('Создать карту исследователя');assert.strictEqual(api.countItem(api.IT.EXPLORER_MAP),1,'cartography crafts physical explorer map');
clearInventory();inventory[0]={id:api.IT.EXPLORER_MAP,n:1,d:0};inventory[1]={id:api.IT.EMERALD,n:2,d:0};
body=openStation('CARTOGRAPHY_TABLE_BLOCK');clickButton('Снять карту окрестностей');assert.strictEqual(api.countItem(api.IT.EXPLORER_MAP),0,'survey consumes map');
assert.ok(Object.keys(v9.getState().mapExplored).length>=1000,'survey reveals the map area');
body=openStation('CARTOGRAPHY_TABLE_BLOCK');const inputs=[];const walkInputs=n=>{for(const c of n.children){if(c.tag==='input')inputs.push(c);walkInputs(c);}};walkInputs(body);assert.ok(inputs.length,'cartography waypoint input rendered');inputs[0].value='Моя база';clickButton('Отметить текущие координаты');
assert.strictEqual(v9.getState().waypoints[0].name,'Моя база','cartography saves named waypoint');

// The lectern has four persistent research actions, not just a read-only lore page.
clearInventory();inventory[0]={id:api.IT.GHAST_TEAR,n:3,d:0};player.level=20;
body=openStation('LECTERN_BLOCK');clickButton('Начать исследование: Алхимик');assert.strictEqual(v9.getState().research.alchemist,true,'lectern unlocks alchemist research');
player.effects={};v9.applyPotion(items[content.potionCatalog[2].itemId]);assert.ok(player.effects.regen>=93,'alchemist research extends potion duration');
clearInventory();inventory[0]={id:api.IT.EMERALD,n:4,d:0};player.level=20;
body=openStation('LECTERN_BLOCK');clickButton('Начать исследование: Картограф');assert.strictEqual(v9.getState().research.cartographer,true,'lectern unlocks cartographer research');
clearInventory();inventory[0]={id:v9.ids.relic,n:3,d:0};player.level=20;
body=openStation('LECTERN_BLOCK');clickButton('Начать исследование: Охотник');assert.strictEqual(v9.getState().research.hunter,true,'lectern unlocks hunter research');
assert.ok(v9.getLootMultiplier()>1.3,'hunter research increases loot multiplier');
clearInventory();inventory[0]={id:api.IT.EMERALD,n:6,d:0};player.level=20;
api.villagers=[{x:player.x,z:player.z,key:'12,7:resident'}];body=openStation('LECTERN_BLOCK');clickButton('Начать исследование: Дипломат');
assert.strictEqual(v9.getState().research.diplomat,true,'lectern unlocks diplomat research');
const beforeRep=v9.getState().villageReputation;v9.onMobKilled({type:'spider',x:player.x,z:player.z});assert.strictEqual(v9.getState().villageReputation-beforeRep,3,'diplomat research triples village reputation gain');
// Creative-mode kills may reveal creatures in the bestiary, but must not mint relics, reputation or quest rewards.
const relicsBeforeCreative=v9.getState().relics, relicCountBeforeCreative=api.countItem(v9.ids.relic), repBeforeCreative=v9.getState().villageReputation;
survivalMode=false;v9.onMobKilled({type:'stone_titan',x:player.x,z:player.z});v9.onMobKilled({type:'spider',x:player.x,z:player.z});
assert.strictEqual(v9.getState().relics,relicsBeforeCreative,'creative titan kill grants no relic counter');
assert.strictEqual(api.countItem(v9.ids.relic),relicCountBeforeCreative,'creative kill grants no relic items');
assert.strictEqual(v9.getState().villageReputation,repBeforeCreative,'creative kills grant no village reputation');survivalMode=true;

// Boats in Creative are not consumed and must not be duplicated when the player exits.
const testBoatId=content.boats[0];
items[testBoatId].stack=1;
clearInventory();inventory[0]={id:testBoatId,n:1,d:0};
playerInWater=true;survivalMode=false;
assert.strictEqual(v9.useItem(testBoatId),true,'creative player can place a boat on water');
assert.strictEqual(api.countItem(testBoatId),1,'creative boat placement does not consume the boat');
assert.strictEqual(v9.getState().boat.consumed,false,'creative boat records that no inventory item was consumed');
const creativeBoatSave=v9.snapshot();assert.strictEqual(creativeBoatSave.boat.consumed,false,'creative boat consumption state is saved');
v9.load(creativeBoatSave);playerInWater=false;spawned.length=0;v9.updateBoat(.016);
assert.strictEqual(v9.isInBoat(),false,'leaving water exits a creative boat');
assert.strictEqual(api.countItem(testBoatId),1,'exiting a creative boat does not duplicate it');
assert.strictEqual(spawned.length,0,'creative boat exit does not drop an extra boat');

// Survival boats are consumed on launch and returned exactly once on exit.
clearInventory();inventory[0]={id:testBoatId,n:1,d:0};playerInWater=true;survivalMode=true;
assert.strictEqual(v9.useItem(testBoatId),true,'survival player can place a boat');
assert.strictEqual(api.countItem(testBoatId),0,'survival boat placement consumes one boat');
assert.strictEqual(v9.getState().boat.consumed,true,'survival boat records consumption');
playerInWater=false;v9.updateBoat(.016);
assert.strictEqual(api.countItem(testBoatId),1,'survival boat is returned once on exit');
assert.strictEqual(v9.isInBoat(),false,'survival boat exits cleanly');

// A full inventory must drop overflow with the core spawnItem(x,y,z,id,count,...) signature.
clearInventory();items[api.IT.BOW].stack=1;
for(let i=0;i<inventory.length;i++)inventory[i]={id:api.IT.BOW,n:1,d:0};
spawned.length=0;survivalMode=true;
v9.onMobKilled({type:'stone_titan',x:player.x,z:player.z});
assert.strictEqual(v9.getState().relics>=3,true,'stone titan reward is counted when inventory is full');
const overflowDrop=spawned[spawned.length-1];
assert.ok(overflowDrop,'overflow reward is spawned into the world');
assert.strictEqual(overflowDrop.id,v9.ids.relic,'overflow drop carries the relic item ID');
assert.strictEqual(overflowDrop.n,3,'overflow drop preserves the complete reward count');
assert.strictEqual(overflowDrop.x,player.x,'overflow drop uses the player X coordinate');
assert.strictEqual(overflowDrop.y,player.y+.6,'overflow drop uses a position above the player');
assert.strictEqual(overflowDrop.z,player.z,'overflow drop uses the player Z coordinate');
assert.strictEqual(overflowDrop.x===v9.ids.relic,false,'item ID is not accidentally passed as the X coordinate');

// Map markers and research upgrades survive save/load.
const persistent=v9.snapshot();v9.load(persistent);
assert.strictEqual(v9.getState().waypoints[0].name,'Моя база','waypoints survive save/load');
assert.strictEqual(v9.getState().research.hunter,true,'research survives save/load');

// Context-sensitive enchantments do not accidentally affect unrelated damage types.
api.armor=[{id:api.IT.ARM_I,n:1,d:0,ench:{fire:4}}];
assert.strictEqual(v9.modifyIncomingDamage(10,'обычная атака'),10,'fire protection does not reduce generic melee damage');
assert.ok(v9.modifyIncomingDamage(10,'Сгорел в лаве')<10,'fire protection reduces fire damage');
api.armor=[{id:api.IT.ARM_I,n:1,d:0,ench:{thorns:2}}];mobDamage.length=0;api.mobs=[{type:'zombie',x:1,z:1,hp:20}];
assert.strictEqual(v9.modifyIncomingDamage(10,'обычная атака',1,1),10,'thorns does not reduce incoming damage');
assert.strictEqual(mobDamage.length,1,'thorns reflects damage to attacker');
assert.strictEqual(v9.modifyIncomingDamage(10,'Разбился при падении'),10,'slow falling is not assumed without active effect');
player.effects={slowfall:5};assert.strictEqual(v9.modifyIncomingDamage(10,'Разбился при падении'),0,'slow falling prevents fall damage');
player.effects={fire:5};assert.strictEqual(v9.modifyIncomingDamage(10,'Сгорел в лаве'),0,'fire resistance prevents lava damage');
api.armor=[{id:api.IT.ARM_I,n:1,d:0,ench:{protection:4}}];assert.ok(v9.modifyIncomingDamage(10,'обычная атака')<10,'protection reduces generic damage');

// Verify bow quick-charge remains mapped to draw speed, not melee cooldown.
assert.match(gameSource,/if\(useHeld&&hs&&hs\.id===IT\.BOW\)\{const q=hs\.ench&&hs\.ench\.quick_charge\|\|0;bowT=Math\.min\(1,bowT\+dt\*\(1\+\.35\*q\)\);\}/,'quick charge still accelerates bow draw');
const attackMobSource=gameSource.slice(gameSource.indexOf('function attackMob('),gameSource.indexOf('function ',gameSource.indexOf('function attackMob(')+12));
assert.ok(!attackMobSource.includes('quick_charge'),'quick charge no longer changes melee attack cooldown');

// Exercise the remaining enchantment hooks: bow, loot, mining context, shield and mending.
const bow={id:api.IT.BOW,ench:{multishot:1,piercing:3,flame:1,infinity:1,quick_charge:2}};
assert.strictEqual(v9.getArrowCount(bow),3,'multishot produces three projectiles');
assert.strictEqual(v9.canConsumeArrow(bow),false,'infinity preserves the arrow');
assert.strictEqual(v9.getArrowDamage(.7,bow),v9.getArrowDamage(.7,null),'piercing changes arrow penetration rather than base damage');
assert.strictEqual(v9.isFlamingArrow(bow),true,'flame marks arrows for fire damage');
// Core arrow collision applies real penetration and fire-over-time, not merely catalogue flags.
const hitStart=gameSource.indexOf('function applyPlayerArrowMobHit('),hitEnd=gameSource.indexOf('function updateArrows(',hitStart);
assert.ok(hitStart>=0&&hitEnd>hitStart,'player arrow collision helper exists');
let arrowDamageEvents=[];const arrowCtx={Set,MOBS:{zombie:{},ash_beast:{fireImmune:true}},damageMob(m,d){arrowDamageEvents.push({type:m.type,d});m.hp-=d;}};
vm.runInNewContext(gameSource.slice(hitStart,hitEnd)+'this.applyPlayerArrowMobHit=applyPlayerArrowMobHit;',arrowCtx);
const arrow={dmg:7,x:2,z:3,vx:1,vz:1,flame:true,pierceRemaining:1,hitMobs:new Set()};
const targetA={type:'zombie',hp:20},targetB={type:'spider',hp:20},immuneTarget={type:'ash_beast',hp:20};
assert.strictEqual(arrowCtx.applyPlayerArrowMobHit(arrow,targetA),false,'piercing arrow continues after first target');
assert.strictEqual(targetA.fireT,4,'flame arrow ignites a non-immune target for four seconds');
assert.strictEqual(arrowCtx.applyPlayerArrowMobHit(arrow,targetA),false,'same target cannot be hit repeatedly by one piercing arrow');
assert.strictEqual(arrowDamageEvents.length,1,'already-hit target does not receive duplicate arrow damage');
assert.strictEqual(arrowCtx.applyPlayerArrowMobHit(arrow,targetB),true,'piercing arrow stops after its final allowed target');
const fireProof={dmg:5,x:0,z:0,vx:0,vz:0,flame:true,pierceRemaining:0};
arrowCtx.applyPlayerArrowMobHit(fireProof,immuneTarget);assert.strictEqual(immuneTarget.fireT,undefined,'fire-immune ash beast does not receive burning');
assert.match(gameSource,/if\(m\.fireT>0\)/,'burning arrow effect ticks in the mob update loop');
assert.ok(v9.getLootMultiplier()>1,'looting increases mob loot');
const underwaterTool={ench:{underwater:2,aqua:1}};
playerInWater=false;const dryBreak=v9.modifyBreakTime(10,underwaterTool);
playerInWater=true;const wetBreak=v9.modifyBreakTime(10,underwaterTool);
assert.ok(wetBreak<dryBreak,'underwater mining enchantments only improve mining while wet');
playerInWater=false;
const silkDrops=v9.modifyBlockDrops(api.ID.STONE,[[api.ID.STONE,1]],{ench:{silk_touch:1}});assert.strictEqual(silkDrops.length,1,'silk touch returns one block drop');assert.strictEqual(silkDrops[0][0],api.ID.STONE,'silk touch preserves the block ID');
const soulArmor={ench:{soul_speed:2,swift_sneak:2,depth_stride:2}};
api.armor=[soulArmor];
assert.ok(v9.modifyMoveSpeed(5,true,true,api.ID.SOUL_SAND)>5,'soul speed, swift sneak and depth stride affect movement');
api.armor=[];
const shieldId=api.IT.SHIELD;items[shieldId]=Object.assign({},items[shieldId],{shield:true,dur:336});
offhand[0]={id:shieldId,n:1,d:0,ench:{protection:2,fire:2,thorns:1,vitality:1}};
assert.ok(v9.modifyIncomingDamage(10,'обычная атака')<10,'offhand shield enchantments reduce incoming damage');
assert.ok(v9.modifyIncomingDamage(10,'Сгорел в лаве')<10,'offhand shield fire protection is contextual');
assert.strictEqual(v9.canEnchant(items[shieldId],v9.enchantments.find(e=>e.key==='protection')),true,'shield accepts defensive enchantments');
assert.strictEqual(v9.canEnchant(items[shieldId],v9.enchantments.find(e=>e.key==='soul_speed')),false,'shield rejects movement enchantments with no shield effect');
// Mending selects a damaged offhand shield when no held/armour target is available.
api.armor=[];inventory[0]={id:api.IT.STICK,n:1,d:0};offhand[0]={id:shieldId,n:1,d:80,ench:{mending:1}};v9.onXpGained(20);
assert.ok(offhand[0].d<80,'mending repairs an eligible offhand shield with XP');

// Guard against the prior offhand/curse bypasses in the production inventory/death handlers.
assert.match(gameSource,/if\(!\(o\.ench&&o\.ench\.curse_vanish\)\)spawnItem/,'curse of vanishing also removes offhand items');
assert.match(gameSource,/if\(!\(cursor\.ench&&cursor\.ench\.curse_vanish\)\)spawnItem/,'curse of vanishing also removes cursor-carried items on death');
assert.match(gameSource,/if\(it\.shield\)\{useHeld=true;return;\}/,'main-hand shield raises on use');
assert.match(gameSource,/if\(offArr\[0\]&&items\[offArr\[0\]\.id\]&&items\[offArr\[0\]\.id\]\.shield\)\{useHeld=true;return;\}/,'offhand shield raises on use');
assert.match(gameSource,/wearShieldStack\(offShield\|\|mainShield,!!offShield\)/,'blocking wears down the actual shield stack');
assert.match(gameSource,/canTake:s=>!survival\(\)\|\|!\(s\.ench&&s\.ench\.curse_binding\)/,'binding curse blocks inventory extraction in survival');
assert.match(gameSource,/offArr\[0\]\.ench\.curse_binding&&survival\(\)/,'binding curse blocks the swap-hands hotkey');
assert.match(gameSource,/getOffhandStack:\(\)=>offArr\[0\]/,'offhand item is connected to the RPG mechanics adapter');

assert.ok(!v9Source.includes('Проверка механик 12.3'),'obsolete developer test button is removed from the player menu');
assert.match(v9Source,/api\.spawnItem\(p\.x, p\.y \+ \.6, p\.z, id, left/,'inventory overflow uses the engine spawnItem argument order');
assert.doesNotMatch(v9Source,/api\.spawnItem\(id,|api\.spawnItem\(boat\.id/,'no adventure helper passes item IDs as world coordinates');

const runtimeReport={
  release:'12.5.0',runtimeMechanics:'passed',stationItems:content.stations.length,decorItems:content.decor.length,
  visualAudit:{renderedBlockIcons:renderedBlockIcons,renderedItemIcons:renderedItemIcons,menuIconsVerified:menuIconsVerified,iconDrawCalls:iconDrawCalls,aliasedItemIcons:aliasedIcons,stationShapes:stationShapes.length,stationShapeParts:stationShapes.reduce((n,s)=>n+s.parts,0),stationShapeDetails:stationShapes,decorativeShapes:decorativeShapes.length,decorativeShapeParts:decorativeShapes.reduce((n,s)=>n+s.parts,0),decorativeShapeDetails:decorativeShapes,allPartBlockDetails:allPartBlocks,crossPlantShapes:crossPlantKeys.length,crossPlantKeys:crossPlantKeys,allPartBlocks:allPartBlocks.length,allPartBlockParts:allPartBlocks.reduce((n,s)=>n+s.parts,0),detailedAtlasTiles:detailed.enhancedTiles,changedTexturePixels:changedTexturePixels,transparentPixelsPreserved:detailed.transparentPixelsPreserved,registeredBlocks:detailed.blocks},
  coloredFamilies:Object.fromEntries(Object.entries(content.families).map(([k,v])=>[k,v.length])),stationsOpened:stationKeys.length,
  potions:content.potionCatalog.length,enchantments:content.enchantments.length,stationCrafts:['enchant','brew','stonecutter','anvil-repair','anvil-merge','wood-and-stone-repair','smithing','grindstone','curse-preservation','fletching','loom','blast-furnace','smoker','cartography','lectern-research'],
  potionTicks:['regeneration','poisonII'],inventoryOverflowSafe:true,worldDropsUseCoreSignature:true,creativeBoatNoDupes:true,survivalBoatReturn:true,corePlacementAliases:true,all28BrewingRecipes:true,all32EnchantmentBooks:true,all12StationActions:true,contextualDamageEffects:true,persistentResearchAndWaypoints:true,offhandShieldAndCurses:true,creativeRewardGating:true,bowPenetrationAndBurning:true,bowAndMiningEnchantments:true
};
fs.writeFileSync(path.join(project,'docs/reports/VISUAL_BLOCKS_REPORT_12_5_0.json'),JSON.stringify(runtimeReport,null,2)+'\n');
console.log(JSON.stringify(runtimeReport,null,2));
