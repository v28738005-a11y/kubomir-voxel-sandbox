/* Projectile ownership and deterministic GPU-resource cleanup. */
export function createProjectileSystem(context = {}) {
  const {
    scene = null,
    sharedGeometry = [],
    sharedMaterials = [],
    arrows = [],
    tnts = [],
    getWorld = () => null,
    getPlayer = () => null,
    getMobList = () => [],
    getVillagerList = () => [],
    mobDefinitions = {},
    SOLID = [],
    LIQ = [],
    IDs = {},
    solidAtPoint = () => false,
    landEnderPearl = () => {},
    explode = () => {},
    damageMob = () => {},
    damageVillager = () => {},
    applyPlayerArrowMobHit = () => false,
    hurtPlayer = () => {},
    survival = () => true,
    onSound = () => {},
    createTntMesh = null,
    isSolidAt = () => false,
    setTntVisual = () => {},
    onTntPrime = () => {}
  } = context;
  const sharedGeometrySet = new Set(sharedGeometry);
  const sharedMaterialSet = new Set(sharedMaterials);
  const owned = new Set();

  function disposeMaterial(material) {
    if (!material) return;
    if (Array.isArray(material)) {
      for (const entry of material) disposeMaterial(entry);
      return;
    }
    if (!sharedMaterialSet.has(material) && typeof material.dispose === 'function') {
      material.dispose();
    }
  }

  function disposeProjectile(projectile) {
    if (!projectile || typeof projectile !== 'object') return false;
    const mesh = projectile.mesh || projectile.m || projectile.group || null;
    if (mesh) {
      if (scene && typeof scene.remove === 'function') scene.remove(mesh);
      if (mesh.geometry && !sharedGeometrySet.has(mesh.geometry) &&
          typeof mesh.geometry.dispose === 'function') {
        mesh.geometry.dispose();
      }
      disposeMaterial(mesh.material);
      if (typeof mesh.traverse === 'function') {
        mesh.traverse(child => {
          if (child === mesh) return;
          if (child.geometry && !sharedGeometrySet.has(child.geometry) &&
              typeof child.geometry.dispose === 'function') child.geometry.dispose();
          disposeMaterial(child.material);
        });
      }
    }
    if (Object.prototype.hasOwnProperty.call(projectile,'mesh')) projectile.mesh = null;
    if (Object.prototype.hasOwnProperty.call(projectile,'m')) projectile.m = null;
    if (Object.prototype.hasOwnProperty.call(projectile,'group')) projectile.group = null;
    owned.delete(projectile);
    return !!mesh;
  }

  function track(projectile) {
    if (projectile && typeof projectile === 'object') owned.add(projectile);
    return projectile;
  }

  function updateArrows(deltaSeconds) {
    const dt=Math.max(0,Number(deltaSeconds)||0);
    const world=getWorld(),player=getPlayer();
    const mobs=getMobList(),villagers=getVillagerList();
    for(let index=arrows.length-1;index>=0;index--){
      const projectile=arrows[index];
      projectile.age+=dt;
      if(projectile.enderPearl){
        projectile.vy-=16*dt;
        let hit=false;
        const steps=Math.max(1,Math.ceil(Math.hypot(projectile.vx,projectile.vy,projectile.vz)*dt/.1));
        for(let stepIndex=0;stepIndex<steps;stepIndex++){
          const step=dt/steps;
          projectile.x+=projectile.vx*step;
          projectile.y+=projectile.vy*step;
          projectile.z+=projectile.vz*step;
          const block=world.get(Math.floor(projectile.x),Math.floor(projectile.y),Math.floor(projectile.z));
          if((SOLID[block]&&!LIQ[block])||block===IDs.WATER||block===IDs.LAVA){hit=true;break;}
        }
        projectile.m.position.set(projectile.x,projectile.y,projectile.z);
        if(hit||projectile.age>8||projectile.y<-4){
          landEnderPearl(projectile);
          disposeProjectile(projectile);
          arrows.splice(index,1);
          continue;
        }
        continue;
      }
      if(projectile.stuck>0){
        projectile.stuck-=dt;
        if(projectile.stuck<=0||projectile.age>20){
          disposeProjectile(projectile);
          arrows.splice(index,1);
        }
        continue;
      }
      if(!projectile.fireball)projectile.vy-=9*dt;
      let hitSolid=false;
      const steps=Math.max(1,Math.ceil(Math.hypot(projectile.vx,projectile.vy,projectile.vz)*dt/.12));
      for(let stepIndex=0;stepIndex<steps;stepIndex++){
        projectile.x+=projectile.vx*dt/steps;
        projectile.y+=projectile.vy*dt/steps;
        projectile.z+=projectile.vz*dt/steps;
        if(solidAtPoint(projectile.x,projectile.y,projectile.z)){hitSolid=true;break;}
      }
      projectile.m.position.set(projectile.x,projectile.y,projectile.z);
      projectile.m.lookAt(projectile.x+projectile.vx,projectile.y+projectile.vy,projectile.z+projectile.vz);
      if(hitSolid){
        if(projectile.fireball){
          explode(projectile.x,projectile.y,projectile.z,2.2);
          disposeProjectile(projectile);
          arrows.splice(index,1);
          continue;
        }
        projectile.stuck=3;
        onSound('wood',.4,1.6);
        continue;
      }
      if(!projectile.own){
        let hitVillager=false;
        for(const villager of villagers.slice()){
          if(Math.abs(projectile.x-villager.x)<.48&&Math.abs(projectile.z-villager.z)<.48&&
             projectile.y>villager.y&&projectile.y<villager.y+1.95){
            damageVillager(villager,projectile.dmg||3,projectile.x-projectile.vx,projectile.z-projectile.vz);
            hitVillager=true;
            break;
          }
        }
        if(hitVillager){
          disposeProjectile(projectile);
          arrows.splice(index,1);
          continue;
        }
      }
      if(projectile.own){
        let stopArrow=false;
        if(!projectile.hitMobs)projectile.hitMobs=new Set();
        for(const mob of mobs.slice()){
          if(projectile.hitMobs.has(mob))continue;
          if(Math.abs(projectile.x-mob.x)<mob.hw+.15&&Math.abs(projectile.z-mob.z)<mob.hw+.15&&
             projectile.y>mob.y-.1&&projectile.y<mob.y+mob.h+.1){
            stopArrow=applyPlayerArrowMobHit(projectile,mob);
            break;
          }
        }
        if(stopArrow){
          disposeProjectile(projectile);
          arrows.splice(index,1);
          continue;
        }
      }
      if(!projectile.own&&survival()&&!player.dead&&
         Math.abs(projectile.x-player.x)<.55&&Math.abs(projectile.z-player.z)<.55&&
         projectile.y>player.y&&projectile.y<player.y+1.85){
        if(projectile.fireball)explode(projectile.x,projectile.y,projectile.z,2.2);
        hurtPlayer(
          projectile.dmg||3,projectile.x-projectile.vx,projectile.z-projectile.vz,
          projectile.fireball?'Сожжён огненным шаром':
          projectile.crystal?'Поражён кристаллическим снарядом':
          projectile.poison?'Отравлен ведьмой':'Застрелен скелетом'
        );
        if(projectile.poison)player.effects.poison=Math.max(player.effects.poison||0,7);
        if(projectile.crystal)player.effects.slow=Math.max(player.effects.slow||0,3.5);
        disposeProjectile(projectile);
        arrows.splice(index,1);
        continue;
      }
      if(projectile.age>6||projectile.y<-5){
        disposeProjectile(projectile);
        arrows.splice(index,1);
      }
    }
  }

  function primeTnt(x,y,z,fuse) {
    const world=getWorld();
    if(!world||typeof createTntMesh!=='function')return null;
    world.setBlock(x,y,z,IDs.AIR);
    const mesh=createTntMesh();
    mesh.position.set(x+.5,y+.5,z+.5);
    if(scene&&typeof scene.add==='function')scene.add(mesh);
    const entity={m:mesh,x:x+.5,y:y+.5,z:z+.5,t:fuse==null?3:fuse,vy:0};
    tnts.push(entity);
    track(entity);
    onTntPrime();
    return entity;
  }

  function updateTnt(deltaSeconds) {
    const dt=Math.max(0,Number(deltaSeconds)||0);
    for(let index=tnts.length-1;index>=0;index--){
      const entity=tnts[index];
      entity.t-=dt;
      entity.vy-=24*dt;
      const nextY=entity.y+entity.vy*dt;
      if(isSolidAt(entity.x,nextY-.5))entity.vy=0;
      else entity.y=nextY;
      entity.m.position.set(entity.x,entity.y,entity.z);
      setTntVisual(entity,Math.floor(entity.t*5)%2===0,entity.t<1?1+(1-entity.t)*.18:1);
      if(entity.t<=0){
        disposeProjectile(entity);
        tnts.splice(index,1);
        explode(entity.x,entity.y,entity.z,4);
      }
    }
  }

  function disposeAll(projectiles = owned) {
    const list = Array.from(projectiles || []);
    for (const projectile of list) disposeProjectile(projectile);
    if (projectiles === owned) owned.clear();
    return list.length;
  }

  return {
    track,
    disposeProjectile,
    disposeAll,
    updateArrows,primeTnt,updateTnt,
    diagnostics:() => ({owned:owned.size,arrows:arrows.length,tnts:tnts.length})
  };
}

