import { hash2 } from '../world/noise.js';

export function resolveBlockAlias(id, registrySnapshot) {
  const blockIds = registrySnapshot && Array.isArray(registrySnapshot.blocks)
    ? new Set(registrySnapshot.blocks.map(block => block.id))
    : null;
  const itemDefs = registrySnapshot && Array.isArray(registrySnapshot.itemDefs)
    ? registrySnapshot.itemDefs
    : [];
  if (blockIds && blockIds.has(id)) return id;
  const meta = itemDefs.find(item => item.id === id);
  return meta && Number.isInteger(meta.placeBlock) && blockIds && blockIds.has(meta.placeBlock)
    ? meta.placeBlock
    : null;
}

export function createIconSystem({ atlas, registries, geometry, THREE, documentRef, OffscreenCanvasRef = null }) {
  if (!atlas || !atlas.canvas || !atlas.avgColors) throw new TypeError('Icon system requires a created atlas');
  if (!registries || !Array.isArray(registries.defs) || !registries.items || !registries.IT || !registries.T) {
    throw new TypeError('Icon system requires defs, items, IT and T registries');
  }
  if (!geometry || typeof geometry.partBoxes !== 'function') throw new TypeError('Icon system requires geometry.partBoxes');
  if (!THREE || typeof THREE.CanvasTexture !== 'function') throw new TypeError('Icon system requires THREE.CanvasTexture');
  if (!documentRef || typeof documentRef.createElement !== 'function') throw new TypeError('Icon system requires documentRef.createElement');

  const document = documentRef;
  const { defs, items, IT, T, NB = registries.defs.length } = registries;
  const { partBoxes } = geometry;
  const atlasCv = atlas.canvas;
  const avgCol = atlas.avgColors;
  const TS = 32;

  const iconCache={};
function blockIcon(id){
  if(iconCache[id])return iconCache[id];
  const S=44,cv=document.createElement('canvas');cv.width=cv.height=S;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const df=defs[id];
  function face(t,ox,oy,ax,ay,bx,by,dark){
    g.save();g.setTransform(ax/TS,ay/TS,bx/TS,by/TS,ox,oy);
    g.drawImage(atlasCv,(t%32)*TS,((t/32)|0)*TS,TS,TS,0,0,TS+.6,TS+.6);g.restore();
    if(dark){g.save();g.fillStyle='rgba(0,0,0,'+dark+')';g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+ax,oy+ay);g.lineTo(ox+ax+bx,oy+ay+by);g.lineTo(ox+bx,oy+by);g.closePath();g.fill();g.restore();}
  }
  if(df.cross){g.drawImage(atlasCv,(df.top%32)*TS,((df.top/32)|0)*TS,TS,TS,2,2,40,40);}
  else if(df.part){
    const W=S,ex=[W/2,-W*.25],ez=[-W/2,-W*.25];
    const ibox=function(x0,y0,z0,x1,y1,z1,topTile,sideTile){
      const topX=W/2+x0*ex[0]+z0*ez[0],topY=W+x0*ex[1]+z0*ez[1]-y1*W*.5;
      const dx=x1-x0,dz=z1-z0,dh=W*.5*(y1-y0),tt=topTile==null?df.top:topTile,st=sideTile==null?df.side:sideTile;
      face(tt,topX,topY,ex[0]*dx,ex[1]*dx,ez[0]*dz,ez[1]*dz,0);
      face(st,topX,topY,ex[0]*dx,ex[1]*dx,0,dh,.4);
      face(st,topX+ez[0]*dz,topY+ez[1]*dz,ez[0]*dz,ez[1]*dz,0,dh,.22);
    };
    if(id===78){
      ibox(.375,0,.375,.625,1,.625);
      ibox(0,.62,.44,.375,.8,.56);ibox(0,.3,.44,.375,.46,.56);
      ibox(.44,.62,0,.56,.8,.375);ibox(.44,.3,0,.56,.46,.375);
      ibox(.625,.62,.44,1,.8,.56);ibox(.625,.3,.44,1,.46,.56);
      ibox(.44,.62,.625,.56,.8,1);ibox(.44,.3,.625,.56,.46,1);
    }else{
      const boxes=partBoxes(id,0,0,0,()=>0,true).slice().sort((a,b)=>(a[0]+a[2]+a[1])-(b[0]+b[2]+b[1]));
      boxes.forEach(q=>ibox(q[0],q[1],q[2],q[3],q[4],q[5]));
    }
  }
  else{ 
    const W=S;
    face(df.top,0,W*.25,W/2,-W*.25,W/2,W*.25,0);
    face(df.side,0,W*.25,W/2,W*.25,0,W*.5,.22);
    face(df.side,W/2,W*.5,W/2,-W*.25,0,W*.5,.4);
  }
  iconCache[id]=cv;return cv;
}

