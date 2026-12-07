'use strict';

const assert = require('node:assert/strict');

async function main() {
  const [playerModule,inventoryModule,interactionModule,mobsModule,bossesModule,villagersModule,projectileModule,fishingModule] =
    await Promise.all([
      import('../../src/gameplay/player.js'),
      import('../../src/gameplay/inventory.js'),
      import('../../src/gameplay/interactions.js'),
      import('../../src/entities/mobs.js'),
      import('../../src/entities/bosses.js'),
      import('../../src/entities/villagers.js'),
      import('../../src/entities/projectiles.js'),
      import('../../src/gameplay/fishing.js')
    ]);

  for (const [module,name] of [
    [playerModule,'createPlayerSystem'],
    [inventoryModule,'createInventorySystem'],
    [interactionModule,'createInteractionSystem'],
    [mobsModule,'createMobSystem'],
    [bossesModule,'createBossSystem'],
    [villagersModule,'createVillagerSystem'],
    [projectileModule,'createProjectileSystem'],
    [fishingModule,'createFishingSystem']
  ]) assert.strictEqual(typeof module[name],'function',name);

  const player={x:0,y:0,z:0,vx:10,vy:0,vz:0,ground:true};
  const playerSystem=playerModule.createPlayerSystem({
    player,collides:(x)=>x+.3>1,jumpBufferSeconds:.1,coyoteSeconds:.15
  });
  playerSystem.jumpPress(0);
  assert.strictEqual(playerSystem.updateJumpWindow(.04,{grounded:true,up:true}).jumped,true);
  playerSystem.updateJumpWindow(0,{grounded:true,up:false});
  playerSystem.jumpPress(1);
  assert.strictEqual(playerSystem.updateJumpWindow(.05,{grounded:false,up:true}).jumped,true);
  const body={x:0,y:0,z:0,vx:10,vy:0,vz:0,ground:true};
  playerSystem.moveBody(body,.1,.3,1.8);
  assert.strictEqual(body.hitX,true);
  assert.strictEqual(body.vx,0);
  playerSystem.resetAfterRespawn({x:4,y:72,z:-3});
  assert.deepStrictEqual([player.x,player.y,player.z,player.hp,player.food,player.air,player.dead],[4,72,-3,20,20,10,false]);

  const slots=[null,null,null,null],armor=[null,null,null,null];
  let selected=0;
  const inventory=inventoryModule.createInventorySystem({
    slots,armor,selectedSlot:()=>selected,
    stackMax:id=>id===9?16:64,
    itemMeta:id=>id===22?{armor:1,dur:80}:null,
    isBlockItem:id=>id<20
  });
  assert.strictEqual(inventory.addItem(5,70),0);
  assert.strictEqual(inventory.craft({ingredients:[{id:5,n:3}],output:{id:9,n:2}}),true);
  assert.strictEqual(inventory.addItem(22,1),0);
  selected=3;
  assert.strictEqual(inventory.equipArmor(),true);
  assert.strictEqual(armor[1].id,22);
  assert.strictEqual(inventory.consumeItem(9,2),true);
  assert.strictEqual(inventory.countItem(9),0);
  const oneItemSlots=[{id:77,n:1}];
  const atomicInventory=inventoryModule.createInventorySystem({
    slots:oneItemSlots,armor:[],selectedSlot:()=>0,
    stackMax:()=>64,itemMeta:()=>null,isBlockItem:()=>false
  });
  assert.strictEqual(atomicInventory.consumeItem(77,2),false);
  assert.strictEqual(atomicInventory.countItem(77),0);

  const worldBlocks=new Map();
  const key=(x,y,z)=>[x,y,z].join(',');
  const world={
    loaded:()=>true,
    genChunk(){},
    get(x,y,z){return worldBlocks.get(key(x,y,z))||0;},
    setBlock(x,y,z,id){worldBlocks.set(key(x,y,z),id);return true;}
  };
  world.setBlock(20,5,20,1);
  world.setBlock(20,5,19,1);
  let spawnPoint={bed:{x:20,y:6,z:20}};
  const interaction=interactionModule.createInteractionSystem({
    getWorld:()=>world,getPlayer:()=>({x:100,y:6,z:100}),
    IDs:{AIR:0,BED_FOOT_0:10,BED_HEAD_0:14,BED_HEAD_3:17,BED:20},
    FD:[[0,-1],[1,0],[0,1],[-1,0]],H:192,
    defs:[],SOLID:[0,1],PART:[],LIQ:[],
    getSpawnPoint:()=>spawnPoint,setSpawnPoint:value=>{spawnPoint=value;},
    yawFace:()=>0,isSurvival:()=>false
  });
  assert.strictEqual(interaction.placeBedCells(20,6,20),true);
  assert.strictEqual(world.get(20,6,20),10);
  assert.strictEqual(world.get(20,6,19),14);
  assert.ok(interaction.removeBedPair(20,6,19,14));
  assert.strictEqual(world.get(20,6,20),0);
  assert.strictEqual(spawnPoint,null);

  const liveMobs=[];
  const mobSystem=mobsModule.createMobSystem({
    mobs:liveMobs,definitions:{zombie:{hostile:true}},
    spawnMob:(type,x,y,z)=>({type,x,y,z}),
    removeMob(){},
    getPlayer:()=>({x:0,y:0,z:0}),getWorld:()=>world
  });
  const zombie=mobSystem.spawn('zombie',1,2,3);
  assert.strictEqual(mobSystem.count('zombie'),1);
  assert.strictEqual(mobSystem.nearest(0,0,0).mob,zombie);
  mobSystem.clear();
  assert.strictEqual(mobSystem.count(),0);

  const boss={type:'end_dragon',x:0,y:20,z:0};
  const bossSystem=bossesModule.createBossSystem({
    mobs:[boss],definitions:{end_dragon:{boss:true}},updateBoss(){},updateBossZones(){}
  });
  assert.strictEqual(bossSystem.list().length,1);
  assert.strictEqual(bossSystem.snapshot().active,1);

  const liveVillagers=[];
  const villagerSystem=villagersModule.createVillagerSystem({
    villagers:liveVillagers,getDimension:()=> 'overworld',
    spawnVillager:(key,x,y,z,job)=>({key,x,y,z,job}),
    removeVillager(){}
  });
  const villager=villagerSystem.spawn('v:1',0,0,0,'farmer');
  assert.ok(villager);
  assert.strictEqual(villagerSystem.trade(villager),false);
  villagerSystem.clear();
  assert.strictEqual(villagerSystem.list().length,0);

  let removed=0,geometryDisposed=0,materialDisposed=0;
  const shared={dispose(){throw new Error('shared material must not be disposed');}};
  const sharedGeometry={dispose(){throw new Error('shared TNT geometry must not be disposed');}};
  const projectileSystem=projectileModule.createProjectileSystem({
    scene:{remove(){removed++;}},sharedGeometry:[sharedGeometry],sharedMaterials:[shared]
  });
  const projectile={mesh:{
    geometry:{dispose(){geometryDisposed++;}},
    material:[{dispose(){materialDisposed++;}},shared]
  }};
  projectileSystem.track(projectile);
  assert.strictEqual(projectileSystem.disposeProjectile(projectile),true);
  assert.strictEqual(projectile.mesh,null);
  assert.deepStrictEqual([removed,geometryDisposed,materialDisposed],[1,1,1]);
  assert.strictEqual(projectileSystem.diagnostics().owned,0);
  const tnt={m:{geometry:sharedGeometry,material:shared}};
  projectileSystem.track(tnt);
  assert.strictEqual(projectileSystem.disposeAll(),1);
  assert.strictEqual(tnt.m,null);
  assert.strictEqual(projectileSystem.diagnostics().owned,0);

  console.log('Gameplay and entity factory contracts passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
