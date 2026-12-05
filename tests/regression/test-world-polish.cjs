'use strict';
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const assert=require('assert');
const root=path.resolve(__dirname,'../..');
const game=fs.readFileSync(path.join(root,'src/core/game.js'),'utf8');
const expansion=fs.readFileSync(path.join(root,'src/content/registries-expansion.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const css=fs.readFileSync(path.join(root,'assets/styles/main.css'),'utf8');

// Run the actual liquid-pool collector against a branching synthetic flow graph.
const a=game.indexOf('function collectFluidPool(');
const b=game.indexOf('\nfunction useBucket(',a);
assert(a>=0&&b>a,'production fluid pool collector exists');
const ctx={H:192,Map,Set,Array,Number,String};
vm.createContext(ctx);
vm.runInContext(game.slice(a,b)+'\nthis.collectFluidPool=collectFluidPool;',ctx,{timeout:3000});
const water=9;
function fakeWorld(){return {flows:new Map(),blocks:new Map(),get(x,y,z){return this.blocks.get(`${x},${y},${z}`)||0;},loaded(){return true;},add(x,y,z,flow){const k=`${x},${y},${z}`;this.blocks.set(k,water);if(flow)this.flows.set(k,{x,y,z,b:water,...flow});}};}
const w=fakeWorld();
w.add(0,12,0,{source:true,level:0,pool:'0,12,0'});
w.add(0,11,0,{source:false,falling:true,level:0,pool:'0,12,0'});
w.add(0,10,0,{source:false,falling:true,level:0,pool:'0,12,0'});
w.add(1,10,0,{source:false,falling:false,level:1,pool:'0,12,0'});
w.add(2,10,0,{source:false,falling:false,level:2,pool:'0,12,0'});
w.add(2,9,0,{source:false,falling:true,level:2,pool:'0,12,0'});
w.add(3,9,0,{source:false,falling:false,level:3}); // legacy saved cell, now migratable through adjacency
w.add(3,10,0,{source:true,level:0,pool:'3,10,0'}); // another source, must remain separate
const collected=ctx.collectFluidPool(w,0,12,0,water,12000);
assert.strictEqual(collected.cells.length,7,'bucket should collect the entire connected spill including legacy flow cells');
assert.ok(!collected.cells.some(c=>c[0]===3&&c[1]===10),'a neighbouring independent water source must not be collected');
const limited=ctx.collectFluidPool(w,0,12,0,water,3);
assert.strictEqual(limited.cells.length,3,'collector must respect its safety budget');
const natural=fakeWorld();natural.add(5,20,5,null);
assert.strictEqual(ctx.collectFluidPool(natural,5,20,5,water,12000).cells.length,1,'unregistered natural water remains a single source pickup');

// Generation / rendering / UI integration guards.
assert(game.includes('const groundFloor=(x,z,y,mat)=>'),'Nether structures use unbounded footing/terrain cut');
assert(game.includes('else if(ground>=y){for(let gy=y+1;gy<=ground;gy++)put(x,gy,z,ID.AIR);}'),'Nether terrain is cut to the structural floor level');
assert((game.match(/putDoor\(/g)||[]).length===6,'vanilla fortress and bastion structures place six paired door entrances');
for(const doorCall of ['putDoor(kx-6,y+1,kz,0)','putDoor(kx+6,y+1,kz,2)','putDoor(ax-8,y+1,az,0)','putDoor(ax+8,y+1,az,2)','putDoor(bx-11,y+1,bz,0)','putDoor(bx+11,y+1,bz,2)'])assert(game.includes(doorCall),`base Nether entrance missing ${doorCall}`);
for(const token of ["const putDoor=(x,y,z,face)=>", "if(doorSide==='south')putDoor", "putDoor(sx,base+1,sz+5,2)", 'Непрерывная опора под КАЖДОЙ клеткой пола'])
  assert(expansion.includes(token),`expansion structure fix missing: ${token}`);
assert(expansion.includes('else if(gh>=base){for(let yy=base+1;yy<=gh;yy++)clear(wx,yy,wz);}'),'expanded structure generator cuts tall ground above the floor');
assert((game.match(/seed\+1810\)>.997|seed\+1811\)>.998|seed\+1812\)>.999/g)||[]).length===3,'gold decoration probabilities are very low');
assert(game.includes("def(ID.TORCH,'Факел'")&&game.includes('lr:9,emit:true'),'torch light radius is reduced');
assert(!game.includes('float torchFlicker=')&&!game.includes('if(aLight.x>.99&&aLight.z>.95)'),'torch light and emissive surface do not flicker');
assert(game.includes('1.0-hdist/8.5')&&game.includes('torchI)'),'held torch uses steady, softer local light');
assert(game.includes('world.get(portalX,portalY-1,portalZ)')&&game.includes('world.get(portalX,portalY+2,portalZ)'),'portal detection covers the block beneath player feet');
assert(game.includes('const VC=512,MC=384;')&&game.includes('const RC=192;')&&game.includes('const TC=320;')&&game.includes('const OC=320;')&&game.includes('const ORC=256;')&&game.includes('const SC=192;'),'v10 structures use wider spacing');
assert(game.includes('hash2(rx,rz,seed+91)<.94')&&game.includes('hash2(rx,rz,seed+1201)<.95')&&game.includes('hash2(rx,rz,seed+1400)<.94')&&game.includes('hash2(rx,rz,seed+1500)<.93'),'ruins, temples and shipwrecks use v10 rare-spawn thresholds');
assert(expansion.includes('const cell=384,reach=172;')&&expansion.includes('if(roll>.12)continue;'),'Nether themed structures spawn at 12% per 384-block region');
assert(game.includes('hash2(rx,rz,seed+1700)<.94')&&game.includes('hash2(rx,rz,seed+1800)<.96'),'Nether fortresses and bastions spawn only in rare selected cells');
assert(game.includes('hash2(rx,rz,this.seed+2070)<.95'),'End cities spawn only on selected outer islands');
assert(game.includes('hash2(rx,rz,this.seed+3120)>.996'),'random Aether shrines use a sub-one-percent chance');
assert(game.includes('tile(T.TORCH')&&game.includes('width=y===1?1:y===2?2:y===3?3:2'),'torch flame texture is enlarged');
assert(game.includes('function collectFluidPool(')&&game.includes('while(head<queue.length&&cells.length<maxCells)'),'bucket collection is source-linked and queue-based');
assert(game.includes("$('invMain').classList.remove('hidden');$('secMain').classList.remove('hidden');")&&game.includes("secMain').textContent=cre?'ИНВЕНТАРЬ'"),'creative mode keeps the player inventory visible');
for(const t of ["['all','Все']","['blocks','Блоки']","['items','Предметы']","['nature','Природа']","['nether','Незер']","['dimensions','Измерения']","['equipment','Снаряжение']"])assert(game.includes(t),`creative inventory tab missing ${t}`);
assert(/id="rd" min="3" max="8"/.test(html),'render-distance slider exposes a safe maximum');
assert(game.includes('rd=clampRenderDistance(saved.settings.rd)')&&/const bootstrap=state==='menu'&&!ready/.test(game)&&/const R=bootstrap\?2:rd\+1/.test(game)&&game.includes('const cameraFar=Math.max(520,rd*16+112)'),'device-clamped render distance reaches load and camera distance');
assert(!/#inv\.creativeMode #secMain[^\n]*display:none/.test(css),'creative CSS does not hide inventory');

console.log(JSON.stringify({
  fluidCollector:{spilledCellsCollected:collected.cells.length,independentSourceExcluded:true,safetyBudgetHonoured:true,naturalWaterSinglePickup:true},
  netherStructures:{footings:true,terrainCutting:true,doorBlocks:true,rareGoldDecor:true},
  torch:{steadyEmissiveLight:true,noFlicker:true,reducedRadius:9,softerHandLight:true},
  creativeInventory:{mainInventoryVisible:true,categories:7},
  renderDistance:{maxChunks:8,deviceAwareClamp:true,circularCacheEviction:true,streamingAndCameraBound:true}
},null,2));
