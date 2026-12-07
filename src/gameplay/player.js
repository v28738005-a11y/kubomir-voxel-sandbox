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
    onJump = () => {}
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

  function resetJumpWindow() {
    jumpBuffer=0;
    coyoteTimer=0;
    lastSpace=0;
  }

  return {
    collides,moveBody,solidAtPoint,jumpPress,advanceJumpWindow,tryBufferedJump,updateJumpWindow,resetJumpWindow,
    snapshotJumpWindow:() => ({lastSpace,jumpBuffer,coyote:coyoteTimer})
  };
}