/* Ender-pearl launch transaction: item use, projectile creation and cooldown. */
export function createPearlLauncher(context = {}) {
  const {
    getHeld=()=>null,
    itemId=null,
    getCooldown=()=>0,
    setCooldown=()=>{},
    getAim=()=>null,
    createMesh=()=>null,
    trackProjectile=()=>{},
    isSurvival=()=>true,
    consumeHeld=()=>{},
    onMessage=()=>{},
    onSound=()=>{},
    onSwing=()=>{},
    speed=15,
    cooldownSeconds=1
  } = context;

  function launch() {
    const stack=getHeld();
    if(!stack||stack.id!==itemId)return false;
    if(getCooldown()>0){onMessage('Жемчуг ещё не готов');return false;}
    const aim=getAim();
    if(!aim||!aim.origin)return false;
    const cp=Math.cos(aim.pitch||0);
    const dx=-Math.sin(aim.yaw||0)*cp,dy=Math.sin(aim.pitch||0),dz=-Math.cos(aim.yaw||0)*cp;
    const origin=aim.origin;
    const x=origin.x+dx*.45,y=origin.y+dy*.45,z=origin.z+dz*.45;
    const mesh=createMesh();
    if(!mesh)return false;
    if(typeof mesh.position?.set==='function')mesh.position.set(x,y,z);
    trackProjectile({
      m:mesh,x,y,z,vx:dx*speed,vy:dy*speed+1.1,vz:dz*speed,
      age:0,stuck:0,own:true,enderPearl:true
    });
    if(isSurvival())consumeHeld(1);
    setCooldown(cooldownSeconds);
    onSound('glass',.8,1.35);
    onSwing();
    return true;
  }

  return {launch};
}
