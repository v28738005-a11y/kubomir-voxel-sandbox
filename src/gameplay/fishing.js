/* Fishing rod cast, bobber lifecycle, bite timing and catch resolution. */
export function createFishingSystem(context = {}) {
  const {
    getState = () => null,
    setState = () => {},
    getWorld = () => null,
    getPlayer = () => null,
    getAim = () => null,
    getHeld = () => null,
    THREE = null,
    scene = null,
    IDs = {},
    LIQ = [],
    SOLID = [],
    itemIds = {},
    items = {},
    rodId = null,
    isSurvival = () => true,
    addItem = () => 0,
    spawnItem = () => {},
    addXP = () => {},
    wearRod = () => {},
    unlockAchievement = () => {},
    onSound = () => {},
    onTwang = () => {},
    onMessage = () => {},
    spawnParticles = () => {},
    random = Math.random
  } = context;

  if (typeof getWorld !== 'function' || typeof getPlayer !== 'function' ||
      typeof getAim !== 'function' || typeof getHeld !== 'function') {
    throw new TypeError('Fishing system requires world, player, aim and held-item getters');
  }

  function removeVisuals() {
    const state=getState();
    if (!state) return;
    if (state.bobber) {
      if (scene && typeof scene.remove === 'function') scene.remove(state.bobber);
      if (typeof state.bobber.traverse === 'function') {
        state.bobber.traverse(object => {
          if (object.geometry && typeof object.geometry.dispose === 'function') object.geometry.dispose();
          const material=object.material;
          if (Array.isArray(material)) material.forEach(value=>value&&value.dispose&&value.dispose());
          else if (material && typeof material.dispose === 'function') material.dispose();
        });
      }
    }
    if (state.line) {
      if (scene && typeof scene.remove === 'function') scene.remove(state.line);
      if (state.line.geometry && typeof state.line.geometry.dispose === 'function') state.line.geometry.dispose();
      if (state.line.material && typeof state.line.material.dispose === 'function') state.line.material.dispose();
    }
  }

  function stop(message) {
    removeVisuals();
    setState(null);
    const player=getPlayer();
    if (player) { player.fishing=false; player.fishT=0; }
    if (message) onMessage(message);
  }

  function cast() {
    if (!THREE || !scene) throw new Error('Fishing visuals require THREE and scene');
    const world=getWorld(),player=getPlayer(),aim=getAim();
    if (!world || !player || !aim || !aim.origin) return false;
    const origin=aim.origin,cp=Math.cos(aim.pitch||0);
    const dx=-Math.sin(aim.yaw||0)*cp,dy=Math.sin(aim.pitch||0),dz=-Math.cos(aim.yaw||0)*cp;
    let hasWater=false;
    for(let distance=.35;distance<=10;distance+=.12){
      const x=Math.floor(origin.x+dx*distance);
      const y=Math.floor(origin.y+dy*distance);
      const z=Math.floor(origin.z+dz*distance);
      if(world.get(x,y,z)===IDs.WATER){hasWater=true;break;}
    }
    if(!hasWater){onMessage('Для рыбалки забрось поплавок в воду');onSound('wood',.35,.8);return false;}

    const bobber=new THREE.Group();
    const red=new THREE.Mesh(
      new THREE.SphereGeometry(.13,10,8),
      new THREE.MeshBasicMaterial({color:0xe64a3b})
    );
    red.position.y=.055;
    bobber.add(red);
    const white=new THREE.Mesh(
      new THREE.SphereGeometry(.105,10,8),
      new THREE.MeshBasicMaterial({color:0xf2eee0})
    );
    white.position.y=-.045;
    bobber.add(white);
    scene.add(bobber);

    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
    const line=new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({color:0xd8d0b9,transparent:true,opacity:.82})
    );
    scene.add(line);

    const sx=origin.x+dx*.55,sy=origin.y+dy*.55,sz=origin.z+dz*.55;
    bobber.position.set(sx,sy,sz);
    setState({
      phase:'flying',x:sx,y:sy,z:sz,
      vx:dx*11.5,vy:dy*11.5+.6,vz:dz*11.5,
      age:0,wait:0,bite:0,elapsed:0,waterY:null,
      bobber,line,origin:{x:origin.x,y:origin.y-.08,z:origin.z}
    });
    player.fishing=true;
    player.fishT=0;
    onTwang();
    return true;
  }

  function loot() {
    const value=random();
    if(value<.52)return [itemIds.RAW_FISH,1+Math.floor(random()*2)];
    if(value<.64)return [itemIds.STRING,1+Math.floor(random()*3)];
    if(value<.74)return [itemIds.BONE,1+Math.floor(random()*2)];
    if(value<.84)return [itemIds.PRISMARINE_SHARD,1+Math.floor(random()*2)];
    if(value<.91)return [itemIds.COOKED_FISH,1];
    if(value<.96)return [itemIds.NAUTILUS_SHELL,1];
    if(value<.99)return [itemIds.HEART_OF_SEA,1];
    return [itemIds.GHAST_TEAR,1];
  }

  function reel() {
    const state=getState();
    if(!state)return false;
    const player=getPlayer();
    if(state.phase==='bite'&&state.bite>0){
      const reward=loot();
      const remainder=addItem(reward[0],reward[1]);
      if(remainder)spawnItem(player.x,player.y+1,player.z,reward[0],remainder,0,0,.5);
      const item=items[reward[0]];
      onMessage('Поймано: '+(item?item.name:'добыча')+' ×'+reward[1]);
      addXP(2);
      if(isSurvival())wearRod();
      unlockAchievement('fish');
      onSound('water',.95,1.25);
      for(let index=0;index<5;index++){
        spawnParticles(
          state.x-.3+random()*.6,state.y,state.z-.3+random()*.6,
          IDs.WATER,1
        );
      }
    }else{
      onMessage(state.phase==='flying'?'Поплавок ещё летит':'Поклёвки нет — попробуй ещё раз');
      if(state.phase==='waiting'&&isSurvival())wearRod();
      onSound('water',.4,.8);
    }
    stop();
    return true;
  }

  function toggle() {
    if(getState())return reel();
    return cast();
  }

  function update(deltaSeconds) {
    const state=getState();
    if(!state)return;
    const world=getWorld(),player=getPlayer(),held=getHeld();
    if(!held||held.id!==rodId){stop('Леска смотана');return;}
    const dt=Math.max(0,Number(deltaSeconds)||0);
    state.age+=dt;
    state.elapsed+=dt;
    player.fishing=true;
    player.fishT=state.elapsed;

    if(state.phase==='flying'){
      state.vy-=16*dt;
      const steps=Math.max(1,Math.ceil(Math.hypot(state.vx,state.vy,state.vz)*dt/.1));
      let landed=false;
      for(let index=0;index<steps;index++){
        const step=dt/steps;
        state.x+=state.vx*step;
        state.y+=state.vy*step;
        state.z+=state.vz*step;
        const bx=Math.floor(state.x),by=Math.floor(state.y),bz=Math.floor(state.z);
        const block=world.get(bx,by,bz);
        if(block===IDs.WATER){
          state.phase='waiting';
          state.waterY=by+1;
          state.y=by+.88;
          state.vx=state.vz=0;
          state.vy=0;
          state.wait=3.5+random()*6.5;
          state.age=0;
          landed=true;
          onSound('water',.45,1.4);
          break;
        }
        if(SOLID[block]&&!LIQ[block]){stop('Поплавок зацепился за блок');return;}
      }
      if(!landed&&(state.age>5||state.y<-2)){stop('Поплавок не попал в воду');return;}
    }else if(state.phase==='waiting'){
      if(world.get(Math.floor(state.x),Math.floor(state.waterY-1),Math.floor(state.z))!==IDs.WATER){
        stop('Вода исчезла — леска смотана');
        return;
      }
      state.y=state.waterY-.12+Math.sin(state.elapsed*2.4)*.035;
      state.wait-=dt;
      if(state.wait<=0){
        state.phase='bite';
        state.bite=1.35+random()*.55;
        state.y=state.waterY-.42;
        onSound('water',.8,1.8);
        onMessage('Клюёт! Нажми ПКМ, чтобы подсечь!');
      }
    }else if(state.phase==='bite'){
      state.bite-=dt;
      state.y=state.waterY-.4+Math.sin(state.elapsed*14)*.09;
      if(state.bite<=0){
        state.phase='waiting';
        state.wait=2+random()*3;
        onMessage('Рыба сорвалась с крючка…');
      }
    }

    state.bobber.position.set(state.x,state.y,state.z);
    const attribute=state.line.geometry.attributes.position;
    attribute.setXYZ(0,state.origin.x,state.origin.y,state.origin.z);
    attribute.setXYZ(1,state.x,state.y,state.z);
    attribute.needsUpdate=true;
  }

  return {
    removeVisuals,stop,cast,loot,reel,toggle,update,
    getState,
    snapshot:() => {
      const state=getState();
      return state ? {
        phase:state.phase,age:state.age,wait:state.wait,bite:state.bite,
        elapsed:state.elapsed,x:state.x,y:state.y,z:state.z
      } : null;
    }
  };
}
