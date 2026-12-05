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


const b=sandbox.KubomirV8.content.blockIds; console.log(Object.keys(b).filter(k=>/STONE|BASALT|END_STONE|COPPER|SOUL|PURPUR|CLOUD|AETHER|FRAME|BARREL|BEE|LANTERN|CORAL|SPONGE|DRIP|LICHEN|NETher|RED_NETHER|CHORUS|ICE|GRASS|PLANKS|BED|BANNER|SHULKER/.test(k)).sort().map(k=>k+'='+b[k]).join('\n')); console.log('stations',sandbox.KubomirV8.content.stations); console.log('decor',sandbox.KubomirV8.content.decor); console.log('families',Object.fromEntries(Object.entries(sandbox.KubomirV8.content.families).map(([k,v])=>[k,v.slice(0,3)])));
process.exit(0);
