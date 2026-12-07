/* Bed, bucket and portal interactions over injected live game services. */
export function createInteractionSystem(context = {}) {
  const {
    getWorld = () => null,
    getPlayer = () => null,
    IDs = {},
    ITEM_IDS = {},
    FD = [[0,-1],[1,0],[0,1],[-1,0]],
    H = 192,
    CS = 16,
    chunkKey = (cx,cz) => cx+','+cz,
    defs = [],
    SOLID = [],
    PART = [],
    LIQ = [],
    getSpawnPoint = () => null,
    setSpawnPoint = () => {},
    yawFace = () => 0,
    collectFluidPool = null,
    getRaycastLiquid = null,
    getHeld = null,
    setHeld = null,
    getSelectedSlot = () => 0,
    getFlows = null,
    registerFluid = () => {},
    onInventoryChange = () => {},
    onMessage = () => {},
    onSound = () => {},
    onSwing = () => {},
    isSurvival = () => true,
    consumeHeld = () => {},
    onQuestProgress = () => {},
    onPortalActivated = () => {},
    onSave = () => {},
    collides = () => false,
    getTarget = () => null,
    placeableBlockId = () => null,
    canPlaceBlock = null
  } = context;

  const world = () => {
    const current = getWorld();
    if (!current) throw new Error('Interaction requires an active world');
    return current;
  };
  const player = () => {
    const current = getPlayer();
    if (!current) throw new Error('Interaction requires an active player');
    return current;
  };

  function isBedPart(id) {
    return Number.isInteger(id) && id >= IDs.BED_FOOT_0 && id <= IDs.BED_HEAD_3;
  }

  function bedPartInfo(x,y,z,id) {
    if (!isBedPart(id)) return null;
    const isHead = id >= IDs.BED_HEAD_0;
    const direction = isHead ? id - IDs.BED_HEAD_0 : id - IDs.BED_FOOT_0;
    const offset = FD[direction];
    if (!offset) return null;
    const footX = isHead ? x - offset[0] : x;
    const footZ = isHead ? z - offset[1] : z;
    return {
      x:footX,y,z:footZ,direction,
      dir:direction,
      hx:footX + offset[0],
      hz:footZ + offset[1]
    };
  }

  function removeBedPair(x,y,z,id) {
    const info = bedPartInfo(x,y,z,id);
    if (!info) return false;
    const currentWorld = world();
    const isHead = id >= IDs.BED_HEAD_0;
    const mate = isHead ? IDs.BED_FOOT_0 + info.direction : IDs.BED_HEAD_0 + info.direction;
    const mateX = isHead ? info.x : info.hx;
    const mateZ = isHead ? info.z : info.hz;
    if (currentWorld.get(mateX,y,mateZ) === mate) {
      currentWorld.setBlock(mateX,y,mateZ,IDs.AIR);
    }
    const spawn = getSpawnPoint();
    if (spawn && spawn.bed && spawn.bed.x === info.x &&
        spawn.bed.y === y && spawn.bed.z === info.z) setSpawnPoint(null);
    return info;
  }

  function bedCellCanOccupy(x,y,z) {
    const currentWorld = world();
    if (!currentWorld.loaded(x,z)) currentWorld.genChunk(x >> 4,z >> 4);
    const block = currentWorld.get(x,y,z);
    const below = currentWorld.get(x,y-1,z);
    return (block === IDs.AIR || (defs[block] && defs[block].cross)) &&
      !!SOLID[below] && !PART[below] && !LIQ[below];
  }

  function placeBedCells(x,y,z) {
    const currentWorld = world();
    const currentPlayer = player();
    if (y < 1 || y >= H-1) return false;
    const direction = yawFace() & 3;
    const offset = FD[direction];
    if (!offset) return false;
    const headX = x + offset[0], headZ = z + offset[1];
    if (!currentWorld.loaded(x,z)) currentWorld.genChunk(x >> 4,z >> 4);
    if (!currentWorld.loaded(headX,headZ)) currentWorld.genChunk(headX >> 4,headZ >> 4);
    if (!bedCellCanOccupy(x,y,z) || !bedCellCanOccupy(headX,y,headZ)) return false;
    const overlaps = (cellX,cellZ) =>
      cellX+1 > currentPlayer.x-.3 && cellX < currentPlayer.x+.3 &&
      cellZ+1 > currentPlayer.z-.3 && cellZ < currentPlayer.z+.3 &&
      y+.68 > currentPlayer.y && y < currentPlayer.y+1.8;
    if (overlaps(x,z) || overlaps(headX,headZ)) return false;
    if (!currentWorld.setBlock(x,y,z,IDs.BED_FOOT_0+direction)) return false;
    if (!currentWorld.setBlock(headX,y,headZ,IDs.BED_HEAD_0+direction)) {
      currentWorld.setBlock(x,y,z,IDs.AIR);
      return false;
    }
    return true;
  }

  function bedSpawnSpot(info) {
    const currentWorld = world();
    const direction = FD[info.direction === undefined ? info.dir : info.direction] || FD[0];
    const side = [-direction[1],direction[0]];
    const candidates = [
      [info.x-direction[0],info.z-direction[1]],
      [info.hx+direction[0],info.hz+direction[1]],
      [info.x+side[0],info.z+side[1]],
      [info.x-side[0],info.z-side[1]]
    ];
    for (const [x,z] of candidates) {
      if (!currentWorld.loaded(x,z)) currentWorld.genChunk(x >> 4,z >> 4);
      const floor = currentWorld.get(x,info.y-1,z);
      const feet = currentWorld.get(x,info.y,z);
      const head = currentWorld.get(x,info.y+1,z);
      if (!SOLID[floor] || PART[floor] || LIQ[floor] || LIQ[feet] || LIQ[head]) continue;
      const sx=x+.5, sz=z+.5;
      if (typeof collides === 'function' && collides(sx,info.y,sz,.3,1.8)) continue;
      return {x:sx,y:info.y,z:sz};
    }
    return null;
  }

  function useBucket() {
    const stack = typeof getHeld === 'function' ? getHeld() : null;
    if (!stack) return false;
    const currentWorld = world();
    const currentFlows = typeof getFlows === 'function' ? getFlows() : null;
    if (stack.id === ITEM_IDS.BUCKET) {
      if (typeof getRaycastLiquid !== 'function' || typeof collectFluidPool !== 'function') return false;
      const liquid = getRaycastLiquid(5);
      if (!liquid) return false;
      const gathered = collectFluidPool(currentWorld,liquid.x,liquid.y,liquid.z,liquid.b,12000);
      const cells = gathered && Array.isArray(gathered.cells) ? gathered.cells : [];
      if (!cells.length) return false;
      for (const [x,y,z] of cells) {
        currentWorld.setBlock(x,y,z,IDs.AIR);
        if (currentFlows) currentFlows.delete(x+','+y+','+z);
      }
      setHeld({id:liquid.b === IDs.WATER ? ITEM_IDS.BUCKET_W : ITEM_IDS.BUCKET_L,n:1,d:0});
      onInventoryChange();
      onMessage(gathered.pool
        ? 'Ведро собрало весь связанный разлив ('+cells.length+' блоков)'
        : 'Ведро наполнено');
      onSound('water',.8,1);
      onSwing();
      return true;
    }
    if (stack.id !== ITEM_IDS.BUCKET_W && stack.id !== ITEM_IDS.BUCKET_L) return false;
    const target = getTarget();
    if (!target) return false;
    const x=target.x+target.nx,y=target.y+target.ny,z=target.z+target.nz;
    const current = currentWorld.get(x,y,z);
    const placed = stack.id === ITEM_IDS.BUCKET_W ? IDs.WATER : IDs.LAVA;
    const other = placed === IDs.WATER ? IDs.LAVA : IDs.WATER;
    if (current === other) {
      const solid = placed === IDs.WATER && current === IDs.LAVA ? IDs.OBSIDIAN : IDs.COBBLE;
      currentWorld.setBlock(x,y,z,solid);
      setHeld({id:ITEM_IDS.BUCKET,n:1,d:0});
      onInventoryChange();
      onMessage(solid === IDs.OBSIDIAN ? 'Образовался обсидиан' : 'Вода и лава образовали булыжник');
      onSound('stone',.8,.8);
      return true;
    }
    if (current !== IDs.AIR && !(defs[current] && defs[current].cross)) return false;
    if (currentWorld.setBlock(x,y,z,placed)) registerFluid(x,y,z,placed,0);
    setHeld({id:ITEM_IDS.BUCKET,n:1,d:0});
    onInventoryChange();
    onSound('water',.8,.8);
    onSwing();
    return true;
  }

  function placeBedFromHeld(x,y,z) {
    const stack = typeof getHeld === 'function' ? getHeld() : null;
    if (!stack || typeof placeableBlockId !== 'function' ||
        placeableBlockId(stack.id) !== IDs.BED) return false;
    if (!placeBedCells(x,y,z)) {
      onMessage('Для кровати нужны две свободные клетки и твёрдая опора под обеими частями');
      return false;
    }
    onSound('wood',.9,.8);
    onSwing();
    if (isSurvival()) consumeHeld(1);
    return true;
  }

  function placeBlockAt(x,y,z,blockId,options = {}) {
    const currentWorld = world();
    const currentPlayer = player();
    if (!Number.isInteger(y) || y < 0 || y >= H) return false;
    if (blockId === IDs.BED) return placeBedFromHeld(x,y,z);
    const current = currentWorld.get(x,y,z);
    if (current !== IDs.AIR && !LIQ[current] && !(defs[current] && defs[current].cross)) return false;
    if (SOLID[blockId] && x+1>currentPlayer.x-.3 && x<currentPlayer.x+.3 &&
        z+1>currentPlayer.z-.3 && z<currentPlayer.z+.3 &&
        y+1>currentPlayer.y && y<currentPlayer.y+1.8) return false;
    if (defs[blockId] && defs[blockId].cross &&
        (!SOLID[currentWorld.get(x,y-1,z)] || LIQ[currentWorld.get(x,y-1,z)])) return false;
    const finalId = typeof options.resolveBlockId === 'function'
      ? options.resolveBlockId(blockId)
      : blockId;
    if (!currentWorld.setBlock(x,y,z,finalId)) return false;
    onSound(defs[finalId] && defs[finalId].snd || 'stone',.9,.8);
    onSwing();
    if (isSurvival()) {
      consumeHeld(1);
      if (SOLID[finalId]) onQuestProgress('shelter',1);
    }
    return true;
  }


  function dimensionPortalCandidateCenters(x,y,z) {
    const planes=[
      [[1,0,0],[0,1,0]],
      [[1,0,0],[0,0,1]],
      [[0,1,0],[0,0,1]]
    ];
    const result=[],seen=new Set();
    for(const [u,v] of planes){
      for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
        if(!((Math.abs(a)===2||Math.abs(b)===2)&&!(Math.abs(a)===2&&Math.abs(b)===2)))continue;
        const cx=x-a*u[0]-b*v[0],cy=y-a*u[1]-b*v[1],cz=z-a*u[2]-b*v[2];
        const key=[cx,cy,cz,u.join(':'),v.join(':')].join('|');
        if(seen.has(key))continue;
        seen.add(key);
        result.push({cx,cy,cz,u,v});
      }
    }
    return result;
  }

  function dimensionPortalEntryDelay(portalBlock) {
    return portalBlock===IDs.NETHER_PORTAL ? 1.4 : .08;
  }

  function ensureDimensionPortalChunks(x,z) {
    const currentWorld=getWorld();
    if(!currentWorld||!currentWorld.chunks||typeof currentWorld.genChunk!=='function')return;
    for(let cz=Math.floor((z-2)/CS);cz<=Math.floor((z+2)/CS);cz++){
      for(let cx=Math.floor((x-2)/CS);cx<=Math.floor((x+2)/CS);cx++){
        if(!currentWorld.chunks.has(chunkKey(cx,cz)))currentWorld.genChunk(cx,cz);
      }
    }
  }

  function activateDimensionFrame(type,x,y,z) {
    const spec=type==='end'
      ? {frame:IDs.END_PORTAL_FRAME_BLOCK,filled:IDs.END_FRAME_FILLED,eye:ITEM_IDS.ENDER_EYE,portal:IDs.END_PORTAL_TILE}
      : {frame:IDs.AETHER_PORTAL_STONE,filled:IDs.AETHER_FRAME_FILLED,eye:ITEM_IDS.AETHER_EYE,portal:IDs.AETHER_PORTAL_TILE};
    const stack=typeof getHeld==='function'?getHeld():null;
    const currentWorld=world();
    if(!stack||stack.id!==spec.eye||currentWorld.get(x,y,z)!==spec.frame)return false;
    ensureDimensionPortalChunks(x,z);
    if(!currentWorld.setBlock(x,y,z,spec.filled))return false;
    if(isSurvival())consumeHeld(1);
    let bestFilled=0,blockedInterior=false;
    for(const center of dimensionPortalCandidateCenters(x,y,z)){
      const ring=[];
      for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){
        if(!((Math.abs(a)===2||Math.abs(b)===2)&&!(Math.abs(a)===2&&Math.abs(b)===2)))continue;
        ring.push([
          center.cx+a*center.u[0]+b*center.v[0],
          center.cy+a*center.u[1]+b*center.v[1],
          center.cz+a*center.u[2]+b*center.v[2]
        ]);
      }
      let filled=0;
      for(const q of ring)if(currentWorld.get(q[0],q[1],q[2])===spec.filled)filled++;
      if(filled>bestFilled)bestFilled=filled;
      if(filled!==12)continue;
      const inner=[];
      for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){
        inner.push([
          center.cx+a*center.u[0]+b*center.v[0],
          center.cy+a*center.u[1]+b*center.v[1],
          center.cz+a*center.u[2]+b*center.v[2]
        ]);
      }
      const clear=inner.every(q=>{
        const block=currentWorld.get(q[0],q[1],q[2]);
        return block===IDs.AIR||block===IDs.NETHER_PORTAL||block===spec.portal||
          !!(defs[block]&&defs[block].cross);
      });
      if(!clear){blockedInterior=true;continue;}
      let placed=0;
      for(const q of inner){
        if(currentWorld.setBlock(q[0],q[1],q[2],spec.portal)||currentWorld.get(q[0],q[1],q[2])===spec.portal)placed++;
      }
      if(placed!==inner.length){
        onMessage('Не удалось полностью открыть портал: '+placed+'/9 блоков. Проверь загруженность чанков и попробуй ещё раз.');
        return true;
      }
      onPortalActivated(type);
      onMessage(type==='end'?'Портал в Край активирован!':'Портал в Эфир активирован!');
      onSound('glass',1,type==='end'?.42:.72);
      onQuestProgress(type==='end'?'end_portal':'aether_portal',1);
      onSave();
      return true;
    }
    if(blockedInterior)onMessage('Рамка заполнена. Освободи внутреннее отверстие 3×3.');
    else if(bestFilled>0)onMessage('Заполнено '+bestFilled+'/12 рамок. Вставь глаза в остальные блоки.');
    else onMessage('Собери плоскую рамку 5×5 из 12 блоков без углов и вставь глаза.');
    onSound('glass',.6,1.05);
    return true;
  }

  function activateNetherPortal(x,y,z) {
    const currentWorld=world();
    const maxW=21,maxH=21,R=24;
    const readPlane=(axis,u,v)=>axis===0?currentWorld.get(u,v,z):currentWorld.get(x,v,u);
    for(let axis=0;axis<2;axis++){
      const clickU=axis===0?x:z,clickY=y;
      let minU=clickU,maxU=clickU,minV=clickY,maxV=clickY,found=false;
      for(let du=-R;du<=R;du++)for(let dv=-R;dv<=R;dv++){
        if(readPlane(axis,clickU+du,clickY+dv)===IDs.OBSIDIAN){
          found=true;
          if(clickU+du<minU)minU=clickU+du;
          if(clickU+du>maxU)maxU=clickU+du;
          if(clickY+dv<minV)minV=clickY+dv;
          if(clickY+dv>maxV)maxV=clickY+dv;
        }
      }
      if(!found)continue;
      const boxW=Math.min(maxW,maxU-minU),boxH=Math.min(maxH,maxV-minV);
      let best=null;
      for(let width=2;width<=boxW;width++){
        for(let u0=minU;u0<=maxU-width;u0++){
          for(let height=3;height<=boxH;height++){
            for(let v0=minV;v0<=maxV-height;v0++){
              const left=clickU===u0-1,right=clickU===u0+width;
              const bottom=clickY===v0-1,top=clickY===v0+height;
              if(!(left||right||bottom||top))continue;
              let frame=true;
              for(let v=0;v<height&&frame;v++){
                if(readPlane(axis,u0-1,v0+v)!==IDs.OBSIDIAN||
                   readPlane(axis,u0+width,v0+v)!==IDs.OBSIDIAN)frame=false;
              }
              for(let u=0;u<width&&frame;u++){
                if(readPlane(axis,u0+u,v0-1)!==IDs.OBSIDIAN||
                   readPlane(axis,u0+u,v0+height)!==IDs.OBSIDIAN)frame=false;
              }
              if(!frame)continue;
              for(let u=0;u<width&&frame;u++)for(let v=0;v<height;v++){
                const block=readPlane(axis,u0+u,v0+v);
                if(block!==IDs.AIR&&block!==IDs.NETHER_PORTAL&&!(defs[block]&&defs[block].cross)){
                  frame=false;break;
                }
              }
              if(frame&&(!best||width*height<best.width*best.height)){
                best={axis,u0,v0,width,height};
              }
            }
          }
        }
      }
      if(best){
        for(let u=0;u<best.width;u++)for(let v=0;v<best.height;v++){
          const wx=best.axis===0?best.u0+u:x;
          const wz=best.axis===0?z:best.u0+u;
          currentWorld.setBlock(wx,best.v0+v,wz,IDs.NETHER_PORTAL);
        }
        return true;
      }
    }
    return false;
  }

  return {
    isBedPart,bedPartInfo,removeBedPair,bedCellCanOccupy,placeBedCells,
    bedSpawnSpot,useBucket,placeBedFromHeld,placeBlockAt,
    dimensionPortalCandidateCenters,dimensionPortalEntryDelay,
    ensureDimensionPortalChunks,activateDimensionFrame,activateNetherPortal
  };
}