const itemCv={},iconCache2={},itemTexCache={};
function drawExtendedItemIcon(g,id,meta,P,L,ell){
  const name=String(meta.name||'').toLowerCase(),category=String(meta.category||'material');
  const parseHex=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(String(h||''));return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:null;};
  const named=[
    [/золото|золотой|золотая|золотое/,[235,184,50]],[/серебро|серебрян/,[185,198,207]],
    [/мифрил/,[88,190,184]],[/кристалл|аметист|эфир|лазурит/,[145,100,220]],
    [/скальк|душ/,[68,130,130]],[/красн|рубин|багров/,[190,64,65]],
    [/изумруд|зелён|зелен|ядро|пчел|воск/,[92,160,82]],[/кварц|свет/,[220,220,202]],
    [/снег|лёд|лед|мор/,[115,180,220]],[/дерев|дос|брев|бочка|лодка/,[150,100,53]],
    [/еда|суп|пирог|хлеб|мяс|яблок|ягод|рыб|морков|картоф|свекл/,[194,126,64]],
    [/огонь|плам|лав/,[224,100,42]]
  ];
  let c=parseHex(meta.tint);
  if(!c){const match=named.find(([re])=>re.test(name));c=match?match[1]:[[92,160,190],[180,112,174],[196,156,76],[110,164,92],[132,142,170]][id%5];}
  const shade=(f)=>c.map(v=>Math.max(0,Math.min(255,Math.round(v*f))));
  const dark=shade(.52),mid=shade(.78),light=shade(1.22);
  const rect=(x0,y0,x1,y1,col)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)P(x,y,col,4);};
  const cube=()=>{
    // three readable isometric faces, deliberately high-contrast at 16px
    L([[8,2],[13,5],[8,8],[3,5],[8,2]],light,3);
    L([[3,5],[8,8],[8,14],[3,11],[3,5]],mid,3);
    L([[8,8],[13,5],[13,11],[8,14],[8,8]],dark,3);
    L([[8,3],[8,7],[4,5]],[255,255,255],2);
  };
  switch(category){
    case 'concrete': case 'glass': case 'terracotta': cube(); if(category==='glass')L([[5,5],[7,4],[10,6],[8,8]],[235,250,255],1); break;
    case 'candle':
      rect(6,6,9,13,mid);rect(6,11,9,13,dark);P(7,4,[255,194,65]);P(8,3,[255,232,120]);P(9,4,[255,145,44]);break;
    case 'bed':
      rect(2,8,13,11,dark);rect(3,6,13,9,mid);rect(3,6,5,8,light);rect(2,12,3,14,dark);rect(12,12,13,14,dark);rect(5,10,12,10,light);break;
    case 'banner':
      rect(3,2,4,14,dark);rect(5,3,12,10,mid);rect(5,3,12,4,light);L([[7,6],[8,7],[9,6],[10,7]],[245,224,150]);break;
    case 'shulker': case 'decor':
      if(/рамка|картина/.test(name)){rect(3,3,12,12,dark);rect(5,5,10,10,light);P(8,7,[255,235,160]);}
      else if(/фонарь|светильник|свеч/.test(name)){rect(5,5,10,12,mid);rect(6,3,9,4,light);rect(6,13,9,14,dark);P(7,7,[255,226,130]);P(8,8,[255,245,170]);}
      else if(/ступен|плита/.test(name)){rect(3,9,12,12,mid);rect(3,7,12,8,light);rect(4,13,11,13,dark);}
      else if(/трава|цветок|гриб|хорус/.test(name)){rect(7,8,8,14,dark);ell(8,6,4,3,c,5);P(8,2,light);}
      else if(/снег|лёд|лед|губка|мох|лишайник/.test(name)){cube();}
      else{rect(3,5,12,12,mid);rect(4,3,11,5,light);rect(5,8,10,10,dark);L([[5,6],[10,6]],[235,230,210]);}
      break;
    case 'dye':
      ell(8,9,4,5,c,2);ell(7,7,1,2,light,1);P(8,14,dark);break;
    case 'food':
      if(/суп|рагу|бульон/.test(name)){rect(3,8,12,12,dark);rect(4,6,11,9,c);ell(6,6,2,1,light,2);ell(10,6,2,1,light,2);}
      else if(/пирог|торт|хлеб/.test(name)){rect(2,7,13,12,dark);rect(3,5,12,9,c);L([[5,5],[8,4],[11,5]],[255,224,150]);}
      else{ell(8,9,5,4,c,6);L([[6,6],[8,5],[10,6]],[255,224,150]);P(8,3,[90,150,70]);}
      break;
    case 'station':
      if(/печь|коптиль|плавиль/.test(name)){rect(3,3,12,13,dark);rect(5,5,10,10,mid);rect(6,9,9,12,[232,110,40]);P(8,10,[255,212,88]);}
      else if(/наковальня|точиль/.test(name)){rect(4,5,11,7,light);rect(6,8,9,11,mid);rect(3,12,12,13,dark);}
      else{rect(2,9,13,11,dark);rect(3,5,12,8,mid);rect(4,4,11,5,light);rect(5,12,6,14,dark);rect(10,12,11,14,dark);}
      break;
    case 'potion':
      rect(6,2,9,4,light);rect(5,4,10,5,dark);rect(4,6,11,13,dark);rect(5,7,10,12,c);rect(6,7,7,8,light);P(8,10,[255,255,255]);break;
    case 'enchantment':
      rect(3,3,12,13,dark);rect(4,4,11,12,c);rect(7,4,8,12,light);rect(5,5,6,6,[245,226,150]);P(10,7,[255,235,150]);break;
    case 'vehicle':
      L([[2,10],[13,10],[11,13],[4,13],[2,10]],dark,3);rect(4,8,11,9,mid);P(7,5,light);P(8,6,light);break;
    case 'tool':
      L([[4,12],[5,11],[6,10],[7,9],[8,8],[9,7]],[112,78,48],5);
      if(/компас/.test(name)){ell(9,6,5,5,c,4);L([[9,2],[8,7],[11,10],[10,5]],[245,238,210]);}
      else{cube();}break;
    case 'material':
    default:
      if(/нить|нить|шнур|верёв/.test(name)){L([[3,12],[5,10],[7,8],[9,6],[11,4],[13,5],[11,7],[9,9],[7,11],[5,13]],[220,218,206]);}
      else if(/кристалл|осколок|клык|дракон|жемчуг|глаз/.test(name)){L([[8,2],[12,7],[10,13],[6,13],[4,7],[8,2]],light,2);L([[8,4],[8,11],[5,7]],[245,245,255]);}
      else if(/руда/.test(name)){cube();P(6,6,light);P(10,10,light);}
      else if(/слиток|пыль|порошок|монета|осколок|пластина/.test(name)){L([[4,6],[11,6],[13,9],[11,12],[4,12],[2,9],[4,6]],mid,3);L([[5,7],[10,7],[11,9],[5,9]],[255,255,255],1);}
      else{ell(8,8,5,5,c,5);ell(6,6,1,1,light,2);P(8,8,[255,255,255]);}
      break;
  }
}
// Порядок: дерево, камень, железо, алмаз, золото, незерит, серебро, мифрил/дракон.
// Индекс 5 обязателен: матрицы незеритовых инструментов и клинков используют mat:5.
const TIERCOL=[[156,114,62],[132,132,136],[220,220,226],[84,232,226],[250,214,70],[76,78,88],[172,190,204],[142,88,206]];
function itemCanvas(id){
  if(itemCv[id])return itemCv[id];
  const cv=document.createElement('canvas');cv.width=cv.height=16;const g=cv.getContext('2d');
  const rgb=(c,x,y,j)=>{const k=(hash2(x,y,id)-.5)*(j||14);return 'rgb('+Math.max(0,Math.min(255,c[0]+k))+','+Math.max(0,Math.min(255,c[1]+k))+','+Math.max(0,Math.min(255,c[2]+k))+')';};
  const P=(x,y,c,j)=>{g.fillStyle=typeof c==='string'?c:rgb(c,x,y,j);g.fillRect(x,y,1,1);};
  const L=(pts,c,j)=>pts.forEach(p=>P(p[0],p[1],c,j));
  const ell=(cx,cy,rx,ry,c,j)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const dx=(x+.5-cx)/rx,dy=(y+.5-cy)/ry;if(dx*dx+dy*dy<=1)P(x,y,c,j);}};
  const diag=[];for(let i=0;i<10;i++)diag.push([2+i,13-i]);
  const itd=items[id];
  // Уникальные клинки проходят к своим пиксельным рисункам ниже, а не в общий шаблон инструмента.
  if(itd&&itd.tool&&id!==IT.HERO_BLADE&&id!==IT.WARDEN_BLADE&&id!==IT.V9_RELIC_BLADE){
    const kind=['pick','axe','shovel','sword','hoe'].indexOf(itd.tool),hc=TIERCOL[itd.mat]||TIERCOL[0];
    L(diag,[120,84,44],10);
    if(kind===0){
      L([[3,6],[4,5],[5,4],[6,3],[7,3],[8,3],[9,3],[10,4],[11,5],[12,6],[13,7],[5,5],[6,4],[7,4],[8,4],[9,4],[10,5],[11,6],[12,7]],hc,16);
    }else if(kind===1){
      L([[7,3],[8,2],[9,2],[10,2],[8,3],[9,3],[10,3],[11,3],[12,3],[9,4],[10,4],[11,4],[12,4],[10,5],[11,5],[12,5]],hc,16);
    }else if(kind===2){
      L([[10,2],[11,2],[12,2],[9,3],[10,3],[11,3],[12,3],[13,3],[10,4],[11,4],[12,4],[13,4],[11,5],[12,5]],hc,16);
    }else if(kind===4){
      L([[6,4],[7,3],[8,3],[9,3],[10,3],[6,5],[6,6]],hc,16);
    }else{
      for(let i=0;i<8;i++){P(6+i,9-i,hc,16);P(7+i,9-i,hc,16);}
      L([[4,7],[5,8],[7,10],[8,11]],[110,80,44],10);
      L([[5,10],[4,11],[3,12],[2,13]],[96,66,36],10);
    }
    return itemCv[id]=cv;
  }
  if(itd&&itd.armor!==undefined){
    const ac=[[150,98,56],[222,222,228],[250,214,70],[96,232,228],[76,78,88]][itd.amat]||[76,78,88];
    const mask=(rows,y0)=>{rows.forEach((r,j)=>{for(let x=0;x<16;x++)if(r[x]==='X'){
      const below=rows[j+1]?rows[j+1][x]==='X':false,edge=!below||r[x-1]!=='X'||r[x+1]!=='X';
      P(x,y0+j,edge?[ac[0]*.7,ac[1]*.7,ac[2]*.7]:ac,12);}});};
    const M=[
      [3,['....XXXXXXXX....','...XXXXXXXXXX...','...XXXXXXXXXX...','...XXXXXXXXXX...','...XXXXXXXXXX...','...XXX....XXX...','...XXX....XXX...']],
      [2,['..XXXX....XXXX..','.XXXXX....XXXXX.','.XXXXXXXXXXXXXX.','.XXXXXXXXXXXXXX.','..XXXXXXXXXXXX..','...XXXXXXXXXX...','...XXXXXXXXXX...','...XXXXXXXXXX...','...XXXXXXXXXX...','...XXXXXXXXXX...']],
      [2,['..XXXXXXXXXXXX..','..XXXXXXXXXXXX..','..XXXXXXXXXXXX..','..XXXXX..XXXXX..','..XXXXX..XXXXX..','..XXXXX..XXXXX..','..XXXXX..XXXXX..','..XXXXX..XXXXX..','..XXXXX..XXXXX..']],
      [6,['..XXXX....XXXX..','..XXXX....XXXX..','..XXXX....XXXX..','.XXXXX....XXXXX.','.XXXXXX..XXXXXX.','.XXXXXX..XXXXXX.']]
    ][itd.armor];
    mask(M[1],M[0]);return itemCv[id]=cv;
  }
  switch(id){
    case IT.V9_RELIC:ell(8,8,5,5,[111,74,190],8);L([[5,4],[6,3],[9,12],[10,11],[4,9],[11,6]],[205,174,255],8);P(8,7,[255,244,190]);break;
    case IT.V9_METEOR:ell(8,8,5.5,4.5,[84,59,51],14);L([[4,5],[7,3],[11,7],[6,11]],[255,130,55],9);P(9,7,[255,211,111]);break;
    case IT.V9_KEY:L([[3,4],[4,3],[5,3],[6,4],[6,5],[5,6],[4,6],[3,5],[6,5],[7,6],[8,7],[9,8],[10,9],[11,10],[12,11],[10,12],[11,13],[12,12],[13,11]],[230,190,78],8);break;
    case IT.V9_ELYTRA:L([[2,4],[3,3],[4,3],[5,4],[6,6],[7,8],[8,10],[9,8],[10,6],[11,4],[12,3],[13,3],[14,4],[13,8],[12,10],[11,12],[8,13],[5,12],[4,10],[3,8]],[185,211,232],9);L([[7,7],[8,9],[9,7]],[245,250,255]);break;
    case IT.V9_LAPIS:for(let i=0;i<38;i++){const x=3+Math.floor(hash2(i,7,19)*10),y=4+Math.floor(hash2(i,9,23)*9);P(x,y,[45,91,205],12);}break;
    case IT.V9_CORE:ell(8,8,5.5,5.5,[94,206,215],10);ell(8,8,3,3,[30,70,120],5);L([[8,2],[8,4],[12,8],[10,8],[8,14],[6,10],[3,8],[6,6]],[226,255,250],7);break;
    case IT.V9_RELIC_BLADE:L([[8,1],[8,11],[7,10],[9,10],[8,2],[6,12],[10,12]],[175,130,255],7);L([[8,12],[5,12],[6,14],[10,14],[11,12]],[240,196,90],8);P(8,4,[255,255,230]);break;
    case IT.DOOR:for(let y=1;y<=14;y++)for(let x=4;x<=11;x++)P(x,y,(x===4||x===11||y===1||y===14||y===8)?[92,62,30]:[170,122,64],6);P(10,8,[240,210,90]);break;
    case IT.STICK:L(diag,[130,92,48],12);L(diag.map(p=>[p[0]+1,p[1]]),[104,72,36],12);break;
    case IT.COAL:ell(8,8,5,4.6,[36,36,40],14);L([[6,6],[7,6],[6,7],[10,9],[11,9]],[84,84,92],8);break;
    case IT.IRON:case IT.GOLD:case IT.COPPER:{
      const c=id===IT.IRON?[[226,226,230],[176,176,182],[120,120,128]]:id===IT.COPPER?[[244,168,120],[208,112,70],[146,68,38]]:[[255,222,70],[224,174,34],[156,106,18]];
      for(let y=5;y<=10;y++)for(let x=2;x<=13;x++){
        const off=(y-5)*.9;if(x<2+off||x>10+off)continue;
        P(x,y,y===5?c[0]:y>=9?c[2]:c[1],10);
      }
      break;
    }
    case IT.DIAMOND:{
      const rows=[[6,9],[4,11],[3,12],[3,12],[4,11],[5,10],[6,9],[7,8]];
      rows.forEach((r,i)=>{for(let x=r[0];x<=r[1];x++)P(x,3+i,i<2?[190,255,255]:i<5?[84,226,230]:[40,164,190],10);});
      L([[5,5],[6,5],[5,6]],[240,255,255]);break;
    }
    case IT.APPLE:ell(8,9,5,4.6,[204,40,40],16);L([[6,7],[6,8]],[255,150,150]);L([[8,3],[8,4],[9,3]],[96,64,30]);L([[10,3],[11,3],[10,4]],[70,160,50]);break;
    case IT.PORK:ell(8,8,6,4.5,[240,150,160],12);ell(7,7,3,2,[252,200,206],8);break;
    case IT.PORK_C:ell(8,8,6,4.5,[170,96,52],18);ell(7,7,3,2,[206,134,84],10);break;
    case IT.BEEF:ell(8,8,6,4.5,[190,50,62],14);L([[5,7],[6,8],[9,6],[10,9],[8,10]],[240,210,210]);break;
    case IT.STEAK:ell(8,8,6,4.5,[120,62,40],18);L([[5,7],[6,8],[9,6],[10,9]],[170,100,64]);break;
    case IT.MUTTON:ell(8,8,5.6,4.4,[224,122,112],14);L([[11,6],[12,5],[12,6]],[240,230,220]);break;
    case IT.MUTTON_C:ell(8,8,5.6,4.4,[152,92,60],16);L([[11,6],[12,5],[12,6]],[230,220,206]);break;
    case IT.FLESH:ell(8,8,5.5,4.5,[122,138,70],26);L([[5,6],[11,10],[9,5]],[84,64,40]);break;
    case IT.BONE:for(let i=0;i<9;i++)P(3+i,12-i,[236,236,226],10);L([[2,12],[3,13],[2,13],[12,3],[13,2],[13,3]],[236,236,226]);break;
    case IT.POWDER:for(let i=0;i<40;i++){const x=3+Math.floor(hash2(i,1,7)*10),y=7+Math.floor(hash2(i,2,7)*6);if(hash2(x,y,5)>.1)P(x,y,[104,104,112],34);}break;
    case IT.SEEDS:L([[5,6],[9,5],[7,9],[11,10],[4,11]],[112,164,62],10);L([[6,6],[10,5],[8,9],[12,10],[5,11]],[78,56,32],10);break;
    case IT.WHEAT:for(const sx of [4,8,12]){for(let y=5;y<=13;y++)P(sx,y,[214,176,70],14);L([[sx,3],[sx,4],[sx-1,5],[sx+1,5],[sx-1,7],[sx+1,7]],[240,206,96],10);}break;
    case IT.BREAD:ell(8,9,6,3.7,[194,136,58],12);L([[5,7],[8,6],[11,7]],[238,192,112]);L([[4,11],[8,12],[12,11]],[140,90,36]);break;
    case IT.LEATHER:for(let y=4;y<=12;y++)for(let x=3;x<=12;x++)P(x,y,(x===3||x===12||y===4||y===12)?[112,70,38]:[156,100,56],12);L([[5,6],[7,6],[9,6],[5,10],[7,10],[9,10]],[220,200,150]);break;
    case IT.STRING:for(let i=0;i<9;i++){P(3+i,12-i,[238,238,238]);if(i%2)P(4+i,12-i,[200,200,204]);}break;
    case IT.FLINT:L([[7,4],[6,5],[7,5],[8,5],[5,6],[6,6],[7,6],[8,6],[9,6],[5,7],[6,7],[7,7],[8,7],[9,7],[10,7],[4,8],[5,8],[6,8],[7,8],[8,8],[9,8],[5,9],[6,9],[7,9],[8,9],[6,10],[7,10]],[62,62,70],12);L([[7,6],[6,7]],[130,130,140]);break;
    case IT.ARROW:for(let i=0;i<10;i++)P(3+i,12-i,[130,92,48],8);L([[12,3],[13,2],[13,3],[12,2],[11,2],[13,4]],[150,150,158]);L([[2,12],[2,13],[3,13],[1,13],[2,11],[4,13]],[240,240,240]);break;
    case IT.BOW:L([[10,2],[11,3],[12,4],[12,5],[12,6],[12,7],[12,8],[12,9],[11,10],[10,11],[9,12]],[150,108,52],10);L([[9,3],[9,4],[8,5],[8,6],[8,7],[8,8],[8,9],[9,10],[9,11]],[232,232,232]);break;
    case IT.BUCKET:case IT.BUCKET_W:case IT.BUCKET_L:{
      for(let y=5;y<=12;y++){const half=5-(y-5)*.3;for(let x=Math.ceil(8-half);x<8+half;x++)P(x,y,(x===Math.ceil(8-half)||x>=8+half-1)?[130,130,138]:[200,200,208],10);}
      if(id===IT.BUCKET)for(let x=4;x<=11;x++)P(x,5,[60,60,66]);
      else{const c=id===IT.BUCKET_W?[60,120,232]:[244,124,30];for(let y=5;y<=6;y++)for(let x=4;x<=11;x++)P(x,y,c,12);}
      L([[3,4],[3,3],[4,2],[5,2],[10,2],[11,2],[12,3],[12,4]],[110,110,118]);break;
    }
    case IT.FSTEEL:for(let y=7;y<=12;y++)for(let x=3;x<=8;x++)P(x,y,(x===3||y===12)?[130,130,138]:[200,200,208],10);L([[9,5],[10,4],[11,4],[9,6],[10,5],[11,5],[12,5],[10,6],[11,6]],[62,62,70],10);L([[9,8],[10,9],[8,6]],[255,210,60]);break;
    case IT.GAPPLE:ell(8,9,5,4.6,[250,212,64],16);L([[6,7],[6,8]],[255,244,170]);L([[8,3],[8,4],[9,3]],[96,64,30]);L([[10,3],[11,3],[10,4]],[70,160,50]);break;
    case IT.FEATHER:for(let i=0;i<9;i++){P(4+i,12-i,[246,246,246]);P(5+i,12-i,[212,212,218]);}L([[3,13],[4,13]],[160,160,170]);break;
    case IT.CHICKEN:ell(8,8,5,4,[238,202,192],12);L([[12,5],[13,4],[13,5],[12,4]],[236,236,226]);break;
    case IT.CHICKEN_C:ell(8,8,5,4,[192,122,62],14);L([[12,5],[13,4],[13,5],[12,4]],[232,230,218]);break;
    /* исправленные иконки предметов Нижнего мира и редких ресурсов */
    case IT.GOLD_NUGGET:ell(8,8,3.2,3.2,[255,218,72],8);L([[7,6],[8,6],[7,7]],[255,248,170]);break;
    case IT.EMERALD:case IT.RUBY:case IT.SAPPHIRE:{
      const c=id===IT.EMERALD?[[174,255,180],[42,196,102],[12,112,68]]:id===IT.RUBY?[[255,166,166],[224,42,62],[120,20,48]]:[[190,236,255],[54,142,235],[22,60,148]];
      const rows=[[7,8],[5,10],[4,11],[3,12],[4,11],[5,10],[6,9],[7,8]];
      rows.forEach((r,j)=>{for(let x=r[0];x<=r[1];x++)P(x,4+j,j<2?c[0]:j<6?c[1]:c[2],7);});L([[5,6],[6,5],[5,7]],c[0],3);break;
    }
    case IT.QUARTZ:case IT.NETHERITE_SCRAP:case IT.NETHERITE_INGOT:{
      const c=id===IT.QUARTZ?[[255,255,246],[218,218,208],[148,146,142]]:id===IT.NETHERITE_SCRAP?[[114,92,82],[76,60,58],[42,36,40]]:[[104,102,110],[58,58,68],[32,30,40]];
      for(let y=5;y<=10;y++)for(let x=2;x<=13;x++){let xx=x-(y-5)*.65;if(xx<2||xx>11)continue;P(x,y,y===5?c[0]:y>8?c[2]:c[1],7);}
      L([[4,6],[5,6],[6,6]],c[0],2);break;
    }
    case IT.GHAST_TEAR:ell(8,7,4,4.5,[232,244,255],6);for(let y=8;y<14;y++){const w=Math.max(1,4-(y-8)*.6);for(let x=8-w;x<=8+w;x++)P(x,y,[214,232,250],6);}L([[6,5],[7,4]],[255,255,255]);break;
    case IT.ENDER_PEARL:ell(8,8,5,5,[28,118,94],12);ell(7,6,2,2,[130,250,190],8);L([[10,10],[11,9],[10,11]],[8,54,68]);break;
    case IT.BLAZE_ROD:for(let y=2;y<14;y++){P(7,y,[230,158,48],8);P(8,y,[255,212,88],8);P(9,y,[172,82,28],8);}L([[6,4],[10,7],[6,10],[10,12]],[255,224,116]);break;
    case IT.NETHER_BRICK_ITEM:for(let y=4;y<12;y++)for(let x=2;x<14;x++)P(x,y,(y===7||x===7)?[64,38,42]:[142,58,52],8);L([[3,5],[4,5],[9,9],[10,9]],[196,96,78]);break;
    case IT.FIRE_CHARGE:ell(8,8,5,5,[240,92,24],12);ell(8,8,3,4,[255,196,48],8);L([[7,6],[8,4],[9,6],[8,9]],[255,248,158]);break;
    case IT.BLAZE_POWDER:for(let i=0;i<22;i++){const x=4+Math.floor(hash2(i,3,77)*9),y=4+Math.floor(hash2(i,4,77)*9);P(x,y,[255,194,58],18);}L([[6,5],[7,4],[9,8],[8,10]],[255,238,130]);break;
    case IT.SLIMEBALL:ell(8,8,5,5,[68,190,72],10);ell(6,6,2,1,[176,255,148],4);L([[10,10],[11,9]],[34,120,54]);break;
    case IT.MAGMA_CREAM:ell(8,8,5,5,[214,88,30],12);ell(8,8,3,3,[255,184,40],9);L([[6,5],[7,4],[9,8],[8,10]],[255,244,132]);break;
    case IT.HONEY_BOTTLE:for(let y=4;y<14;y++)for(let x=5;x<11;x++)P(x,y,(x===5||x===10||y===13)?[110,72,36]:[230,158,35],7);for(let x=6;x<10;x++)P(x,2,[184,194,204]);P(6,3,[184,194,204]);P(9,3,[184,194,204]);L([[7,6],[8,6],[7,7]],[255,224,102]);break;
    case IT.CARROT:for(let y=4;y<14;y++){const w=Math.max(1,4-Math.floor((y-4)*.35));for(let x=8-w;x<=8+w;x++)P(x,y,[238-(y-4)*9,142-(y-4)*5,34],7);}L([[7,4],[6,2],[8,3],[9,1],[10,3]],[60,164,58]);break;
    case IT.GOLDEN_CARROT:for(let y=4;y<14;y++){const w=Math.max(1,4-Math.floor((y-4)*.35));for(let x=8-w;x<=8+w;x++)P(x,y,[255-(y-4)*4,208-(y-4)*6,45],6);}L([[7,4],[6,2],[8,3],[9,1],[10,3]],[60,164,58]);L([[6,7],[7,7]],[255,248,166]);break;
    case IT.PUMPKIN:for(let y=4;y<13;y++)for(let x=3;x<13;x++){const rib=x===3||x===12||x===7||x===8;P(x,y,rib?[188,86,22]:[242,138,30],8);}L([[7,3],[8,2],[9,2],[9,4]],[74,116,44]);break;
    case IT.PUMPKIN_PIE:for(let y=6;y<12;y++)for(let x=3;x<13;x++){const edge=x===3||x===12||y===11;P(x,y,edge?[130,72,30]:[244,154,46],8);}L([[5,7],[6,6],[8,6],[10,7]],[255,214,116]);break;
    case IT.RAW_FISH:case IT.COOKED_FISH:{const c=id===IT.RAW_FISH?[100,164,192]:[198,138,72];ell(7,8,5,3.2,c,10);L([[11,8],[13,6],[13,10],[11,8]],c,6);P(4,7,[20,34,46]);L([[6,6],[7,5],[8,6]],[230,248,255],5);if(id===IT.COOKED_FISH)L([[6,8],[8,9],[9,7]],[238,206,138]);break;}
    case IT.PRISMARINE_SHARD:L([[4,4],[5,4],[6,5],[7,6],[8,7],[9,8],[10,9],[11,10],[12,11],[7,7],[8,8]],[72,212,176],8);L([[4,5],[5,6],[6,7],[7,8]],[166,255,228]);break;
    case IT.PRISMARINE_CRYSTALS:for(const a of [[4,5],[9,4],[7,9]]){const [x,y]=a;L([[x,y-2],[x+1,y-1],[x+2,y],[x+1,y+1],[x,y+2],[x-1,y+1],[x-2,y],[x-1,y-1]],[104,244,212],6);P(x,y,[226,255,246]);}break;
    case IT.NAUTILUS_SHELL:ell(8,8,5,5,[180,112,72],8);ell(8,8,3.5,3.5,[242,194,132],5);ell(8,8,1.8,1.8,[128,74,58],3);L([[5,5],[6,4],[7,4]],[255,230,184]);break;
    case IT.HEART_OF_SEA:ell(8,8,5,5,[42,182,194],6);ell(8,8,3,3,[100,244,238],8);L([[6,6],[7,5],[9,8],[8,10]],[228,255,244]);break;
    case IT.ENDER_EYE:ell(8,8,6,4,[156,174,88],6);ell(8,8,3.3,3.3,[56,196,126],4);ell(8,8,1.6,1.6,[24,48,80],2);P(7,6,[255,255,240]);break;
    case IT.GLOW_BERRIES:L([[8,5],[7,8],[9,10],[6,12],[10,13]],[72,142,56],8);for(const a of [[7,4],[10,8],[5,11],[11,13]]){ell(a[0],a[1],2,2,[255,112,38],5);P(a[0]-1,a[1]-1,[255,216,112]);}break;
    case IT.PHANTOM_MEMBRANE:L([[2,4],[5,3],[8,5],[12,3],[14,6],[11,8],[13,12],[9,11],[6,13],[4,9]],[128,188,196],5);L([[4,5],[7,6],[10,6],[7,10],[5,8]],[66,122,142],4);break;
    case IT.TOTEM:for(let y=3;y<14;y++)for(let x=5;x<11;x++)P(x,y,(x===5||x===10||y===3||y===13)?[132,82,34]:[226,174,60],7);ell(8,7,2,2,[52,136,84],4);L([[6,10],[7,11],[8,10],[9,11]],[64,142,92]);L([[7,4],[8,4],[9,4]],[255,236,132]);break;
    // v5.1: иконки новых предметов
    case IT.MUSHROOM_STEW:
      // Тёмная деревянная миска с насыщенным бульоном и грибами.
      for(let y=8;y<13;y++)for(let x=3;x<13;x++){
        const edge=x===3||x===12||y===12;
        P(x,y,edge?[92,58,34]:[170,112,58],8);
      }
      for(let y=6;y<9;y++)for(let x=4;x<12;x++)P(x,y,[126,78,42],5);
      ell(6,7,2,1.6,[204,72,72],4);ell(10,7,1.8,1.5,[210,82,70],4);
      P(6,6,[238,190,160]);P(10,6,[238,190,160]);L([[8,6],[9,5]],[78,148,62]);break;
    case IT.FISH_PIE:
      for(let y=6;y<13;y++)for(let x=2;x<14;x++){
        const edge=x===2||x===13||y===12;
        P(x,y,edge?[132,76,34]:[232,166,76],7);
      }
      for(let x=4;x<12;x++)P(x,7,[255,216,130],5);
      L([[5,8],[6,7],[7,8],[8,7],[9,8],[10,7]],[174,118,58],5);
      L([[6,10],[8,9],[10,10]],[236,208,152],4);break;
    case IT.BOWL:for(let y=8;y<13;y++)for(let x=3;x<13;x++){const edge=x===3||x===12||y===12;P(x,y,edge?[90,60,30]:[160,110,55],8);}L([[4,8],[11,8]],[120,80,40]);break;
    case IT.SADDLE:for(let y=6;y<12;y++)for(let x=3;x<13;x++)P(x,y,[110,70,40],10);L([[5,5],[6,4],[10,4],[11,5]],[90,55,30]);L([[7,7],[8,7],[7,8],[8,8]],[60,40,20]);L([[4,9],[12,9]],[180,140,60]);break;
    case IT.FISHING_ROD:L([[3,13],[4,12],[5,11],[6,10],[7,9],[8,8],[9,7],[10,6],[11,5],[12,4]],[130,90,45],10);L([[12,4],[13,5],[13,6],[12,7]],[200,200,210]);L([[11,5],[10,6]],[220,220,230]);break;
    case IT.SHIELD:for(let y=2;y<14;y++)for(let x=4;x<12;x++){const edge=x===4||x===11||y===2||y===13;P(x,y,edge?[80,90,100]:[160,170,185],8);}L([[6,5],[7,4],[8,4],[9,5],[8,6],[7,6]],[200,60,50]);break;
    case IT.POTION_HEAL:case IT.POTION_SPEED:case IT.POTION_STR:case IT.POTION_NIGHT:{
      const col=id===IT.POTION_HEAL?[220,60,80]:id===IT.POTION_SPEED?[80,160,255]:id===IT.POTION_STR?[220,100,40]:[140,80,220];
      for(let y=5;y<14;y++)for(let x=5;x<11;x++)P(x,y,(x===5||x===10||y===13)?[90,90,100]:col,6);
      for(let x=6;x<10;x++)P(x,3,[180,190,200]);P(6,4,[180,190,200]);P(9,4,[180,190,200]);
      L([[7,7],[8,7]],[255,255,255]);break;
    }
    case IT.XP_BOTTLE:for(let y=4;y<14;y++)for(let x=5;x<11;x++)P(x,y,(x===5||x===10||y===13)?[60,100,40]:[120,220,80],6);for(let x=6;x<10;x++)P(x,2,[180,190,200]);L([[7,7],[8,8],[6,9]],[200,255,150]);break;
    case IT.QUEST_MEDAL:ell(8,9,5,5,[220,180,40],8);ell(8,9,3,3,[255,230,90],4);L([[8,3],[8,5]],[180,140,30],6);P(8,9,[255,255,200]);break;
    case IT.HERO_BLADE:L([[8,2],[8,12],[7,11],[9,11]],[200,210,230],8);L([[5,13],[11,13],[6,14],[10,14]],[90,70,40],6);L([[7,4],[9,5]],[255,240,180]);break;
    case IT.ANCIENT_RELIC:for(let y=4;y<13;y++)for(let x=4;x<12;x++)P(x,y,(x+y)%3===0?[60,40,80]:[100,60,140],8);ell(8,8,2,2,[200,160,255],4);break;
    case IT.VILLAGE_CREST:L([[8,2],[4,6],[4,12],[12,12],[12,6],[8,2]],[180,50,50],8);ell(8,8,2,2,[220,180,60],4);break;
    case IT.EXPLORER_MAP:for(let y=3;y<14;y++)for(let x=3;x<13;x++)P(x,y,[210,190,140],6);L([[5,5],[6,7],[8,6],[10,8],[9,10]],[80,120,60],5);P(7,9,[200,50,40]);break;
    case IT.WARDEN_TROPHY:for(let y=4;y<13;y++)for(let x=5;x<11;x++)P(x,y,[80,30,40],8);ell(8,7,3,3,[180,40,50],6);L([[6,3],[10,3],[8,2]],[200,160,40]);break;
    case IT.WARDEN_BLADE:L([[8,1],[8,13],[7,12],[9,12]],[180,40,50],10);L([[5,14],[11,14]],[40,20,30],6);L([[7,3],[9,4]],[255,120,80]);break;
    case IT.WARDEN_CORE:ell(8,8,5,5,[120,20,40],10);ell(8,8,3,3,[255,80,60],8);P(8,8,[255,220,180]);break;
    case IT.NPICK:case IT.NAXE:case IT.NSHOVEL:case IT.NSWORD:{
      // netherite tools — dark metal + stick
      L([[4,12],[5,11],[6,10],[7,9],[8,8],[9,7]],[40,40,48],10);
      if(id===IT.NPICK){L([[8,4],[9,5],[10,6],[11,5],[12,4],[11,3],[10,2],[9,3]],[50,50,58],8);}
      else if(id===IT.NAXE){L([[9,3],[10,3],[11,4],[11,5],[10,6],[9,6],[8,5]],[50,50,58],8);}
      else if(id===IT.NSHOVEL){L([[9,3],[10,3],[10,4],[9,5],[8,5]],[50,50,58],8);}
      else{L([[9,2],[9,3],[9,4],[9,5],[9,6],[8,3],[10,3]],[50,50,58],8);}
      L([[5,11],[6,10]],[100,70,40]);break;
    }
    case IT.ARM_N:case IT.ARM_N+1:case IT.ARM_N+2:case IT.ARM_N+3:{
      const c=[45,45,52];
      if(id===IT.ARM_N){for(let y=3;y<9;y++)for(let x=4;x<12;x++)P(x,y,c,8);L([[5,5],[6,6],[9,6],[10,5]],[70,70,80]);}
      else if(id===IT.ARM_N+1){for(let y=3;y<13;y++)for(let x=3;x<13;x++)if(x>4&&x<11||y>5)P(x,y,c,8);}
      else if(id===IT.ARM_N+2){for(let y=5;y<14;y++)for(let x=4;x<12;x++)P(x,y,c,8);L([[7,5],[8,5]],[20,20,24]);}
      else{for(let y=9;y<14;y++)for(let x=4;x<12;x++)P(x,y,c,8);L([[5,10],[10,10]],[70,70,80]);}
      break;
    }
    default:{
      if(itd&&id>=300)drawExtendedItemIcon(g,id,itd,P,L,ell);
      else{ell(8,8,5,5,[122,132,142],10);L([[5,5],[10,10],[5,10],[10,5]],[202,210,220],4);}
      break;
    }
  }
  return itemCv[id]=cv;
}
function iconFor(id){
  // Inventory item IDs may alias a placeable block through items[id].placeBlock.
  // Resolve the target block before invoking blockIcon; otherwise blockIcon
  // receives an item ID (no defs entry) and the inventory tile becomes blank.
  if(defs[id])return blockIcon(id);
  const meta=items[id];
  if(meta&&Number.isInteger(meta.placeBlock)&&defs[meta.placeBlock])return blockIcon(meta.placeBlock);
  if(iconCache2[id])return iconCache2[id];
  const cv=document.createElement('canvas');cv.width=cv.height=44;const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(itemCanvas(id),0,0,44,44);return iconCache2[id]=cv;
}
function itemTex(id){
  if(itemTexCache[id])return itemTexCache[id];
  const t=new THREE.CanvasTexture(itemCanvas(id));t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;return itemTexCache[id]=t;
}

