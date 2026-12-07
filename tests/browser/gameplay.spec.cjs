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


test('player system applies incoming damage, shield and armor mitigation, knockback and invulnerability', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createPlayerSystem}=await import(new URL('./src/gameplay/player.js',location.href).href);
    const player={x:0,y:0,z:0,vx:0,vy:0,vz:0,ground:true,hp:20,invuln:0,food:20,sat:5,exh:0};
    const events=[];
    const system=createPlayerSystem({
      player,isSurvival:()=>true,getGameState:()=> 'play',
      getBlockingShield:()=>({stack:{id:5},isOffhand:true}),
      isBlocking:()=>true,
      wearShield:(stack,offhand)=>events.push(['shield',stack.id,offhand]),
      getArmorDefense:()=>5,
      wearArmor:()=>events.push(['armor']),
      onShieldBlock:()=>events.push(['block-sound']),
      onHurt:why=>events.push(['hurt',why]),
      onHealthChange:()=>events.push(['stats']),
      onDeath:why=>events.push(['death',why])
    });
    const applied=system.takeDamage(10,-1,0,'Удар');
    const blockedByInvulnerability=system.takeDamage(8,0,0,'Повторный удар');
    const stateAfterHit={hp:player.hp,invuln:player.invuln,vx:player.vx,vy:player.vy};
    player.invuln=0;
    system.takeDamage(50,undefined,'Упал в бездну');
    return {applied,blockedByInvulnerability,stateAfterHit,finalHp:player.hp,deadEvent:events.find(event=>event[0]==='death'),events};
  });
  expect(result.applied).toBe(true);
  expect(result.blockedByInvulnerability).toBe(false);
  expect(result.stateAfterHit).toEqual({hp:16,invuln:.5,vx:6,vy:4.2});
  expect(result.finalHp).toBe(0);
  expect(result.deadEvent).toEqual(['death','Упал в бездну']);
  expect(result.events).toContainEqual(['shield',5,true]);
  expect(result.events).toContainEqual(['armor']);
  expect(result.events).toContainEqual(['block-sound']);
});

test('player system consumes food, restores hunger/health and ticks regeneration and air', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createPlayerSystem}=await import(new URL('./src/gameplay/player.js',location.href).href);
    const player={x:0,y:0,z:0,vx:0,vy:0,vz:0,ground:true,hp:10,invuln:.5,food:8,sat:2,exh:0,air:10,drown:0,regen:3.4};
    let consumed=0,stats=0;
    const stack={id:22,n:1};
    const system=createPlayerSystem({
      player,isSurvival:()=>true,getGameState:()=> 'play',
      getHeld:()=>stack,itemMeta:id=>id===22?{food:5,sat:3,heal:2}:null,
      isBlockItem:()=>false,consumeHeld:()=>consumed++,
      onHealthChange:()=>stats++
    });
    const ate=system.eatFood();
    const afterFood={hp:player.hp,food:player.food,sat:player.sat,consumed};
    player.food=18;
    system.updateSurvival(.1,{sprint:false,eyeInWater:false,waterBreathing:false,inLava:false});
    const afterRegen={hp:player.hp,food:player.food,exh:player.exh,regen:player.regen,invuln:player.invuln};
    player.air=1;
    system.updateSurvival(.25,{eyeInWater:true,waterBreathing:false});
    return {
      ate,afterFood,afterRegen,
      air:player.air,stats,
      drown:player.drown
    };
  });
  expect(result.ate).toBe(true);
  expect(result.afterFood).toEqual({hp:12,food:13,sat:5,consumed:1});
  expect(result.afterRegen.hp).toBe(13);
  expect(result.afterRegen.food).toBe(18);
  expect(result.afterRegen.regen).toBe(0);
  expect(result.afterRegen.invuln).toBeCloseTo(.4);
  expect(result.air).toBeCloseTo(.75);
  expect(result.drown).toBe(0);
  expect(result.stats).toBeGreaterThan(1);
});


test('player factory restores the respawn vitals and clears motion without resetting progression', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createPlayerSystem}=await import(new URL('./src/gameplay/player.js',location.href).href);
    const player={
      x:90,y:-12,z:50,vx:8,vy:-40,vz:3,ground:false,fly:false,
      hp:0,food:0,sat:0,exh:9,air:0,invuln:0,maxY:120,dead:true,pitch:1,
      xp:34,level:7,effects:{speed:12}
    };
    const system=createPlayerSystem({player});
    system.jumpPress(1000);
    system.advanceJumpWindow(.08,false);
    system.resetAfterRespawn({x:4.5,y:72,z:-3.5});
    return {
      position:[player.x,player.y,player.z],
      velocity:[player.vx,player.vy,player.vz],
      vitals:[player.hp,player.food,player.sat,player.exh,player.air,player.invuln,player.maxY,player.dead,player.pitch],
      progression:[player.xp,player.level,player.effects.speed],
      jumpWindow:system.snapshotJumpWindow()
    };
  });
  expect(result.position).toEqual([4.5,72,-3.5]);
  expect(result.velocity).toEqual([0,0,0]);
  expect(result.vitals).toEqual([20,20,5,0,10,2,72,false,0]);
  expect(result.progression).toEqual([34,7,12]);
  expect(result.jumpWindow).toEqual({lastSpace:0,jumpBuffer:0,coyote:0});
});

test('inventory consumeItem retains the legacy partial-decrement contract when the requested amount is unavailable', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInventorySystem}=await import(new URL('./src/gameplay/inventory.js',location.href).href);
    const slots=[{id:77,n:1,d:0},null];
    const system=createInventorySystem({slots,armor:[],stackMax:()=>64,itemMeta:()=>null,isBlockItem:()=>false});
    const consumed=system.consumeItem(77,2);
    return {consumed,count:system.countItem(77),slots:system.snapshot().slots};
  });
  expect(result.consumed).toBe(false);
  expect(result.count).toBe(0);
  expect(result.slots[0]).toBe(null);
});
