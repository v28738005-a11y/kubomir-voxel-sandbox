'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../../src/core/game.js'),'utf8');
const a=source.indexOf('function dimensionPortalCandidateCenters(');
const b=source.indexOf('\nfunction ensureArrivalChunks',a);
assert(a>=0&&b>a,'portal candidate and activation helpers exist');
const code=source.slice(a,b);
const planes=[
  [[1,0,0],[0,1,0]], // XY
  [[1,0,0],[0,0,1]], // XZ floor portal
  [[0,1,0],[0,0,1]]  // YZ
];
const center=[40,50,60];
for(const [u,v] of planes){
  const ring=[];
  for(let bb=-2;bb<=2;bb++)for(let aa=-2;aa<=2;aa++){
    if((Math.abs(aa)===2||Math.abs(bb)===2)&&!(Math.abs(aa)===2&&Math.abs(bb)===2))
      ring.push([center[0]+aa*u[0]+bb*v[0],center[1]+aa*u[1]+bb*v[1],center[2]+aa*u[2]+bb*v[2]]);
  }
  assert.equal(ring.length,12);
  const candidateFn=vm.runInNewContext('('+source.slice(a,source.indexOf('\nfunction dimensionPortalEntryDelay',a)).trim().replace(/;$/,'')+')');
  for(const point of ring){
    const candidates=candidateFn(...point);
    assert(candidates.some(c=>c.cx===center[0]&&c.cy===center[1]&&c.cz===center[2]&&c.u.join(',')===u.join(',')&&c.v.join(',')===v.join(',')),
      'all twelve last-eye positions resolve the correct frame');
  }
  for(const type of ['end','aether']){
    const ids={AIR:0,NETHER_PORTAL:227,END_PORTAL_FRAME_BLOCK:475,END_FRAME_FILLED:485,END_PORTAL_TILE:476,AETHER_PORTAL_STONE:501,AETHER_FRAME_FILLED:506,AETHER_PORTAL_TILE:503};
    const its={ENDER_EYE:214,AETHER_EYE:1000};
    const frame=type==='end'?ids.END_PORTAL_FRAME_BLOCK:ids.AETHER_PORTAL_STONE;
    const portal=type==='end'?ids.END_PORTAL_TILE:ids.AETHER_PORTAL_TILE;
    const eye=type==='end'?its.ENDER_EYE:its.AETHER_EYE;
    const filled=type==='end'?ids.END_FRAME_FILLED:ids.AETHER_FRAME_FILLED;
    const blocks=new Map();const key=(x,y,z)=>`${x},${y},${z}`;
    for(const p of ring)blocks.set(key(...p),frame);
    const world={get(x,y,z){return blocks.get(key(x,y,z))??ids.AIR;},setBlock(x,y,z,id){blocks.set(key(x,y,z),id);return true;},chunks:new Map(),genChunk(){}};
    const ctx={ID:ids,IT:its,world,CS:16,K:(x,z)=>x+','+z,defs:[],held(){return {id:eye};},survival(){return false;},consumeHeld(){},showMsg(m){ctx.msg=m;},sfx(){},questProgress(){},saveGame(){},portalAwaitExit:true,portalTimer:0};
    vm.createContext(ctx);
    vm.runInContext(code+'\nthis.activate=activateDimensionFrame;',ctx);
    for(const p of ring)ctx.activate(type,...p);
    let count=0;
    for(let bb=-1;bb<=1;bb++)for(let aa=-1;aa<=1;aa++){
      const q=[center[0]+aa*u[0]+bb*v[0],center[1]+aa*u[1]+bb*v[1],center[2]+aa*u[2]+bb*v[2]];
      if(world.get(...q)===portal)count++;
    }
    assert.equal(count,9,`${type} portal opens a 3x3 field in plane ${u}/${v}`);
    assert.equal(ctx.portalAwaitExit,false,`${type} gate releases the initial entry guard`);
  }
}
const delayStart=source.indexOf('function dimensionPortalEntryDelay(');
const delayEnd=source.indexOf('\nfunction ensureDimensionPortalChunks',delayStart);
assert(delayStart>=0&&delayEnd>delayStart,'dimension-specific entry delay helper exists');
const delay=vm.runInNewContext('('+source.slice(delayStart,delayEnd).trim().replace(/;$/,'')+')',{ID:{NETHER_PORTAL:227}});
assert.equal(delay(227),1.4,'Nether portal keeps its dwell delay');
assert.equal(delay(476),.08,'End gate triggers before falling through');
assert.equal(delay(503),.08,'Aether gate triggers before falling through');
assert(source.includes('portalAwaitExit=false;villageSyncT=0;'),'loaded saves can use a portal without leaving it first');
console.log('End/Aether portal regression checks passed: 72 frame positions, both dimensions, three planes and entry timing.');
