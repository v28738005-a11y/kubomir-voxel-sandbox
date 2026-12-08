'use strict';

const { test, expect } = require('@playwright/test');

async function loadRuntime(page) {
  await page.goto('/', {waitUntil:'domcontentloaded'});
  await page.waitForFunction(() => window.KubomirStartupAudit?.snapshot?.().ready === true);
  return page.evaluate(async () => {
    const [{createCoreRegistry},{createFluidSystem},{createInteractionSystem},{getRendererSettings}] =
      await Promise.all([
        import(new URL('./src/content/core-registry.js',location.href).href),
        import(new URL('./src/world/fluids.js',location.href).href),
        import(new URL('./src/gameplay/interactions.js',location.href).href),
        import(new URL('./src/rendering/scene.js',location.href).href)
      ]);
    return {
      registry:createCoreRegistry(),
      ids:createCoreRegistry().ID,
      createFluidSystem:createFluidSystem.toString(),
      getRendererSettings:typeof getRendererSettings,
      hasInteractionFactory:typeof createInteractionSystem==='function'
    };
  });
}

test('fluid collection follows one connected pool and respects independent sources and safety cap', async ({ page }) => {
  const registry = await loadRuntime(page);
  const water = registry.ids.WATER;
  const input = {
    x:0,y:10,z:0,liquid:water,maxCells:20,
    blocks:[
      [0,10,0,water],[1,10,0,water],[1,11,0,water],[2,10,0,water],
      [10,10,0,water]
    ],
    flows:[
      ['0,10,0',{b:water,source:true,pool:'pool-a'}],
      ['1,10,0',{b:water,pool:'pool-a'}],
      ['1,11,0',{b:water}],
      ['2,10,0',{b:water,source:true,pool:'pool-b'}],
      ['10,10,0',{b:water,source:true,pool:'pool-c'}]
    ]
  };
  const collected = await page.evaluate(async value => {
    const [{createFluidSystem},{createCoreRegistry}]=await Promise.all([
      import(new URL('./src/world/fluids.js',location.href).href),
      import(new URL('./src/content/core-registry.js',location.href).href)
    ]);
    const id=createCoreRegistry().ID,liquid=[];
    liquid[id.WATER]=1;liquid[id.LAVA]=1;
    const blocks=new Map(value.blocks.map(([x,y,z,b])=>[[x,y,z].join(','),b]));
    const world={
      flows:new Map(value.flows),
      get(x,y,z){return blocks.get([x,y,z].join(','))??id.AIR;},
      loaded(){return true;}
    };
    const fluids=createFluidSystem({ID:id,LIQ:liquid,defs:[],H:192,getWorld:()=>world});
    return fluids.collectFluidPool(world,value.x,value.y,value.z,value.liquid,value.maxCells);
  },input);
  expect(collected.pool).toBe('pool-a');
  expect(collected.cells).toHaveLength(3);
  expect(collected.cells).toContainEqual([0,10,0]);
  expect(collected.cells).toContainEqual([1,10,0]);
  expect(collected.cells).toContainEqual([1,11,0]);
  expect(collected.cells).not.toContainEqual([2,10,0]);
  expect(collected.cells).not.toContainEqual([10,10,0]);

  const limited = await page.evaluate(async value => {
    const [{createFluidSystem},{createCoreRegistry}]=await Promise.all([
      import(new URL('./src/world/fluids.js',location.href).href),
      import(new URL('./src/content/core-registry.js',location.href).href)
    ]);
    const id=createCoreRegistry().ID,liquid=[];liquid[id.WATER]=1;liquid[id.LAVA]=1;
    const blocks=new Map(value.blocks.map(([x,y,z,b])=>[[x,y,z].join(','),b]));
    const world={flows:new Map(value.flows),get(x,y,z){return blocks.get([x,y,z].join(','))??id.AIR;},loaded(){return true;}};
    return createFluidSystem({ID:id,LIQ:liquid,defs:[],H:192,getWorld:()=>world})
      .collectFluidPool(world,value.x,value.y,value.z,value.liquid,value.maxCells);
  },{...input,maxCells:2});
  expect(limited.cells).toHaveLength(2);
});

