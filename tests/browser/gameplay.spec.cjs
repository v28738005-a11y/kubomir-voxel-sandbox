'use strict';

const { test, expect } = require('@playwright/test');

test('gameplay modules expose player, inventory and interaction factories', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const [player, inventory, interactions] = await Promise.all([
      import(new URL('./src/gameplay/player.js', location.href).href),
      import(new URL('./src/gameplay/inventory.js', location.href).href),
      import(new URL('./src/gameplay/interactions.js', location.href).href)
    ]);
    return {
      player: typeof player.createPlayerSystem,
      inventory: typeof inventory.createInventorySystem,
      interactions: typeof interactions.createInteractionSystem
    };
  });

  expect(result).toEqual({player:'function',inventory:'function',interactions:'function'});
});

test('player system preserves jump buffering, coyote time and axis collision response', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { createPlayerSystem } = await import(new URL('./src/gameplay/player.js', location.href).href);
    const player = {x:0,y:0,z:0,vx:10,vy:0,vz:0,ground:true};
    const system = createPlayerSystem({
      player,
      collides(x,y,z,halfWidth,height) { return x + halfWidth > 1; },
      jumpBufferSeconds:.1,
      coyoteSeconds:.15,
      jumpVelocity:8.6
    });
    system.jumpPress(0);
    const buffered = system.updateJumpWindow(.04,{grounded:true,up:true});
    system.updateJumpWindow(0,{grounded:true,up:false});
    system.jumpPress(1);
    const coyote = system.updateJumpWindow(.05,{grounded:false,up:true});
    const body = {x:0,y:0,z:0,vx:10,vy:0,vz:0,ground:true};
    system.moveBody(body,.1,.3,1.8);
    return {
      buffered:buffered.jumped,
      coyote:coyote.jumped,
      velocityAfterJump:player.vy,
      hitX:body.hitX,
      velocityX:body.vx
    };
  });
  expect(result.buffered).toBe(true);
  expect(result.coyote).toBe(true);
  expect(result.hitX).toBe(true);
  expect(result.velocityX).toBe(0);
});

test('inventory factory stacks, consumes and crafts while preserving stack limits', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { createInventorySystem } = await import(new URL('./src/gameplay/inventory.js', location.href).href);
    const slots = new Array(4).fill(null);
    const armor = new Array(4).fill(null);
    let currentSlot = 0;
    const system = createInventorySystem({
      slots, armor, selectedSlot:() => currentSlot,
      stackMax:id => id === 9 ? 16 : 64,
      itemMeta:id => id === 22 ? {armor:1,dur:80} : null,
      isBlockItem:id => id < 20,
      onChange(){}
    });
    const firstRemainder = system.addItem(5,70);
    const craftResult = system.craft({ingredients:[{id:5,n:3}],output:{id:9,n:2}});
    const addRemainder = system.addItem(22,1);
    currentSlot = 3;
    const equipped = system.equipArmor();
    const canAdd = system.canAddItem(9,15);
    const consumed = system.consumeItem(9,2);
    return {
      firstRemainder,craftResult,addRemainder,equipped,
      armor:armor.map(stack => stack && ({...stack})),
      canAdd,consumed,
      remainingNine:slots.filter(stack => stack && stack.id === 9).reduce((sum,stack)=>sum+stack.n,0)
    };
  });

  expect(result.firstRemainder).toBe(0);
  expect(result.craftResult).toBe(true);
  expect(result.addRemainder).toBe(0);
  expect(result.equipped).toBe(true);
  expect(result.armor[1]).toMatchObject({id:22,n:1});
  expect(result.canAdd).toBe(true);
  expect(result.consumed).toBe(true);
  expect(result.remainingNine).toBe(0);
});

test('live bed orientation and fluid-pool interaction contracts remain callable through the game adapter', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.KubomirTestAPI?.beds && !!window.KubomirTestAPI?.fluids);
  const report = await page.evaluate(() => {
    const registry = window.KubomirTestAPI.registries.snapshot();
    const beds = [0,1,2,3].map(direction => window.KubomirTestAPI.beds.place({direction}));
    const pool = window.KubomirTestAPI.fluids.collectPool({
      x:0,y:10,z:0,liquid:registry.ids.WATER,
      blocks:[[0,10,0,registry.ids.WATER],[1,10,0,registry.ids.WATER]]
    });
    return {beds:beds.map(bed=>({placed:bed.placed,spawnCleared:bed.spawnCleared})),pool};
  });
  expect(report.beds).toHaveLength(4);
  for (const bed of report.beds) {
    expect(bed.placed).toBe(true);
    expect(bed.spawnCleared).toBe(true);
  }
  expect(report.pool.cells.length).toBeGreaterThan(0);
});


