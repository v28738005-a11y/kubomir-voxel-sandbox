import { hash2 } from '../world/noise.js';

export const ATLAS_TILE_SIZE = 32;
export const ATLAS_COLUMNS = 32;
export const ATLAS_ROWS = 32;

export function getAtlasDimensions() {
  return {
    tileSize: ATLAS_TILE_SIZE,
    columns: ATLAS_COLUMNS,
    rows: ATLAS_ROWS,
    width: ATLAS_TILE_SIZE * ATLAS_COLUMNS,
    height: ATLAS_TILE_SIZE * ATLAS_ROWS
  };
}

export function createAtlas({ documentRef, registries, THREE = null }) {
  if (!documentRef || typeof documentRef.createElement !== 'function') {
    throw new TypeError('createAtlas requires documentRef.createElement');
  }
  if (!registries || !registries.T || !Array.isArray(registries.defs)) {
    throw new TypeError('createAtlas requires registries.T and registries.defs');
  }
  const document = documentRef;
  const { T, defs } = registries;
  const NB = Number.isInteger(registries.NB) ? registries.NB : defs.length;
  const TS = ATLAS_TILE_SIZE;

  function makeAtlas16(){
  const cv=document.createElement('canvas');cv.width=cv.height=256;
  const g=cv.getContext('2d'),img=g.createImageData(256,256),px=img.data;
  let rs=90210;const rnd=()=>{rs=(Math.imul(rs,1664525)+1013904223)>>>0;return rs/4294967296;};
  const cl=v=>v<0?0:v>255?255:v;
  const jit=(c,j)=>{const k=(rnd()-.5)*2*j;return [cl(c[0]+k),cl(c[1]+k),cl(c[2]+k),255];};
  function tile(t,fn){
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const c=fn(x,y),X=(t%16)*16+x,Y=((t/16)|0)*16+y,i=(Y*256+X)*4;
      px[i]=c[0];px[i+1]=c[1];px[i+2]=c[2];px[i+3]=c[3];
    }
  }
  const dirt=()=>{const c=jit([134,96,67],13);if(rnd()<.08){c[0]-=28;c[1]-=24;c[2]-=18;}return c;};
  const stone=(nm)=>(x,y)=>{const k=nm[(x>>1)+(y>>1)*8];return jit([124+k,124+k,126+k],5);};
  const nmap=()=>{const a=[];for(let i=0;i<64;i++)a.push((rnd()-.5)*22);return a;};
  const blobs=(col)=>{
    const bl=[];for(let i=0;i<5;i++)bl.push([2+rnd()*12,2+rnd()*12,1.2+rnd()*1.5]);
    const nm=nmap(),st=stone(nm);
    return (x,y)=>{for(const b of bl){const dx=x-b[0],dy=y-b[1];if(dx*dx+dy*dy<b[2]*b[2])return jit(col,12);}return st(x,y);};
  };
  tile(T.GRASS_T,()=>rnd()<.07?jit([72,132,44],8):jit([100,166,60],14));
  const gd=[];for(let i=0;i<16;i++)gd.push(2+Math.floor(rnd()*3));
  tile(T.GRASS_S,(x,y)=>y<gd[x]?jit([100,166,60],14):dirt());
  tile(T.DIRT,dirt);
  tile(T.STONE,stone(nmap()));
  tile(T.COBBLE,(x,y)=>{
    const row=(y/5)|0,off=(row%2)*3,xx=x+off;
    if(y%5===0||xx%6===0)return [74,74,76,255];
    const h=hash2((xx/6)|0,row,7)*34;return jit([100+h,100+h,102+h],7);
  });
  const barkx=[];for(let i=0;i<16;i++)barkx.push((rnd()-.5)*30);
  tile(T.LOG_S,(x,y)=>{const k=barkx[x]+(x%4===0?-14:0);return jit([104+k,78+k*.8,46+k*.5],7);});
  tile(T.LOG_T,(x,y)=>{
    const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));
    if(d>=7)return jit([100,74,44],6);
    return Math.floor(d)%2?jit([176,142,90],6):jit([146,112,68],6);
  });
  tile(T.LEAVES,()=>{if(rnd()<.17)return [0,0,0,0];const c=jit([56,128,38],24);return c;});
  tile(T.PLANKS,(x,y)=>{
    const row=(y/4)|0;
    if(y%4===3)return [118,88,50,255];
    if(x===((row%2)?3:11))return [128,96,56,255];
    return jit([170+(row%3)*4,134+(row%3)*3,82],6);
  });
  tile(T.SAND,()=>jit([220,208,150],9));
  tile(T.WATER,(x,y)=>{const w=Math.sin((x+y*1.3)*.9)*10;return [cl(40+w),cl(96+w),cl(205+w*.6),255];});
  tile(T.GLASS,(x,y)=>{
    if(x===0||y===0||x===15||y===15)return [186,224,236,255];
    if((x===y&&x>=3&&x<=6)||(x===y+1&&x>=3&&x<=5)||(x===y&&x>=10&&x<=11))return [232,246,250,255];
    return [0,0,0,0];
  });
  tile(T.BRICK,(x,y)=>{
    const row=(y/4)|0,off=(row%2)*4;
    if(y%4===3||(x+off)%8===7)return [172,166,160,255];
    return jit([152,70,54],13);
  });
  tile(T.COAL,blobs([32,32,36]));
  tile(T.IRON,blobs([216,170,134]));
  tile(T.BEDROCK,()=>{const k=(rnd()-.5)*60;return [cl(64+k),cl(64+k),cl(68+k),255];});
  tile(T.SNOW,()=>jit([244,248,252],6));
  const sd=[];for(let i=0;i<16;i++)sd.push(3+Math.floor(rnd()*3));
  tile(T.SNOW_S,(x,y)=>y<sd[x]?jit([244,248,252],6):dirt());
  tile(T.GLOW,(x,y)=>{
    const cell=((x>>2)+(y>>2))%2,edge=(x%4===0||y%4===0);
    return jit(edge?[190,128,40]:cell?[255,226,120]:[250,200,86],10);
  });
  tile(T.GRAVEL,(x,y)=>{
    const h=hash2(x>>1,y>>1,3)*70;return jit([88+h,88+h,94+h],8);
  });
  tile(T.WOOLW,(x,y)=>jit([234+(y%4===0?-8:0),234+(y%4===0?-8:0),236],5));
  tile(T.WOOLR,(x,y)=>jit([184+(y%4===0?-14:0),38,40],8));
  tile(T.WOOLB,(x,y)=>jit([48,68+(y%4===0?-10:0),184],8));
  const plant=(headCol,withHead)=>{
    const cvs=new Uint8ClampedArray(16*16*4);
    const set=(x,y,c)=>{if(x<0||x>15||y<0||y>15)return;const i=(y*16+x)*4;cvs[i]=c[0];cvs[i+1]=c[1];cvs[i+2]=c[2];cvs[i+3]=255;};
    if(!withHead){
      for(let x=0;x<16;x++)if(rnd()<.6){const len=4+Math.floor(rnd()*10);for(let k=0;k<len;k++)set(x,15-k,jit([70+k*3,150+k*2,50],10));}
    }else{
      for(let k=0;k<9;k++)set(7,15-k,jit([60,140,44],8));
      for(let k=0;k<3;k++){set(5-k,12-k,jit([70,150,50],8));set(9+k,11-k,jit([70,150,50],8));}
      for(let y=3;y<=7;y++)for(let x=5;x<=9;x++){if((x===5||x===9)&&(y===3||y===7))continue;set(x,y,jit(headCol,12));}
      set(7,5,[250,230,90]);
    }
    return cvs;
  };
  const putRaw=(t,raw)=>tile(t,(x,y)=>{const i=(y*16+x)*4;return [raw[i],raw[i+1],raw[i+2],raw[i+3]];});
  putRaw(T.TALL,plant(null,false));putRaw(T.FLOWR,plant([214,40,44],true));putRaw(T.FLOWY,plant([250,210,50],true));
  /* ---- новые тайлы (вставляются внутрь makeAtlas) ---- */
  tile(T.CACTUS_S,(x,y)=>{
    if(x===0||x===15)return jit([34,84,30],6);
    if(x===7&&y%4===1)return [232,226,170,255];
    if((x===3||x===11)&&y%5===2)return [232,226,170,255];
    return jit([60,126,42],10);
  });
  tile(T.CACTUS_T,(x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return d>=6.5?jit([34,84,30],5):d>=4.5?jit([70,140,50],8):jit([52,112,38],8);});
  tile(T.SANDSTONE,(x,y)=>{const band=(y%8===0)?-18:0;return jit([214+band,198+band,140+band],6);});
  tile(T.SANDSTONE_T,()=>jit([222,208,150],7));
  const sbark=[];for(let i=0;i<16;i++)sbark.push((rnd()-.5)*26);
  tile(T.SLOG_S,(x,y)=>{const k=sbark[x]+(x%5===0?-12:0);return jit([70+k,52+k*.8,34+k*.5],6);});
  tile(T.SLOG_T,(x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d>=7)return jit([66,48,30],5);return Math.floor(d)%2?jit([156,120,74],6):jit([124,92,56],6);});
  tile(T.SLEAVES,()=>{if(rnd()<.17)return [0,0,0,0];return jit([34,86,56],20);});
  tile(T.BLOG_S,(x,y)=>{
    const dash=(hash2(x>>1,y,91)<.16)||(hash2(x,y>>1,17)<.06);
    return dash?jit([46,44,40],8):jit([226,222,208],7);
  });
  tile(T.BLOG_T,(x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));if(d>=7)return jit([210,206,192],5);return Math.floor(d)%2?jit([196,174,120],6):jit([170,148,98],6);});
  tile(T.BLEAVES,()=>{if(rnd()<.17)return [0,0,0,0];return jit([118,168,70],22);});
  tile(T.ICE,(x,y)=>{const l=((x*2+y)%11===0)||((x-y*3+32)%13===0);return l?[220,240,252,255]:jit([150,200,238],8);});
  tile(T.GOLD,blobs([244,206,56]));
  tile(T.DIAMOND,blobs([96,232,232]));
  tile(T.LAVA,(x,y)=>{
    const h=hash2(x>>1,y>>1,5);
    if(h>.74)return jit([252,214,70],10);
    if(h>.4)return jit([240,130,24],14);
    return jit([206,70,14],14);
  });
  tile(T.CRAFT_T,(x,y)=>{
    if(x===0||y===0||x===15||y===15)return [88,64,36,255];
    if(x===7||x===8||y===7||y===8)return [112,84,48,255];
    return jit([176,140,86],6);
  });
  tile(T.CRAFT_S,(x,y)=>{
    if(y<2||x===0||x===15)return jit([88,64,36],5);
    if(y>10)return jit([140,106,62],6);
    if(x>=3&&x<=5&&y>=3&&y<=9)return jit([148,148,152],8);
    if(x>=9&&x<=12&&y>=4&&y<=8)return jit([120,90,50],6);
    return jit([176,140,86],6);
  });
  const furnBase=(x,y)=>jit([118+((x+y)%3)*3,118+((x+y)%3)*3,122],6);
  tile(T.FURN_T,(x,y)=>{if(x<2||y<2||x>13||y>13)return jit([84,84,88],5);return furnBase(x,y);});
  tile(T.FURN_F,(x,y)=>{
    if(x>=3&&x<=12&&y>=7&&y<=12)return (y===12||x===3||x===12)?[56,56,60,255]:[22,22,26,255];
    if(x>=4&&x<=11&&y>=2&&y<=4)return [30,30,34,255];
    return furnBase(x,y);
  });
  tile(T.FURN_FL,(x,y)=>{
    if(x>=3&&x<=12&&y>=7&&y<=12){
      if(y===12||x===3||x===12)return [56,56,60,255];
      const h=hash2(x,y,33);return h>.55?[255,222,90,255]:[250,128,26,255];
    }
    if(x>=4&&x<=11&&y>=2&&y<=4)return [30,30,34,255];
    return furnBase(x,y);
  });
  tile(T.TORCH,(x,y)=>{
    if((x===7||x===8)&&y>=6)return jit([128,90,44],8);
    if(y>=1&&y<=5){
      const width=y===1?1:y===2?2:y===3?3:2,dx=Math.abs(x-7.5);
      if(dx<=width)return y<=3?(dx<=1?[255,232,112,255]:[255,164,48,255]):[246,112,28,255];
    }
    return [0,0,0,0];
  });
  /* ---- блоки: слитки, сундук, динамит, кровать, грядка, пшеница ---- */
  const edge8=(x,y)=>(x%8===0||y%8===0);
  tile(T.IRONB,(x,y)=>edge8(x,y)?[150,150,158,255]:jit([220,220,226],6));
  tile(T.GOLDB,(x,y)=>edge8(x,y)?[202,152,30,255]:jit([250,214,64],7));
  tile(T.DIAMONDB,(x,y)=>edge8(x,y)?[40,150,162,255]:jit([100,236,230],7));
  tile(T.COALB,(x,y)=>hash2(x,y,9)>.72?jit([72,72,80],6):jit([28,28,32],8));
  tile(T.STONEBR,(x,y)=>{const row=(y/8)|0,xx=(x+(row%2)*4)%8;if(y%8===0||xx===0)return [78,78,82,255];return jit([130,130,134],6);});
  tile(T.CHEST_T,(x,y)=>(x===0||y===0||x===15||y===15)?[76,52,26,255]:jit([160,118,64],6));
  tile(T.CHEST_S,(x,y)=>{
    if(x===0||x===15||y===0||y===15)return [76,52,26,255];
    if(y===5)return [60,40,20,255];
    if((x===7||x===8)&&y>=4&&y<=8)return [232,200,70,255];
    return jit([160,118,64],6);
  });
  tile(T.TNT_S,(x,y)=>{
    if(y>=5&&y<=10){
      if(y===5||y===10)return [206,206,202,255];
      const letter=((x>=2&&x<=4)||(x>=7&&x<=8)||(x>=11&&x<=13));
      return letter?[40,40,44,255]:[236,236,230,255];
    }
    return jit([200,48,40],10);
  });
  tile(T.TNT_T,(x,y)=>{const d=Math.max(Math.abs(x-7.5),Math.abs(y-7.5));return d<2?[40,40,44,255]:jit([196,52,44],8);});
  tile(T.BED_T,(x,y)=>{if(x===0||x===15||y===15)return [120,24,30,255];return y<5?jit([238,238,234],4):jit([190,40,48],8);});
  tile(T.BED_S,(x,y)=>y<8?jit([190,40,48],8):(y===8?[120,24,30,255]:jit([170,134,82],6)));
  tile(T.FARM_T,(x,y)=>y%4===0?jit([60,38,22],5):jit([100,64,38],8));
  tile(T.DOOR_B,(x,y)=>(x<1||x>14||y<1||y>14)?jit([84,56,26],4):(x>=11&&x<=12&&y>=6&&y<=8)?jit([236,206,90],4):(y>=3&&y<=6&&x>=3&&x<=12)||(y>=9&&y<=13&&x>=3&&x<=12)?jit([138,96,48],7):jit([170,122,64],8));
  tile(T.DOOR_T,(x,y)=>(x<1||x>14||y<1||y>14)?jit([84,56,26],4):(x>=4&&x<=11&&y>=6&&y<=12)?[150,200,226,255]:jit([170,122,64],8));
  [0,1,2,3].forEach(st=>tile(T.WHEAT0+st,(x,y)=>{
    const col=[[88,168,56],[104,178,58],[150,178,60],[224,186,72]][st];
    if(x%3!==1)return [0,0,0,0];
    const hh=[4,7,11,14][st]-Math.floor(hash2(x,st,3)*3);
    if(y<16-hh)return [0,0,0,0];
    if(st===3&&y<16-hh+3)return jit([238,202,86],8);
    return jit(col,10);
  }));
  tile(T.OBSIDIAN,(x,y)=>jit([30+Math.sin(x*.7)*4,19+Math.cos(y*.8)*4,57+Math.sin(x+y)*7],5));
  tile(T.NETHERRACK,(x,y)=>{const v=Math.sin(x*.7+y*.4)*8;return jit([112+v,42+v*.3,38+v*.2],12);});
  tile(T.SOUL_SAND,(x,y)=>((x>4&&x<12&&y>5&&y<11&&(x+y)%4<2)?[52,35,34,255]:jit([104,70,52],10)));
  tile(T.QUARTZ_ORE,(x,y)=>((x+y)%7===0||x%6===2?jit([226,218,208],10):jit([110,44,38],12)));
  tile(T.NETHER_BRICK,(x,y)=>y%5===0||(x+(y%2)*4)%8===7?[54,25,28,255]:jit([106,38,44],8));
  tile(T.BLACKSTONE,(x,y)=>((x+y)%9===0?[42,42,47,255]:jit([58,58,64],8)));
  tile(T.GLOWSTONE,(x,y)=>Math.sin(x*1.7)*Math.cos(y*1.2)>.25?[255,226,126,255]:jit([232,166,64],12));
  tile(T.PORTAL,(x,y)=>{const q=Math.sin(x*.8+y*.35)+Math.cos(y*.7-x*.24);return q>.5?[190,80,246,255]:q<-.6?[70,30,156,255]:[112,50,198,255];});
  tile(T.BASALT,(x,y)=>jit([70+Math.sin(x*.8)*6,72+Math.sin(y*.6)*5,78],9));
  tile(T.SHROOMLIGHT,(x,y)=>jit([224,128+Math.sin(x+y)*20,78],9));
  tile(T.QUARTZ_BLOCK,(x,y)=>x%8===0||y%8===0?[170,160,150,255]:jit([226,220,210],4));
  tile(T.MYCELIUM,(x,y)=>{const s=((x*3+y*5)&7);return s<2?jit([180,140,200],10):jit([120,90,110],12);});
  g.putImageData(img,0,0);
  return cv;
}

  function makeAtlasHi(){
  const lo=makeAtlas16(),ld=lo.getContext('2d').getImageData(0,0,256,256).data;
  const W=TS*32,HAT=TS*32,cv=document.createElement('canvas');cv.width=W;cv.height=HAT;
  const g=cv.getContext('2d'),img=g.createImageData(W,HAT),px=img.data;
  const cl=v=>v<0?0:v>255?255:v;
  const put=(t,x,y,c)=>{if(x<0||y<0||x>=TS||y>=TS)return;const i=((((t/32)|0)*TS+y)*W+(t%32)*TS+x)*4;px[i]=cl(c[0]);px[i+1]=cl(c[1]);px[i+2]=cl(c[2]);px[i+3]=c[3]===undefined?255:c[3];};
  const tile=(t,fn)=>{for(let y=0;y<TS;y++)for(let x=0;x<TS;x++)put(t,x,y,fn(x,y));};
  /* 1. v6 HQ: билинейное 16→TS + микродеталь */
  const sample16=(sx,sy,tx0,ty0)=>{
    const x=Math.max(0,Math.min(15,sx)),y=Math.max(0,Math.min(15,sy));
    const i=((ty0+y)*256+tx0+x)*4;return [ld[i],ld[i+1],ld[i+2],ld[i+3]];
  };
  for(let t=0;t<256;t++){
    const tx=(t%16)*16,ty=((t/16)|0)*16;
    for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){
      const fx=(x+0.5)/TS*16-0.5,fy=(y+0.5)/TS*16-0.5;
      const x0=Math.floor(fx),y0=Math.floor(fy),x1=x0+1,y1=y0+1;
      const ax=fx-x0,ay=fy-y0;
      const c00=sample16(x0,y0,tx,ty),c10=sample16(x1,y0,tx,ty),c01=sample16(x0,y1,tx,ty),c11=sample16(x1,y1,tx,ty);
      const a=c00[3]*(1-ax)*(1-ay)+c10[3]*ax*(1-ay)+c01[3]*(1-ax)*ay+c11[3]*ax*ay;
      if(a<8){put(t,x,y,[0,0,0,0]);continue;}
      const r=c00[0]*(1-ax)*(1-ay)+c10[0]*ax*(1-ay)+c01[0]*(1-ax)*ay+c11[0]*ax*ay;
      const g2=c00[1]*(1-ax)*(1-ay)+c10[1]*ax*(1-ay)+c01[1]*(1-ax)*ay+c11[1]*ax*ay;
      const b=c00[2]*(1-ax)*(1-ay)+c10[2]*ax*(1-ay)+c01[2]*(1-ax)*ay+c11[2]*ax*ay;
      const grain=(hash2(x+t*17,y*13+t,9)-.5)*7;
      put(t,x,y,[r+grain,g2+grain,b+grain,a>128?255:a]);
    }
  }
  /* 2. утилиты: тайлящийся шум и Вороной */
  const vn=(x,y,Px,Py,s)=>{
    const fx=x/TS*Px,fy=y/TS*Py,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy;
    const a=hash2(ix%Px,iy%Py,s),b=hash2((ix+1)%Px,iy%Py,s),c=hash2(ix%Px,(iy+1)%Py,s),d=hash2((ix+1)%Px,(iy+1)%Py,s);
    const u=tx*tx*(3-2*tx),v=ty*ty*(3-2*ty);
    return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;
  };
  const fb=(x,y,s)=>vn(x,y,4,4,s)*.5+vn(x,y,8,8,s+1)*.3+vn(x,y,16,16,s+2)*.2;
  const vor=(x,y,P,s)=>{
    const fx=x/TS*P,fy=y/TS*P,ix=Math.floor(fx),iy=Math.floor(fy);let b1=9,b2=9,id=0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      const cx=ix+dx,cy=iy+dy,wx=((cx%P)+P)%P,wy=((cy%P)+P)%P;
      const qx=cx+hash2(wx,wy,s),qy=cy+hash2(wx,wy,s+7),dd=Math.hypot(fx-qx,fy-qy);
      if(dd<b1){b2=b1;b1=dd;id=hash2(wx,wy,s+13);}else if(dd<b2)b2=dd;
    }
    return [b1,b2,id];
  };
  const M=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
  const sp=(x,y,s,p)=>hash2(x*3+s,y*5-s,s)<p;
  /* 3. базовые материалы */
  const dirtC=(x,y,s)=>{
    let k=.78+fb(x,y,s)*.42;const v=vor(x,y,7,s+5);
    let c=[134,96,67];
    if(v[0]<.2)c=mix(c,v[2]>.5?[170,140,112]:[96,66,46],.7);
    if(sp(x,y,s,.07))k-=.18;
    return M(c,k);
  };
  const stoneC=(x,y,s)=>{
    let k=.82+fb(x,y,s)*.36;const v=vor(x,y,5,s+3);
    if(v[1]-v[0]<.07)k*=.78;
    if(sp(x,y,s+1,.05))k+=.08;
    return M([126,126,130],k);
  };
  tile(T.GRASS_T,(x,y)=>{
    let k=.74+fb(x,y,11)*.5+(vn(x,y,32,32,3)-.5)*.3;
    let c=mix([86,150,50],[120,178,66],vn(x,y,6,6,7));
    if(sp(x,y,2,.06))k-=.2;
    return M(c,k);
  });
  tile(T.GRASS_S,(x,y)=>{
    const dp=5+vn(x,0,16,1,9)*5+(x%2?1:0)*hash2(x,1,4)*2;
    if(y<dp){let k=.72+fb(x,y,11)*.5+(y>dp-2?-.12:0);return M(mix([86,150,50],[120,178,66],vn(x,y,6,6,7)),k);}
    return dirtC(x,y,3);
  });
  tile(T.DIRT,(x,y)=>dirtC(x,y,3));
  tile(T.STONE,(x,y)=>stoneC(x,y,21));
  tile(T.COBBLE,(x,y)=>{
    const v=vor(x,y,4,33);
    if(v[1]-v[0]<.1)return [58,58,62];
    const k=.68+v[2]*.5+(fb(x,y,35)-.5)*.3+(v[0]<.25?.08:0);
    return M([128,128,132],k);
  });
  tile(T.PLANKS,(x,y)=>{
    const row=(y/8)|0,ly=y%8;
    if(ly===0)return [92,64,34];
    const seam=(row%2)?8:24;
    if(x===seam||x===seam+1)return [108,76,40];
    if((x===seam-3||x===seam+4)&&ly===3)return [74,54,32];
    const grain=vn(x,y,2,16,41+row);
    return M([176,140,86],.82+grain*.3+(ly===1?.08:0)+(row%3)*.025);
  });
  tile(T.LOG_S,(x,y)=>{
    const n=vn(x,y,16,3,17),gr=vn(x,y,8,2,5);
    let k=.66+n*.6;if(gr<.3)k*=.7;
    const v=vor(x,y,3,29);if(v[0]<.16)k*=.6;
    return M([108,80,48],k);
  });
  tile(T.LOG_T,(x,y)=>{
    const dx=x-15.5,dy=y-15.5,m=Math.max(Math.abs(dx),Math.abs(dy));
    if(m>=14)return M([100,74,44],.7+vn(x,y,16,16,3)*.5);
    const d=Math.hypot(dx,dy)+(fb(x,y,9)-.5)*2.5,ring=Math.sin(d*1.15)*.5+.5;
    return M([176,142,90],.8+ring*.3+(d<2?-.15:0));
  });
  const leaf=(t,base,hole,sd)=>tile(t,(x,y)=>{
    const n=fb(x,y,sd),v=vor(x,y,6,sd+4);
    if(n<hole||(v[0]<.1&&hash2(x,y,sd)<.4))return [0,0,0,0];
    let k=.55+n*.8+(v[0]<.4?.12:-.05);
    if(sp(x,y,sd,.08))k+=.25;
    return M(base,k);
  });
  leaf(T.LEAVES,[58,132,40],.26,51);leaf(T.SLEAVES,[36,92,58],.26,52);leaf(T.BLEAVES,[120,170,72],.26,53);leaf(T.JLEAVES,[30,150,44],.28,54);
  tile(T.SAND,(x,y)=>{
    let k=.93+(hash2(x,y,8)-.5)*.1+(fb(x,y,13)-.5)*.14;
    if(sp(x,y,3,.05))k-=.1;return M([221,209,152],k);
  });
  tile(T.REDSAND,(x,y)=>{
    let k=.9+(hash2(x,y,8)-.5)*.12+(fb(x,y,14)-.5)*.2;
    if(sp(x,y,4,.05))k-=.12;return M([192,102,52],k);
  });
  tile(T.GRAVEL,(x,y)=>{
    const v=vor(x,y,7,3);
    if(v[1]-v[0]<.07)return [60,58,62];
    return M([128,124,126],.5+v[2]*.7+(fb(x,y,3)-.5)*.2);
  });
  tile(T.BRICK,(x,y)=>{
    const row=(y/8)|0,ly=y%8,off=(row%2)*8,xx=(x+off)%16;
    if(ly===0||xx===0)return [176,170,164];
    const id=hash2(((x+off)/16)|0,row,7);
    return M([158,72,56],.78+id*.3+(fb(x,y,19)-.5)*.3+(ly===1||xx===1?.1:0));
  });
  tile(T.SNOW,(x,y)=>M([246,249,252],.93+fb(x,y,4)*.09));
  tile(T.SNOW_S,(x,y)=>{
    const dp=6+vn(x,0,16,1,6)*5;
    return y<dp?M([246,249,252],.93+fb(x,y,4)*.09-(y>dp-2?.06:0)):dirtC(x,y,3);
  });
  tile(T.ICE,(x,y)=>{
    const v=vor(x,y,4,61);
    if(v[1]-v[0]<.06)return [226,243,252];
    return M([150,202,240],.88+fb(x,y,63)*.2+(vn(x,y,2,16,3)-.5)*.12);
  });
  tile(T.WATER,(x,y)=>{
    const a=x*Math.PI*2/TS,b=y*Math.PI*2/TS,w=Math.sin(a*2+b*3+fb(x,y,3)*3)*.5+.5;
    return M([36,92,206],.82+w*.28+(fb(x,y,5)-.5)*.2);
  });
  tile(T.LAVA,(x,y)=>{
    const v=vor(x,y,5,5),e=v[1]-v[0];
    if(e<.14)return [90,26,8];
    const t=Math.pow(Math.max(0,1-v[0]/.75),1.4)+(fb(x,y,7)-.5)*.3;
    return mix([196,60,12],[255,224,84],Math.max(0,Math.min(1,t)));
  });
  tile(T.SANDSTONE,(x,y)=>{
    const band=Math.sin(y*Math.PI*2*3/TS)*.05+(y%11===0?-.12:0);
    return M([214,198,140],.94+band+(fb(x,y,9)-.5)*.14);
  });
  tile(T.SANDSTONE_T,(x,y)=>M([221,208,152],.94+(fb(x,y,13)-.5)*.14+(sp(x,y,3,.05)?-.08:0)));
  tile(T.BEDROCK,(x,y)=>{
    const v=vor(x,y,5,15);
    if(v[1]-v[0]<.1)return [24,24,28];
    return M([86,86,92],.5+v[2]*.9);
  });
  [[T.TERRA_O,[186,102,60]],[T.TERRA_W,[212,182,168]],[T.TERRA_R,[152,64,46]],[T.TERRA_Y,[198,150,74]],[T.TERRA_B,[102,68,50]]].forEach((a,i)=>
    tile(a[0],(x,y)=>M(a[1],.9+vn(x,y,2,32,70+i)*.14+(hash2(x,y,i)-.5)*.06+(y%16===0?-.05:0))));
  tile(T.MOSSC,(x,y)=>{
    const v=vor(x,y,4,33);
    if(v[1]-v[0]<.1)return [46,62,44];
    let c=M([128,128,132],.68+v[2]*.5+(fb(x,y,35)-.5)*.3);
    const m=fb(x,y,71);if(m>.5)c=mix(c,M([66,132,48],.7+vn(x,y,16,16,3)*.6),Math.min(1,(m-.5)*6));
    return c;
  });
  tile(T.GRANITE,(x,y)=>{
    let c=M([160,106,88],.8+fb(x,y,81)*.4);
    const h=hash2(x,y,82);if(h<.1)c=[206,156,136];else if(h>.93)c=[112,70,60];return c;
  });
  tile(T.ANDESITE,(x,y)=>{
    let c=M([138,138,140],.82+fb(x,y,83)*.36);
    const h=hash2(x,y,84);if(h<.08)c=[170,170,172];else if(h>.94)c=[96,96,100];return c;
  });
  tile(T.DEEPSLATE,(x,y)=>{
    const v=vor(x,y,6,87);
    let k=.78+vn(x,y,8,3,86)*.4;if(v[1]-v[0]<.06)k*=.62;
    return M([68,68,76],k);
  });
  // v6: более выразительные руды — крупные блики на камне
  const oreHi=(t,col,seed)=>{
    tile(t,(x,y)=>{
      let base=stoneC(x,y,seed);
      const n=fb(x,y,seed+3),v=vor(x,y,6,seed+9);
      const blob=n>.58&&v[0]<.55;
      if(blob){
        const shine=Math.pow(Math.max(0,1-v[0]/.55),1.6);
        base=mix(base,col,0.55+shine*0.45);
        if(shine>.7)base=mix(base,[255,255,255],0.15*shine);
      }
      if(sp(x,y,seed,.04))base=mix(base,col,.35);
      return base;
    });
  };
  oreHi(T.COAL,[28,28,32],201);
  oreHi(T.IRON,[210,168,128],202);
  oreHi(T.GOLD,[242,200,48],203);
  oreHi(T.DIAMOND,[72,220,230],204);
  oreHi(T.COPPER,[180,100,70],205);
  // улучшенный светокамень / glow
  tile(T.GLOW,(x,y)=>{
    const v=vor(x,y,5,210),e=v[1]-v[0];
    if(e<.12)return mix([255,240,160],[255,200,80],.5);
    const t=Math.pow(Math.max(0,1-v[0]/.7),1.2)+fb(x,y,211)*.2;
    return mix([200,140,40],[255,230,120],Math.max(0,Math.min(1,t)));
  });
  tile(T.GLOWSTONE,(x,y)=>{
    const v=vor(x,y,4,220),e=v[1]-v[0];
    if(e<.1)return [255,210,100];
    const t=Math.pow(Math.max(0,1-v[0]/.65),1.3);
    return mix([180,90,20],[255,240,150],Math.max(0,Math.min(1,t+fb(x,y,221)*.15)));
  });
  tile(T.NETHERRACK,(x,y)=>{
    const v=vor(x,y,6,230);
    let k=.7+fb(x,y,231)*.4;if(v[1]-v[0]<.08)k*=.75;
    let c=M([118,48,42],k);
    if(fb(x,y,232)>.72)c=mix(c,[160,60,40],.4);
    return c;
  });
  tile(T.CRYSTAL,(x,y)=>{
    const v=vor(x,y,4,240);
    const t=Math.pow(Math.max(0,1-v[0]/.5),1.5);
    return mix([90,40,160],[210,160,255],Math.max(0,Math.min(1,t+fb(x,y,241)*.2)));
  });
  tile(T.JLOG_S,(x,y)=>{
    const n=vn(x,y,16,3,27);let k=.64+n*.62;if(vn(x,y,8,2,5)<.3)k*=.7;
    let c=M([92,72,40],k);if(fb(x,y,31)>.62)c=mix(c,[60,110,40],.5);return c;
  });
  tile(T.JLOG_T,(x,y)=>{
    const dx=x-15.5,dy=y-15.5,m=Math.max(Math.abs(dx),Math.abs(dy));
    if(m>=14)return M([84,66,36],.7+vn(x,y,16,16,3)*.5);
    const d=Math.hypot(dx,dy)+(fb(x,y,9)-.5)*2.5;return M([170,128,82],.8+(Math.sin(d*1.15)*.5+.5)*.3);
  });
  tile(T.CRYSTAL,(x,y)=>{
    const v=vor(x,y,4,91);
    if(v[1]-v[0]<.08)return [226,196,255];
    let c=M([140,84,214],.62+v[2]*.7);if(hash2(x,y,92)<.03)c=[255,255,255];return c;
  });
  const ore=(t,oc,sd)=>{
    const bl=[];for(let i=0;i<6;i++)bl.push([3+hash2(i,sd,1)*26,3+hash2(i,sd,2)*26,2.2+hash2(i,sd,3)*2.6]);
    const inb=(x,y)=>{for(const b of bl){const dx=x-b[0],dy=y-b[1];if(Math.hypot(dx,dy)<b[2]+(hash2(x,y,sd)-.5)*1.6)return true;}return false;};
    tile(t,(x,y)=>{
      if(inb(x,y)){
        const edge=!inb(x-1,y)||!inb(x,y-1)||!inb(x+1,y)||!inb(x,y+1);
        let k=.82+fb(x,y,sd+3)*.4;if(!inb(x-1,y)||!inb(x,y-1))k+=.28;else if(!inb(x+1,y)||!inb(x,y+1))k-=.28;
        if(edge&&hash2(x,y,sd+8)<.2)return M(stoneC(x,y,21),.7);
        return M(oc,k);
      }
      return stoneC(x,y,21);
    });
  };
  ore(T.COAL,[34,34,40],201);ore(T.IRON,[218,172,138],202);ore(T.GOLD,[246,208,60],203);ore(T.COPPER,[226,124,84],205);ore(T.DIAMOND,[100,234,234],204);
  const wool=(t,c)=>tile(t,(x,y)=>M(c,.86+(((x>>1)+(y>>1))%2?.07:0)+(hash2(x,y,9)-.5)*.1+(y%4===0?-.06:0)));
  wool(T.WOOLW,[236,236,238]);wool(T.WOOLR,[190,40,42]);wool(T.WOOLB,[52,72,190]);
  tile(T.CACTUS_S,(x,y)=>{
    const ridge=x%8,r=ridge<1||ridge>=7;
    if(!r&&(x%8===4)&&y%5===2)return [236,230,176];
    if(!r&&(x%8===2||x%8===6)&&y%6===4)return [236,230,176];
    return M([62,128,44],(r?.55:.82+vn(x,y,8,8,3)*.3));
  });
  tile(T.CACTUS_T,(x,y)=>{
    const m=Math.max(Math.abs(x-15.5),Math.abs(y-15.5));
    if(m>=13)return M([36,86,30],.8+fb(x,y,3)*.3);
    return M(m>=9?[72,142,52]:[54,114,40],.85+fb(x,y,5)*.3);
  });
  /* 4. растения (с прозрачностью), рисуем 32x32 */
  const plantTile=(t,draw)=>{
    for(let y=0;y<TS;y++)for(let x=0;x<TS;x++)put(t,x,y,[0,0,0,0]);
    draw((x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<TS&&y<TS)put(t,x,y,[c[0],c[1],c[2],255]);});
  };
  const blade=(s,x0,h,lean,col,seed)=>{
    for(let k=0;k<h;k++){const f=k/h,x=x0+lean*f*f*h*.35,w=f<.15?1:0;
      const c=M(col,.7+f*.5+(hash2(x0,k,seed)-.5)*.1);
      s(x,31-k,c);if(w||f<.4&&k%2)s(x+1,31-k,M(c,.85));}
  };
  const disc=(s,cx,cy,rx,ry,fn)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry,d=dx*dx+dy*dy;if(d<=1)s(x,y,fn(dx,dy,d));}};
  const stem=(s,x,y0,y1)=>{for(let y=y0;y<=y1;y++){s(x,y,M([62,140,44],.8+(y%3)*.08));s(x+1,y,M([62,140,44],.62));}};
  const leafS=(s,x,y,dir)=>{for(let k=0;k<6;k++)s(x+dir*k,y-(k>>1),M([70,152,50],.8+k*.05));};
  plantTile(T.TALL,s=>{
    for(let x=0;x<TS;x++)if(hash2(x,3,77)<.62){const h=7+Math.floor(hash2(x,4,77)*20);blade(s,x,h,(hash2(x,5,77)-.5)*8,[74,156,52],x);}
  });
  const flower=(t,pet,cen,kind)=>plantTile(t,s=>{
    stem(s,15,12,31);leafS(s,16,25,1);leafS(s,15,22,-1);
    if(kind==='poppy'){
      for(let a=0;a<5;a++){const an=a*Math.PI*2/5+.3;disc(s,16+Math.cos(an)*3.2,9+Math.sin(an)*3.2,3.2,3.2,(dx,dy,d)=>M(pet,.8+(1-d)*.35));}
      disc(s,16,9,2,2,()=>cen);
    }else{
      for(let a=0;a<12;a++){const an=a*Math.PI/6;for(let r=2;r<=6;r++)s(16+Math.cos(an)*r,9+Math.sin(an)*r,M(pet,.8+(a%2)*.15+r*.02));}
      disc(s,16,9,2.3,2.3,()=>cen);
    }
  });
  flower(T.FLOWR,[214,38,44],[40,24,24],'poppy');flower(T.FLOWY,[252,212,48],[200,130,20],'dandelion');
  plantTile(T.TULIP,s=>{
    stem(s,15,12,31);leafS(s,16,26,1);leafS(s,15,22,-1);
    disc(s,16,8,4.6,6,(dx,dy,d)=>{if(dy<-.55&&Math.abs(dx)<.25)return M([40,100,40],.0);return M([234,88,150],.72+(1-d)*.4+(dx<0?.1:0));});
    for(let y=2;y<=4;y++)s(16,y,[0,0,0]);
  });
  /* тюльпан: вырез сверху прозрачный */
  {const t=T.TULIP;for(let y=1;y<=4;y++){put(t,16,y,[0,0,0,0]);}}
  plantTile(T.ORCHID,s=>{
    stem(s,15,12,31);leafS(s,16,25,1);leafS(s,15,21,-1);
    for(let a=0;a<4;a++){const an=a*Math.PI/2+.4;disc(s,16+Math.cos(an)*3.6,9+Math.sin(an)*3.6,3.6,3.6,(dx,dy,d)=>M([60,150,232],.75+(1-d)*.4));}
    disc(s,16,9,2.4,2.4,()=>[236,240,250]);
  });
  plantTile(T.MUSHR,s=>{
    for(let y=21;y<=30;y++){s(15,y,M([232,220,196],.9));s(16,y,M([232,220,196],.78));s(17,y,M([232,220,196],.64));}
    disc(s,16,19,8,5.2,(dx,dy,d)=>{let c=M([196,52,48],.7+(1-d)*.45-(dy>.4?.15:0));
      if(((Math.round(dx*8)+Math.round(dy*5))%5===0)&&dy<.3)c=[246,240,230];return c;});
    for(let x=9;x<=23;x++)s(x,24,M([150,40,38],.9));
  });
  plantTile(T.FERN,s=>{
    for(let f=-3;f<=3;f++){
      const ang=f*.38,len=14+(3-Math.abs(f))*2;
      for(let k=0;k<len;k++){
        const px=16+Math.sin(ang)*k+f*k*k*.004,py=31-Math.cos(ang)*k*.95;
        s(px,py,M([60,142,48],.7+k/len*.5));
        if(k>3&&k%2===0){const l=3-Math.floor(k/len*2.4);for(let q=1;q<=l;q++){s(px-q,py-q*.5,M([74,158,56],.8));s(px+q,py-q*.5,M([74,158,56],.8));}}
      }
    }
  });
  /* 3. v6 HQ финальный проход: контраст, резкость краёв, микрошум на всех тайлах */
  const copy=new Uint8ClampedArray(px);
  const W4=W*4;
  for(let t=0;t<256;t++){
    const ox=(t%32)*TS,oy=((t/32)|0)*TS;
    for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){
      const i=((oy+y)*W+ox+x)*4;
      if(copy[i+3]<16)continue;
      // лёгкий unsharp: центр vs соседи
      let sr=0,sg=0,sb=0,n=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dy)continue;
        const xx=x+dx,yy=y+dy;
        if(xx<0||yy<0||xx>=TS||yy>=TS)continue;
        const j=((oy+yy)*W+ox+xx)*4;
        if(copy[j+3]<16)continue;
        sr+=copy[j];sg+=copy[j+1];sb+=copy[j+2];n++;
      }
      let r=copy[i],g2=copy[i+1],b=copy[i+2];
      if(n>0){
        const ar=sr/n,ag=sg/n,ab=sb/n;
        r=r+(r-ar)*0.35;g2=g2+(g2-ag)*0.35;b=b+(b-ab)*0.35;
      }
      // лёгкий контраст
      r=(r-128)*1.08+128;g2=(g2-128)*1.08+128;b=(b-128)*1.08+128;
      // микрошум
      const k=(hash2(x+t*11,y*7+t,41)-.5)*5;
      px[i]=cl(r+k);px[i+1]=cl(g2+k);px[i+2]=cl(b+k);px[i+3]=255;
    }
  }
  g.putImageData(img,0,0);
  return cv;
}

  const canvas = makeAtlasHi();
  const avgColors = new Array(NB);
  const texture = THREE ? new THREE.CanvasTexture(canvas) : null;
  if (texture && THREE.NearestFilter !== undefined) {
    texture.magFilter = THREE.NearestFilter;
    texture.minFilter = THREE.NearestMipmapLinearFilter;
    texture.generateMipmaps = true;
  }

  function updateAverageColors() {
    const context = canvas.getContext('2d');
    for (let id = 0; id < NB; id++) {
      if (!defs[id]) continue;
      const tile = defs[id].side;
      const pixels = context.getImageData((tile % 32) * TS, ((tile / 32) | 0) * TS, TS, TS).data;
      let red = 0, green = 0, blue = 0, count = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] > 128) {
          red += pixels[i]; green += pixels[i + 1]; blue += pixels[i + 2]; count++;
        }
      }
      avgColors[id] = count
        ? ((red / count) << 16 | (green / count) << 8 | (blue / count))
        : 0x888888;
    }
  }

  updateAverageColors();
  function refresh() {
    const next = makeAtlasHi();
    const context = canvas.getContext('2d');
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(next, 0, 0);
    updateAverageColors();
    if (texture) texture.needsUpdate = true;
    return canvas;
  }

  function dispose() {
    if (texture && typeof texture.dispose === 'function') texture.dispose();
  }

  return { canvas, texture, avgColors, refresh, dispose };
}