test('four bed orientations place paired blocks and breaking one half clears respawn anchor', async ({ page }) => {
  const registry = await loadRuntime(page);
  for (let direction=0;direction<4;direction++) {
    const result = await page.evaluate(async direction => {
      const [{createInteractionSystem},{createCoreRegistry}]=await Promise.all([
        import(new URL('./src/gameplay/interactions.js',location.href).href),
        import(new URL('./src/content/core-registry.js',location.href).href)
      ]);
      const ID=createCoreRegistry().ID,FD=[[0,-1],[1,0],[0,1],[-1,0]];
      const SOLID=[];SOLID[ID.STONE]=1;const PART=[],LIQ=[],defs=[];
      const blocks=new Map(),key=(x,y,z)=>[x,y,z].join(',');
      const world={
        loaded:()=>true,genChunk(){},
        get(x,y,z){return blocks.get(key(x,y,z))??ID.AIR;},
        setBlock(x,y,z,id){blocks.set(key(x,y,z),id);return true;}
      };
      world.setBlock(20,5,20,ID.STONE);
      world.setBlock(20+FD[direction][0],5,20+FD[direction][1],ID.STONE);
      let spawnPoint={x:20,y:6,z:20,bed:{x:20,y:6,z:20,dir:direction}};
      const system=createInteractionSystem({
        getWorld:()=>world,getPlayer:()=>({x:100,y:6,z:100}),
        IDs:ID,FD,H:192,defs,SOLID,PART,LIQ,
        getSpawnPoint:()=>spawnPoint,setSpawnPoint:value=>{spawnPoint=value;},
        yawFace:()=>direction,isSurvival:()=>false
      });
      const placed=system.placeBedCells(20,6,20);
      const foot=world.get(20,6,20);
      const head=world.get(20+FD[direction][0],6,20+FD[direction][1]);
      const info=system.bedPartInfo(20+FD[direction][0],6,20+FD[direction][1],ID.BED_HEAD_0+direction);
      const removed=system.removeBedPair(20+FD[direction][0],6,20+FD[direction][1],ID.BED_HEAD_0+direction);
      return {
        placed,foot,head,spawnCleared:spawnPoint===null,
        mateAfter:world.get(20,6,20),removed:!!removed,info:info&&info.dir
      };
    },direction);
    expect(result.placed).toBe(true);
    expect(result.foot).toBe(registry.ids.BED_FOOT_0+direction);
    expect(result.head).toBe(registry.ids.BED_HEAD_0+direction);
    expect(result.spawnCleared).toBe(true);
    expect(result.mateAfter).toBe(registry.ids.AIR);
    expect(result.removed).toBe(true);
    expect(result.info).toBe(direction);
  }
});

