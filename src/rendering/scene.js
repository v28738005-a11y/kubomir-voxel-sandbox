export const FACES = [
  [[1,0,0],[0,1,0],[0,0,1],.58],[[-1,0,0],[0,0,1],[0,1,0],.58],
  [[0,1,0],[0,0,1],[1,0,0],1],[[0,-1,0],[1,0,0],[0,0,1],.42],
  [[0,0,1],[1,0,0],[0,1,0],.76],[[0,0,-1],[0,1,0],[1,0,0],.76]
];
export const AOV = [.34,.55,.78,1];
export const QA = [0,1,1,0];
export const QB = [0,0,1,1];

export function tileUV(tile) {
  const u0 = (tile % 32) / 32;
  const v0 = 1 - (((tile / 32) | 0) + 1) / 32;
  const edge = .0002;
  return [u0 + edge, v0 + edge, u0 + 1/32 - edge, v0 + 1/32 - edge];
}

export function newBuffer() {
  return { P:[], U:[], A:[], I:[] };
}

export function makeGeo(THREE, buffer) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buffer.P), 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buffer.U), 2));
  geometry.setAttribute('aLight', new THREE.BufferAttribute(new Float32Array(buffer.A), 3));
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(buffer.I), 1));
  geometry.computeBoundingSphere();
  return geometry;
}

export function getRendererSettings({ deviceMemory, devicePixelRatio } = {}) {
  const memory = Number.isFinite(deviceMemory) ? deviceMemory : 4;
  const maxRenderDistance = memory <= 2 ? 4 : memory <= 4 ? 6 : 8;
  const maxDevicePixelRatio = memory <= 2 ? 1 : memory <= 4 ? 1.1 : 1.25;
  return {
    deviceMemory: memory,
    maxRenderDistance,
    maxDevicePixelRatio,
    pixelRatio: Math.min(Number(devicePixelRatio) || 1, maxDevicePixelRatio),
    contextAttributes: {
      antialias:false,
      powerPreference:'default',
      alpha:false,
      depth:true,
      stencil:false,
      preserveDrawingBuffer:false,
      failIfMajorPerformanceCaveat:false
    }
  };
}

export function createRenderer({ THREE, canvas, appElement = null, deviceMemory, devicePixelRatio } = {}) {
  if (!THREE || !canvas) throw new TypeError('createRenderer requires THREE and canvas');
  const settings = getRendererSettings({ deviceMemory, devicePixelRatio });
  const renderer = new THREE.WebGLRenderer({ canvas, ...settings.contextAttributes });
  renderer.setPixelRatio(settings.pixelRatio);
  renderer.autoClear = false;
  try { renderer.shadowMap.enabled = false; } catch {}

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(75, 1, .05, 520);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  const skyScene = new THREE.Scene();
  const skyCamera = new THREE.PerspectiveCamera(75, 1, .05, 520);
  skyCamera.rotation.order = 'YXZ';
  skyCamera.position.set(0,0,0);

  const handScene = new THREE.Scene();
  const handCam = new THREE.PerspectiveCamera(55, 1, .01, 10);
  scene.fog = new THREE.Fog(0x87bfe8, 40, 120);
  const ambient = new THREE.AmbientLight(0xffffff, .7);
  const sunLight = new THREE.DirectionalLight(0xffffff, .6);
  scene.add(ambient, sunLight);

  let chunkMesher = null;
  const meshChunk = (...args) => {
    if (!chunkMesher) throw new Error('Chunk mesher has not been attached to the renderer');
    return chunkMesher.meshChunk(...args);
  };
  const disposeChunkMesh = (...args) => {
    if (!chunkMesher) return;
    return chunkMesher.disposeChunkMesh(...args);
  };
  function attachChunkMesher(mesher) {
    if (!mesher || typeof mesher.meshChunk !== 'function' || typeof mesher.disposeChunkMesh !== 'function') {
      throw new TypeError('attachChunkMesher requires meshChunk and disposeChunkMesh');
    }
    chunkMesher = mesher;
    return { meshChunk, disposeChunkMesh };
  }
  function resize(width, height) {
    const w = Math.max(1, Number(width) || (appElement && appElement.clientWidth) || 1);
    const h = Math.max(1, Number(height) || (appElement && appElement.clientHeight) || 1);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    handCam.aspect = w / h;
    handCam.updateProjectionMatrix();
    return { width:w, height:h };
  }
  function diagnostics() {
    let contextLost = false;
    try {
      const gl = renderer.getContext();
      contextLost = !!(gl && gl.isContextLost && gl.isContextLost());
    } catch { contextLost = true; }
    return {
      contextLost,
      size: {
        width: renderer.domElement && renderer.domElement.width || 0,
        height: renderer.domElement && renderer.domElement.height || 0
      },
      pixelRatio: settings.pixelRatio,
      maxDevicePixelRatio: settings.maxDevicePixelRatio
    };
  }
  function dispose() {
    if (chunkMesher && typeof chunkMesher.disposeAll === 'function') chunkMesher.disposeAll();
    renderer.dispose();
  }

  return {
    renderer, scene, camera, skyScene, skyCamera, handScene, handCam, ambient, sunLight,
    meshChunk, disposeChunkMesh, attachChunkMesher, resize, diagnostics, dispose, settings
  };
}

