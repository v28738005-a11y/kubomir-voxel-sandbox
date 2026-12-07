import { DUNGEON_ARCHETYPES } from './dungeon-data.js';

export { DUNGEON_ARCHETYPES };

export function createAdventureDungeons(context) {
  const { api, state, dimension, player, world, content, IDs, crystalId } = context;
  if (!api || !state || typeof dimension !== 'function' || typeof world !== 'function') {
    throw new TypeError('Adventure dungeon system requires api, state, dimension and world');
  }
    function noteDimensionVisit() {
      state.discovered['dimension_' + dimension()] = true;
      if (api.getQuestState().master_explorer && api.getQuestState().master_explorer.s === 'active') {
        const count = ['overworld','nether','end','aether'].filter(k => state.discovered['dimension_' + k]).length;
        api.questSetProgress('master_explorer', count);
      }
    }

    function dungeonKey(dim, archetype) { return dim + ':' + archetype.key; }
    function dungeonsInDimension(dim) {
      return Object.keys(state.dungeons).filter(k => k === dim || k.startsWith(dim + ':')).map(k => ({ key:k, data:state.dungeons[k] })).filter(x => x.data && x.data.site);
    }
    function chooseDungeonSite(w, archetype, slot) {
      const dim = w.dimension, sp = api.getSpawn();
      const seed = api.getSeed() | 0;
      const salts = { overworld:13, nether:37, end:61, aether:89 };
      const slotDistance = dim === 'end' || dim === 'aether' ? 150 + slot * 190 : 105 + slot * 205;
      let best = null, bestScore = Infinity;
      const angleSeed = ((seed % 997) * .001) + slot * 1.61803398875 + (salts[dim] || 0) * .013;
      const maxY = (api.H || 192) - (archetype.radius || 16) - 8;
      for (let i = 0; i < 420; i++) {
        const a = i * 2.399963229728653 + angleSeed;
        const r = slotDistance + (i % 29) * 2.35;
        const x = Math.round((sp.x || 0) + Math.cos(a) * r + (salts[dim] || 0) * .17);
        const z = Math.round((sp.z || 0) + Math.sin(a) * r - (salts[dim] || 0) * .13);
        const col = w.column(x, z);
        if (!col || col.h < 4 || col.h > maxY) continue;
        if ((dim === 'end' || dim === 'aether') && !col.island) continue;
        if (dim === 'overworld' && col.h < api.SEA + 1) continue;
        if (dim === 'nether' && col.h < 45) continue;
        const score = Math.abs(r - (slotDistance + 27)) + (col.h < 48 ? 14 : 0);
        if (score < bestScore) {
          bestScore = score;
          const vh = (Math.imul(x|0,374761393) ^ Math.imul(z|0,668265263) ^ seed ^ Math.imul(slot+1,2246822519)) >>> 0;
          best = { x, z, y:Math.floor(col.h)+1, variant:DUNGEON_ARCHETYPES.indexOf(archetype), seed:vh };
        }
        if (best && i > 160) break;
      }
      if (best) return best;
      const fallbackX = Math.floor(sp.x || 0) + Math.round(Math.cos(angleSeed) * slotDistance);
      const fallbackZ = Math.floor(sp.z || 0) + Math.round(Math.sin(angleSeed) * slotDistance);
      const fallbackCol = w.column(fallbackX, fallbackZ) || { h: dim === 'aether' ? 100 : 64 };
      const fallbackSeed = (Math.imul(fallbackX,374761393)^Math.imul(fallbackZ,668265263)^seed^Math.imul(slot+1,2246822519))>>>0;
      return { x:fallbackX, z:fallbackZ, y:Math.min(maxY,Math.floor(fallbackCol.h)+1), variant:DUNGEON_ARCHETYPES.indexOf(archetype), seed:fallbackSeed };
    }
    function dungeonPalette(dim) {
      const b = content.blockIds || {};
      const valid = (...ids) => ids.find(id => Number.isInteger(id) && api.defs[id]) || api.ID.STONE;
      if (dim === 'nether') return {
        floor:valid(b.BLACKSTONE_BRICKS,api.ID.NETHER_BRICK), wall:valid(b.BLACKSTONE_BRICKS,api.ID.BLACKSTONE), accent:valid(b.GILDED_BLACKSTONE,api.ID.GOLDB), light:valid(b.SOUL_FIRE_BLOCK,api.ID.SHROOMLIGHT),
        hazard:valid(b.MAGMA_BLOCK_V8,api.ID.BASALT), trim:valid(b.BONE_BLOCK,api.ID.QUARTZ_BLOCK), crystal:valid(b.CRYING_OBSIDIAN,api.ID.OBSIDIAN)
      };
      if (dim === 'end') return {
        floor:valid(b.END_STONE_BRICKS,api.ID.END_STONE), wall:valid(b.PURPUR_BLOCK_V8,api.ID.END_STONE), accent:valid(b.PURPUR_PILLAR,api.ID.END_STONE), light:valid(b.END_ROD_BLOCK,api.ID.GLOW),
        hazard:valid(b.CRYING_OBSIDIAN,api.ID.OBSIDIAN), trim:valid(b.END_CITY_BRICKS,api.ID.PURPUR_BLOCK_V8), crystal:valid(b.END_CRYSTAL_BLOCK,api.ID.CRYSTAL)
      };
      if (dim === 'aether') return {
        floor:valid(b.AETHER_BRICKS,api.ID.QUARTZ_BLOCK), wall:valid(b.QUARTZ_BRICKS,b.CALCITE_BRICKS,api.ID.QUARTZ_BLOCK), accent:valid(b.CRYSTAL_BLOCK,api.ID.CRYSTAL), light:valid(b.GLOWING_CRYSTAL,api.ID.CRYSTAL),
        hazard:valid(b.PURPLE_CONCRETE,b.AMETHYST_BLOCK,api.ID.CRYSTAL), trim:valid(b.AETHER_PILLAR,api.ID.QUARTZ_BLOCK), crystal:valid(b.CRYSTAL_BLOCK,api.ID.CRYSTAL)
      };
      return {
        floor:valid(b.POLISHED_DEEPSLATE,api.ID.STONEBR), wall:valid(b.DEEPSLATE_BRICKS,api.ID.COBBLE), accent:valid(b.CHISELED_DEEPSLATE,api.ID.IRONB), light:valid(api.ID.GLOW),
        hazard:valid(b.MAGMA_BLOCK_V8,api.ID.TNT,api.ID.COBBLE), trim:valid(b.BONE_BLOCK,api.ID.QUARTZ_BLOCK), crystal:valid(b.AMETHYST_BLOCK,api.ID.CRYSTAL)
      };
    }
    function buildDungeon(w, site) {
      const x0 = site.x, z0 = site.z, y0 = site.y;
      const variant = ((site.variant|0) % DUNGEON_ARCHETYPES.length + DUNGEON_ARCHETYPES.length) % DUNGEON_ARCHETYPES.length;
      const arch = DUNGEON_ARCHETYPES[variant], p = dungeonPalette(w.dimension), radius = arch.radius || 17;
      const minCx = (x0-radius-1)>>4, maxCx = (x0+radius+1)>>4, minCz = (z0-radius-1)>>4, maxCz = (z0+radius+1)>>4;
      for (let cz=minCz;cz<=maxCz;cz++) for (let cx=minCx;cx<=maxCx;cx++) if (!w.chunks.has(api.chunkKey(cx,cz))) w.genChunk(cx,cz);
      const put = (x,y,z,id) => { if (Number.isInteger(id) && y0+y >= 0 && y0+y < (api.H || 192)) w.setBlock(x0+x,y0+y,z0+z,id); };
      const clearBox = (rx,rz,h=7) => { for(let x=-rx;x<=rx;x++)for(let z=-rz;z<=rz;z++)for(let y=0;y<h;y++)put(x,y,z,api.ID.AIR); };
      const floorRect = (rx,rz,id=p.floor,y=-1) => { for(let x=-rx;x<=rx;x++)for(let z=-rz;z<=rz;z++)put(x,y,z,((x+z)&3)===0?p.trim:id); };
      const disc = (r,id=p.floor,y=-1) => { for(let x=-r;x<=r;x++)for(let z=-r;z<=r;z++)if(x*x+z*z<=r*r)put(x,y,z,Math.abs(x+z)%7===0?p.trim:id); };
      const wallX = (z,x1,x2,h,id=p.wall,y=0) => { for(let x=x1;x<=x2;x++)for(let yy=0;yy<h;yy++)put(x,y+yy,z,id); };
      const wallZ = (x,z1,z2,h,id=p.wall,y=0) => { for(let z=z1;z<=z2;z++)for(let yy=0;yy<h;yy++)put(x,y+yy,z,id); };
      const pillar = (x,z,h,id=p.accent,cap=p.light) => { for(let y=0;y<h;y++)put(x,y,z,id); if(cap!==null)put(x,h,z,cap); };
      const lineX = (z,x1,x2,y,id=p.floor) => { for(let x=x1;x<=x2;x++)put(x,y,z,id); };
      const lineZ = (x,z1,z2,y,id=p.floor) => { for(let z=z1;z<=z2;z++)put(x,y,z,id); };
      const stairsZ = (x,zStart,count,yStart,step=1,idBase=api.ID.STAIRC) => { for(let i=0;i<count;i++){const id=Number.isInteger(idBase)?idBase+(i%4):p.accent;put(x,yStart+i*step,zStart-i, id);put(x,yStart+i*step+1,zStart-i,p.trim);} };
      const chestPositions = [];
      // Every blueprint has its own massing and navigational silhouette; the shared entrance is built last.

      if(variant===0){ // Ancient skull crypt
        clearBox(12,11,7); floorRect(12,10); wallX(-10,-12,12,5); wallX(10,-12,12,5); wallZ(-12,-10,10,5); wallZ(12,-10,10,5);
        wallX(10,-1,1,3,api.ID.AIR); // keep the north portal side open
        for(const x of [-9,-5,5,9])for(const z of [-7,7])pillar(x,z,4,p.trim,p.light);
        for(const z of [-6,-2,2,6]){wallZ(-10,z,z+1,3,p.wall);wallZ(10,z,z+1,3,p.wall);put(-9,1,z,p.accent);put(9,1,z,p.accent);}
        for(const x of [-8,8]){put(x,0,-1,p.trim);put(x,1,-1,p.accent);put(x,2,-1,p.light);}
        for(let x=-3;x<=3;x++)put(x,0,-2,p.trim);for(let y=1;y<=3;y++)put(0,y,-2,p.accent);put(0,4,-2,p.light);
        for(const x of [-7,7])for(const z of [-5,0,5]){put(x,0,z,p.trim);put(x,1,z,p.wall);put(x,2,z,p.light);}
        // broken grave stones and a shallow hazard line in front of the tomb
        for(const x of [-4,-2,2,4]){put(x,0,5,p.hazard);put(x,1,5,api.ID.AIR);put(x,0,7,p.trim);}
        chestPositions.push([-8,0,-8],[8,0,-8],[0,0,6]);
      } else if(variant===1){ // Lost arcane library
        clearBox(13,10,9);floorRect(13,10);wallX(-10,-13,13,6);wallX(10,-13,13,6);wallZ(-13,-10,10,6);wallZ(13,-10,10,6);
        for(const x of [-10,-7,-4,4,7,10])for(let z=-8;z<=8;z+=2)for(let y=0;y<4;y++)put(x,y,z,p.trim);
        // book stacks and overhead galleries
        for(const x of [-11,-8,8,11]){lineZ(x,-7,7,3,p.floor);for(let z=-7;z<=7;z+=4)put(x,4,z,p.light);}
        for(const z of [-7,7]){lineX(z,-11,11,4,p.trim);for(const x of [-11,11])pillar(x,z,5,p.accent,p.light);}
        for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)if(Math.abs(x)+Math.abs(z)<5)put(x,0,z,p.accent);
        pillar(0,0,4,p.crystal,p.light);lineX(0,-5,5,4,p.trim);
        for(const x of [-12,12])for(let y=1;y<=5;y++)put(x,y,0,p.light);
        chestPositions.push([-11,0,0],[11,0,0],[0,0,-8]);
      } else if(variant===2){ // Buried labyrinth
        clearBox(15,15,6);floorRect(15,15);wallX(-14,-15,15,4);wallX(14,-15,15,4);wallZ(-15,-14,14,4);wallZ(15,-14,14,4);
        // Alternating masonry baffles create a readable maze with an intentional route to the core.
        const baffles=[[-10,-14,14,-10],[-6,-14,9,10],[-2,-10,14,-5],[2,-14,8,10],[6,-10,14,-3],[10,-14,8,10]];
        baffles.forEach(([x,z1,z2,gap])=>{for(let z=z1;z<=z2;z++)if(Math.abs(z-gap)>1)for(let y=0;y<3;y++)put(x,y,z,p.wall);});
        for(const z of [-11,-5,1,7]){wallX(z,-14,14,2,p.wall);const gap=(z*3)%11;for(let dx=-1;dx<=1;dx++)for(let y=0;y<2;y++)put(gap+dx,y,z,api.ID.AIR);}
        for(const x of [-12,12])for(const z of [-12,12])pillar(x,z,4,p.accent,p.light);
        for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)put(x,0,z,p.trim);
        pillar(0,0,3,p.crystal,p.light);
        // dead-end reward alcoves
        for(const [x,z] of [[-12,-8],[12,-8],[-12,9],[12,9]]){put(x,0,z,p.accent);put(x,1,z,p.light);}
        chestPositions.push([-12,0,-8],[12,0,-8],[0,0,12]);
      } else if(variant===3){ // Magma foundry
        clearBox(14,14,8);floorRect(14,14);wallX(-13,-14,14,6);wallX(13,-14,14,6);wallZ(-14,-13,13,6);wallZ(14,-13,13,6);
        // Magma moat and four narrow crossings to the central press.
        for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++)if(Math.max(Math.abs(x),Math.abs(z))===7)put(x,-1,z,p.hazard);
        for(let k=-7;k<=7;k++){put(k,0,0,p.floor);put(0,0,k,p.floor);}
        for(const [x,z] of [[-7,-7],[7,-7],[-7,7],[7,7]])pillar(x,z,5,p.trim,p.light);
        for(const [x,z] of [[-10,-10],[10,-10],[-10,10],[10,10]]){pillar(x,z,4,p.accent,p.light);put(x,0,z,p.hazard);}
        for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)put(x,0,z,p.accent);
        for(let y=1;y<=4;y++)put(0,y,0,p.light);for(const x of [-4,4])for(const z of [-4,4])pillar(x,z,3,p.wall,p.light);
        // four forge vents
        for(const [x,z] of [[-5,0],[5,0],[0,-5],[0,5]]){put(x,0,z,p.hazard);put(x,1,z,p.light);}
        chestPositions.push([-10,0,-10],[10,0,-10],[0,0,-5]);
      } else if(variant===4){ // Piglin barracks
        clearBox(15,14,8);floorRect(15,14);wallX(-13,-15,15,5);wallX(13,-15,15,5);wallZ(-15,-13,13,5);wallZ(15,-13,13,5);
        for(const x of [-12,12])for(const z of [-10,10]){pillar(x,z,8,p.trim,p.light);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(Math.abs(dx)===2||Math.abs(dz)===2)put(x+dx,7,z+dz,p.accent);}
        // Two barrack wings flank a protected training yard.
        for(const cx of [-8,8]){for(let x=cx-3;x<=cx+3;x++){wallX(-8,x,x,4,p.wall);wallX(-2,x,x,4,p.wall);}wallZ(cx-3,-8,-2,4,p.wall);wallZ(cx+3,-8,-2,4,p.wall);lineX(-8,cx-2,cx+2,4,p.trim);lineX(-2,cx-2,cx+2,4,p.trim);put(cx,0,-5,p.accent);}
        for(const x of [-4,4])for(const z of [-5,5]){pillar(x,z,4,p.accent,p.light);put(x,0,z,p.hazard);}
        for(const x of [-2,0,2]){put(x,0,0,p.trim);put(x,1,0,p.wall);put(x,2,0,p.accent);}
        lineX(8,-4,4,0,p.trim);for(let x=-4;x<=4;x+=2)put(x,1,8,p.light);
        chestPositions.push([-9,0,-5],[9,0,-5],[0,0,10]);
      } else if(variant===5){ // Temple of souls
        clearBox(13,12,10);floorRect(13,11);wallX(-11,-13,13,8);wallX(11,-13,13,8);wallZ(-13,-11,11,8);wallZ(13,-11,11,8);
        for(const x of [-9,-5,5,9])for(const z of [-8,8])pillar(x,z,7,p.trim,p.light);
        for(const z of [-6,0,6])for(const x of [-10,10]){put(x,0,z,p.hazard);pillar(x,z,3,p.accent,p.light);}
        // twin burial chambers and a long central nave
        for(const x of [-8,8]){wallZ(x,-8,8,3,p.wall);for(const z of [-6,-2,2,6]){put(x+(x<0?1:-1),0,z,p.trim);put(x+(x<0?1:-1),1,z,p.light);}}
        for(let z=-8;z<=8;z+=2)put(0,0,z,p.trim);
        for(let x=-3;x<=3;x++)for(let z=-2;z<=2;z++)put(x,0,z,p.accent);
        pillar(0,-2,5,p.crystal,p.light);
        for(const x of [-4,4])for(let z=-7;z<=7;z+=7)put(x,0,z,p.hazard);
        chestPositions.push([-10,0,-7],[10,0,-7],[0,0,7]);
      } else if(variant===6){ // Void observatory
        clearBox(16,16,9);disc(14);for(let x=-15;x<=15;x++)for(let z=-15;z<=15;z++)if(x*x+z*z>14*14&&x*x+z*z<=16*16)put(x,0,z,p.accent);
        // radial bridges to four isolated viewing platforms
        for(let k=-15;k<=15;k++){if(Math.abs(k)>3){put(k,0,0,p.floor);put(0,0,k,p.floor);}}
        for(const [x,z] of [[-13,0],[13,0],[0,-13],[0,13]]){disc(3,p.floor,-1);for(let xx=-3;xx<=3;xx++)for(let zz=-3;zz<=3;zz++)if(xx*xx+zz*zz<=9)put(x+xx,0,z+zz,p.floor);pillar(x,z,4,p.accent,p.light);}
        for(let r=4;r<=9;r+=2)for(let a=0;a<24;a++){const ang=a*Math.PI/12;put(Math.round(Math.cos(ang)*r),0,Math.round(Math.sin(ang)*r),p.trim);}
        // long telescope and star lens
        for(let k=-5;k<=5;k++){put(k,1,-3,p.accent);put(k,2,-3,p.trim);}for(let y=2;y<=7;y++)put(0,y,-3,p.crystal);put(0,8,-3,p.light);
        for(const [x,z] of [[-7,-7],[7,-7],[-7,7],[7,7]])pillar(x,z,5,p.wall,p.light);
        chestPositions.push([-13,0,0],[13,0,0],[0,0,-13]);
      } else if(variant===7){ // Dragon citadel
        clearBox(16,16,10);floorRect(15,15);wallX(-14,-15,15,7);wallX(14,-15,15,7);wallZ(-15,-14,14,7);wallZ(15,-14,14,7);
        for(const x of [-12,12])for(const z of [-12,12]){pillar(x,z,11,p.wall,p.light);for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)if(Math.abs(dx)===2||Math.abs(dz)===2)put(x+dx,10,z+dz,p.accent);}
        // Inner keep with buttresses and crenellations
        wallX(-7,-7,7,8,p.trim);wallX(7,-7,7,8,p.trim);wallZ(-7,-7,7,8,p.trim);wallZ(7,-7,7,8,p.trim);
        for(let x=-7;x<=7;x+=2){put(x,8,-7,p.accent);put(x,8,7,p.accent);}
        for(const x of [-5,5])for(const z of [-5,5])pillar(x,z,7,p.accent,p.light);
        // wing-like diagonal ribs around the central throne
        for(let i=0;i<6;i++){put(-10+i,2+i,-2-i,p.crystal);put(10-i,2+i,-2-i,p.crystal);put(-10+i,2+i,2+i,p.accent);put(10-i,2+i,2+i,p.accent);}
        for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)put(x,0,z,p.trim);pillar(0,0,4,p.crystal,p.light);
        chestPositions.push([-12,0,-12],[12,0,-12],[0,0,11]);
      } else if(variant===8){ // Bridges of the abyss
        clearBox(16,16,7);
        const islands=[ [0,11], [0,0], [-11,0], [11,0], [0,-11] ];
        islands.forEach(([cx,cz],i)=>{for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if(x*x+z*z<=11)put(cx+x,0,cz+z,i===0?p.trim:p.floor);for(const [x,z] of [[-2,-2],[2,-2],[-2,2],[2,2]])pillar(cx+x,cz+z,3,p.accent,p.light);});
        // Bridges are intentionally one or two blocks wide with gaps to jump across.
        for(let z=7;z<=9;z++)if(z%3!==0)put(0,0,z,p.trim);for(let z=-9;z<=-7;z++)if(z%3!==0)put(0,0,z,p.trim);
        for(let x=-9;x<=-7;x++)if(x%3!==0)put(x,0,0,p.trim);for(let x=7;x<=9;x++)if(x%3!==0)put(x,0,0,p.trim);
        for(const [x,z] of [[-11,0],[11,0],[0,-11],[0,11]])pillar(x,z,5,p.light,p.crystal);
        chestPositions.push([-11,0,0],[11,0,0],[0,0,-11]);
      } else if(variant===9){ // Sky temple
        clearBox(15,15,11);floorRect(14,13);wallX(-13,-14,14,6);wallX(13,-14,14,6);wallZ(-14,-13,13,6);wallZ(14,-13,13,6);
        // Long ceremonial approach and raised platform
        for(let i=0;i<8;i++){for(let x=-4;x<=4;x++)put(x,i,13-i,p.trim);}
        for(const x of [-10,10])for(const z of [-9,-3,3,9])pillar(x,z,8,p.trim,p.light);
        for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++)if(Math.abs(x)===7||Math.abs(z)===7)put(x,1,z,p.accent);
        for(let x=-4;x<=4;x++)for(let z=-4;z<=4;z++)put(x,0,z,p.floor);
        for(const x of [-5,5])for(const z of [-5,5]){pillar(x,z,7,p.crystal,p.light);put(x,0,z,p.accent);}
        for(let y=1;y<=5;y++)put(0,y,-2,p.crystal);put(0,6,-2,p.light);
        for(const z of [-10,10])for(let x=-3;x<=3;x+=2)put(x,2,z,p.light);
        chestPositions.push([-10,0,-9],[10,0,-9],[0,2,-2]);
      } else if(variant===10){ // Crystal garden
        clearBox(16,16,9);disc(15);for(let r of [5,9,13])for(let a=0;a<32;a++){const ang=a*Math.PI/16,x=Math.round(Math.cos(ang)*r),z=Math.round(Math.sin(ang)*r);put(x,0,z,p.trim);}
        // Meandering garden paths and crystal groves
        for(let z=-13;z<=13;z++)if(z%4!==0)put(Math.round(Math.sin(z*.35)*4),0,z,p.floor);
        for(const [cx,cz] of [[-10,-8],[10,-8],[-10,8],[10,8],[0,-12],[0,12]]){
          for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++)if(x*x+z*z<=5)put(cx+x,0,cz+z,p.accent);
          for(const [dx,dz,h] of [[0,0,7],[-1,0,3],[1,0,4],[0,-1,5],[0,1,3]])for(let y=1;y<=h;y++)put(cx+dx,y,cz+dz,y===h?p.light:p.crystal);
        }
        for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if(Math.abs(x)===3||Math.abs(z)===3)put(x,0,z,p.accent);
        pillar(0,0,5,p.crystal,p.light);
        chestPositions.push([-10,0,8],[10,0,8],[0,0,-12]);
      } else { // Tower of winds
        clearBox(12,12,18);disc(10);for(let x=-10;x<=10;x++)for(let z=-10;z<=10;z++)if(Math.max(Math.abs(x),Math.abs(z))===10)put(x,0,z,p.trim);
        for(const [cx,cz] of [[-8,-8],[8,-8],[-8,8],[8,8]])pillar(cx,cz,16,p.wall,p.light);
        // Four staggered galleries around an open central shaft.
        for(let level=0;level<4;level++){
          const y=level*4+1,off=level%2?4:-4;
          for(let x=-8;x<=8;x++)for(let z=-8;z<=8;z++)if((Math.abs(x)===8||Math.abs(z)===8||x===off)&&x*x+z*z<=100)put(x,y,z,p.floor);
          for(let k=0;k<7;k++){const x=off+(level%2?-1:1)*k,z=level%2?7:-7;put(x,y+k%3,z,p.accent);}
          for(const [x,z] of [[-8,-8],[8,-8],[-8,8],[8,8]])put(x,y+1,z,p.light);
        }
        for(let y=0;y<15;y++){const a=y*.78,x=Math.round(Math.cos(a)*4),z=Math.round(Math.sin(a)*4);put(x,y,z,api.ID.STAIRC+(y%4));}
        pillar(0,0,14,p.crystal,p.light);
        chestPositions.push([-8,2,-8],[8,6,0],[0,12,0]);
      }
      // Carve a real passage through each blueprint's +Z perimeter before placing the sealed gate.
      // Without this pass several otherwise impressive dungeons had a solid wall behind their gate.
      const frontWallZ=[10,10,14,13,13,11,16,14,null,13,15,10][variant];
      if(Number.isInteger(frontWallZ)){
        for(const z of [frontWallZ,frontWallZ-1])for(let dx=-1;dx<=1;dx++)for(let dy=0;dy<=3;dy++)put(dx,dy,z,api.ID.AIR);
      }
      // Individual architectural details: roof ribs, corner caps, alcove markers and traversal rails.
      if(variant===0){ // sarcophagus crowns and bone-like roof ribs
        for(const z of [-7,7])for(let x=-8;x<=8;x+=2){put(x,4,z,p.trim);if(Math.abs(x)===8)put(x,5,z,p.accent);}
        for(const x of [-5,5]){lineZ(x,-3,3,0,p.trim);for(const z of [-3,3])put(x,1,z,p.light);}
      }else if(variant===1){ // library shelves, gallery cornice and reading desks
        for(const z of [-8,-4,4,8])for(let x=-11;x<=11;x++)if(Math.abs(x)>2){put(x,1,z,p.trim);put(x,2,z,p.wall);put(x,3,z,p.trim);}
        for(let x=-12;x<=12;x+=4){put(x,6,-10,p.accent);put(x,6,10,p.accent);}
        for(const x of [-3,3])for(const z of [-4,0,4]){put(x,0,z,p.trim);put(x,1,z,p.light);}
      }else if(variant===2){ // maze direction markers and broken lintels
        for(const [x,z] of [[-12,-8],[12,-8],[-12,9],[12,9]]){put(x,2,z,p.light);put(x,3,z,p.accent);}
        for(const z of [-11,-5,1,7]){put(0,3,z,p.trim);put(0,4,z,p.accent);}
        for(const [x,z] of [[-8,-12],[8,-4],[-8,8],[8,12]])put(x,0,z,p.crystal);
      }else if(variant===3){ // foundry chimneys and overhead cross-beams
        for(const x of [-9,9])for(const z of [-9,9]){pillar(x,z,7,p.wall,p.light);put(x,8,z,p.accent);}
        for(let x=-10;x<=10;x+=2){put(x,6,-12,p.trim);put(x,6,12,p.trim);}
        for(const z of [-5,5])for(let x=-5;x<=5;x+=2)put(x,1,z,p.hazard);
      }else if(variant===4){ // bunk platforms and watchtower battlements
        for(const x of [-10,10])for(const z of [-8,0,8]){put(x,1,z,p.trim);put(x,2,z,p.wall);put(x,3,z,p.trim);}
        for(let x=-13;x<=13;x+=2){put(x,5,13,p.accent);put(x,5,-13,p.accent);}
      }else if(variant===5){ // soul braziers and altar rings
        for(const [x,z] of [[-7,-5],[7,-5],[-7,5],[7,5]]){pillar(x,z,5,p.crystal,p.light);put(x,0,z,p.hazard);}
        for(let x=-5;x<=5;x++)if(Math.abs(x)>1){put(x,6,0,p.trim);put(x,7,0,p.accent);}
      }else if(variant===6){ // telescope braces and observatory ring markers
        for(const [x,z] of [[-10,0],[10,0],[0,-10],[0,10]]){pillar(x,z,3,p.trim,p.light);put(x,4,z,p.crystal);}
        for(let x=-6;x<=6;x+=3){put(x,1,6,p.accent);put(x,1,-6,p.accent);}
      }else if(variant===7){ // dragon wings and crown crenellations
        for(let x=-14;x<=14;x+=2){put(x,7,-14,p.accent);put(x,7,14,p.accent);}
        for(let z=-12;z<=12;z+=2){put(-14,7,z,p.accent);put(14,7,z,p.accent);}
        for(const x of [-9,9])for(const z of [-9,9]){pillar(x,z,5,p.crystal,p.light);}
      }else if(variant===8){ // safe handrails on separated bridge islands; gaps remain jump challenges
        for(const z of [8,9,10,12]){put(-1,1,z,p.accent);put(1,1,z,p.accent);}
        for(const x of [-12,-11,11,12]){put(x,1,0,p.accent);put(x,1,1,p.accent);}
        for(const [x,z] of [[0,11],[0,0],[-11,0],[11,0],[0,-11]]){put(x-2,1,z,p.trim);put(x+2,1,z,p.trim);}
      }else if(variant===9){ // ceremonial arch lintels
        for(const z of [-9,-3,3,9])for(const x of [-10,10]){put(x,7,z,p.accent);put(x,8,z,p.light);}
        for(let x=-8;x<=8;x+=2){put(x,6,-13,p.trim);put(x,6,13,p.trim);}
      }else if(variant===10){ // crystal planters and stepping stones
        for(const [x,z] of [[-7,-7],[7,-7],[-7,7],[7,7]]){put(x,0,z,p.trim);pillar(x,z,2,p.crystal,p.light);}
        for(let z=-11;z<=11;z+=4)for(const x of [-3,3])put(x,0,z,p.accent);
      }else { // wind tower gallery rails and roof braces
        for(const level of [4,8,12])for(let k=-7;k<=7;k+=2){put(k,level,7,p.accent);put(k,level,-7,p.accent);}
        for(let y=4;y<=14;y+=2){put(-7,y,0,p.light);put(7,y,0,p.light);}
      }
      // A continuous threshold path meets each cut doorway. The bridge archetype retains its jump gaps.
      if(variant!==8)lineZ(0,Math.min(14,(Number.isInteger(frontWallZ)?frontWallZ+1:8)),14,-1,p.floor);
      else lineZ(0,12,14,-1,p.floor);
      for(let dx=-2;dx<=2;dx++)for(let dy=0;dy<=4;dy++){
        if(Math.abs(dx)===2||dy===4)put(dx,dy,15,p.accent);
        else if(Math.abs(dx)<=1&&dy<=2)put(dx,dy,15,p.wall);
      }
      put(0,3,15,p.light);
      // Chest contents are theme-weighted while preserving a guaranteed key/relic progression.
      const themeLoot = [
        [[api.IT.BONE,5],[api.IT.IRON,4]], [[api.IT.QUARTZ,5],[IDs.lapis,8]], [[api.IT.COMPASS||api.IT.MAP,1],[api.IT.EMERALD,5]],
        [[api.IT.NETHERITE_SCRAP,3],[api.IT.GOLD,6]], [[api.IT.GOLD_NUGGET,12],[api.IT.NETHERITE_SCRAP,1]], [[api.IT.BONE,8],[api.IT.BLAZE_ROD,3]],
        [[api.IT.ENDER_PEARL,6],[api.IT.END_CRYSTAL||api.IT.ENDER_EYE,2]], [[api.IT.DRAGON_BONE||api.IT.BONE,6],[api.IT.DIAMOND,5]], [[api.IT.ENDER_PEARL,8],[api.IT.PHANTOM_MEMBRANE,3]],
        [[api.IT.AETHER_CRYSTAL||api.IT.END_CRYSTAL||api.IT.ENDER_EYE,6],[api.IT.SILVER_INGOT||api.IT.IRON,5]], [[api.IT.AETHER_CRYSTAL||api.IT.END_CRYSTAL||api.IT.ENDER_EYE,8],[api.IT.RUBY,3]], [[api.IT.SILVER_INGOT||api.IT.IRON,6],[api.IT.PHANTOM_MEMBRANE,4]]
      ][variant];
      chestPositions.forEach(([dx,dy,dz],i)=>{
        const cx=x0+dx,cy=y0+dy,cz=z0+dz;
        if(cy<0||cy>=(api.H||192))return;
        w.setBlock(cx,cy,cz,api.ID.CHEST);
        const slots=new Array(27).fill(null);
        const loot=i===0?[[IDs.relic,2],[IDs.key,1],[api.IT.DIAMOND,3],[crystalId,3]]:i===1?[[IDs.meteor,3],[api.IT.NETHERITE_SCRAP,2],[api.IT.GAPPLE,2],[api.IT.DIAMOND,1]]:[[IDs.relic,1],[api.IT.EMERALD,5],[api.IT.GOLD,4],[api.IT.GLOW_BERRIES,6]];
        const combined=loot.concat(themeLoot.map(([id,n])=>[id,n]));
        combined.forEach(([id,n],j)=>{if(Number.isInteger(id)&&(api.items[id]||api.defs[id])&&j<9)slots[(j*3+i)%27]={id,n,d:0};});
        w.tiles.set(cx+','+cy+','+cz,{chest:true,slots});
      });
      return { dungeonKey:dungeonKey(w.dimension,arch), site:{x:x0,y:y0,z:z0,variant,gateZ:z0+15}, variant, archetype:arch.key, name:arch.name, summary:arch.summary, guardians:arch.guardians.slice(), gateZ:z0+15, built:true, locked:true, guardsSpawned:false, cleared:false, announced:false };
    }
    function spawnDungeonGuardians(dungeon) {
      if (!dungeon || dungeon.guardsSpawned || !api.isSurvival() || (api.canSpawnHostiles && !api.canSpawnHostiles())) return;
      dungeon.guardsSpawned = true;
      const types = Array.isArray(dungeon.guardians) && dungeon.guardians.length ? dungeon.guardians : ['cave_stalker','ice_golem','stone_titan'];
      const s=dungeon.site, dungeonId=dungeon.dungeonKey||null;
      types.forEach((type,i)=>{const mob=api.spawnMob(type,s.x+(i-1)*3,s.y,s.z-3);if(mob&&dungeonId)mob.dungeonKey=dungeonId;});
      api.showMsg('Хранители пробудились: '+(dungeon.name||'древнее подземелье'));
    }
    function ensureDungeon(dt) {
      const w=world(); if(!w)return;
      const dim=dimension(), p=player(), archetypes=DUNGEON_ARCHETYPES.filter(a=>a.dimension===dim);
      archetypes.forEach((arch,slot)=>{
        const key=dungeonKey(dim,arch);
        if(!state.dungeons[key]){
          if(!state.dungeonCandidates[key])state.dungeonCandidates[key]=chooseDungeonSite(w,arch,slot);
          const site=state.dungeonCandidates[key], dist=Math.hypot(p.x-site.x,p.z-site.z);
          if(dist<150){state.dungeons[key]=buildDungeon(w,site);delete state.dungeonCandidates[key];}
        }
      });
      dungeonsInDimension(dim).forEach(({data:dungeon})=>{
        if(!dungeon.built||dungeon.cleared)return;
        const dist=Math.hypot(p.x-dungeon.site.x,p.z-dungeon.site.z);
        if(dist<32&&!dungeon.announced){dungeon.announced=true;api.showMsg('Обнаружено подземелье: '+(dungeon.name||'Древнее хранилище')+'. '+(dungeon.summary||'Найди ключ и открой печать.'));}
        if(dist<22&&dungeon.locked&&!dungeon.lockHinted){dungeon.lockHinted=true;api.showMsg('Вход запечатан. Найди ключ древнего хранилища.');}
        if(dist<20&&!dungeon.locked)spawnDungeonGuardians(dungeon);
      });
    }

  return { noteDimensionVisit, dungeonKey, dungeonsInDimension, chooseDungeonSite, dungeonPalette, buildDungeon, spawnDungeonGuardians, ensureDungeon };
}
