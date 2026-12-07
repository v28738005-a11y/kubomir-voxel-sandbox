/* Deterministic structure planning and cross-chunk placement. */
export function createWorldStructureMethods(context) {
  const {
    ID, IT, BIOME, BNAME, CS, H, CH, SEA, defs, SOLID, OPAQUE, LIQ, PART,
    FD, hash2, dirCode, TREE, PLANTS, BAND, smooth,
    LOOT, VC, MC, VLOOT, MLOOT, K
  } = context;
  return {
    villagePlan(rx,rz){
    this.vp=this.vp||new Map();const key=rx+','+rz;if(this.vp.has(key))return this.vp.get(key);
    const S=this.seed;let plan=null;
    // v6: деревни реже; размер 0=хутор, 1=обычная, 2=крупная
    if(hash2(rx,rz,S+601)<.05){ // 5% ячеек; деревни дальше друг от друга
      const cx=rx*VC+44+Math.floor(hash2(rx,rz,S+602)*(VC-88)),cz=rz*VC+44+Math.floor(hash2(rx,rz,S+603)*(VC-88));
      const c0=this.column(cx,cz),bm=c0.biome;
      if((bm===BIOME.PLAINS||bm===BIOME.FOREST||bm===BIOME.BIRCH||bm===BIOME.DESERT||bm===BIOME.TAIGA||bm===BIOME.TUNDRA||bm===BIOME.SAVANNA||bm===BIOME.CHERRY)&&c0.h>SEA+2&&c0.h<SEA+26){
        let bad=0;
        for(const o of [[-14,0],[14,0],[0,-14],[0,14],[-27,0],[27,0],[0,-27],[0,27],[10,10],[-10,-10],[10,-10],[-10,10]]){
          const q=this.column(cx+o[0],cz+o[1]);if(q.h<=SEA+1||Math.abs(q.h-c0.h)>8)bad++;
        }
        if(bad<=4){
          const sizeR=hash2(rx,rz,S+604),size=sizeR<.55?0:sizeR<.88?1:2;
          const pal=bm===BIOME.DESERT?{wall:ID.SANDSTONE,post:ID.SANDSTONE,floor:ID.SANDSTONE,flat:true,top:ID.SANDSTONE,stair:ID.STAIRC,path:ID.SANDSTONE,accent:ID.TERRA_Y}
            :bm===BIOME.TAIGA||bm===BIOME.TUNDRA?{wall:ID.PLANKS,post:ID.SLOG,floor:ID.PLANKS,flat:false,top:ID.COBBLE,stair:ID.STAIRC,path:ID.GRAVEL,accent:ID.COBBLE}
            :bm===BIOME.BIRCH||bm===BIOME.CHERRY?{wall:ID.PLANKS,post:ID.BLOG,floor:ID.PLANKS,flat:false,top:ID.PLANKS,stair:ID.STAIRP,path:ID.GRAVEL,accent:ID.STONEBR}
            :bm===BIOME.SAVANNA?{wall:ID.PLANKS,post:ID.LOG,floor:ID.PLANKS,flat:false,top:ID.PLANKS,stair:ID.STAIRP,path:ID.GRAVEL,accent:ID.BRICK}
            :{wall:ID.PLANKS,post:ID.LOG,floor:ID.PLANKS,flat:false,top:ID.PLANKS,stair:ID.STAIRP,path:ID.GRAVEL,accent:ID.STONEBR};
          const slots=[],rings=size===0?[[10,6],[14,6]]:size===1?[[10,6],[14,6],[22,6]]:[[10,6],[14,6],[22,6],[28,8]];
          for(const sx of [-1,1])for(const ring of rings)for(const sz of [-1,1])slots.push({x:cx+sx*ring[0],z:cz+sz*ring[1],d:sz>0?0:2});
          for(const sz of [-1,1])for(const ring of rings)for(const sx of [-1,1])slots.push({x:cx+sx*ring[1],z:cz+sz*ring[0],d:sx>0?3:1});
          if(size>=1)for(const o of [[16,16],[-16,16],[16,-16],[-16,-16],[0,18],[0,-18],[18,0],[-18,0]])slots.push({x:cx+o[0],z:cz+o[1],d:o[1]>0?0:o[1]<0?2:o[0]>0?3:1});
          const builds=[];let hasHall=0,hasSmith=0,hasMarket=0,hasLib=0;
          slots.forEach(function(sl,i){
            const hs=hash2(sl.x,sl.z,S+610);
            if(size===0&&hs>.55)return;if(size===1&&hs>.78)return;if(size===2&&hs>.85)return;
            const bc=this.column(sl.x,sl.z),fy=bc.h;
            if(fy<=SEA+1||Math.abs(fy-c0.h)>6||bc.biome===BIOME.RIVER||bc.biome===BIOME.OCEAN)return;
            const kind=hash2(sl.x,sl.z,S+612);
            let type='house';
            if(hs<.18)type='farm';
            else if(!hasSmith&&kind<.12){type='smithy';hasSmith=1;}
            else if(!hasHall&&kind<.22){type='hall';hasHall=1;}
            else if(size>=1&&!hasMarket&&kind<.32){type='market';hasMarket=1;}
            else if(size>=1&&!hasLib&&kind<.40){type='library';hasLib=1;}
            else if(kind<.50)type='watchtower';
            else if(kind<.68)type='large';
            else if(size>=2&&kind<.78)type='chapel';
            const half=type==='farm'||type==='market'?3:(type==='large'||type==='smithy'||type==='hall'||type==='library'||type==='chapel'?3:2);
            for(const o of [[-half,-half],[half,-half],[-half,half],[half,half]])if(Math.abs(this.column(sl.x+o[0],sl.z+o[1]).h-fy)>3)return;
            builds.push({t:type,half:half,resident:type!=='farm'&&type!=='market',x:sl.x,z:sl.z,d:sl.d,y:fy,v:Math.floor(hash2(sl.x,sl.z,S+611)*4),i:i,garden:hash2(sl.x,sl.z,S+613)<.45});
          },this);
          if(builds.length>=(size===0?2:3))plan={cx:cx,cz:cz,y:c0.h,pal:pal,builds:builds,size:size,bm:bm};
        }
      }
    }
    this.vp.set(key,plan);return plan;
  },
    minePlan(rx,rz){
    this.mp=this.mp||new Map();const key=rx+','+rz;if(this.mp.has(key))return this.mp.get(key);
    const S=this.seed,H2=k=>hash2(rx,rz,S+k);let plan=null;
    // v6: шахты реже
    if(H2(701)<.05){ // 5% ячеек; шахты существенно реже
      const cx=rx*MC+40+Math.floor(H2(702)*(MC-80)),cz=rz*MC+40+Math.floor(H2(703)*(MC-80));
      const y0=34+Math.floor(H2(704)*18),c0=this.column(cx,cz);
      if(c0.h>=y0+14&&c0.h>SEA+1){
        const ax=H2(705)<.5?0:1,half=18+Math.floor(H2(706)*14),rects=[],posts=[],chests=[],torches=[],stairs=[];
        const mpt=u=>ax===0?[cx+u,cz]:[cx,cz+u];
        const run=(a,fixed,from,to)=>{const lo=Math.min(from,to),hi=Math.max(from,to);rects.push(a===0?[lo,hi,fixed-1,fixed+1,0]:[fixed-1,fixed+1,lo,hi,0]);};
        run(ax,ax===0?cz:cx,ax===0?cx-half:cz-half,ax===0?cx+half:cz+half);
        const nb=2+Math.floor(H2(707)*3),bts=[];
        for(let i=0;i<nb;i++){
          const bt=-half+8+Math.floor(H2(710+i)*(2*half-16)),dir=H2(720+i)<.5?-1:1,len=10+Math.floor(H2(730+i)*14);
          bts.push(bt);
          const m=mpt(bt),ba=1-ax;
          run(ba,ba===1?m[0]:m[1],ba===1?m[1]:m[0],(ba===1?m[1]:m[0])+dir*len);
          for(let w=4;w<=len-2;w+=4)posts.push(ba===1?{a:1,fixed:m[0],p:m[1]+dir*w}:{a:0,fixed:m[1],p:m[0]+dir*w});
          const ex=ba===1?m[0]:m[0]+dir*len,ez=ba===1?m[1]+dir*len:m[1];
          const rcx=ba===1?ex:ex+dir*2,rcz=ba===1?ez+dir*2:ez;
          rects.push([rcx-2,rcx+2,rcz-2,rcz+2,1]);
          chests.push([rcx+1,rcz+1,H2(750+i)]);torches.push([rcx-1,rcz-1]);
        }
        for(let u=-half+2;u<=half-2;u+=4){
          if(bts.some(b=>Math.abs(u-b)<=2))continue;
          const m=mpt(u);posts.push(ax===0?{a:0,fixed:cz,p:m[0]}:{a:1,fixed:cx,p:m[1]});
        }
        const nc=1+Math.floor(H2(740)*2);
        for(let i=0;i<nc;i++){
          let u=-half+4+Math.floor(H2(741+i)*(2*half-8));if((u+half)%4===2)u++;
          const m=mpt(u);chests.push(ax===0?[m[0],m[1]+1,H2(760+i)]:[m[0]+1,m[1],H2(760+i)]);
        }
        /* вход: лестничный тоннель на поверхность от ближайшего подходящего конца */
        let best=null;
        for(const sg of [1,-1]){
          const dx=ax===0?sg:0,dz=ax===0?0:sg,e=mpt(sg*half);let ok=false,K=0;
          for(let k=1;k<=45;k++){
            const col=this.column(e[0]+dx*k,e[1]+dz*k);
            if(col.h<=SEA+1||col.biome===BIOME.RIVER||col.biome===BIOME.OCEAN)break;
            if(y0+k-1>=col.h){ok=true;K=k;break;}
          }
          if(ok&&(!best||K<best.K))best={K:K,dx:dx,dz:dz,e:e};
        }
        if(best){
          const code=dirCode(best.dx,best.dz),px=best.dz!==0?1:0,pz=best.dx!==0?1:0;
          for(let k=1;k<=best.K;k++)stairs.push([best.e[0]+best.dx*k,best.e[1]+best.dz*k,y0+k-1,code,px,pz]);
        }
        let x1=1e9,x2=-1e9,z1=1e9,z2=-1e9;
        for(const r of rects){x1=Math.min(x1,r[0]);x2=Math.max(x2,r[1]);z1=Math.min(z1,r[2]);z2=Math.max(z2,r[3]);}
        for(const s of stairs){x1=Math.min(x1,s[0]-1);x2=Math.max(x2,s[0]+1);z1=Math.min(z1,s[1]-1);z2=Math.max(z2,s[1]+1);}
        plan={cx:cx,cz:cz,y0:y0,rects:rects,posts:posts,chests:chests,torches:torches,stairs:stairs,bb:[x1-2,x2+2,z1-2,z2+2]};
      }
    }
    this.mp.set(key,plan);return plan;
  },
    inMine(x,y,z){
    const p=this.minePlan(Math.floor(x/MC),Math.floor(z/MC));
    if(!p||Math.abs(y-p.y0)>4)return null;
    for(const r of p.rects)if(x>=r[0]-3&&x<=r[1]+4&&z>=r[2]-3&&z<=r[3]+4)return p;
    return null;
  },
    genDesertTemple(d,cols,cx,cz,x0,z0,seed){
    const TC=320; // пустынные храмы редкие и разнесены на большие расстояния
    for(let rz=Math.floor((z0-16)/TC);rz<=Math.floor((z0+CS+16)/TC);rz++)for(let rx=Math.floor((x0-16)/TC);rx<=Math.floor((x0+CS+16)/TC);rx++){
      // v6: храмы пустыни реже
      if(hash2(rx,rz,seed+1400)<.94)continue; // храм в 6% пустынных ячеек
      const px=rx*TC+20+Math.floor(hash2(rx,rz,seed+1401)*56);
      const pz=rz*TC+20+Math.floor(hash2(rx,rz,seed+1402)*56);
      const col=this.column(px,pz);
      if(col.biome!==BIOME.DESERT&&col.biome!==BIOME.BADLANDS)continue;
      if(col.h<=SEA+2)continue;
      const fy=col.h;
      const put=(x,y,z,b)=>{if(y<0||y>=H)return;if((x>>4)!==cx||(z>>4)!==cz)return;d[(x&15)+(z&15)*16+y*256]=b;};
      // ступенчатая пирамида 11×11
      for(let s=0;s<5;s++){
        const r=5-s;
        for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
          put(px+dx,fy+s,pz+dz,ID.SANDSTONE);
        }
      }
      // внутренность пустая на 1–2
      for(let dy=1;dy<=2;dy++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)put(px+dx,fy+dy,pz+dz,ID.AIR);
      put(px,fy+1,pz,ID.CHEST);
      this._ruin=this._ruin||[];this._ruin.push([px,fy+1,pz,hash2(rx,rz,seed+1403)]);
      // «ловушка» — TNT под сундуком
      put(px,fy,pz,ID.TNT);
      put(px,fy+3,pz,ID.SANDSTONE);
    }
  },
    genShipwreck(d,cols,cx,cz,x0,z0,seed){
    const SC=192; // кораблекрушения разнесены на большие океанские регионы
    for(let rz=Math.floor((z0-12)/SC);rz<=Math.floor((z0+CS+12)/SC);rz++)for(let rx=Math.floor((x0-12)/SC);rx<=Math.floor((x0+CS+12)/SC);rx++){
      // v6: затонувшие корабли реже
      if(hash2(rx,rz,seed+1500)<.93)continue; // кораблекрушение в 7% ячеек
      const px=rx*SC+12+Math.floor(hash2(rx,rz,seed+1501)*50);
      const pz=rz*SC+12+Math.floor(hash2(rx,rz,seed+1502)*50);
      const col=this.column(px,pz);
      if(col.biome!==BIOME.OCEAN&&!col.deepOcean)continue;
      if(col.h>SEA-3)continue;
      const fy=col.h+1;
      const put=(x,y,z,b)=>{if(y<0||y>=H)return;if((x>>4)!==cx||(z>>4)!==cz)return;d[(x&15)+(z&15)*16+y*256]=b;};
      const axis=hash2(rx,rz,seed+1503)<.5?0:1;
      // корпус
      for(let k=-6;k<=6;k++)for(let w=-2;w<=2;w++){
        const x=px+(axis?w:k),z=pz+(axis?k:w);
        put(x,fy,z,ID.PLANKS);
        if(Math.abs(w)===2)put(x,fy+1,z,ID.PLANKS);
        if(Math.abs(k)>4)put(x,fy+1,z,ID.PLANKS);
      }
      // палуба и мачта
      for(let k=-4;k<=4;k++){
        const x=px+(axis?0:k),z=pz+(axis?k:0);
        put(x,fy+2,z,ID.PLANKS);
      }
      for(let dy=3;dy<=8;dy++)put(px,fy+dy,pz,ID.LOG);
      put(px,fy+1,pz-2,ID.CHEST);
      this._ruin=this._ruin||[];this._ruin.push([px,fy+1,pz-2,hash2(rx,rz,seed+1504)]);
    }
  },
    genOutpost(d,cols,cx,cz,x0,z0,seed){
    const OC=320; // аванпосты редкие и далеко друг от друга
    for(let rz=Math.floor((z0-16)/OC);rz<=Math.floor((z0+CS+16)/OC);rz++)for(let rx=Math.floor((x0-16)/OC);rx<=Math.floor((x0+CS+16)/OC);rx++){
      if(hash2(rx,rz,seed+1600)>.04)continue;
      const px=rx*OC+24+Math.floor(hash2(rx,rz,seed+1601)*60);
      const pz=rz*OC+24+Math.floor(hash2(rx,rz,seed+1602)*60);
      const col=this.column(px,pz);
      if(col.biome===BIOME.OCEAN||col.biome===BIOME.RIVER||col.biome===BIOME.DESERT||col.h<=SEA+1)continue;
      const fy=col.h;
      const put=(x,y,z,b)=>{if(y<0||y>=H)return;if((x>>4)!==cx||(z>>4)!==cz)return;d[(x&15)+(z&15)*16+y*256]=b;};
      // башня 5×5, высота 12
      for(let dy=0;dy<=12;dy++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
        const edge=Math.abs(dx)===2||Math.abs(dz)===2;
        if(dy===0||edge||dy===12)put(px+dx,fy+dy,pz+dz,dy<3?ID.COBBLE:ID.PLANKS);
        else if(dx===0&&dz===0&&dy%4===0)put(px,fy+dy,pz,ID.PLANKS);
      }
      // бойницы
      put(px+2,fy+6,pz,ID.AIR);put(px-2,fy+6,pz,ID.AIR);put(px,fy+6,pz+2,ID.AIR);put(px,fy+6,pz-2,ID.AIR);
      put(px,fy+1,pz,ID.CHEST);
      this._ruin=this._ruin||[];this._ruin.push([px,fy+1,pz,hash2(rx,rz,seed+1603)]);
      put(px,fy+8,pz,ID.TORCH);
    }
  },
    paintStructures(d,cols,cx,cz){
    const x0=cx*CS,z0=cz*CS,S=this.seed,A=ID.AIR,self=this;
    const inC=(x,z)=>x>=x0&&x<x0+CS&&z>=z0&&z<z0+CS;
    const ix=(x,y,z)=>(x-x0)+(z-z0)*16+y*256;
    const set=(x,y,z,b)=>{if(y<1||y>=H||!inC(x,z))return;d[ix(x,y,z)]=b;};
    const get=(x,y,z)=>(y<0||y>=H||!inC(x,z))?-1:d[ix(x,y,z)];
    const soft=b=>b===ID.AIR||b===ID.WATER||b===ID.LAVA||b===ID.LEAVES||b===ID.SLEAVES||b===ID.BLEAVES||b===ID.JLEAVES||defs[b].cross;
    const fill=(x,z,fy,mat,depth)=>{for(let y=fy-1;y>=fy-depth;y--){const b=get(x,y,z);if(b===-1||!soft(b))return;set(x,y,z,mat);}};
    const chest=(x,y,z,rs,tbl)=>{if(!inC(x,z))return;set(x,y,z,ID.CHEST);self._ruin=self._ruin||[];self._ruin.push([x,y,z,rs,tbl]);};
    /* --- деревни (v6: площадь, дороги, декор) --- */
    for(let rz=Math.floor((z0-48)/VC);rz<=Math.floor((z0+CS+48)/VC);rz++)for(let rx=Math.floor((x0-48)/VC);rx<=Math.floor((x0+CS+48)/VC);rx++){
      const vp=this.villagePlan(rx,rz);if(!vp)continue;
      const vRad=vp.size===2?42:vp.size===1?36:28;
      if(x0>vp.cx+vRad||x0+CS<vp.cx-vRad||z0>vp.cz+vRad||z0+CS<vp.cz-vRad)continue;
      const cy=vp.y,pal=vp.pal,pathMat=pal.path||ID.GRAVEL,acc=pal.accent||ID.STONEBR;
      const roadCell=(x,z,maxDiff)=>{
        const col=cols[(x-x0)+(z-z0)*16];if(!col||col.h<=SEA+1||Math.abs(col.h-cy)>maxDiff||col.biome===BIOME.RIVER||col.biome===BIOME.OCEAN)return;
        const sb=d[ix(x,col.h,z)];
        if(sb===ID.GRASS||sb===ID.DIRT||sb===ID.SAND||sb===ID.SNOW||sb===ID.REDSAND||sb===ID.GRAVEL||sb===ID.SANDSTONE||sb===ID.SNOWB){
          d[ix(x,col.h,z)]=pathMat;
          if(col.h+1<H&&defs[d[ix(x,col.h+1,z)]]&&defs[d[ix(x,col.h+1,z)]].cross)d[ix(x,col.h+1,z)]=A;
        }
      };
      const roadSpan=vp.size===2?34:vp.size===1?30:22;
      /* главные дороги + площадь */
      for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
        const x=x0+lx,z=z0+lz,dx=x-vp.cx,dz=z-vp.cz;
        if((Math.abs(dz)<=1&&Math.abs(dx)<=roadSpan)||(Math.abs(dx)<=1&&Math.abs(dz)<=roadSpan))roadCell(x,z,7);
        // площадь 7x7 в центре
        if(Math.abs(dx)<=3&&Math.abs(dz)<=3){
          const col=cols[lx+lz*16];if(col&&col.h>SEA+1&&Math.abs(col.h-cy)<=5){
            d[ix(x,col.h,z)]=(Math.abs(dx)===3||Math.abs(dz)===3)?acc:pathMat;
            if(col.h+1<H&&defs[d[ix(x,col.h+1,z)]]&&defs[d[ix(x,col.h+1,z)]].cross)d[ix(x,col.h+1,z)]=A;
          }
        }
      }
      /* тропинки к зданиям */
      for(const b of vp.builds){
        const steps=Math.max(Math.abs(b.x-vp.cx),Math.abs(b.z-vp.cz));
        for(let s=0;s<=steps;s++){
          const t=steps?s/steps:0;
          const x=Math.round(vp.cx+(b.x-vp.cx)*t),z=Math.round(vp.cz+(b.z-vp.cz)*t);
          if(inC(x,z))roadCell(x,z,8);
        }
      }
      /* колодец на площади */
      for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
        const x=vp.cx+dx,z=vp.cz+dz;if(!inC(x,z))continue;
        fill(x,z,cy,ID.COBBLE,6);
        for(let y=cy+1;y<=cy+6;y++)set(x,y,z,A);
        const ring=Math.max(Math.abs(dx),Math.abs(dz))===2;
        if(ring){set(x,cy,z,ID.COBBLE);set(x,cy-1,z,ID.COBBLE);}
        else{set(x,cy-2,z,ID.COBBLE);set(x,cy-1,z,ID.WATER);set(x,cy,z,ID.WATER);}
        if(Math.abs(dx)===2&&Math.abs(dz)===2)for(let y=1;y<=3;y++)set(x,cy+y,z,ID.FENCE);
        set(x,cy+4,z,pal.top===ID.COBBLE?ID.COBBLE:ID.PLANKS);
      }
      /* скамьи на площади */
      for(const o of [[-4,0],[4,0],[0,-4],[0,4]]){
        const x=vp.cx+o[0],z=vp.cz+o[1];if(!inC(x,z))continue;
        set(x,cy+1,z,pal.stair+(o[0]<0?1:o[0]>0?3:o[1]<0?0:2));
      }
      /* фонари вдоль дорог */
      const lampPos=vp.size===2?[-30,-20,-10,10,20,30]:vp.size===1?[-24,-12,12,24]:[-16,-8,8,16];
      for(const t of lampPos)for(const o of [[t,2],[2,t],[-2,t],[t,-2]]){
        const x=vp.cx+o[0],z=vp.cz+o[1];if(!inC(x,z))continue;
        const col=cols[(x-x0)+(z-z0)*16];if(!col||col.h<=SEA+1||Math.abs(col.h-cy)>7||col.biome===BIOME.RIVER)continue;
        set(x,col.h+1,z,ID.FENCE);set(x,col.h+2,z,ID.FENCE);set(x,col.h+3,z,ID.TORCH);
      }
      /* периметр крупной деревни */
      if(vp.size===2){
        for(let a=-32;a<=32;a+=2)for(const o of [[a,32],[a,-32],[32,a],[-32,a]]){
          const x=vp.cx+o[0],z=vp.cz+o[1];if(!inC(x,z))continue;
          const col=cols[(x-x0)+(z-z0)*16];if(!col||Math.abs(col.h-cy)>6)continue;
          set(x,col.h+1,z,ID.FENCE);
          if((a&3)===0)set(x,col.h+2,z,ID.TORCH);
        }
      }
      /* здания */
      for(const b of vp.builds){
        const half=b.half||(b.t==='farm'?3:2);
        if(x0>b.x+half+5||x0+CS<b.x-half-5||z0>b.z+half+5||z0+CS<b.z-half-5)continue;
        const n=FD[b.d],sd=[-n[1],n[0]],fy=b.y;
        const P2=(t,s)=>[b.x+n[0]*t+sd[0]*s,b.z+n[1]*t+sd[1]*s];
        /* тропинка от двери к дороге */
        for(let t=half+1;t<=half+2;t++){const p=P2(t,0);if(inC(p[0],p[1]))roadCell(p[0],p[1],8);}
        if(b.t==='farm'){
          for(let t=-3;t<=3;t++)for(let s=-3;s<=3;s++){
            const p=P2(t,s),x=p[0],z=p[1];if(!inC(x,z))continue;
            fill(x,z,fy,ID.DIRT,6);
            for(let y=fy+1;y<=fy+3;y++)set(x,y,z,A);
            const ring=Math.abs(t)===3||Math.abs(s)===3;
            if(ring){
              set(x,fy,z,ID.GRASS);
              if(t===3&&s===0)set(x,fy,z,pathMat);
              else{set(x,fy+1,z,ID.FENCE);if(Math.abs(t)===3&&Math.abs(s)===3)set(x,fy+2,z,ID.TORCH);}
            }else if(s===0){set(x,fy-1,z,ID.COBBLE);set(x,fy,z,ID.WATER);}
            else{
              set(x,fy,z,ID.FARM);
              const st=1+Math.floor(hash2(x,z,S+660)*3);
              set(x,fy+1,z,ID.WHEAT0+st);
              if(st<3)self.crops.set(x+','+(fy+1)+','+z,25+hash2(x,z,S+661)*25);
            }
          }
          // стог сена (шерсть) у угла
          {const p=P2(-3,-2);if(inC(p[0],p[1])){set(p[0],fy+1,p[1],ID.WOOLW);set(p[0],fy+2,p[1],ID.WOOLW);}}
          continue;
        }
        if(b.t==='market'){
          // открытый рынок: навесы из заборов + шерсть, прилавки, сундук
          for(let t=-3;t<=3;t++)for(let s=-3;s<=3;s++){
            const p=P2(t,s),x=p[0],z=p[1];if(!inC(x,z))continue;
            fill(x,z,fy,ID.COBBLE,4);set(x,fy,z,pathMat);
            for(let y=fy+1;y<=fy+4;y++)set(x,y,z,A);
          }
          for(const corner of [[-3,-3],[-3,3],[3,-3],[3,3]]){
            const p=P2(corner[0],corner[1]);set(p[0],fy+1,p[1],ID.FENCE);set(p[0],fy+2,p[1],ID.FENCE);set(p[0],fy+3,p[1],ID.FENCE);
          }
          for(let t=-3;t<=3;t++)for(let s=-3;s<=3;s++){
            if(Math.abs(t)===3||Math.abs(s)===3){const p=P2(t,s);set(p[0],fy+4,p[1],ID.WOOLR);}
          }
          for(let t=-2;t<=2;t+=2){const p=P2(t,0);set(p[0],fy+1,p[1],pal.stair+b.d);const q=P2(t,1);set(q[0],fy+1,q[1],ID.CRAFT);}
          {const q=P2(0,-2);chest(q[0],fy+1,q[1],hash2(b.x,b.z,S+670),VLOOT);set(q[0],fy+2,q[1],ID.TORCH);}
          continue;
        }
        /* Разнообразные дома: габариты, высота, фасады, крыши, двор, интерьер. */
        const tower=b.t==='watchtower',smith=b.t==='smithy',hall=b.t==='hall',lib=b.t==='library',chapel=b.t==='chapel',large=b.t==='large';
        const wallH=tower?8:(chapel?6:hall||lib?5:large?5:4);
        const wallMat=smith||chapel?ID.STONEBR:pal.wall,postMat=smith||chapel?ID.COBBLE:pal.post;
        for(let t=-half;t<=half;t++)for(let ss=-half;ss<=half;ss++){
          const p=P2(t,ss),x=p[0],z=p[1];if(!inC(x,z))continue;
          fill(x,z,fy,ID.COBBLE,7);
          for(let yy=fy+1;yy<=fy+wallH+3;yy++)set(x,yy,z,A);
          set(x,fy,z,pal.floor);
          const edge=Math.abs(t)===half||Math.abs(ss)===half;
          if(!edge)continue;
          const corner=Math.abs(t)===half&&Math.abs(ss)===half;
          for(let yy=1;yy<=wallH;yy++)set(x,fy+yy,z,corner?postMat:wallMat);
          if(hall&&Math.abs(t)===half&&Math.abs(ss)<half&&ss%2===0)for(let yy=1;yy<=wallH;yy++)set(x,fy+yy,z,pal.post);
        }
        // Окна по фасадам, с цветными наличниками и верхними балками.
        for(let k=-half+1;k<half;k++){
          if(k%2===0){let p=P2(k,half);set(p[0],fy+2,p[1],ID.GLASS);p=P2(k,-half);set(p[0],fy+2,p[1],ID.GLASS);}
          if(k%2!==0&&half>=3){let p=P2(half,k);set(p[0],fy+2,p[1],ID.GLASS);p=P2(-half,k);set(p[0],fy+2,p[1],ID.GLASS);}
        }
        {const p=P2(half,0);set(p[0],fy+1,p[1],ID.DOORL+b.d*2);set(p[0],fy+2,p[1],ID.DOORH+b.d*2);}
        // Контрастный карниз поверх стен.
        for(let t=-half;t<=half;t++)for(const ss of [-half,half]){const p=P2(t,ss);set(p[0],fy+wallH+1,p[1],smith?ID.STONEBR:pal.top);}
        for(let ss=-half;ss<=half;ss++)for(const t of [-half,half]){const p=P2(t,ss);set(p[0],fy+wallH+1,p[1],smith?ID.STONEBR:pal.top);}
        // Крыша: плоская пустынная, либо ступенчатая двускатная с высоким коньком.
        for(let t=-half;t<=half;t++)for(let ss=-half;ss<=half;ss++){
          const p=P2(t,ss),x=p[0],z=p[1];if(!inC(x,z))continue;
          if(pal.flat){set(x,fy+wallH+2,z,pal.top);continue;}
          const rise=half-Math.abs(ss),roofY=fy+wallH+1+rise;
          if(Math.abs(ss)===half)set(x,roofY,z,pal.top);
          else{const hv=ss>0?[-sd[0],-sd[1]]:[sd[0],sd[1]];set(x,roofY,z,(smith?ID.STAIRC:pal.stair)+dirCode(hv[0],hv[1]));}
        }
        if(tower){
          for(let t=-half;t<=half;t++)for(let ss=-half;ss<=half;ss++)if(Math.abs(t)===half||Math.abs(ss)===half){const p=P2(t,ss);if((t+ss)%2===0)set(p[0],fy+wallH+3,p[1],ID.COBBLE);}
          const top=P2(0,0);set(top[0],fy+wallH+2,top[1],ID.GLOW);
        }
        if(smith){
          const chimney=P2(-half+1,-half+1);for(let yy=wallH-1;yy<=wallH+4;yy++)set(chimney[0],fy+yy,chimney[1],ID.COBBLE);
          set(chimney[0],fy+wallH+5,chimney[1],ID.GLOWSTONE);
        }
        // Мебель и рабочие места по типу постройки
        const F=(t,ss,id,y)=>{const p=P2(t,ss);if(id===ID.BED){const h=P2(t,ss-1),d=dirCode(h[0]-p[0],h[1]-p[1]);if(inC(p[0],p[1]))set(p[0],fy+(y||1),p[1],ID.BED_FOOT_0+d);if(inC(h[0],h[1]))set(h[0],fy+(y||1),h[1],ID.BED_HEAD_0+d);return;}if(inC(p[0],p[1]))set(p[0],fy+(y||1),p[1],id);};
        const rsd=hash2(b.x,b.z,S+670);
        if(smith){
          F(-1,1,ID.FURNACE);F(-1,-1,ID.FURNACE_ON);F(1,1,ID.CRAFT);F(0,-1,ID.IRONB);
          const q=P2(1,-1);chest(q[0],fy+1,q[1],rsd,VLOOT);F(0,0,ID.GLOW);F(1,0,ID.TORCH);
        }else if(hall){
          F(-1,1,ID.CRAFT);F(1,-1,ID.CRAFT);F(-1,-1,ID.BED);F(1,1,ID.TORCH);F(0,1,pal.stair+((b.d+2)&3));
          const q=P2(0,0);chest(q[0],fy+1,q[1],rsd,VLOOT);F(-1,0,ID.GLOW);
        }else if(lib){
          // «полки» из досок/заборов + сундук с книгами/лутом
          F(-1,-1,ID.PLANKS);F(-1,0,ID.PLANKS);F(-1,1,ID.PLANKS);F(-1,-1,ID.PLANKS,2);F(-1,1,ID.PLANKS,2);
          F(1,-1,ID.FENCE);F(1,0,ID.FENCE);F(1,1,ID.CRAFT);F(0,0,ID.TORCH);
          const q=P2(0,-1);chest(q[0],fy+1,q[1],rsd,VLOOT);
        }else if(chapel){
          F(0,0,ID.GLOW);F(-1,0,ID.STONEBR);F(1,0,ID.STONEBR);F(0,-1,pal.stair+b.d);F(0,1,ID.TORCH);
          const q=P2(-1,-1);chest(q[0],fy+1,q[1],rsd,VLOOT);
        }else if(tower){
          F(0,0,ID.FENCE);F(0,0,ID.FENCE,2);F(0,0,ID.FENCE,3);F(0,0,ID.TORCH,4);
          const q=P2(-1,-1);chest(q[0],fy+1,q[1],rsd,VLOOT);
        }else if(b.v===0){F(-1,1,ID.BED);F(-1,-1,ID.CRAFT);F(1,1,ID.TORCH);F(1,-1,pal.stair+((b.d+1)&3));}
        else if(b.v===1){const a=P2(-1,1),c2=P2(-1,-1);chest(a[0],fy+1,a[1],rsd,VLOOT);chest(c2[0],fy+1,c2[1],(rsd*7)%1,VLOOT);F(-1,0,ID.FURNACE);F(1,-1,ID.TORCH);F(1,1,ID.CRAFT);}
        else if(b.v===2){F(-1,1,ID.BED);F(1,1,ID.BED);F(0,-1,ID.CRAFT);F(1,-1,ID.TORCH);const q=P2(-1,-1);chest(q[0],fy+1,q[1],rsd,VLOOT);}
        else{F(-1,1,ID.BED);const c2=P2(-1,-1);chest(c2[0],fy+1,c2[1],rsd,VLOOT);F(-1,0,ID.FURNACE);F(1,1,ID.TORCH);F(1,-1,pal.stair+b.d);}
        // двор-сад у дома
        if(b.garden&&half>=2){
          for(let t=half+1;t<=half+2;t++)for(let s=-1;s<=1;s++){
            const p=P2(t,s),x=p[0],z=p[1];if(!inC(x,z))continue;
            const col=cols[(x-x0)+(z-z0)*16];if(!col||Math.abs(col.h-fy)>2)continue;
            if(s===0){set(x,col.h,z,pathMat);continue;}
            set(x,col.h,z,ID.GRASS);
            const fl=hash2(x,z,S+680);
            if(fl<.35)set(x,col.h+1,z,ID.FLOWR);else if(fl<.55)set(x,col.h+1,z,ID.FLOWY);else if(fl<.7)set(x,col.h+1,z,ID.TULIP);else if(fl<.82)set(x,col.h+1,z,ID.FERN);
          }
          // низкий заборчик двора
          for(let s=-2;s<=2;s++){const p=P2(half+2,s);if(inC(p[0],p[1]))set(p[0],fy+1,p[1],ID.FENCE);}
        }
      }
    }
    /* --- заброшенные шахты --- */
    for(let rz=Math.floor((z0-110)/MC);rz<=Math.floor((z0+CS+110)/MC);rz++)for(let rx=Math.floor((x0-110)/MC);rx<=Math.floor((x0+CS+110)/MC);rx++){
      const mp=this.minePlan(rx,rz);if(!mp)continue;
      const bb=mp.bb;if(x0>bb[1]||x0+CS<bb[0]||z0>bb[3]||z0+CS<bb[2])continue;
      const y0=mp.y0;
      for(const r of mp.rects){
        const xa=Math.max(r[0],x0),xb=Math.min(r[1],x0+CS-1),za=Math.max(r[2],z0),zb=Math.min(r[3],z0+CS-1);
        if(xa>xb||za>zb)continue;
        const hh=r[4]?4:3;
        for(let z=za;z<=zb;z++)for(let x=xa;x<=xb;x++){
          const col=cols[(x-x0)+(z-z0)*16];if(col.h<y0+hh+4)continue;
          for(let y=y0;y<y0+hh;y++)d[ix(x,y,z)]=A;
          const fb=d[ix(x,y0-1,z)];if(!SOLID[fb]||PART[fb])d[ix(x,y0-1,z)]=ID.PLANKS;
        }
      }
      /* крепи: две стойки и балка поперёк штольни */
      for(const p of mp.posts){
        const cells=[];
        for(let o=-1;o<=1;o++)cells.push(p.a===0?[p.p,p.fixed+o,o]:[p.fixed+o,p.p,o]);
        if(!cells.every(c=>inC(c[0],c[1])))continue;
        if(!cells.every(c=>d[ix(c[0],y0,c[1])]===A&&d[ix(c[0],y0+2,c[1])]===A))continue;
        const tq=hash2(p.p,p.fixed,S+770)<.2;
        for(const c of cells){
          set(c[0],y0+2,c[1],ID.PLANKS);
          if(c[2]!==0){set(c[0],y0,c[1],ID.FENCE);set(c[0],y0+1,c[1],(tq&&c[2]===1)?ID.TORCH:ID.FENCE);}
        }
      }
      for(const t of mp.torches)if(inC(t[0],t[1])&&d[ix(t[0],y0,t[1])]===A)set(t[0],y0,t[1],ID.TORCH);
      for(const c of mp.chests)if(inC(c[0],c[1])&&d[ix(c[0],y0,c[1])]===A)chest(c[0],y0,c[1],c[2],MLOOT);
      /* лестничный тоннель к поверхности */
      for(const st of mp.stairs){
        for(let o=-1;o<=1;o++){
          const x=st[0]+st[4]*o,z=st[1]+st[5]*o;if(!inC(x,z))continue;
          for(let y=st[2]+1;y<=st[2]+3;y++)set(x,y,z,A);
          const bl=get(x,st[2]-1,z);if(bl!==-1&&(!SOLID[bl]||PART[bl]))set(x,st[2]-1,z,ID.COBBLE);
          set(x,st[2],z,ID.STAIRC+st[3]);
        }
      }
    }
  },
  };
}