/* ---------- P0 CI: проверка видимости иконок всех блоков и предметов ---------- */
function auditIconRegistry(){
  const ids=Array.from(new Set(
    Object.keys(defs).concat(Object.keys(items)).map(Number).filter(Number.isFinite)
  )).sort((a,b)=>a-b);
  const surface=typeof OffscreenCanvasRef==='function'
    ?new OffscreenCanvasRef(44,44)
    :Object.assign(document.createElement('canvas'),{width:44,height:44});
  const ctx=surface.getContext('2d',{willReadFrequently:true});
  const failures=[];let visiblePixels=0,blocks=0,itemCount=0;
  if(!ctx)throw new Error('Icon audit: 2D canvas context is unavailable');
  for(const id of ids){
    try{
      const source=iconFor(id);
      if(defs[id])blocks++;else itemCount++;
      if(!source||!source.width||!source.height)throw new Error('icon canvas is empty');
      ctx.clearRect(0,0,44,44);
      ctx.drawImage(source,0,0,44,44);
      const pixels=ctx.getImageData(0,0,44,44).data;let count=0;
      for(let i=3;i<pixels.length;i+=4)if(pixels[i]>0)count++;
      if(count===0)throw new Error('rendered icon has zero non-transparent pixels');
      visiblePixels+=count;
    }catch(err){failures.push({id,name:(defs[id]||items[id]||{}).name||'unknown',error:String(err&&err.message||err)});}
  }
  return {ok:failures.length===0,total:ids.length,blocks:blocks,items:itemCount,visiblePixels:visiblePixels,failures:failures};
}


  return {
    blockIcon,
    iconFor,
    itemTex,
    itemCanvas,
    audit: auditIconRegistry,
    caches: { itemCv, iconCache, iconCache2, itemTexCache }
  };
}