export function createChunkMesher(context) {
  const {
    THREE, scene, solidMat, waterMat, K, CS, H, ID, defs, OPAQUE, PART, T,
    partBoxes, getQuality = () => 2
  } = context;
  if (!THREE || !scene || typeof partBoxes !== 'function') {
    throw new TypeError('createChunkMesher requires THREE, scene and partBoxes');
  }
  let quality = 2;
  const trackedChunks = new Set();
  const FACES = exportsFaces;
  const AOV = exportsAov;
  const QA = exportsQA;
  const QB = exportsQB;
  const uv = tileUV;
  const newBuf = newBuffer;

  function buildMesh(w,c){
  const nbs=[];
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)nbs.push(w.chunks.get(K(c.cx+dx,c.cz+dz)));
  const x0=c.cx*CS,z0=c.cz*CS;
  // v6: лимит источников света
  const lightList=[];
  const cxm=x0+8,czm=z0+8;
  for(const ch of nbs)if(ch)for(const l of ch.lights){
    if(l[0]>=x0-l[3]&&l[0]<x0+CS+l[3]&&l[2]>=z0-l[3]&&l[2]<z0+CS+l[3])lightList.push(l);
  }
  if(lightList.length>128){
    lightList.sort((a,b)=>(a[0]-cxm)*(a[0]-cxm)+(a[2]-czm)*(a[2]-czm)-(b[0]-cxm)*(b[0]-cxm)-(b[2]-czm)*(b[2]-czm));
    lightList.length=128;
  }
  const qLvl=typeof quality==='number'?quality:2;
  const rtOn=qLvl>=2;
  const rtSteps=qLvl>=3?16:10;
  const blk=(x,y,z)=>{
    if(y<0)return 3;if(y>=H)return 0;
    const lx=x-x0,lz=z-z0,ch=nbs[(lx<0?0:lx>=CS?2:1)+(lz<0?0:lz>=CS?2:1)*3];
    if(!ch)return 3;return ch.d[(x&15)+(z&15)*16+y*256];
  };
  const skyFast=(x,y,z)=>{
    const lx=x-x0,lz=z-z0,ch=nbs[(lx<0?0:lx>=CS?2:1)+(lz<0?0:lz>=CS?2:1)*3];
    const t=ch?ch.top[(x&15)+(z&15)*16]:w.column(x,z).h;
    const dd=t-y;return dd<0?1:Math.max(0,.45-dd*.08);
  };
  // v6: воксельная трассировка луча вверх — мягкие тени
  const skyRay=(x,y,z)=>{
    if(!rtOn)return skyFast(x,y,z);
    let ix=Math.floor(x),iy=Math.floor(y)+1,iz=Math.floor(z);
    let open=0,hits=0;
    for(let s=0;s<rtSteps;s++){
      iy++;
      if(iy>=H){open+=rtSteps-s;break;}
      const b=blk(ix,iy,iz);
      if(OPAQUE[b]){hits++;break;}
      if(s===4){ix+=((x*3+z)&1)?1:0;iz+=((x+z*5)&1)?0:1;}
      if(s===8){ix=Math.floor(x);iz=Math.floor(z);}
      open++;
    }
    const vis=open/rtSteps;
    return hits?Math.max(0.05,vis*vis):Math.max(0.55,0.55+vis*0.45);
  };
  const blight=(px,py,pz)=>{
    let L=0;
    for(let i=0;i<lightList.length;i++){
      const l=lightList[i],dx=px-l[0]-.5,dy=py-l[1]-.5,dz=pz-l[2]-.5;
      const dist=Math.sqrt(dx*dx+dy*dy+dz*dz),r=l[3];
      if(dist>=r)continue;
      const t=1-dist/r,v=t*t*(3-2*t);
      if(v>L)L=v;
    }
    return L;
  };
  const hasL=lightList.length>0;
  const S=newBuf(),Wt=newBuf();
  const ao4=new Array(4),sk4=new Array(4);
  function quad(buf,bx,by,bz,fi,tile,hgt,emit){
    const F=FACES[fi],n=F[0],u=F[1],v=F[2],shade=F[3];
    const fx=bx+n[0],fy=by+n[1],fz=bz+n[2];
    const base=buf.P.length/3,uv=tileUV(tile);
    const uIsY=u[1]===1;
    const fastAO=qLvl===1;
    let faceSky=0;
    if(fastAO)faceSky=skyFast(fx,fy,fz);
    for(let k=0;k<4;k++){
      const a=QA[k],b=QB[k],su=a*2-1,sv=b*2-1;
      const s1x=fx+su*u[0],s1y=fy+su*u[1],s1z=fz+su*u[2];
      const s2x=fx+sv*v[0],s2y=fy+sv*v[1],s2z=fz+sv*v[2];
      const cx=s1x+sv*v[0],cy=s1y+sv*v[1],cz=s1z+sv*v[2];
      const o1=OPAQUE[blk(s1x,s1y,s1z)]|0,o2=OPAQUE[blk(s2x,s2y,s2z)]|0,oc=OPAQUE[blk(cx,cy,cz)]|0;
      const ao=(o1&&o2)?0:3-(o1+o2+oc);
      ao4[k]=ao;
      if(fastAO)sk4[k]=faceSky;
      else{
        let sum=skyRay(fx,fy,fz),cnt=1;
        if(!o1){sum+=skyRay(s1x,s1y,s1z);cnt++;}
        if(!o2){sum+=skyRay(s2x,s2y,s2z);cnt++;}
        if(!oc&&!(o1&&o2)){sum+=skyRay(cx,cy,cz);cnt++;}
        sk4[k]=sum/cnt;
      }
      let ox=(n[0]>0?1:0)+a*u[0]+b*v[0],oy=(n[1]>0?1:0)+a*u[1]+b*v[1],oz=(n[2]>0?1:0)+a*u[2]+b*v[2];
      if(hgt<1&&oy===1)oy=hgt;
      const wx=bx+ox,wy=by+oy,wz=bz+oz;
      buf.P.push(wx-x0,wy,wz-z0);
      const tu=uIsY?b:a,tv=uIsY?a:b;
      buf.U.push(uv[0]+tu*(uv[2]-uv[0]),uv[1]+tv*(uv[3]-uv[1]));
      buf.A.push(emit?Math.max(.85,shade*AOV[ao]):shade*AOV[ao],sk4[k],emit?1:(hasL?blight(wx,wy,wz):0));
    }
    if(ao4[0]+ao4[2]<ao4[1]+ao4[3])buf.I.push(base+1,base+2,base+3,base+1,base+3,base);
    else buf.I.push(base,base+1,base+2,base,base+2,base+3);
  }
  function cross(buf,bx,by,bz,tile,emit){
    const uv=tileUV(tile),s=skyFast(bx,by,bz),bl=emit?1:(hasL?blight(bx+.5,by+.5,bz+.5):0);
    const q=[[.15,.15,.85,.85],[.85,.15,.15,.85]];
    for(let i=0;i<2;i++){
      const base=buf.P.length/3,cc=q[i];
      buf.P.push(bx+cc[0]-x0,by,bz+cc[1]-z0,bx+cc[2]-x0,by,bz+cc[3]-z0,bx+cc[2]-x0,by+1,bz+cc[3]-z0,bx+cc[0]-x0,by+1,bz+cc[1]-z0);
      buf.U.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);
      for(let k=0;k<4;k++)buf.A.push(emit?1:.95,s,bl);
      buf.I.push(base,base+1,base+2,base,base+2,base+3);
    }
  }
  function box(buf,bx,by,bz,q,tile){
    const uv=tileUV(tile);
    for(let fi=0;fi<6;fi++){
      const F=FACES[fi],n=F[0],ax=n[0]?0:n[1]?1:2,j=(ax+1)%3,k=(ax+2)%3,pl=n[ax]>0?q[ax+3]:q[ax];
      if((n[ax]>0&&q[ax+3]>=1||n[ax]<0&&q[ax]<=0)&&OPAQUE[blk(bx+n[0],by+n[1],bz+n[2])])continue;
      const sk=skyFast(bx+n[0],by+n[1],bz+n[2]),bl=hasL?blight(bx+.5+n[0]*.5,by+.5+n[1]*.5,bz+.5+n[2]*.5):0,base=buf.P.length/3;
      for(let m=0;m<4;m++){
        const a=(m===1||m===2)?1:0,b2=m>=2?1:0,p=[0,0,0];
        p[ax]=pl;p[j]=a?q[j+3]:q[j];p[k]=b2?q[k+3]:q[k];
        buf.P.push(bx+p[0]-x0,by+p[1],bz+p[2]-z0);
        const hu=ax===0?p[2]:p[0],hv=ax===1?p[2]:p[1];
        buf.U.push(uv[0]+hu*(uv[2]-uv[0]),uv[1]+hv*(uv[3]-uv[1]));
        buf.A.push(F[3],sk,bl);
      }
      buf.I.push(base,base+1,base+2,base,base+2,base+3);
    }
  }
  const d=c.d;
  for(let y=0;y<H;y++)for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
    const b=d[lx+lz*16+y*256];if(!b)continue;
    const x=x0+lx,z=z0+lz,df=defs[b];
    if(df.part){const tl=(b>=ID.BED_FOOT_0&&b<=ID.BED_HEAD_3)?T.BED_T:b>=87?T.DOOR_T:b>=79?T.DOOR_B:df.top,bxs=partBoxes(b,x,y,z,blk,true);for(let i=0;i<bxs.length;i++)box(S,x,y,z,bxs[i],tl);continue;}
    if(df.cross){cross(S,x,y,z,df.top,df.emit);continue;}
    if(b===ID.WATER){
      const hgt=blk(x,y+1,z)===ID.WATER?1:.9;
      for(let fi=0;fi<6;fi++){
        const n=FACES[fi][0],nb=blk(x+n[0],y+n[1],z+n[2]);
        if(nb===ID.WATER||OPAQUE[nb])continue;
        quad(Wt,x,y,z,fi,df.top,hgt,false);
      }
      continue;
    }
    for(let fi=0;fi<6;fi++){
      const n=FACES[fi][0],nb=blk(x+n[0],y+n[1],z+n[2]);
      if(OPAQUE[nb]||nb===b)continue;
      quad(S,x,y,z,fi,n[1]>0?df.top:n[1]<0?df.bot:df.side,1,df.emit&&b===ID.LAVA);
    }
  }
  return {solid:S,water:Wt};
}

  function disposeChunkMesh(chunk) {
    trackedChunks.delete(chunk);
    if (chunk.mesh) {
      scene.remove(chunk.mesh);
      if (chunk.mesh.geometry) chunk.mesh.geometry.dispose();
      chunk.mesh = null;
    }
    if (chunk.wmesh) {
      scene.remove(chunk.wmesh);
      if (chunk.wmesh.geometry) chunk.wmesh.geometry.dispose();
      chunk.wmesh = null;
    }
  }
  function meshChunk(world, chunk) {
    quality = getQuality();
    const result = buildMesh(world, chunk);
    disposeChunkMesh(chunk);
    if (result.solid.I.length) {
      const mesh = new THREE.Mesh(makeGeo(THREE, result.solid), solidMat);
      mesh.position.set(chunk.cx * CS, 0, chunk.cz * CS);
      scene.add(mesh);
      chunk.mesh = mesh;
    }
    if (result.water.I.length) {
      const mesh = new THREE.Mesh(makeGeo(THREE, result.water), waterMat);
      mesh.position.set(chunk.cx * CS, 0, chunk.cz * CS);
      mesh.renderOrder = 2;
      scene.add(mesh);
      chunk.wmesh = mesh;
    }
    chunk.meshed = true;
    trackedChunks.add(chunk);
  }
  function disposeAll(world) {
    const chunks = world && world.chunks
      ? Array.from(world.chunks.values())
      : Array.from(trackedChunks);
    for (const chunk of chunks) disposeChunkMesh(chunk);
  }
  function diagnostics() {
    return { trackedChunks:trackedChunks.size };
  }
  return { buildMesh, makeGeo:buffer => makeGeo(THREE, buffer), meshChunk, disposeChunkMesh, disposeAll, diagnostics };
}

const exportsFaces = FACES;
const exportsAov = AOV;
const exportsQA = QA;
const exportsQB = QB;
