/* Bed, bucket and portal interactions over injected live game services. */
export function createInteractionSystem(context = {}) {
  const {
    getWorld = () => null,
    getPlayer = () => null,
    IDs = {},
    ITEM_IDS = {},
    FD = [[0,-1],[1,0],[0,1],[-1,0]],
    H = 192,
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

  return {
    isBedPart,bedPartInfo,removeBedPair,bedCellCanOccupy,placeBedCells,
    bedSpawnSpot,useBucket,placeBedFromHeld,placeBlockAt
  };
}
