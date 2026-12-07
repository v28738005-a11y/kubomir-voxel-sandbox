/* Fluid-flow state and source-linked bucket collection. */
export function createFluidSystem(context) {
  const { ID, LIQ, defs, H, getWorld } = context;
  if (typeof getWorld !== 'function') throw new TypeError('Fluid system requires getWorld()');
  let fluidClock = 0;
  function collectFluidPool(w,x,y,z,liq,maxCells=12000){
  const startKey=x+','+y+','+z,startFlow=w.flows.get(startKey);
  const pool=startFlow&&(startFlow.pool||(startFlow.source?startKey:null));
  const cells=[],queue=[[x,y,z]],seen=new Set([startKey]);let head=0;
  const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  while(head<queue.length&&cells.length<maxCells){
    const [cx,cy,cz]=queue[head++],key=cx+','+cy+','+cz,flow=w.flows.get(key);
    if(w.get(cx,cy,cz)!==liq)continue;
    // Не связанные с источником природные ячейки не поглощаются целым водоёмом.
    if(pool){if(!flow||flow.b!==liq)continue;const fp=flow.pool||(flow.source?key:null);if(fp!==pool&&!(fp===null&&!flow.source))continue;}
    else if(key!==startKey)continue;
    cells.push([cx,cy,cz]);
    if(!pool)break;
    for(const d of dirs){
      const nx=cx+d[0],ny=cy+d[1],nz=cz+d[2],nk=nx+','+ny+','+nz;
      if(seen.has(nk)||ny<0||ny>=H||!w.loaded(nx,nz))continue;
      const nf=w.flows.get(nk);if(!nf||nf.b!==liq||w.get(nx,ny,nz)!==liq)continue;
      const np=nf.pool||(nf.source?nk:null);
      if(np===pool||(!nf.source&&np===null)){seen.add(nk);queue.push([nx,ny,nz]);}
    }
  }
  return {cells,pool};
}
  function registerFluid(x,y,z,b,level,poolKey){
  const world = getWorld();
  if(!LIQ[b]||world.flows.size>=12000)return;
  const source=(level|0)===0,key=x+','+y+','+z,pool=poolKey||key;
  world.flows.set(key,{x,y,z,b,level:Math.max(0,level|0),source,falling:false,spread:false,pool:pool});
}
  function updateFluids(dt){
  const world = getWorld();
  fluidClock+=dt;if(fluidClock<.12)return;fluidClock=0;
  if(!world||!world.flows||!world.flows.size)return;
  let budget=160;
  const entries=Array.from(world.flows.entries());
  const maxRange=b=>b===ID.WATER?7:4;
  const dirs=[[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]];
  const keyOf=(x,y,z)=>x+','+y+','+z;
  const same=(x,y,z,b)=>world.get(x,y,z)===b;
  for(const [key] of entries){
    if(budget<=0)break;
    const f=world.flows.get(key);if(!f)continue;
    if(!world.loaded(f.x,f.z))continue;
    if(world.get(f.x,f.y,f.z)!==f.b){world.flows.delete(key);continue;}
    const lava=f.b===ID.LAVA, max=maxRange(f.b), opposite=lava?ID.WATER:ID.LAVA;
    // A non-source cell must still be connected to a source through the cell
    // above (falling stream) or a stronger horizontal neighbour.
    if(!f.source){
      const above=world.get(f.x,f.y+1,f.z);
      let supported=above===f.b;
      if(!supported){
        for(const d of dirs.slice(1)){
          const n=world.flows.get(keyOf(f.x+d[0],f.y,f.z+d[2]));
          if(n&&n.b===f.b&&(n.source||n.level<f.level)){supported=true;break;}
        }
      }
      if(!supported){
        world.setBlock(f.x,f.y,f.z,ID.AIR);world.flows.delete(key);budget--;continue;
      }
    }
    let flowedDown=false,blocked=false;
    // Gravity has priority. A falling stream can descend through air and
    // replace breakable plants, but never overwrites solid blocks.
    const dx=f.x,dy=f.y-1,dz=f.z;
    if(dy>=1&&world.loaded(dx,dz)){
      const below=world.get(dx,dy,dz);
      if(below===opposite){
        world.setBlock(dx,dy,dz,lava?(f.source?ID.OBSIDIAN:ID.COBBLE):ID.COBBLE);
        if(lava){world.setBlock(f.x,f.y,f.z,ID.AIR);world.flows.delete(key);budget--;continue;}
      }else if(below===ID.AIR||(defs[below]&&defs[below].cross)){
        if(world.setBlock(dx,dy,dz,f.b)){
          world.flows.set(keyOf(dx,dy,dz),{x:dx,y:dy,z:dz,b:f.b,level:f.level,source:false,falling:true,spread:false,pool:f.pool||key});
          flowedDown=true;budget--;
        }
      }else blocked=true;
    }
    // Horizontal flow is slower for lava and loses one level per cell.
    if(!flowedDown&&f.level<max&&(!lava||f.source||f.falling||blocked)){
      for(const d of dirs.slice(1)){
        if(budget<=0)break;
        const x=f.x+d[0],z=f.z+d[2],y=f.y;
        if(!world.loaded(x,z))continue;
        const dest=world.get(x,y,z),nk=keyOf(x,y,z);
        if(dest===opposite){
          world.setBlock(x,y,z,lava?(f.source?ID.OBSIDIAN:ID.COBBLE):ID.COBBLE);
          if(lava){world.setBlock(f.x,f.y,f.z,ID.AIR);world.flows.delete(key);break;}
          continue;
        }
        if(dest!==ID.AIR&&!(defs[dest]&&defs[dest].cross))continue;
        const nextLevel=f.level+1,old=world.flows.get(nk);
        if(old&&old.b===f.b&&old.level<=nextLevel)continue;
        if(world.setBlock(x,y,z,f.b)||dest===f.b){
          world.flows.set(nk,{x,y,z,b:f.b,level:nextLevel,source:false,falling:false,spread:false,pool:f.pool||key});budget--;
        }
      }
    }
    f.spread=true;
    // A source remains active forever. A terminal flow is pruned after it
    // loses source connectivity, rather than accumulating stale Map entries.
    if(!f.source&&f.level>=max&&!f.falling){
      let hasStronger=false;
      for(const d of dirs.slice(1)){const n=world.flows.get(keyOf(f.x+d[0],f.y,f.z+d[2]));if(n&&n.b===f.b&&n.level<f.level){hasStronger=true;break;}}
      if(!hasStronger&&world.get(f.x,f.y-1,f.z)!==f.b){world.flows.delete(key);}
    }
    budget--;
  }
}
  return { collectFluidPool, registerFluid, updateFluids };
}
