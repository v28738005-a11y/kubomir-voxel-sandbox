'use strict';

const { test, expect } = require('@playwright/test');

async function loadRuntime(page) {
  await page.goto('/', {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.KubomirStartupAudit?.snapshot?.().ready === true);
  return page.evaluate(() => ({
    ids:window.KubomirCoreState.registries.ids,
    itemIds:window.KubomirCoreState.registries.itemIds
  }));
}

async function runPortalFixture(page,options,action,data={}) {
  return page.evaluate(async input => {
    const {createInteractionSystem}=await import(new URL('./src/gameplay/interactions.js',location.href).href);
    const ids=window.KubomirCoreState.registries.ids;
    const itemIds=window.KubomirCoreState.registries.itemIds;
    const blocks=new Map((input.options.blocks||[]).map(([x,y,z,id])=>[[x,y,z].join(','),id]));
    const world={
      chunks:new Map(),loaded:()=>true,genChunk(){},
      get(x,y,z){return blocks.get([x,y,z].join(','))||ids.AIR;},
      setBlock(x,y,z,id){blocks.set([x,y,z].join(','),id);return true;}
    };
    let held=input.options.held||null,activated=null,messages=[],sounds=[],quests=0,saves=0;
    const system=createInteractionSystem({
      getWorld:()=>world,getPlayer:()=>({x:1000,y:10,z:1000}),
      IDs:ids,ITEM_IDS:itemIds,H:192,CS:16,
      defs:window.KubomirCoreState.registries.blocks||[],
      SOLID:[],PART:[],LIQ:[],
      getHeld:()=>held,setHeld:value=>{held=value;},
      isSurvival:()=>!!input.options.survival,consumeHeld:count=>{if(held)held.n-=count;},
      onPortalActivated:type=>{activated=type;},
      onMessage:value=>messages.push(value),
      onSound:(...args)=>sounds.push(args),
      onQuestProgress:()=>{quests++;},
      onSave:()=>{saves++;}
    });
    let result=null,portalId=null;
    if(input.action==='centers')result=system.dimensionPortalCandidateCenters(...input.data.point);
    else if(input.action==='delay')result=system.dimensionPortalEntryDelay(input.data.blockId);
    else if(input.action==='activateFrame'){
      result=system.activateDimensionFrame(input.data.type,...input.data.point);
      portalId=input.data.type==='end'?ids.END_PORTAL_TILE:ids.AETHER_PORTAL_TILE;
    }else if(input.action==='activateNether'){
      result=system.activateNetherPortal(...input.data.point);
      portalId=ids.NETHER_PORTAL;
    }else throw new Error('Unknown portal fixture action: '+input.action);
    const state={held,activated,messages,sounds,quests,saves};
    return {
      result,state,portalId,
      portalCount:portalId===null?0:Array.from(blocks.values()).filter(value=>value===portalId).length,
      blocks:Array.from(blocks.entries())
    };
  },{options,action,data});
}
function frameRing(center, u, v) {
  const ring = [];
  for (let b=-2;b<=2;b++) for (let a=-2;a<=2;a++) {
    if ((Math.abs(a)===2 || Math.abs(b)===2) && !(Math.abs(a)===2 && Math.abs(b)===2)) {
      ring.push([
        center[0]+a*u[0]+b*v[0],
        center[1]+a*u[1]+b*v[1],
        center[2]+a*u[2]+b*v[2]
      ]);
    }
  }
  return ring;
}

test('End and Aether frame detection supports every perimeter position and plane', async ({ page }) => {
  const registry=await loadRuntime(page);
  const center=[40,50,60];
  const planes=[
    [[1,0,0],[0,1,0]],
    [[1,0,0],[0,0,1]],
    [[0,1,0],[0,0,1]]
  ];
  for(const [u,v] of planes) {
    const ring=frameRing(center,u,v);
    expect(ring).toHaveLength(12);
    for(const point of ring) {
      const candidatesResult=await runPortalFixture(page,{},'centers',{point});
      const candidates=candidatesResult.result;
      expect(candidates.some(candidate=>
        candidate.cx===center[0]&&candidate.cy===center[1]&&candidate.cz===center[2]&&
        candidate.u.join(',')===u.join(',')&&candidate.v.join(',')===v.join(',')
      )).toBe(true);
    }
    for(const type of ['end','aether']) {
      const filledId=type==='end'?registry.ids.END_FRAME_FILLED:registry.ids.AETHER_FRAME_FILLED;
      const frameId=type==='end'?registry.ids.END_PORTAL_FRAME_BLOCK:registry.ids.AETHER_PORTAL_STONE;
      const portalId=type==='end'?registry.ids.END_PORTAL_TILE:registry.ids.AETHER_PORTAL_TILE;
      for(const point of ring) {
        const blocks=ring.map(p=>[p[0],p[1],p[2],frameId===registry.ids.END_PORTAL_FRAME_BLOCK?filledId:filledId]);
        const key=point.join(',');
        const target=blocks.find(entry=>entry.slice(0,3).join(',')===key);
        target[3]=frameId;
        const report=await runPortalFixture(page,{blocks,held:{id:type==='end'?registry.itemIds.ENDER_EYE:registry.itemIds.AETHER_EYE,n:1}},
          'activateFrame',{type,point});
        expect(report.result).toBe(true);
        expect(report.portalCount).toBe(9);
        expect(report.state.activated).toBe(type);
        expect(report.state.quests).toBe(1);
        expect(report.state.saves).toBe(1);
      }
    }
  }
  expect(registry.ids.END_PORTAL_FRAME_BLOCK).toBeTruthy();
  expect(registry.ids.AETHER_PORTAL_STONE).toBeTruthy();
});

test('portal trigger dwell time is dimension-aware', async ({ page }) => {
  const registry=await loadRuntime(page);
  expect((await runPortalFixture(page,{},'delay',{blockId:registry.ids.NETHER_PORTAL})).result).toBe(1.4);
  expect((await runPortalFixture(page,{},'delay',{blockId:registry.ids.END_PORTAL_TILE})).result).toBe(.08);
  expect((await runPortalFixture(page,{},'delay',{blockId:registry.ids.AETHER_PORTAL_TILE})).result).toBe(.08);
});


test('Nether portal activation detects a complete rectangular obsidian frame', async ({ page }) => {
  const registry=await loadRuntime(page);
  const blocks=[],z=0;
  for(let y=0;y<=4;y++)blocks.push([0,y,z,registry.ids.OBSIDIAN],[3,y,z,registry.ids.OBSIDIAN]);
  for(let x=1;x<=2;x++)blocks.push([x,0,z,registry.ids.OBSIDIAN],[x,4,z,registry.ids.OBSIDIAN]);
  const report=await runPortalFixture(page,{blocks},'activateNether',{point:[0,2,z]});
  expect(report.result).toBe(true);
  expect(report.portalCount).toBe(6);
  for(const [x,y,z0] of [[1,1,0],[1,2,0],[1,3,0],[2,1,0],[2,2,0],[2,3,0]]) {
    expect(report.blocks.find(([key])=>key===[x,y,z0].join(','))?.[1]).toBe(registry.ids.NETHER_PORTAL);
  }
});