test('beds reject liquid cells and missing solid support without partial placement', async ({ page }) => {
  const registry = await loadRuntime(page);
  const blocked = await page.evaluate(async ({water}) => {
    const [{createInteractionSystem},{createCoreRegistry}]=await Promise.all([
      import(new URL('./src/gameplay/interactions.js',location.href).href),
      import(new URL('./src/content/core-registry.js',location.href).href)
    ]);
    const ID=createCoreRegistry().ID,FD=[[0,-1],[1,0],[0,1],[-1,0]],SOLID=[],PART=[],LIQ=[];
    SOLID[ID.STONE]=1;LIQ[water]=1;
    const blocks=new Map([['20,5,20',ID.STONE],['20,5,19',ID.STONE],['20,6,19',water]]);
    const world={loaded:()=>true,genChunk(){},get(x,y,z){return blocks.get([x,y,z].join(','))??ID.AIR;},setBlock(x,y,z,id){blocks.set([x,y,z].join(','),id);return true;}};
    const system=createInteractionSystem({
      getWorld:()=>world,getPlayer:()=>({x:100,y:6,z:100}),IDs:ID,FD,H:192,defs:[],SOLID,PART,LIQ,
      yawFace:()=>0,isSurvival:()=>false
    });
    const placed=system.placeBedCells(20,6,20);
    return {placed,foot:world.get(20,6,20)};
  },{water:registry.ids.WATER});
  expect(blocked.placed).toBe(false);
  expect(blocked.foot).toBe(registry.ids.AIR);

  const unsupported = await page.evaluate(async ({air}) => {
    const [{createInteractionSystem},{createCoreRegistry}]=await Promise.all([
      import(new URL('./src/gameplay/interactions.js',location.href).href),
      import(new URL('./src/content/core-registry.js',location.href).href)
    ]);
    const ID=createCoreRegistry().ID,FD=[[0,-1],[1,0],[0,1],[-1,0]],SOLID=[],PART=[],LIQ=[];
    SOLID[ID.STONE]=1;
    const blocks=new Map([['20,5,20',air],['20,5,19',air]]);
    const world={loaded:()=>true,genChunk(){},get(x,y,z){return blocks.get([x,y,z].join(','))??ID.AIR;},setBlock(x,y,z,id){blocks.set([x,y,z].join(','),id);return true;}};
    const system=createInteractionSystem({
      getWorld:()=>world,getPlayer:()=>({x:100,y:6,z:100}),IDs:ID,FD,H:192,defs:[],SOLID,PART,LIQ,
      yawFace:()=>0,isSurvival:()=>false
    });
    const placed=system.placeBedCells(20,6,20);
    return {placed,foot:world.get(20,6,20)};
  },{air:registry.ids.AIR});
  expect(unsupported.placed).toBe(false);
  expect(unsupported.foot).toBe(registry.ids.AIR);
});

test('device-aware renderer limits and WebGL configuration match the startup budget', async ({ page }) => {
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const snapshot = await page.evaluate(async () => {
    const {getRendererSettings}=await import(new URL('./src/rendering/scene.js',location.href).href);
    const memory=navigator.deviceMemory||4;
    return getRendererSettings({deviceMemory:memory,devicePixelRatio:window.devicePixelRatio});
  });
  const expectedDistance = snapshot.deviceMemory<=2?4:snapshot.deviceMemory<=4?6:8;
  const expectedRatio = snapshot.deviceMemory<=2?1:snapshot.deviceMemory<=4?1.1:1.25;
  expect(snapshot.maxRenderDistance).toBe(expectedDistance);
  expect(snapshot.maxDevicePixelRatio).toBe(expectedRatio);
  expect(snapshot.pixelRatio).toBeLessThanOrEqual(snapshot.maxDevicePixelRatio);
  expect(snapshot.contextAttributes.antialias).toBe(false);
});

test('low, medium and high memory environments select bounded render budgets', async ({ browser }) => {
  for (const fixture of [
    {memory:1,distance:4,ratio:1},
    {memory:4,distance:6,ratio:1.1},
    {memory:8,distance:8,ratio:1.25}
  ]) {
    const context = await browser.newContext();
    try {
      await context.addInitScript(memory => {
        Object.defineProperty(navigator,'deviceMemory',{value:memory,configurable:true});
      },fixture.memory);
      const page = await context.newPage();
      await page.goto('/',{waitUntil:'domcontentloaded'});
      const snapshot = await page.evaluate(async () => {
        const {getRendererSettings}=await import(new URL('./src/rendering/scene.js',location.href).href);
        return getRendererSettings({deviceMemory:navigator.deviceMemory||4,devicePixelRatio:window.devicePixelRatio});
      });
      expect(snapshot.deviceMemory).toBe(fixture.memory);
      expect(snapshot.maxRenderDistance).toBe(fixture.distance);
      expect(snapshot.maxDevicePixelRatio).toBe(fixture.ratio);
    } finally {
      await context.close();
    }
  }
});
