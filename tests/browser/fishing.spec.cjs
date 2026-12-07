'use strict';

const { test, expect } = require('@playwright/test');

test('fishing factory casts into water, advances to a bite, reels loot and disposes visuals', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createFishingSystem}=await import(new URL('./src/gameplay/fishing.js',location.href).href);
    let state=null,inventory=[],xp=0,worn=0,unlocked=[],sounds=[],messages=[],particleCount=0,twangs=0;
    let disposedGeometry=0,disposedMaterials=0,removed=0;
    class Vector3 { set(x,y,z){this.x=x;this.y=y;this.z=z;} }
    class BufferAttribute {
      constructor(array,itemSize){this.array=array;this.itemSize=itemSize;this.needsUpdate=false;this.points=[];}
      setXYZ(index,x,y,z){this.points[index]=[x,y,z];}
    }
    class BufferGeometry {
      constructor(){this.attributes={};}
      setAttribute(name,value){this.attributes[name]=value;return this;}
      dispose(){disposedGeometry++;}
    }
    class Material { dispose(){disposedMaterials++;} }
    class Object3D {
      constructor(){this.children=[];this.position=new Vector3();}
      add(child){this.children.push(child);return this;}
      traverse(callback){callback(this);for(const child of this.children)child.traverse(callback);}
    }
    class Group extends Object3D {}
    class Mesh extends Object3D {
      constructor(geometry,material){super();this.geometry=geometry;this.material=material;}
    }
    class Line extends Object3D {
      constructor(geometry,material){super();this.geometry=geometry;this.material=material;}
    }
    const THREE={
      Group,Mesh,Line,BufferGeometry,BufferAttribute,
      SphereGeometry:class {dispose(){disposedGeometry++;}},
      MeshBasicMaterial:Material,
      LineBasicMaterial:Material
    };
    const scene={add(){},remove(){removed++;}};
    const world={get(x,y,z){return x===0&&(y===9||y===10)&&z===-2?4:0;}};
    const player={fishing:false,fishT:0,x:3,y:7,z:9};
    const system=createFishingSystem({
      getState:()=>state,setState:value=>{state=value;},
      getWorld:()=>world,getPlayer:()=>player,
      getAim:()=>({origin:{x:.5,y:10,z:.5},yaw:0,pitch:0}),
      getHeld:()=>({id:99}),
      THREE,scene,IDs:{WATER:4},LIQ:[0,0,0,0,1],SOLID:[0,1],
      itemIds:{RAW_FISH:12,STRING:13,BONE:14,PRISMARINE_SHARD:15,COOKED_FISH:16,NAUTILUS_SHELL:17,HEART_OF_SEA:18,GHAST_TEAR:19},
      items:{12:{name:'Сырая рыба'}},rodId:99,isSurvival:()=>true,
      addItem:(id,count)=>{inventory.push({id,count});return 0;},
      addXP:value=>{xp+=value;},
      wearRod:()=>worn++,
      unlockAchievement:key=>unlocked.push(key),
      onSound:(...args)=>sounds.push(args),
      onTwang:()=>twangs++,
      onMessage:value=>messages.push(value),
      spawnParticles:()=>particleCount++,
      random:()=>0
    });
    const cast=system.cast();
    const before=system.snapshot();
    system.update(.1);
    const landed=system.snapshot();
    system.update(4);
    const bite=system.snapshot();
    const reeled=system.reel();
    return {
      cast,before:before.phase,landed:landed.phase,bite:bite.phase,reeled,
      state,player:{fishing:player.fishing,fishT:player.fishT},
      inventory,xp,worn,unlocked,sounds,messages,particleCount,twangs,
      disposedGeometry,disposedMaterials,removed,
      ownedState:system.snapshot()
    };
  });

  expect(result.cast).toBe(true);
  expect(result.before).toBe('flying');
  expect(result.landed).toBe('waiting');
  expect(result.bite).toBe('bite');
  expect(result.reeled).toBe(true);
  expect(result.state).toBe(null);
  expect(result.player).toEqual({fishing:false,fishT:0});
  expect(result.inventory).toEqual([{id:12,count:1}]);
  expect(result.xp).toBe(2);
  expect(result.worn).toBe(1);
  expect(result.unlocked).toEqual(['fish']);
  expect(result.particleCount).toBe(5);
  expect(result.twangs).toBe(1);
  expect(result.disposedGeometry).toBe(3);
  expect(result.disposedMaterials).toBe(3);
  expect(result.removed).toBe(2);
  expect(result.ownedState).toBe(null);
});

test('fishing factory rejects dry casts and cancels when the rod leaves the selected hand', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createFishingSystem}=await import(new URL('./src/gameplay/fishing.js',location.href).href);
    let state=null,rod={id:99},message='';
    const system=createFishingSystem({
      getState:()=>state,setState:value=>{state=value;},
      getWorld:()=>({get:()=>0}),getPlayer:()=>({fishing:false,fishT:0}),
      getAim:()=>({origin:{x:0,y:10,z:0},yaw:0,pitch:0}),
      getHeld:()=>rod,THREE:{},scene:{},IDs:{WATER:4},rodId:99,
      onMessage:value=>{message=value;}
    });
    const dry=system.cast();
    const dryMessage=message;
    // Install a valid active state to verify the lost-rod cleanup branch.
    state={phase:'waiting',bobber:null,line:null};
    rod={id:1};
    system.update(.1);
    return {dry,dryMessage,state,playerFishing:system.getState()};
  });
  expect(result.dry).toBe(false);
  expect(result.dryMessage).toContain('воду');
  expect(result.state).toBe(null);
  expect(result.playerFishing).toBe(null);
});
