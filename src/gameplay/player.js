/* Player collision, movement and jump-window services. */
export function createPlayerSystem(context = {}) {
  const {
    player,
    getWorld = () => null,
    SOLID = [],
    PART = [],
    AIR_ID = 0,
    partBoxes = () => [],
    getBlock = () => AIR_ID,
    inWaterAt = () => false,
    inLavaAt = () => false,
    collides: collisionOverride = null,
    isSurvival = () => true,
    setFly = () => {},
    now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()),
    jumpBufferSeconds = .1,
    coyoteSeconds = .15,
    jumpVelocity = 8.6,
    getJumpVelocity = () => jumpVelocity,
    onJump = () => {},
    getGameState = () => 'play',
    modifyIncomingDamage = null,
    getBlockingShield = () => null,
    isBlocking = () => false,
    wearShield = () => {},
    getArmorDefense = () => 0,
    wearArmor = () => {},
    ignoreArmorReason = () => false,
    onShieldBlock = () => {},
    onHurt = () => {},
    onHealthChange = () => {},
    onDeath = () => {},
    getHeld = () => null,
    itemMeta = () => null,
    isBlockItem = () => false,
    consumeHeld = () => {},
    rottenFleshId = null,
    random = Math.random
  } = context;

  if (!player || typeof player !== 'object') {
    throw new TypeError('Player system requires a mutable player state object');
  }

  let lastSpace = 0;
  let jumpBuffer = 0;
  let coyoteTimer = 0;

  function collides(x,y,z,halfWidth,height) {
    if (typeof collisionOverride === 'function') {
      return !!collisionOverride(x,y,z,halfWidth,height);
    }
    const world = getWorld();
    if (!world || typeof world.get !== 'function') return false;
    const x0=Math.floor(x-halfWidth),x1=Math.floor(x+halfWidth);
    const y0=Math.floor(y),y1=Math.floor(y+height-.001);
    const z0=Math.floor(z-halfWidth),z1=Math.floor(z+halfWidth);
    for(let yy=y0;yy<=y1;yy++)for(let zz=z0;zz<=z1;zz++)for(let xx=x0;xx<=x1;xx++){
      const block=world.get(xx,yy,zz);
      if(!SOLID[block])continue;
      if(!PART[block])return true;
      const boxes=partBoxes(block,xx,yy,zz,getBlock,false);
      for(let index=0;index<boxes.length;index++){
        const box=boxes[index];
        if(x+halfWidth>xx+box[0]&&x-halfWidth<xx+box[3]&&
           y+height>yy+box[1]&&y<yy+box[4]&&
           z+halfWidth>zz+box[2]&&z-halfWidth<zz+box[5])return true;
      }
    }
    return false;
  }

  function moveBody(body,deltaSeconds,halfWidth,height) {
    body.hitX=false;
    body.hitZ=false;
    const wetStep=(body===player)&&!body.fly&&
      (inWaterAt(body.x,body.y+.2,body.z)||inLavaAt(body.x,body.y+.2,body.z));
    const stepHeight=wetStep?1.05:.5001;
    const canStep=()=> (body.ground||wetStep)&&(body.vy<=0.15);

    const nextX=body.x+body.vx*deltaSeconds;
    if(collides(nextX,body.y,body.z,halfWidth,height)){
      if(canStep()&&!collides(nextX,body.y+stepHeight,body.z,halfWidth,height)&&
         !collides(body.x,body.y+stepHeight,body.z,halfWidth,height)){
        body.x=nextX;
        body.y+=stepHeight;
        if(wetStep)body.vy=Math.max(body.vy,2.2);
      }else{
        body.vx=0;
        body.hitX=true;
      }
    }else body.x=nextX;

    const nextZ=body.z+body.vz*deltaSeconds;
    if(collides(body.x,body.y,nextZ,halfWidth,height)){
      if(canStep()&&!collides(body.x,body.y+stepHeight,nextZ,halfWidth,height)&&
         !collides(body.x,body.y+stepHeight,body.z,halfWidth,height)){
        body.z=nextZ;
        body.y+=stepHeight;
        if(wetStep)body.vy=Math.max(body.vy,2.2);
      }else{
        body.vz=0;
        body.hitZ=true;
      }
    }else body.z=nextZ;

    const verticalDelta=body.vy*deltaSeconds;
    const verticalSteps=Math.max(1,Math.ceil(Math.abs(verticalDelta)/.12));
    const verticalStep=verticalDelta/verticalSteps;
    let verticalBlocked=false;
    for(let index=0;index<verticalSteps;index++){
      if(Math.abs(verticalStep)<1e-9)break;
      const nextY=body.y+verticalStep;
      if(collides(body.x,nextY,body.z,halfWidth,height)){
        verticalBlocked=true;
        if(verticalStep<0){
          body.ground=true;
          const snappedY=Math.floor(nextY*2)/2+.5001;
          if(!collides(body.x,snappedY,body.z,halfWidth,height))body.y=snappedY;
          else{
            let fallbackY=Math.floor(nextY)+1.0001;
            while(collides(body.x,fallbackY,body.z,halfWidth,height)&&fallbackY<nextY+3)fallbackY+=.5;
            body.y=fallbackY;
          }
          body.vy=0;
        }else{
          body.ground=false;
          body.vy=0;
        }
        break;
      }
      body.y=nextY;
    }
    if(!verticalBlocked){
      body.ground=body.vy<=0&&collides(body.x,body.y-.02,body.z,halfWidth,height);
      if(body.ground)body.vy=0;
    }
    return body;
  }

  function solidAtPoint(x,y,z) {
    const world=getWorld();
    if(!world||typeof world.get!=='function')return false;
    const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
    const block=world.get(ix,iy,iz);
    if(!SOLID[block])return false;
    if(!PART[block])return true;
    const boxes=partBoxes(block,ix,iy,iz,getBlock,false);
    const fx=x-ix,fy=y-iy,fz=z-iz;
    for(let index=0;index<boxes.length;index++){
      const box=boxes[index];
      if(fx>=box[0]&&fx<=box[3]&&fy>=box[1]&&fy<=box[4]&&fz>=box[2]&&fz<=box[5])return true;
    }
    return false;
  }

  function jumpPress(timestamp = now()) {
    if(!isSurvival()&&timestamp-lastSpace<280)setFly(!player.fly);
    lastSpace=timestamp;
    jumpBuffer=jumpBufferSeconds;
    return {jumpBuffer,coyote:coyoteTimer};
  }

  function advanceJumpWindow(deltaSeconds,grounded = !!player.ground) {
    const dt=Math.max(0,Number(deltaSeconds)||0);
    jumpBuffer=Math.max(0,jumpBuffer-dt);
    coyoteTimer=grounded?coyoteSeconds:Math.max(0,coyoteTimer-dt);
    return {jumpBuffer,coyote:coyoteTimer};
  }

  function tryBufferedJump(up = false,sprint = false) {
    const shouldJump=!!(up||jumpBuffer>0)&&(!!player.ground||coyoteTimer>0);
    if(shouldJump){
      player.vy=Number(getJumpVelocity())||jumpVelocity;
      player.ground=false;
      jumpBuffer=0;
      coyoteTimer=0;
      player.exh=(Number(player.exh)||0)+(sprint?.2:.05);
      onJump({player,sprint});
    }
    return {jumped:shouldJump,jumpBuffer,coyote:coyoteTimer,velocityY:player.vy};
  }

  function updateJumpWindow(deltaSeconds,{grounded=!!player.ground,up=false,sprint=false}={}) {
    advanceJumpWindow(deltaSeconds,grounded);
    return tryBufferedJump(up,sprint);
  }

  function takeDamage(amount,fx,fz,why) {
    if(typeof fz==='string'){why=fz;fz=undefined;}
    if(!isSurvival()||player.dead||player.invuln>0||getGameState()==='menu')return false;
    let damage=Number(amount)||0;
    if(typeof modifyIncomingDamage==='function')damage=modifyIncomingDamage(damage,why,fx,fz);
    if(damage<=0)return false;

    const shield=typeof getBlockingShield==='function'?getBlockingShield():null;
    if(damage>0&&isBlocking()&&shield&&shield.stack){
      damage=Math.max(1,Math.round(damage*.5));
      wearShield(shield.stack,!!shield.isOffhand);
      onShieldBlock();
    }
    if(damage>0&&!ignoreArmorReason(why||'')){
      const defense=Math.max(0,Number(getArmorDefense())||0);
      if(defense>0)damage=Math.max(1,Math.round(damage*(1-Math.min(.8,defense*.04))));
      wearArmor();
    }

    player.hp-=damage;
    player.invuln=.5;
    onHurt(why||'');
    if(fx!==undefined){
      const dx=player.x-fx,dz=player.z-fz,length=Math.hypot(dx,dz)||1;
      player.vx+=dx/length*6;
      player.vz+=dz/length*6;
      if(player.ground)player.vy=4.2;
    }
    onHealthChange();
    if(player.hp<=0){
      player.hp=0;
      onDeath(why||'');
    }
    return true;
  }

  function eatFood() {
    const stack=getHeld();
    if(!stack||isBlockItem(stack.id))return false;
    const definition=itemMeta(stack.id);
    if(!definition||!definition.food)return false;
    player.food=Math.min(20,player.food+definition.food);
    player.sat=Math.min(player.food,player.sat+(definition.sat||0));
    if(definition.heal)player.hp=Math.min(20,player.hp+definition.heal);
    if(stack.id===rottenFleshId&&random()<.8)player.sat=0;
    consumeHeld(1);
    onHealthChange();
    return true;
  }

  function updateSurvival(deltaSeconds,{sprint=false,inLava=false,eyeInWater=false,waterBreathing=false,cactusContact=null}={}) {
    if(!isSurvival())return;
    const dt=Math.max(0,Number(deltaSeconds)||0);
    player.invuln=Math.max(0,(Number(player.invuln)||0)-dt);
    player.exh=(Number(player.exh)||0)+dt*(.04+(sprint? .5:0));
    if(player.exh>=4){
      player.exh-=4;
      if(player.sat>0)player.sat=Math.max(0,player.sat-1);
      else player.food=Math.max(0,player.food-1);
      onHealthChange();
    }
    if(player.food>=18&&player.hp<20){
      player.regen=(Number(player.regen)||0)+dt;
      if(player.regen>=3.5){
        player.regen=0;
        player.hp=Math.min(20,player.hp+1);
        player.exh+=1.5;
        onHealthChange();
      }
    }else player.regen=0;

    if(player.food<=0){
      player.starve=(Number(player.starve)||0)+dt;
      if(player.starve>=4){
        player.starve=0;
        if(player.hp>1)takeDamage(1,undefined,'Умер от голода');
      }
    }
    if(eyeInWater&&!waterBreathing){
      player.air-=dt;
      onHealthChange();
      if(player.air<=0){
        player.drown=(Number(player.drown)||0)+dt;
        if(player.drown>=1){
          player.drown=0;
          takeDamage(2,undefined,'Утонул');
        }
      }
    }else if(player.air<10){
      player.air=Math.min(10,player.air+dt*5);
      onHealthChange();
    }
    if(inLava&&player.invuln<=0&&!(player.effects&&player.effects.fire>0)){
      takeDamage(4,undefined,'Сгорел в лаве');
    }
    if(cactusContact){
      takeDamage(1,cactusContact.x,cactusContact.z,'Уколот кактусом');
    }
  }

  function resetAfterRespawn(position) {
    if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.y)||!Number.isFinite(position.z)) {
      throw new TypeError('Respawn position must contain finite x, y and z');
    }
    Object.assign(player,{
      x:position.x,y:position.y,z:position.z,
      vx:0,vy:0,vz:0,hp:20,food:20,sat:5,exh:0,air:10,
      invuln:2,maxY:position.y,dead:false,pitch:0
    });
    resetJumpWindow();
    return player;
  }

  function resetJumpWindow() {
    jumpBuffer=0;
    coyoteTimer=0;
    lastSpace=0;
  }

  return {
    collides,moveBody,solidAtPoint,jumpPress,advanceJumpWindow,tryBufferedJump,updateJumpWindow,resetJumpWindow,
    takeDamage,eatFood,updateSurvival,resetAfterRespawn,
    snapshotJumpWindow:() => ({lastSpace,jumpBuffer,coyote:coyoteTimer})
  };
}
