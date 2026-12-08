/* Chunk coordinates and storage/mutation methods. */
export const chunkKey = (cx,cz)=>(cx+4096)*8192+(cz+4096);

export function createWorldChunkMethods(context) {
  const { ID, H, CS, LIQ, SOLID, OPAQUE, PART, defs, registerFluid, rayPartHit } = context;
  const K = chunkKey;
  return {
    genChunk(cx,cz){
    const key=K(cx,cz);
    let task=this._streamJobs.get(key);
    if(!task)task=this.genChunkSteps(cx,cz);
    let step;
    do{step=task.next();}while(!step.done);
    this._streamJobs.delete(key);
    return step.value;
  },
    get(x,y,z){
    if(y<0)return (this.dimension==='end'||this.dimension==='aether')?ID.AIR:ID.STONE;if(y>=H)return ID.AIR;
    const c=this.chunks.get(K(x>>4,z>>4));if(!c)return ID.STONE;
    return c.d[(x&15)+(z&15)*16+y*256];
  },
    loaded(x,z){return this.chunks.has(K(x>>4,z>>4));},
    mark(cx,cz){const k=K(cx,cz);if(this.chunks.has(k))this.dirty.add(k);},
    setBlock(x,y,z,b){
    if(y<0||y>=H)return false;
    const cx=x>>4,cz=z>>4,k=K(cx,cz),c=this.chunks.get(k);if(!c)return false;
    const lx=x&15,lz=z&15,idx=lx+lz*16+y*256,old=c.d[idx];if(old===b)return false;
    if(LIQ[old])this.flows.delete(x+','+y+','+z);
    c.d[idx]=b;
    // Mining/opening a wall beside a natural lake or lava pocket activates
    // the exposed liquid face so terrain water is no longer purely decorative.
    if((b===ID.AIR||(defs[b]&&defs[b].cross))&&SOLID[old]){
      const near=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
      for(const q of near){const nx=x+q[0],ny=y+q[1],nz=z+q[2],nb=this.get(nx,ny,nz);
        if(LIQ[nb]&&!this.flows.has(nx+','+ny+','+nz))registerFluid(nx,ny,nz,nb,0);
      }
    }
    let ent=this.mods.get(k);if(!ent){ent={cx:cx,cz:cz,m:new Map()};this.mods.set(k,ent);}
    ent.m.set(idx,b);
    const ti=lx+lz*16,op=OPAQUE[b]&&b!==ID.LAVA;
    if(op){if(y>c.top[ti])c.top[ti]=y;}
    else if(y===c.top[ti]){let t=y-1;while(t>=0&&(!OPAQUE[c.d[ti+t*256]]||c.d[ti+t*256]===ID.LAVA))t--;c.top[ti]=t;}
    const oldDef=defs[old]||defs[ID.AIR],newDef=defs[b]||defs[ID.AIR];
    const lo=oldDef.lr||0,ln=newDef.lr||0;
    c.lights=c.lights.filter(l=>!(l[0]===x&&l[1]===y&&l[2]===z));
    if(ln)c.lights.push([x,y,z,ln]);
    this.mark(cx,cz);
    if(lx===0)this.mark(cx-1,cz);if(lx===15)this.mark(cx+1,cz);
    if(lz===0)this.mark(cx,cz-1);if(lz===15)this.mark(cx,cz+1);
    if(lo||ln)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)this.mark(cx+dx,cz+dz);
    const aboveDef=defs[this.get(x,y+1,z)]||defs[ID.AIR];
    if(!SOLID[b]&&y+1<H&&aboveDef.cross&&newDef.cross!==true)this.setBlock(x,y+1,z,ID.AIR);
    return true;
  },
    raycast(ox,oy,oz,dx,dy,dz,maxD){
    let x=Math.floor(ox),y=Math.floor(oy),z=Math.floor(oz);
    const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1;
    const tdx=dx!==0?Math.abs(1/dx):1e30,tdy=dy!==0?Math.abs(1/dy):1e30,tdz=dz!==0?Math.abs(1/dz):1e30;
    let tx=dx!==0?((dx>0?x+1-ox:ox-x)*tdx):1e30,ty=dy!==0?((dy>0?y+1-oy:oy-y)*tdy):1e30,tz=dz!==0?((dz>0?z+1-oz:oz-z)*tdz):1e30;
    let nx=0,ny=0,nz=0,t=0;
    for(let i=0;i<80;i++){
      const b=this.get(x,y,z);
      if(b!==ID.AIR&&!LIQ[b]){
        if(!PART[b])return {x:x,y:y,z:z,nx:nx,ny:ny,nz:nz,b:b,t:t};
        const h=rayPartHit(b,x,y,z,ox,oy,oz,dx,dy,dz,maxD);
        if(h)return h.inside?{x:x,y:y,z:z,nx:nx,ny:ny,nz:nz,b:b,t:h.t}:{x:x,y:y,z:z,nx:h.nx,ny:h.ny,nz:h.nz,b:b,t:h.t};
      }
      if(tx<ty&&tx<tz){x+=sx;t=tx;tx+=tdx;nx=-sx;ny=0;nz=0;}
      else if(ty<tz){y+=sy;t=ty;ty+=tdy;nx=0;ny=-sy;nz=0;}
      else{z+=sz;t=tz;tz+=tdz;nx=0;ny=0;nz=-sz;}
      if(t>maxD)return null;
    }
    return null;
  },
  };
}