test('interaction factory places and removes a two-block bed in all four orientations', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const results = await page.evaluate(async () => {
    const {createInteractionSystem} = await import(new URL('./src/gameplay/interactions.js',location.href).href);
    const directions=[[0,-1],[1,0],[0,1],[-1,0]];
    const ids={AIR:0,BED_FOOT_0:10,BED_HEAD_0:14,BED_HEAD_3:17,BED:20};
    return directions.map((offset,direction) => {
      const blocks=new Map();
      const key=(x,y,z)=>[x,y,z].join(',');
      const world={
        loaded:()=>true,genChunk(){},
        get(x,y,z){return blocks.get(key(x,y,z))||0;},
        setBlock(x,y,z,id){blocks.set(key(x,y,z),id);return true;}
      };
      world.setBlock(20,5,20,1);
      world.setBlock(20+offset[0],5,20+offset[1],1);
      let spawnPoint={bed:{x:20,y:6,z:20}};
      const system=createInteractionSystem({
        getWorld:()=>world,getPlayer:()=>({x:100,y:6,z:100}),
        IDs:ids,FD:directions,H:192,defs:[],SOLID:[0,1],PART:[],LIQ:[],
        getSpawnPoint:()=>spawnPoint,setSpawnPoint:value=>{spawnPoint=value;},
        yawFace:()=>direction,collides:()=>false,isSurvival:()=>false
      });
      const placed=system.placeBedCells(20,6,20);
      const foot=world.get(20,6,20),head=world.get(20+offset[0],6,20+offset[1]);
      const info=system.bedPartInfo(20+offset[0],6,20+offset[1],ids.BED_HEAD_0+direction);
      const removed=system.removeBedPair(20+offset[0],6,20+offset[1],ids.BED_HEAD_0+direction);
      return {
        placed,foot,head,info:info&&info.dir,
        removed:!!removed,
        footAfter:world.get(20,6,20),
        spawnCleared:spawnPoint===null
      };
    });
  });
  expect(results).toHaveLength(4);
  for (let direction=0;direction<4;direction++) {
    expect(results[direction]).toEqual({
      placed:true,foot:10+direction,head:14+direction,info:direction,
      removed:true,footAfter:0,spawnCleared:true
    });
  }
});

test('bucket interaction collects a connected pool and returns the bucket after placement', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInteractionSystem}=await import(new URL('./src/gameplay/interactions.js',location.href).href);
    const blocks=new Map(),flows=new Map([['1,4,2',{b:4}]]);
    const key=(x,y,z)=>[x,y,z].join(',');
    const world={
      get(x,y,z){return blocks.get(key(x,y,z))||0;},
      setBlock(x,y,z,id){blocks.set(key(x,y,z),id);return true;}
    };
    world.setBlock(1,4,2,4);world.setBlock(2,4,2,4);
    let held={id:50},registered=null,inventoryChanges=0;
    const system=createInteractionSystem({
      getWorld:()=>world,getPlayer:()=>({x:100,y:6,z:100}),
      IDs:{AIR:0,WATER:4,LAVA:5,OBSIDIAN:6,COBBLE:7},
      ITEM_IDS:{BUCKET:50,BUCKET_W:51,BUCKET_L:52},
      defs:[],SOLID:[],PART:[],LIQ:[0,0,0,0,1,1],
      getHeld:()=>held,setHeld:value=>{held=value;},
      getFlows:()=>flows,getRaycastLiquid:()=>({x:1,y:4,z:2,b:4}),
      collectFluidPool:()=>({cells:[[1,4,2],[2,4,2]],pool:true}),
      registerFluid:(x,y,z,id)=>{registered={x,y,z,id};},
      getTarget:()=>({x:3,y:4,z:2,nx:0,ny:1,nz:0}),
      onInventoryChange:()=>inventoryChanges++
    });
    const collected=system.useBucket();
    const afterCollect={held:held.id,remaining:world.get(1,4,2),flows:flows.size};
    const placed=system.useBucket();
    return {
      collected,afterCollect,placed,held:held.id,
      placedBlock:world.get(3,5,2),registered,inventoryChanges
    };
  });
  expect(result.collected).toBe(true);
  expect(result.afterCollect).toEqual({held:51,remaining:0,flows:0});
  expect(result.placed).toBe(true);
  expect(result.held).toBe(50);
  expect(result.placedBlock).toBe(4);
  expect(result.registered).toEqual({x:3,y:5,z:2,id:4});
  expect(result.inventoryChanges).toBe(2);
});
