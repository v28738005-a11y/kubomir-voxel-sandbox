import { makeNoise, hash2 } from './noise.js';
import { chunkKey as K, createWorldChunkMethods } from './chunks.js';
import { createWorldStructureMethods } from './structures.js';

/* World terrain and per-dimension chunk generation. The original arithmetic,
 * constants and statement order are preserved; renderer and UI are injected
 * only where block mutation requires them.
 */
export function createWorldClass(dependencies) {
  const {
    ID, IT, BIOME, BNAME, CS, H, CH, SEA, defs, SOLID, OPAQUE, LIQ, PART,
    FD, rayPartHit, registerFluid
  } = dependencies;
  const TREE={};
  TREE[BIOME.PLAINS]={p:.004,kind:'oak'};TREE[BIOME.FOREST]={p:.034,kind:'oak'};TREE[BIOME.BIRCH]={p:.03,kind:'birch'};
  TREE[BIOME.TAIGA]={p:.026,kind:'spruce'};TREE[BIOME.TUNDRA]={p:.004,kind:'spruce'};TREE[BIOME.MOUNTAIN]={p:.006,kind:'spruce'};TREE[BIOME.DESERT]={p:.006,kind:'cactus'};
  TREE[BIOME.JUNGLE]={p:.07,kind:'jungle'};TREE[BIOME.SWAMP]={p:.02,kind:'oak'};TREE[BIOME.BADLANDS]={p:.004,kind:'cactus'};TREE[BIOME.MUSHROOM]={p:.04,kind:'huge_mushroom'};TREE[BIOME.CHERRY]={p:.028,kind:'cherry'};TREE[BIOME.SAVANNA]={p:.012,kind:'acacia'};TREE[BIOME.MANGROVE]={p:.045,kind:'mangrove'};TREE[BIOME.ICE_SPIKES]={p:0,kind:'none'};
  const PLANTS={};/* трава, мак, одуванчик, папоротник, гриб */
  PLANTS[BIOME.PLAINS]=[.14,.035,.03,0,0];PLANTS[BIOME.FOREST]=[.09,.012,.012,.03,.006];PLANTS[BIOME.BIRCH]=[.09,.012,.012,.02,.004];PLANTS[BIOME.MOUNTAIN]=[.03,.004,.004,.01,0];
  PLANTS[BIOME.TAIGA]=[.04,0,0,.07,.01];PLANTS[BIOME.JUNGLE]=[.2,.01,0,.16,.012];PLANTS[BIOME.SWAMP]=[.1,0,0,.04,.04];PLANTS[BIOME.MUSHROOM]=[0,0,0,0,.35];PLANTS[BIOME.CHERRY]=[.08,.04,.04,.02,0];PLANTS[BIOME.SAVANNA]=[.18,.01,.01,0,0];PLANTS[BIOME.MANGROVE]=[.06,0,0,.08,.03];PLANTS[BIOME.ICE_SPIKES]=[0,0,0,0,0];
  const BAND=[ID.TERRA_O,ID.TERRA_W,ID.TERRA_R,ID.TERRA_O,ID.TERRA_Y,ID.TERRA_B,ID.TERRA_W,ID.TERRA_R,ID.TERRA_Y];
  const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  // v6: общие руины — меньше топ-лута, больше «бытового»
  const LOOT=[[IT.COAL,3,.42],[IT.IRON,2,.28],[IT.BREAD,2,.38],[IT.APPLE,3,.35],[IT.ARROW,6,.22],[IT.SEEDS,4,.28],[IT.GOLD,2,.1],[IT.COPPER,3,.22],[IT.STRING,2,.22],[IT.BONE,3,.22],[IT.STICK,5,.28],[IT.PICK+1,1,.06],[IT.SWORD+1,1,.045],[IT.DIAMOND,1,.018],[IT.GAPPLE,1,.012],[IT.FLINT,2,.1],[IT.GLOW_BERRIES,3,.12],[IT.CARROT,3,.1],[IT.RAW_FISH,3,.1],[IT.HONEY_BOTTLE,1,.04],[IT.RUBY,1,.008],[IT.SAPPHIRE,1,.008],[IT.LEATHER,2,.15],[ID.TORCH,4,.3]];
  
  /* структуры: сетка деревень (VC) и заброшенных шахт (MC) — v6 реже */
  const VC=512,MC=384;
  // деревенские сундуки: еда и быт; редкий металл; почти нет алмазов
  const VLOOT=[[IT.BREAD,4,.72],[IT.APPLE,3,.55],[IT.SEEDS,6,.55],[IT.WHEAT,5,.45],[IT.CARROT,4,.32],[IT.STICK,6,.35],[IT.LEATHER,2,.22],[IT.COAL,2,.28],[IT.COPPER,2,.14],[IT.IRON,1,.12],[IT.GOLD,1,.04],[IT.PICK,1,.06],[IT.HOE+1,1,.08],[IT.ARM_L+1,1,.07],[ID.TORCH,8,.4],[IT.PUMPKIN,2,.14],[IT.RAW_FISH,3,.12],[IT.PUMPKIN_PIE,1,.03],[IT.GLOW_BERRIES,2,.1],[IT.HONEY_BOTTLE,1,.05],[IT.EMERALD,2,.08],[IT.GOLDEN_CARROT,1,.012],[IT.DIAMOND,1,.008],[IT.GAPPLE,1,.006]];
  // шахты: инструменты и руда; алмаз/гаппл реже
  const MLOOT=[[ID.TORCH,10,.65],[IT.COAL,5,.5],[IT.IRON,3,.35],[IT.GOLD,2,.18],[IT.COPPER,4,.28],[IT.BREAD,2,.25],[IT.STRING,3,.28],[IT.BONE,3,.22],[IT.ARROW,8,.28],[IT.PICK,1,.22],[IT.PICK+1,1,.1],[IT.PICK+2,1,.03],[IT.BUCKET,1,.08],[IT.DIAMOND,1,.035],[IT.GAPPLE,1,.018],[ID.PLANKS,10,.35],[IT.FLINT,3,.18],[IT.PRISMARINE_SHARD,2,.05],[IT.PRISMARINE_CRYSTALS,1,.02],[IT.PHANTOM_MEMBRANE,1,.015],[IT.RUBY,1,.012],[IT.SAPPHIRE,1,.01]];
  const dirCode=function(dx,dz){return dx===0?(dz<0?0:2):(dx>0?1:3);};
  const worldDependencies = {
    ...dependencies, K, makeNoise, hash2, TREE, PLANTS, BAND, smooth,
    LOOT, VC, MC, VLOOT, MLOOT, dirCode
  };

  class World{
    constructor(seed,dimension){
      this.seed=seed|0;this.dimension=dimension||'overworld';this.n=makeNoise(this.seed);
      this.chunks=new Map();this.mods=new Map();this.dirty=new Set();this.tiles=new Map();this.crops=new Map();this.flows=new Map();this._streamJobs=new Map();
      this._bossSites=dimension==='end'?[{key:'end:dragon',x:.5,y:65,z:.5}]:dimension==='aether'?[{key:'aether:queen',x:4.5,y:100,z:4.5}]:[];
    }
    fbm(x,z,oct){let a=1,f=1,s=0,m=0;for(let i=0;i<oct;i++){s+=a*this.n.n2(x*f,z*f);m+=a;a*=.5;f*=2;}return s/m;}
    column(x,z){
      if(this.dimension==='end')return this.endColumn(x,z);
      if(this.dimension==='aether')return this.aetherColumn(x,z);
      if(this.dimension==='nether'){
        const h0=this.fbm(x*.009+170,z*.009-80,3),h1=this.fbm(x*.035-40,z*.035+120,2),zone=this.fbm(x*.004+800,z*.004-600,3),detail=this.fbm(x*.018,z*.018,2);
        let biome=13;if(zone>.28&&h1>.05)biome=14;else if(zone<-.27&&h1<.1)biome=15;else if(h0>.22&&zone<.12)biome=16;else if(h0<-.3)biome=17;
        let surf=ID.NETHERRACK;if(biome===16)surf=ID.SOUL_SAND;else if(biome===17)surf=ID.BASALT;
        // Более выразительный рельеф: широкие гребни, уступы и локальные пики.
        const ridgeField=1-Math.abs(this.fbm(x*.012+1240,z*.012-860,2));
        const ridgeLift=Math.pow(Math.max(0,ridgeField-.34),1.45)*27;
        const terraceNoise=this.fbm(x*.027+330,z*.027-210,2);
        const rawRelief=60+h0*24+h1*11+detail*8+ridgeLift+terraceNoise*3.2;
        const rawH=Math.max(40,Math.min(100,Math.floor(rawRelief)));
        // Широкие впадины и извилистые русла формируются низкочастотным шумом.
        // Глубина бассейна плавно меняется по краю, поэтому лава не выглядит плоской сеткой.
        const basinN=this.fbm(x*.0085+431,z*.0085-927,3)*.78+this.fbm(x*.021-170,z*.021+350,2)*.22;
        const basin=smooth((basinN-.16)/.34);
        const riverN=Math.abs(this.fbm(x*.0062-720,z*.0062+510,2)+this.fbm(x*.014+90,z*.014-40,2)*.2);
        const river=riverN<.014?1:0;
        const lavaLevel=46+Math.floor((detail+1)*2.5);
        let h=rawH;
        if(basin>.22)h=Math.min(h,Math.round(rawH-basin*Math.max(0,rawH-(lavaLevel-3))));
        if(basin>.28)h=Math.min(h,Math.round(lavaLevel-2-Math.min(4,(basin-.28)*5.5)));
        if(river){h=Math.min(h,lavaLevel-2);}
        h=Math.max(38,Math.min(94,h));
        // Береговые полосы переходят в базальт/чернит, центр озера остаётся лавовым.
        if((basin>.2&&basin<.62)||river)surf=biome===17?ID.BASALT:ID.BLACKSTONE;
        return {h:h,rawH:rawH,biome:biome,surf:surf,sub:biome===16?ID.SOUL_SAND:biome===17?ID.BLACKSTONE:ID.NETHERRACK,temp:biome===15?-.3:.4,hum:zone,lavaBasin:basin,lavaLake:(basin>.28||river)&&h<lavaLevel,lavaLevel:lavaLevel,lavaRiver:river};
      }
      const n=this.n,cont=this.fbm(x*.0028,z*.0028,3)+.12;
      const temp=this.fbm(x*.0028+500,z*.0028-250,2),hum=this.fbm(x*.0035-700,z*.0035+300,2);
      const hl=this.fbm(x*.013+31,z*.013-17,4);
      // v5: глубокие океаны — при сильном отрицательном cont дно уходит намного ниже SEA
      let h;
      if(cont>=-.06){
        h=SEA+2+cont*34;
        h+=hl*8;
      }else{
        // мелководье → шельф → глубокий желоб
        const depth=-(cont+.06); // 0..~0.4+
        const trench=this.fbm(x*.0045-900,z*.0045+550,3); // желоба
        const trenchK=smooth((trench-.18)/.35);
        // базовая глубина океана: от SEA-4 до SEA-28, желоба до SEA-42
        h=SEA-(4+depth*55+hl*6+trenchK*(10+depth*20));
        h=Math.max(8,h);
      }
      const m=this.fbm(x*.0055-90,z*.0055+44,3);
      let mm=smooth((m-.13)/.26)*smooth((cont+.15)*10);
      if(mm>0){
        const rr=1-Math.abs(this.fbm(x*.011+200,z*.011-130,4)),r2=rr*rr;
        h+=mm*(8+r2*50+hl*9);
        const st=Math.round(h/5)*5;h+=(st-h)*.28*mm;
      }
      h+=n.n2(x*.06,z*.06)*1.2;
      let river=false;
      if(cont>-.06&&mm<.5){
        const rv=Math.abs(this.fbm(x*.004+400,z*.004-300,2)),rf=1-rv/.05;
        if(rf>0){const k=Math.min(1,smooth(rf)*1.7*(1-mm*1.6));const tg=SEA-2-rf*3;if(h>tg){h+=(tg-h)*k;if(k>.6)river=true;}}
      }
      h=Math.floor(h);
      let b,surf=ID.GRASS,sub=ID.DIRT;
      if(mm>.3&&h>=SEA+16){
        b=BIOME.MOUNTAIN;sub=ID.STONE;
        const q=n.n2(x*.09,z*.09),snow=SEA+36-temp*40;
        if(h>=snow+4)surf=q<-.5?ID.STONE:ID.SNOWB;
        else if(h>=snow)surf=q>0?ID.SNOWB:ID.STONE;
        else if(h>=SEA+30||n.n2(x*.05+9,z*.05-9)>.35)surf=q>.3?ID.ANDESITE:q<-.3?ID.GRANITE:ID.STONE;
        else surf=ID.GRASS,sub=ID.DIRT;
      }
      else if(h<SEA){
        if(river||h>=SEA-2&&cont>-.06){b=BIOME.RIVER;surf=sub=h>=SEA-3?ID.SAND:ID.GRAVEL;}
        else{
          b=BIOME.OCEAN;
          // v5: глубокий океан — гравий/камень/глубинный сланец на дне
          if(h>=SEA-6){surf=sub=ID.SAND;}
          else if(h>=SEA-14){surf=sub=ID.GRAVEL;}
          else if(h>=SEA-22){surf=ID.GRAVEL;sub=ID.STONE;}
          else{surf=ID.GRAVEL;sub=ID.DEEPSLATE;}
        }
      }
      else if(cont>-.06&&hum>.14&&temp>-.15&&temp<.06&&h<=SEA+4){
        b=BIOME.SWAMP;h=n.n2(x*.05+9,z*.05)>.02?SEA-1:SEA+1;
      }
      else if(h<=SEA+1){b=BIOME.BEACH;surf=sub=ID.SAND;}
      else if(temp>.2){
        if(hum<-.06){
          b=BIOME.BADLANDS;surf=ID.REDSAND;sub=ID.TERRA_O;
          const bm=this.fbm(x*.01+60,z*.01+60,2);
          h=SEA+2+Math.floor((h-SEA-2+Math.max(0,bm-.02)*80)/4)*4;
        }
        // v5: саванна — жаркая, средняя влажность
        else if(hum>-.02&&hum<.14){b=BIOME.SAVANNA;surf=ID.GRASS;sub=ID.DIRT;}
        else{b=BIOME.DESERT;surf=sub=ID.SAND;}
      }
      else if(temp>.06&&hum>.16)b=BIOME.JUNGLE;
      else if(temp<-.22){
        // v5: ледяные пики — очень холодно + шум «пиков»
        const spikeN=this.fbm(x*.012+4400,z*.012-3100,2);
        if(hum<.05&&spikeN>.28){b=BIOME.ICE_SPIKES;surf=ID.SNOW;sub=ID.SNOWB;}
        else{b=hum>-.02?BIOME.TAIGA:BIOME.TUNDRA;surf=ID.SNOW;}
      }
      else if(hum>.1)b=n.n2(x*.004+99,z*.004)>0?BIOME.BIRCH:BIOME.FOREST;
      else b=BIOME.PLAINS;
      // v5: мангровые заросли — тёплые прибрежные низины
      if((b===BIOME.SWAMP||b===BIOME.JUNGLE||(b===BIOME.BEACH&&hum>.1))&&temp>.08&&hum>.12&&h<=SEA+3){
        const mg=this.fbm(x*.01+5100,z*.01-4200,2);
        // v5.1: больше воды в манграх
        if(mg>.12){b=BIOME.MANGROVE;h=mg>.55?SEA+1:(mg>.25?SEA:SEA-1);surf=ID.DIRT;sub=ID.DIRT;}
      }
      // v5: грибной остров и вишнёвая роща
      {
        const isl=this.fbm(x*.0035+2100,z*.0035-1800,3);
        const islDetail=this.fbm(x*.02+50,z*.02-90,2);
        if(cont<-.05&&isl>.52&&islDetail>.12){
          const ih=SEA+3+Math.floor((isl-.52)*48+islDetail*8);
          h=Math.max(h,ih);b=BIOME.MUSHROOM;surf=ID.MYCELIUM;sub=ID.DIRT;
        }else if(b===BIOME.FOREST||b===BIOME.PLAINS||b===BIOME.BIRCH){
          const ch=this.fbm(x*.008+3300,z*.008-2700,2);
          if(ch>.42&&temp>.0&&temp<.18&&hum>.05){b=BIOME.CHERRY;surf=ID.GRASS;sub=ID.DIRT;}
        }
      }
      h=Math.max(3,Math.min(H-4,h));
      const deepOcean=b===BIOME.OCEAN&&h<SEA-12;
      return {h:h,biome:b,surf:surf,sub:sub,temp:temp,hum:hum,cont:cont,deepOcean:deepOcean};
    }
  
    *genChunkSteps(cx,cz){
      if(this.dimension==='end')return this.genEndChunk(cx,cz);
      if(this.dimension==='aether')return this.genAetherChunk(cx,cz);
      if(this.dimension==='nether')return this.genNetherChunk(cx,cz);
      const d=new Uint16Array(CH),x0=cx*CS,z0=cz*CS,n3=this.n.n3,n2=this.n.n2,seed=this.seed;
      const cols=new Array(256),ruins=[];
      for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
        const x=x0+lx,z=z0+lz,col=this.column(x,z);cols[lx+lz*16]=col;
        const base=lx+lz*16,bi=col.biome,desert=bi===BIOME.DESERT,badl=bi===BIOME.BADLANDS,h=col.h;
        const ds=30+((hash2(x,z,seed+3)*6)|0);
        const above=h>SEA+1;
        /* регионы пещер и ущелий */
        const cb=n2(x*.008+150,z*.008-60);
        const lush=cb>.34,crys=cb<-.38;
        const pool=n2(x*.025+10,z*.025+70)>.12;
        const entr=above&&n2(x*.03+55,z*.03)>.62;
        let rav=false,ravF=0,ravD=0;
        if(above&&n2(x*.004+800,z*.004)>.12){const rn=Math.abs(n2(x*.012+300,z*.012+700));if(rn<.045){rav=true;ravD=rn;ravF=14+Math.floor((n2(x*.05,z*.05)+1)*3);}}
        for(let y=0;y<=h;y++){
          let b;
          if(y===0||(y===1&&hash2(x,z,seed+1)<.5))b=ID.BEDROCK;
          else if(y===h)b=col.surf;
          else if(badl&&y>=SEA-8)b=BAND[(y*3+((x>>5)&1))%9];
          else if(y>=h-3)b=col.sub;
          else if(desert&&y>=h-8)b=ID.SANDSTONE;
          else{
            b=y<ds?ID.DEEPSLATE:ID.STONE;
            const o1=n3(x*.2+7.1,y*.2+3.3,z*.2+9.9),o2=n3(x*.23-40,y*.23+20,z*.23+5);
            if(y<=84&&o1>.57)b=ID.COAL;
            else if(y<=68&&o2>.62)b=ID.IRON;
            else if(y<=48&&o2<-.66)b=ID.GOLD;
            else if(y>=26&&y<=80&&n3(x*.21-60,y*.21+11,z*.21+33)>.6)b=ID.COPPER;
            else if(y<=36&&o1<-.7)b=ID.DIAMOND;
            else{
              const o3=n3(x*.07+13,y*.07,z*.07-8);
              if(o3>.52)b=y<ds?ID.DEEPSLATE:ID.GRANITE;else if(o3<-.52)b=y<ds?ID.DEEPSLATE:ID.ANDESITE;
              else{const o4=n3(x*.1,y*.1,z*.1+77);if(o4>.6)b=ID.GRAVEL;else if(y>8&&o4<-.62)b=ID.DIRT;}
            }
          }
          if(y>2&&(y<h-2||(entr&&y<=h)||(rav&&y>=ravF))){
            let carve=false;
            if(rav&&y>=ravF&&y<=h){const t=(y-ravF)/Math.max(1,h-ravF);if(ravD<.014+.032*Math.min(1,t*1.3))carve=true;}
            if(!carve&&y<h-2||!carve&&entr){
              // v6.1: больше и крупнее пещеры, глубже карст
              const a=n3(x*.042,y*.065,z*.042);
              if(Math.abs(a)<.095&&Math.abs(n3(x*.042+100,y*.065+50,z*.042+100))<.095)carve=true;
              else if(y<h-5&&n3(x*.02+20,y*.03,z*.02-20)>.42)carve=true;
              else if((y<h-3||entr)&&Math.abs(n3(x*.028-70,y*.045+8,z*.028+30))<.06&&Math.abs(n3(x*.028+11,y*.045-40,z*.028-90))<.065)carve=true;
              else if(y<h-10&&Math.abs(n3(x*.015+200,y*.025,z*.015-150))<.04)carve=true; // крупные камеры
            }
            if(carve&&b!==ID.BEDROCK)b=y<=22?ID.LAVA:(y<=32&&pool&&y<h-4?ID.WATER:ID.AIR);
          }
          d[base+y*256]=b;
        }
        for(let y=h+1;y<=SEA;y++)d[base+y*256]=ID.WATER;
        // v6: лёд только как прибрежная кромка крупных холодных океанов.
        // Реки, болота и обычные озёра не замерзают целиком.
        if(col.temp<-.22&&h<SEA){
          const biIce=col.biome;
          if(biIce===BIOME.OCEAN&&!col.deepOcean){
            const depth=SEA-h;
            if(depth>=1&&depth<=6){
              if(hash2(x,z,seed+44)<(.55+.35*(1-depth/6)))d[base+SEA*256]=ID.ICE;
            }
          }
        }
        // v5: декор дна океана — водоросли (высокая трава), редкие кристаллы, валуны
        if(bi===BIOME.OCEAN&&h<SEA-2){
          const od=hash2(x,z,seed+77);
          if(od<.12&&h+1<=SEA&&d[base+(h+1)*256]===ID.WATER){
            d[base+(h+1)*256]=ID.TALL;
            if(od<.05&&h+2<=SEA)d[base+(h+2)*256]=ID.TALL;
          }else if(col.deepOcean&&od>.97&&h+1<SEA){
            d[base+(h+1)*256]=ID.CRYSTAL;
          }else if(od>.94&&od<.97){
            // валун
            d[base+h*256]=od>.955?ID.STONE:ID.COBBLE;
          }
          // глубоководные «гряды» из глубинного сланца
          if(col.deepOcean&&hash2(x+3,z-5,seed+78)>.88&&h>6){
            for(let dy=0;dy<2+((od*3)|0)&&h-dy>3;dy++)d[base+(h-dy)*256]=ID.DEEPSLATE;
          }
        }
        /* украшение пещер */
        for(let y=24;y<h-2;y++){
          const i=base+y*256;if(d[i]!==ID.AIR)continue;
          const bel=d[i-256],abv=d[i+256],r=hash2(x*7+y,z*3-y,seed+41);
          const solidB=bel&&bel!==ID.AIR&&bel!==ID.WATER&&bel!==ID.LAVA&&SOLID[bel],solidA=abv&&abv!==ID.AIR&&abv!==ID.WATER&&abv!==ID.LAVA&&SOLID[abv];
          if(lush){
            if(solidB){d[i-256]=ID.GRASS;if(r<.3)d[i]=ID.TALL;else if(r<.4)d[i]=ID.FERN;else if(r<.44)d[i]=ID.MUSHR;else if(r<.46)d[i]=ID.ORCHID;}
            else if(solidA){d[i+256]=(r<.5?ID.MOSSC:d[i+256]);if(r<.14){d[i]=ID.JLEAVES;if(r<.07&&d[i-256]===ID.AIR)d[i-256]=ID.JLEAVES;}else if(r<.17)d[i]=ID.CRYSTAL;}
          }else if(crys){
            if(solidB&&r<.12)d[i-256]=ID.CRYSTAL;else if(solidA&&r<.12)d[i+256]=ID.CRYSTAL;
            else if(solidB&&r<.2){d[i]=ID.CRYSTAL;}
          }else{
            if(solidA&&r<.07){d[i]=ID.STONE;if(r<.03&&d[i-256]===ID.AIR)d[i-256]=ID.STONE;}
            else if(solidB&&r>.94){d[i]=ID.STONE;if(r>.98&&d[i+256]===ID.AIR)d[i+256]=ID.STONE;}
            else if(solidB&&r>.88&&r<.9)d[i]=ID.MUSHR;
          }
        }
        const pl=PLANTS[bi];
        if(pl&&col.surf===ID.GRASS&&h>=SEA&&h<H-2&&d[base+(h+1)*256]===ID.AIR){
          const r=hash2(x,z,seed+5);let t=0;
          const ff=(bi===BIOME.PLAINS||bi===BIOME.FOREST||bi===BIOME.BIRCH)&&n2(x*.035+300,z*.035-80)>.5;
          if(ff&&r<.4){const q=hash2(x,z,seed+6);t=q<.3?ID.TULIP:q<.55?ID.FLOWR:q<.8?ID.FLOWY:ID.ORCHID;}
          else{
            let a=pl[0];
            if(r<a)t=ID.TALL;else if(r<(a+=pl[1]))t=ID.FLOWR;else if(r<(a+=pl[2]))t=ID.FLOWY;else if(r<(a+=pl[3]))t=ID.FERN;else if(r<(a+=pl[4]))t=ID.MUSHR;
            else if(bi===BIOME.SWAMP&&r<a+.02)t=ID.ORCHID;
          }
          if(t)d[base+(h+1)*256]=t;
        }
        yield null;
      }
      const put=(x,y,z,b,soft)=>{
        const lx=x-x0,lz=z-z0;if(lx<0||lx>=CS||lz<0||lz>=CS||y<0||y>=H)return;
        const i=lx+lz*16+y*256,o=d[i];
        if(o===ID.AIR||o===ID.TALL||o===ID.FLOWR||o===ID.FLOWY||o===ID.FERN||o===ID.MUSHR||o===ID.TULIP||o===ID.ORCHID||(!soft&&(o===ID.LEAVES||o===ID.SLEAVES||o===ID.BLEAVES||o===ID.JLEAVES)))d[i]=b;
      };
      const setv=(x,y,z,b)=>{
        const lx=x-x0,lz=z-z0;if(lx<0||lx>=CS||lz<0||lz>=CS||y<0||y>=H)return;
        d[lx+lz*16+y*256]=b;
      };
      for(let tz=z0-3;tz<z0+CS+3;tz++)for(let tx=x0-3;tx<x0+CS+3;tx++){
        const r0=hash2(tx,tz,seed+11),rb=hash2(tx,tz,seed+37);
        if(r0>.075&&rb>.003)continue;
        const inside=tx>=x0&&tx<x0+CS&&tz>=z0&&tz<z0+CS;
        const col=inside?cols[(tx-x0)+(tz-z0)*16]:this.column(tx,tz);
        const bs=col.h,bb=col.biome;
        if(rb<.003&&(bb===BIOME.TAIGA||bb===BIOME.TUNDRA||bb===BIOME.FOREST||bb===BIOME.MOUNTAIN||bb===BIOME.PLAINS)&&bs>SEA+1){
          const rad=rb<.0012?2:1,mat=hash2(tx,tz,seed+38)<.6?ID.MOSSC:ID.COBBLE;
          for(let dz=-rad;dz<=rad;dz++)for(let dy=0;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){
            if(dx*dx+dz*dz+dy*dy*1.6>rad*rad+.6)continue;
            put(tx+dx,bs+dy,tz+dz,mat,true);
          }
          continue;
        }
        const cfg=TREE[bb];if(!cfg||r0>=cfg.p||col.h<=SEA+(bb===BIOME.SWAMP?-1:1)||col.h>H-18)continue;
        const rr=hash2(tx,tz,seed+23);
        const treeLog=Number.isInteger(cfg.logId)?cfg.logId:((cfg.kind==='birch'||cfg.kind==='cherry')?ID.BLOG:(cfg.kind==='jungle'?ID.JLOG:ID.LOG));
        const treeLeaves=Number.isInteger(cfg.leavesId)?cfg.leavesId:((cfg.kind==='birch'||cfg.kind==='cherry')?ID.BLEAVES:(cfg.kind==='jungle'?ID.JLEAVES:ID.LEAVES));
        if(cfg.kind==='cactus'){
          if(col.surf!==ID.SAND&&col.surf!==ID.REDSAND)continue;
          const ch=1+Math.floor(rr*3);for(let dy=1;dy<=ch;dy++)put(tx,bs+dy,tz,ID.CACTUS,false);continue;
        }
        if(cfg.kind==='spruce'){
          if(col.surf!==ID.SNOW&&col.surf!==ID.GRASS)continue;
          const th=6+Math.floor(rr*4);
          for(let dy=2;dy<=th+1;dy++){
            let r=Math.min(3,Math.ceil((th+1-dy)/2.2));
            if((th-dy)%2===1&&r>1)r--;
            for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
              if(dx*dx+dz*dz>r*r+1)continue;
              put(tx+dx,bs+dy,tz+dz,ID.SLEAVES,true);
            }
          }
          for(let dy=1;dy<=th;dy++)put(tx,bs+dy,tz,ID.SLOG,false);
          continue;
        }
        if(col.surf!==ID.GRASS)continue;
        if(cfg.kind==='bamboo'){
          const th=9+Math.floor(rr*8);
          for(let dy=1;dy<=th;dy++)put(tx,bs+dy,tz,treeLog,false);
          for(let dy=3;dy<th;dy+=2){
            const dir=hash2(tx+dy,tz-dy,seed+24)>.5?1:-1;
            put(tx+dir,bs+dy,tz,treeLog,false);
            for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(Math.abs(dx)+Math.abs(dz)<=2&&hash2(tx+dx+dy,tz+dz,seed+25)>.18)put(tx+dir+dx,bs+dy+1,tz+dz,treeLeaves,true);
          }
          for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(hash2(tx+dx,tz+dz,seed+26)>.22)put(tx+dx,bs+th,tz+dz,treeLeaves,true);
          continue;
        }
        if(cfg.kind==='darkOak'){
          const th=7+Math.floor(rr*4);
          for(let dy=1;dy<=th;dy++)for(let ox=0;ox<=1;ox++)for(let oz=0;oz<=1;oz++)put(tx+ox,bs+dy,tz+oz,treeLog,false);
          for(let dy=th-2;dy<=th+2;dy++){
            const rad=dy>=th+1?2:3;
            for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++)if(dx*dx+dz*dz<=rad*rad+1&&hash2(tx+dx,tz+dz,dy+seed)>.08)put(tx+dx,bs+dy,tz+dz,treeLeaves,true);
          }
          continue;
        }
        if(cfg.kind==='jungle'){
          const th=8+Math.floor(rr*9);
          for(let dy=th-3;dy<=th+2;dy++){
            const r=dy>=th+1?1:dy>=th-1?3:2;
            for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
              if(dx*dx+dz*dz>r*r+1)continue;
              if(hash2(tx+dx*3,tz+dz*5,dy+seed)<.12)continue;
              put(tx+dx,bs+dy,tz+dz,treeLeaves,true);
            }
          }
          for(let dy=1;dy<=th+1;dy++)put(tx,bs+dy,tz,treeLog,false);
          if(rr>.5){/* ветви */
            const sx=rr>.75?1:-1;
            for(let k=1;k<=2;k++)put(tx+sx*k,bs+th-3+k,tz,treeLog,false);
            for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)put(tx+sx*3+dx,bs+th,tz+dz,treeLeaves,true);
          }
          continue;
        }
        // v5: гигантские грибы
        if(cfg.kind==='huge_mushroom'){
          if(col.surf!==ID.MYCELIUM&&col.surf!==ID.GRASS)continue;
          const th=5+Math.floor(rr*5),rad=2+Math.floor(rr*2);
          for(let dy=1;dy<=th;dy++)put(tx,bs+dy,tz,ID.MUSHR,false);
          for(let dz=-rad;dz<=rad;dz++)for(let dx=-rad;dx<=rad;dx++){
            if(dx*dx+dz*dz>rad*rad+0.5)continue;
            put(tx+dx,bs+th+1,tz+dz,ID.MUSHR,true);
            if(Math.abs(dx)===rad||Math.abs(dz)===rad)put(tx+dx,bs+th,tz+dz,ID.MUSHR,true);
          }
          if(rr>.6)put(tx,bs+th+2,tz,ID.SHROOMLIGHT,true);
          continue;
        }
        // v5: вишня — берёзовый ствол + розоватая крона (BLEAVES)
        if(cfg.kind==='cherry'){
          if(col.surf!==ID.GRASS)continue;
          const th=4+Math.floor(rr*3);
          for(let dy=th-2;dy<=th+1;dy++){
            const r=dy>=th?1:2;
            for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
              if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&hash2(tx+dx,tz+dz,dy+seed)<.45)continue;
              if(dy===th+1&&Math.abs(dx)+Math.abs(dz)>1)continue;
              put(tx+dx,bs+dy,tz+dz,treeLeaves,true);
            }
          }
          for(let dy=1;dy<=th;dy++)put(tx,bs+dy,tz,treeLog,false);
          continue;
        }
        // v5: акация (саванна) — изогнутый ствол, плоская крона
        if(cfg.kind==='acacia'){
          if(col.surf!==ID.GRASS)continue;
          const th=4+Math.floor(rr*3),lean=rr>.5?1:-1;
          for(let dy=1;dy<=th;dy++){
            const ox=dy>th-2?lean:0;
            put(tx+ox,bs+dy,tz,treeLog,false);
          }
          const cx=tx+lean,cy=bs+th;
          for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
            if(Math.abs(dx)+Math.abs(dz)>4)continue;
            if(hash2(cx+dx,tz+dz,seed+31)<.15)continue;
            put(cx+dx,cy,tz+dz,treeLeaves,true);
            if(Math.abs(dx)+Math.abs(dz)<=2)put(cx+dx,cy+1,tz+dz,treeLeaves,true);
          }
          continue;
        }
        // v5: мангровое дерево — корни в воде, крона
        if(cfg.kind==='mangrove'){
          const th=5+Math.floor(rr*4);
          // опорные корни
          for(const [rx,rz] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1]]){
            if(hash2(tx+rx,tz+rz,seed+40)<.35)continue;
            for(let dy=0;dy<=2;dy++)put(tx+rx,bs-1+dy,tz+rz,treeLog,false);
          }
          for(let dy=1;dy<=th;dy++)put(tx,bs+dy,tz,treeLog,false);
          for(let dy=th-1;dy<=th+2;dy++){
            const r=dy>=th+1?1:2;
            for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
              if(dx*dx+dz*dz>r*r+1)continue;
              put(tx+dx,bs+dy,tz+dz,treeLeaves,true);
            }
          }
          continue;
        }
        const birch=cfg.kind==='birch',th=(birch?5:4)+Math.floor(rr*3),lv=treeLeaves,lg=treeLog;
        for(let dy=th-2;dy<=th+1;dy++){
          const r=dy>=th?1:2;
          for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
            if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2&&hash2(tx+dx,tz+dz,dy+seed)<.5)continue;
            if(dy===th+1&&Math.abs(dx)+Math.abs(dz)>1)continue;
            put(tx+dx,bs+dy,tz+dz,lv,true);
          }
        }
        for(let dy=1;dy<=th;dy++)put(tx,bs+dy,tz,lg,false);
      }
      // v5: ледяные пики — высокие колонны льда
      for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
        const col=cols[lx+lz*16];if(!col||col.biome!==BIOME.ICE_SPIKES)continue;
        const x=x0+lx,z=z0+lz;
        const sp=hash2(x,z,seed+880);
        if(sp<.92)continue; // ~8% клеток
        const hgt=8+Math.floor(hash2(x,z,seed+881)*18);
        const taper=hash2(x,z,seed+882)>.55;
        for(let dy=1;dy<=hgt;dy++){
          const y=col.h+dy;if(y>=H-2)break;
          // толстая база, сужение кверху
          let r=1;
          if(dy<3)r=2;
          else if(taper&&dy>hgt*0.55)r=0;
          if(r===0){put(x,y,z,ID.ICE,false);continue;}
          for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){
            if(r===2&&Math.abs(dx)===2&&Math.abs(dz)===2)continue;
            put(x+dx,y,z+dz,ID.ICE,false);
          }
        }
        // шапка снега
        put(x,col.h+hgt+1,z,ID.SNOWB,true);
      }
      /* руины с сундуками: ячейки 56x56, реже (v6) */
      const RC=192; // наземные руины встречаются редко: большая ячейка
      for(let rz=Math.floor((z0-8)/RC);rz<=Math.floor((z0+CS+8)/RC);rz++)for(let rx=Math.floor((x0-8)/RC);rx<=Math.floor((x0+CS+8)/RC);rx++){
        if(hash2(rx,rz,seed+91)<.94)continue; // 6% ячеек содержат руины
        const px=rx*RC+8+Math.floor(hash2(rx,rz,seed+92)*(RC-16)),pz=rz*RC+8+Math.floor(hash2(rx,rz,seed+93)*(RC-16));
        if(px+5<x0||px-5>=x0+CS||pz+5<z0||pz-5>=z0+CS)continue;
        const cc=this.column(px,pz);
        if(cc.h<=SEA+1||cc.biome===BIOME.MOUNTAIN||cc.biome===BIOME.SWAMP||cc.h>H-12)continue;
        /* ровная ли площадка */
        let ok=true;for(const o of [[-4,-4],[4,-4],[-4,4],[4,4]]){if(Math.abs(this.column(px+o[0],pz+o[1]).h-cc.h)>3){ok=false;break;}}
        if(!ok)continue;
        const fy=cc.h,rs=hash2(rx,rz,seed+94),kind=rs<.5?0:1;
        for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
          const ax=Math.abs(dx),az=Math.abs(dz),wall=ax===3||az===3,wx=px+dx,wz=pz+dz;
          for(let dy=-3;dy<=-1;dy++){const lx=wx-x0,lz=wz-z0;if(lx>=0&&lx<CS&&lz>=0&&lz<CS){const i=lx+lz*16+(fy+dy)*256,o=d[i];if(o===ID.AIR||o===ID.WATER)d[i]=ID.COBBLE;}}
          const hr=hash2(wx,wz,seed+95);
          setv(wx,fy,wz,hr<.4?ID.MOSSC:hr<.7?ID.COBBLE:ID.STONEBR);
          for(let dy=1;dy<=5;dy++)setv(wx,fy+dy,wz,ID.AIR);
          if(wall&&!(ax===3&&az===3&&false)){
            const door=(dx===0&&dz===3)||(kind&&dz===0&&dx===-3);
            const wh=door?0:(1+((hash2(wx,wz,seed+96)*4)|0));
            for(let dy=1;dy<=wh;dy++){const q=hash2(wx+dy*9,wz,seed+97);setv(wx,fy+dy,wz,q<.45?ID.MOSSC:q<.8?ID.STONEBR:ID.COBBLE);}
            if(ax===3&&az===3)for(let dy=1;dy<=4;dy++)setv(wx,fy+dy,wz,ID.STONEBR);
          }
        }
        setv(px,fy+1,pz,ID.CHEST);
        setv(px-2,fy+1,pz-2,ID.TORCH);
        ruins.push([px,fy+1,pz,hash2(rx,rz,seed+98)]);
      }
      // v5: подводные руины в глубоком океане (реже наземных)
      const ORC=256; // подводные руины встречаются очень редко
      for(let rz=Math.floor((z0-12)/ORC);rz<=Math.floor((z0+CS+12)/ORC);rz++)for(let rx=Math.floor((x0-12)/ORC);rx<=Math.floor((x0+CS+12)/ORC);rx++){
        // v6: океанские руины реже
        if(hash2(rx,rz,seed+1201)<.95)continue; // 5% ячеек содержат подводные руины
        const px=rx*ORC+10+Math.floor(hash2(rx,rz,seed+1202)*(ORC-20));
        const pz=rz*ORC+10+Math.floor(hash2(rx,rz,seed+1203)*(ORC-20));
        if(px+4<x0||px-4>=x0+CS||pz+4<z0||pz-4>=z0+CS)continue;
        const cc=this.column(px,pz);
        if(!cc.deepOcean||cc.h>=SEA-10||cc.h<=8)continue;
        const fy=cc.h;
        for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
          const ax=Math.abs(dx),az=Math.abs(dz),wall=ax===3||az===3;
          const wx=px+dx,wz=pz+dz;
          setv(wx,fy,wz,hash2(wx,wz,seed+1204)<.5?ID.MOSSC:ID.STONEBR);
          for(let dy=1;dy<=3;dy++){
            if(wall&&!(dx===0&&dz===3))setv(wx,fy+dy,wz,hash2(wx+dy,wz,seed+1205)<.4?ID.MOSSC:ID.COBBLE);
            else if(dy===1&&dx===0&&dz===0){setv(wx,fy+dy,wz,ID.CHEST);ruins.push([wx,fy+dy,wz,hash2(rx,rz,seed+1206)]);}
            else if(world.get?0:0){}
            else{const lx=wx-x0,lz=wz-z0;if(lx>=0&&lx<CS&&lz>=0&&lz<CS){const i=lx+lz*16+(fy+dy)*256;if(d[i]===ID.WATER||d[i]===ID.AIR){/* keep water */}}}
          }
        }
        // колонны по углам
        for(const [dx,dz] of [[-3,-3],[3,-3],[-3,3],[3,3]]){
          for(let dy=1;dy<=4;dy++)setv(px+dx,fy+dy,pz+dz,ID.STONEBR);
        }
      }
      // v5 D: храм пустыни, корабль, аванпост
      this.genDesertTemple(d,cols,cx,cz,x0,z0,seed);
      this.genShipwreck(d,cols,cx,cz,x0,z0,seed);
      this.genOutpost(d,cols,cx,cz,x0,z0,seed);
      this.paintStructures(d,cols,cx,cz);
      const ent=this.mods.get(K(cx,cz));
      if(ent)for(const kv of ent.m)d[kv[0]]=kv[1];
      // Final vegetation support pass: structures, roads and cross-chunk features
      // may replace the soil after the initial biome decoration pass. Never leave
      // ground plants suspended in air or embedded in liquids.
      const groundPlant = b => {
        if(!b || !defs[b] || !defs[b].cross) return false;
        const n=defs[b].name||'';
        return b===ID.TALL||b===ID.FLOWR||b===ID.FLOWY||b===ID.FERN||b===ID.MUSHR||b===ID.TULIP||b===ID.ORCHID ||
          /трава|цвет|папорот|азалия|куст|лишайник|гриб|хорус/i.test(n);
      };
      for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
        for(let y=1;y<H;y++){
          const i=lx+lz*16+y*256,b=d[i];
          if(!groundPlant(b))continue;
          const below=d[i-256];
          // Aquatic plants are deliberately handled separately; ground flora must
          // stand on a solid, non-liquid support block.
          const aquatic=/морск|водорос|ламинар/i.test(defs[b].name||'');
          const supported=aquatic ? (SOLID[below]||below===ID.WATER) : (SOLID[below]&&!LIQ[below]) || (b===ID.TALL&&below===ID.TALL);
          if(!supported)d[i]=ID.AIR;
        }
        yield null;
      }
      if(ruins.length){
        for(const r of ruins){
          const lx=r[0]-x0,lz=r[2]-z0;
          if(lx<0||lx>=CS||lz<0||lz>=CS||d[lx+lz*16+r[1]*256]!==ID.CHEST)continue;
          const k=r[0]+','+r[1]+','+r[2];
          if(this.tiles.has(k))continue;
          const slots=new Array(27).fill(null);let si=0,s=r[3]*4294967;
          const rnd=()=>{s=(Math.imul((s|0)+1,1664525)+1013904223)>>>0;return s/4294967296;};
          for(const L of (r[4]||LOOT))if(rnd()<L[2]&&si<27){slots[(rnd()*27)|0]={id:L[0],n:1+((rnd()*L[1])|0),d:0};}
          this.tiles.set(k,{chest:true,slots:slots});
        }
      }
      const top=new Int16Array(256).fill(-1),lights=[];
      for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
        const base=lx+lz*16;
        for(let y=H-1;y>=0;y--)if(OPAQUE[d[base+y*256]]&&d[base+y*256]!==ID.LAVA){top[base]=y;break;}
        yield null;
      }
      for(let i=0;i<CH;i++){
        const lr=defs[d[i]].lr;if(lr)lights.push([x0+(i&15),i>>8,z0+((i>>4)&15),lr]);
        if((i&4095)===4095)yield null;
      }
      const c={cx:cx,cz:cz,d:d,top:top,lights:lights,mesh:null,wmesh:null,meshed:false};
      this.chunks.set(K(cx,cz),c);
      return c;
    }
    genNetherChunk(cx,cz){
      const d=new Uint16Array(CH),x0=cx*CS,z0=cz*CS,cols=new Array(256),seed=this.seed;
      const put=(x,y,z,b)=>{if(y<0||y>=H)return;if((x>>4)!==cx||(z>>4)!==cz)return;d[(x&15)+(z&15)*16+y*256]=b;};
      // Под каждым полом структуры строится непрерывная опора до поверхности.
      // Если склон выше выбранной отметки, площадка аккуратно прорезает грунт.
      const groundFloor=(x,z,y,mat)=>{
        if((x>>4)!==cx||(z>>4)!==cz||y<1)return;
        const ground=this.column(x,z).h;
        // Высокие участки срезаются до уровня пола, низкие получают опору
        // от поверхности до основания. Никаких ограниченных по высоте пилонов.
        if(ground<y-1){for(let gy=ground+1;gy<y;gy++)put(x,gy,z,mat);}
        else if(ground>=y){for(let gy=y+1;gy<=ground;gy++)put(x,gy,z,ID.AIR);}
      };
      const putDoor=(x,y,z,face)=>{put(x,y,z,ID.DOORL+(face&3)*2);put(x,y+1,z,ID.DOORH+(face&3)*2);};
      for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
        const x=x0+lx,z=z0+lz,col=this.column(x,z),base=lx+lz*16;cols[base]=col;
        for(let y=0;y<=col.h;y++){
          let b=y<4?ID.BEDROCK:(y===col.h?col.surf:col.sub);
          if(y>5&&y<col.h-2){
            const cave=this.n.n3(x*.035+71,y*.045-12,z*.035+93),tube=this.n.n3(x*.018-200,y*.06+50,z*.018+300);
            // v5: лавовые карманы, больше кварца, слои биома
            const magmaPocket=this.n.n3(x*.06+11,y*.08-40,z*.06-22);
            if(Math.abs(cave)<.1||tube>.56)b=y<=38?ID.LAVA:ID.AIR;
            else if(y<44&&magmaPocket>.6&&Math.abs(cave)<.2)b=ID.LAVA;
            else if(y<58&&hash2(x+y*13,z-y*7,seed+905)>.986)b=ID.QUARTZ_ORE;
            else if(col.biome===17&&hash2(x+y,z-y,seed+906)>.982)b=ID.BLACKSTONE;
            else if(col.biome===16&&y>col.h-7&&hash2(x-y,z+y,seed+907)>.96)b=ID.SOUL_SAND;
            else if(col.biome===14&&y>col.h-5&&hash2(x+y*2,z,seed+909)>.97)b=ID.NETHERRACK;
          }
          d[base+y*256]=b;
        }
        // Озёра и русла лавы на поверхности: дно остаётся твёрдым, над ним
        // появляется несколько уровней лавы; берега из базальта и чернита уже
        // заложены в column(), поэтому переход получается рельефным.
        if(col.lavaLake){
          for(let y=col.h+1;y<=col.lavaLevel&&y<103;y++)d[base+y*256]=ID.LAVA;
        }
        // Декор биомов: базальтовые иглы, обломки чернита, грибные рощи и
        // светящиеся наросты. Все элементы детерминированы seed + координатой.
        const deco=hash2(x,z,seed+921),deco2=hash2(x,z,seed+922);
        if(col.biome===17&&deco>.965){
          const spike=3+Math.floor(deco2*8),mat=deco2>.55?ID.BASALT:ID.BLACKSTONE;
          for(let sy=1;sy<=spike;sy++)if(col.h+sy<102&&d[base+(col.h+sy)*256]===ID.AIR)d[base+(col.h+sy)*256]=mat;
          if(deco2>.82&&col.h+spike+1<102)d[base+(col.h+spike+1)*256]=ID.GLOWSTONE;
        }else if(col.biome===16&&deco>.972){
          // Низкие рёбра из чернита напоминают окаменевшие кости в долине душ.
          const len=2+Math.floor(deco2*4),dir=deco2>.5?1:-1;
          for(let k=0;k<len;k++){const xx=x+(dir===1?k:0),zz=z+(dir===-1?k:0);put(xx,col.h+1,zz,ID.BLACKSTONE);}
        }else if((col.biome===14||col.biome===15)&&deco>.975&&col.h+7<102){
          const stem=col.biome===14?ID.NETHERRACK:ID.BASALT;
          for(let sy=1;sy<=3+Math.floor(deco2*3);sy++)put(x,col.h+sy,z,stem);
          put(x,col.h+4+Math.floor(deco2*3),z,col.biome===14?ID.MUSHR:ID.FERN);
          if(deco2>.7)put(x,col.h+2,z,ID.SHROOMLIGHT);
        }else if(deco>.992&&col.h+1<102){
          put(x,col.h+1,z,ID.GLOWSTONE);
        }
        // v5: свисающие гроздья светокамня с потолка (ниже)
        // Потолок Нижнего мира с редкими полостями и сталактитами.
        for(let y=103;y<H;y++){
          const roof=this.n.n3(x*.026,y*.055+700,z*.026);
          d[base+y*256]=y===H-1?ID.BEDROCK:(roof>.2?ID.NETHERRACK:(roof<-.35?ID.AIR:ID.NETHERRACK));
        }
        const glow=hash2(x,z,seed+919);
        if(glow>.988&&d[base+103*256]===ID.NETHERRACK){
          put(x,102,z,ID.GLOWSTONE);
          if(glow>.994){put(x,101,z,ID.GLOWSTONE);if(glow>.997)put(x,100,z,ID.GLOWSTONE);}
          if(glow>.996){put(x+1,102,z,ID.GLOWSTONE);put(x,102,z+1,ID.GLOWSTONE);}
        }
        // v5: обсидиановые «шрамы» у лавовых озёр
        if(col.lavaLake&&col.lavaBasin>.35&&col.lavaBasin<.55&&hash2(x,z,seed+930)>.9){
          put(x,col.h,z,ID.OBSIDIAN);
          if(hash2(x,z,seed+931)>.7)put(x,col.h+1,z,ID.OBSIDIAN);
        }
        if(col.biome===14||col.biome===15){
          const r=hash2(x,z,seed+920);if(r>.987&&col.h+3<H-8){put(x,col.h+1,z,col.biome===14?ID.MUSHR:ID.FERN);if(r>.996){put(x,col.h+2,z,ID.SHROOMLIGHT);put(x+1,col.h+1,z,ID.MUSHR);}}
        }
      }
      const chests=[];
      // Крепости Нижнего мира: мосты, башни и небольшие сокровищницы.
      for(let rz=(z0/288|0)-1;rz<=(z0/288|0)+1;rz++)for(let rx=(x0/288|0)-1;rx<=(x0/288|0)+1;rx++){
        // v10: редкие крепости с большим расстоянием между центрами
        if(hash2(rx,rz,seed+1700)<.94)continue; // 6% ячеек 288×288
        const fx=rx*288+50+Math.floor(hash2(rx,rz,seed+1701)*188),fz=rz*288+50+Math.floor(hash2(rx,rz,seed+1702)*188),axis=hash2(rx,rz,seed+1703)<.5?0:1;
        // v6.1: крепость на земле (без парящих колонн)
        let y=this.column(fx,fz).h+1;y=Math.max(40,Math.min(90,y));
        for(let k=-25;k<=25;k++)for(let w=-2;w<=2;w++){
          const x=fx+(axis===0?k:w),z=fz+(axis===0?w:k);put(x,y,z,ID.NETHER_BRICK);groundFloor(x,z,y,ID.BLACKSTONE,9);
          if(Math.abs(w)===2){put(x,y+1,z,ID.NETHER_BRICK);put(x,y+2,z,ID.NETHER_BRICK);}
        }
        for(const end of [-22,22])for(let xx=-3;xx<=3;xx++)for(let zz=-3;zz<=3;zz++)for(let yy=1;yy<=10;yy++){
          const x=fx+(axis===0?end+xx:zz),z=fz+(axis===0?zz:end+xx);if(Math.abs(xx)===3||Math.abs(zz)===3||yy===10)put(x,y+yy,z,ID.NETHER_BRICK);
        }
        // Подложка под мост по рельефу (без высоких пилонов)
        // Башни на концах моста: массивный низ, бойницы и зубчатые парапеты.
        for(const end of [-22,22]){
          const tx=fx+(axis===0?end:0),tz=fz+(axis===0?0:end);
          for(let xx=-3;xx<=3;xx++)for(let zz=-3;zz<=3;zz++){
            const edge=Math.abs(xx)===3||Math.abs(zz)===3;
            groundFloor(tx+xx,tz+zz,y,ID.BLACKSTONE);
            for(let yy=0;yy<=9;yy++){
              const window=(yy===4||yy===5)&&edge&&((Math.abs(xx)===3&&zz===0)||(Math.abs(zz)===3&&xx===0));
              if(edge&&!window)put(tx+xx,y+yy,tz+zz,ID.NETHER_BRICK);
              else if(yy===0){put(tx+xx,y,tz+zz,ID.NETHER_BRICK);groundFloor(tx+xx,tz+zz,y,ID.BLACKSTONE,9);}
              if(yy===9&&edge&&((xx+zz)&1)===0)put(tx+xx,y+yy+1,tz+zz,ID.NETHER_BRICK);
            }
          }
          put(tx,y+1,tz,ID.TORCH);
        }
        // Боковой караульный зал соединён с мостом коротким переходом.
        const kx=fx+(axis===0?0:13),kz=fz+(axis===0?13:0);
        for(let xx=-6;xx<=6;xx++)for(let zz=-5;zz<=5;zz++){
          const edge=Math.abs(xx)===6||Math.abs(zz)===5;
          put(kx+xx,y,kz+zz,ID.NETHER_BRICK);groundFloor(kx+xx,kz+zz,y,ID.BLACKSTONE,9);
          if(edge)for(let yy=1;yy<=7;yy++){
            const gate=(Math.abs(xx)===6&&zz===0&&yy<=3),slit=(yy===4&&((xx===-6||xx===6)&&Math.abs(zz)===2));
            if(!gate&&!slit)put(kx+xx,y+yy,kz+zz,ID.NETHER_BRICK);
          }
          if(!edge&&xx%3===0&&zz%3===0)put(kx+xx,y+1,kz+zz,ID.NETHER_BRICK);
        }
        for(let xx=-6;xx<=6;xx++)for(let zz=-5;zz<=5;zz++)if(Math.abs(xx)===6||Math.abs(zz)===5){if((xx+zz)%2===0)put(kx+xx,y+8,kz+zz,ID.NETHER_BRICK);}
        // Два закрываемых входа вместо пустых проёмов караульного зала.
        putDoor(kx-6,y+1,kz,0);putDoor(kx+6,y+1,kz,2);
        const cx0=kx,cz0=kz;put(cx0,y+1,cz0,ID.CHEST);chests.push([cx0,y+1,cz0,'fort']);
        // v6: арена Стража — расширенная площадка рядом с караульным залом
        const ax=kx+(axis===0?0:16),az=kz+(axis===0?16:0);
        for(let xx=-8;xx<=8;xx++)for(let zz=-8;zz<=8;zz++){
          const edge=Math.abs(xx)===8||Math.abs(zz)===8;
          put(ax+xx,y,az+zz,ID.NETHER_BRICK);groundFloor(ax+xx,az+zz,y,ID.BLACKSTONE,9);
          if(edge){
            for(let yy=1;yy<=5;yy++){
              const gate=(Math.abs(xx)===8&&zz===0&&yy<=3)||(Math.abs(zz)===8&&xx===0&&yy<=3);
              if(!gate)put(ax+xx,y+yy,az+zz,ID.NETHER_BRICK);
            }
            if((xx+zz)&1)put(ax+xx,y+6,az+zz,ID.NETHER_BRICK);
          }else{
            for(let yy=1;yy<=4;yy++)put(ax+xx,y+yy,az+zz,ID.AIR);
          }
        }
        // Двери на двух противоположных входах арены.
        putDoor(ax-8,y+1,az,0);putDoor(ax+8,y+1,az,2);
        // углы арены + факелы
        for(const sx of [-7,7])for(const sz of [-7,7]){put(ax+sx,y+1,az+sz,ID.NETHER_BRICK);put(ax+sx,y+2,az+sz,ID.TORCH);}
        put(ax,y+1,az,ID.CHEST);chests.push([ax,y+1,az,'fort']);
        // регистрация арены босса (детерминированно по rx,rz)
        if(!this._bossSites)this._bossSites=[];
        const bkey=rx+','+rz;
        if(!this._bossSites.some(s=>s.key===bkey))this._bossSites.push({key:bkey,x:ax+.5,y:y+1.01,z:az+.5,rx:rx,rz:rz});
      }
      // Бастионы: укреплённые чёрнокаменные дворы с золотыми запасами.
      for(let rz=(z0/320|0)-1;rz<=(z0/320|0)+1;rz++)for(let rx=(x0/320|0)-1;rx<=(x0/320|0)+1;rx++){
        // v10: бастионы редкие, ячейки увеличены
        if(hash2(rx,rz,seed+1800)<.96)continue; // 4% ячеек 320×320
        const bx=rx*320+70+Math.floor(hash2(rx,rz,seed+1801)*180),bz=rz*320+70+Math.floor(hash2(rx,rz,seed+1802)*180),y=Math.max(40,Math.min(90,this.column(bx,bz).h+1));
        for(let xx=-11;xx<=11;xx++)for(let zz=-9;zz<=9;zz++){
          const edge=Math.abs(xx)===11||Math.abs(zz)===9;
          put(bx+xx,y,bz+zz,ID.BLACKSTONE);groundFloor(bx+xx,bz+zz,y,ID.BLACKSTONE,10);
          const gate=(Math.abs(xx)===11&&zz===0);
          if(edge)for(let yy=1;yy<=8;yy++)if(!gate)put(bx+xx,y+yy,bz+zz,ID.BLACKSTONE);
          if(!edge&&hash2(bx+xx,bz+zz,seed+1803)>.9992)put(bx+xx,y+1,bz+zz,ID.GOLDB);
        }
        // Две входные двери в основной двор бастиона.
        putDoor(bx-11,y+1,bz,0);putDoor(bx+11,y+1,bz,2);
        // Четыре угловые башни, укреплённый тронный зал и редкие золотые акценты.
        for(const sx of [-1,1])for(const sz of [-1,1]){
          const tx=bx+sx*8,tz=bz+sz*6;
          for(let xx=-2;xx<=2;xx++)for(let zz=-2;zz<=2;zz++){
            const edge=Math.abs(xx)===2||Math.abs(zz)===2;
            put(tx+xx,y+1,tz+zz,ID.BLACKSTONE);
            for(let yy=2;yy<=11;yy++)if(edge)put(tx+xx,y+yy,tz+zz,ID.BLACKSTONE);
            if(edge&&((xx+zz)&1)===0&&hash2(tx+xx,tz+zz,seed+1810)>.997)put(tx+xx,y+12,tz+zz,ID.GOLDB);
          }
        }
        // Центральный зал в два яруса с контрфорсами и нишами для золота.
        for(let xx=-5;xx<=5;xx++)for(let zz=-4;zz<=4;zz++){
          const edge=Math.abs(xx)===5||Math.abs(zz)===4;
          if(edge){
            for(let yy=1;yy<=6;yy++)if(!((yy===3||yy===4)&&Math.abs(xx)===5&&zz===0))put(bx+xx,y+yy,bz+zz,ID.BLACKSTONE);
            if((xx+zz)%5===0&&hash2(bx+xx,bz+zz,seed+1811)>.998)put(bx+xx,y+7,bz+zz,ID.GOLDB);
          }
          if((Math.abs(xx)===3||Math.abs(zz)===3)&&xx%3===0&&zz%2===0&&hash2(bx+xx,bz+zz,seed+1812)>.999)put(bx+xx,y+1,bz+zz,ID.GOLDB);
        }
        put(bx,y+1,bz,ID.CHEST);chests.push([bx,y+1,bz,'bastion']);
      }
      // Структурные сундуки с разными наборами добычи.
      for(const q of chests){const x=q[0],y=q[1],z=q[2];if((x>>4)!==cx||(z>>4)!==cz)continue;const k=x+','+y+','+z;if(this.tiles.has(k))continue;
        const loot=q[3]==='fort'?[[IT.BLAZE_ROD,2,.45],[IT.GOLD,3,.6],[IT.IRON,4,.4],[IT.GOLD_NUGGET,12,.8],[IT.QUARTZ,5,.35],[IT.MAGMA_CREAM,2,.12],[IT.FIRE_CHARGE,3,.08]]:[[IT.GOLD,5,.8],[IT.GOLD_NUGGET,18,.95],[IT.ENDER_PEARL,2,.24],[IT.IRON,4,.4],[IT.GAPPLE,1,.12],[IT.BLAZE_ROD,3,.2],[IT.NETHERITE_SCRAP,1,.14],[IT.NETHERITE_INGOT,1,.025],[IT.RUBY,2,.12],[IT.SAPPHIRE,2,.1],[IT.HEART_OF_SEA,1,.015],[IT.NAUTILUS_SHELL,2,.08],[IT.TOTEM,1,.008]];
        let st=(Math.imul(x+1,1664525)^Math.imul(z+7,1013904223)^seed)>>>0;const rnd=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};const slots=new Array(27).fill(null);
        for(const L of loot)if(rnd()<L[2]){let i=(rnd()*27)|0;while(slots[i]&&i<26)i++;if(!slots[i])slots[i]={id:L[0],n:1+((rnd()*L[1])|0),d:0};}
        this.tiles.set(k,{chest:true,slots:slots});
      }
      const top=new Int16Array(256).fill(-1),lights=[];
      for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const base=x+z*16;for(let y=H-1;y>=0;y--)if(OPAQUE[d[base+y*256]]&&d[base+y*256]!==ID.LAVA){top[base]=y;break;}}
      for(let i=0;i<CH;i++){const lr=defs[d[i]].lr;if(lr)lights.push([x0+(i&15),i>>8,z0+((i>>4)&15),lr]);}
      const c={cx:cx,cz:cz,d:d,top:top,lights:lights,mesh:null,wmesh:null,meshed:false};this.chunks.set(K(cx,cz),c);return c;
    }
    _endOuterIsland(rx,rz){
      if(rx===0&&rz===0)return null;
      const r0=hash2(rx,rz,this.seed+2041),guaranteed=rx===1&&rz===0;
      if(r0<.19&&!guaranteed)return null;
      const jx=(hash2(rx,rz,this.seed+2042)-.5)*30,jz=(hash2(rx,rz,this.seed+2043)-.5)*30;
      return {cx:rx*152+jx,cz:rz*152+jz,r:guaranteed?42:25+Math.floor(hash2(rx,rz,this.seed+2044)*19),base:55+Math.floor(hash2(rx,rz,this.seed+2045)*20),kind:hash2(rx,rz,this.seed+2046)};
    }
    _aetherOuterIsland(rx,rz){
      if(rx===0&&rz===0)return null;
      const r0=hash2(rx,rz,this.seed+3101),village=rx===2&&rz===0,shrine=rx===-2&&rz===1,guaranteed=village||shrine;
      if(r0<.23&&!guaranteed)return null;
      const jx=(hash2(rx,rz,this.seed+3102)-.5)*25,jz=(hash2(rx,rz,this.seed+3103)-.5)*25;
      return {cx:rx*82+jx,cz:rz*82+jz,r:guaranteed?25:15+Math.floor(hash2(rx,rz,this.seed+3104)*14),base:80+Math.floor(hash2(rx,rz,this.seed+3105)*96),kind:hash2(rx,rz,this.seed+3106)};
    }
    endColumn(x,z){
      const noise=this.fbm(x*.027+71,z*.027-43,2)*3+this.n.n2(x*.09,z*.09)*.9;
      const dist=Math.hypot(x,z);let best=null,score=-Infinity;
      const cr=94+this.fbm(x*.009+13,z*.009-9,2)*5;
      if(dist<cr){best={cx:0,cz:0,r:cr,base:64,kind:0,center:true};score=cr-dist;}
      const step=152,rx0=Math.floor(x/step),rz0=Math.floor(z/step);
      for(let rz=rz0-1;rz<=rz0+1;rz++)for(let rx=rx0-1;rx<=rx0+1;rx++){
        const isl=this._endOuterIsland(rx,rz);if(!isl)continue;
        const d=Math.hypot(x-isl.cx,z-isl.cz),rr=isl.r+this.fbm(x*.05+isl.cx,z*.05+isl.cz,2)*2.2;
        if(d<rr&&rr-d>score){score=rr-d;best=Object.assign({center:false},isl,{r:rr});}
      }
      if(!best)return {h:-1,biome:BIOME.END_VOID,surf:ID.AIR,sub:ID.AIR,temp:-1,hum:0,island:null};
      const d=Math.hypot(x-best.cx,z-best.cz),f=Math.max(0,1-d/best.r);
      const h=Math.max(42,Math.min(91,Math.floor(best.base+noise+f*2)));
      return {h:h,biome:best.center?BIOME.END_CENTER:BIOME.END_OUTER,surf:ID.END_STONE,sub:ID.END_STONE,island:best,temp:-1,hum:0};
    }
    aetherColumn(x,z){
      const noise=this.fbm(x*.038+411,z*.038-97,2)*2.2+this.n.n2(x*.1,z*.1)*.8;
      let best=null,score=-Infinity;
      const dist=Math.hypot(x,z),cr=39+this.fbm(x*.014,z*.014,2)*2.5;
      if(dist<cr){best={cx:0,cz:0,r:cr,base:95,kind:.05,center:true};score=cr-dist;}
      const step=82,rx0=Math.floor(x/step),rz0=Math.floor(z/step);
      for(let rz=rz0-2;rz<=rz0+2;rz++)for(let rx=rx0-2;rx<=rx0+2;rx++){
        const isl=this._aetherOuterIsland(rx,rz);if(!isl)continue;
        const d=Math.hypot(x-isl.cx,z-isl.cz),rr=isl.r+this.fbm(x*.06+isl.cx,z*.06+isl.cz,2)*1.8;
        if(d<rr&&rr-d>score){score=rr-d;best=Object.assign({center:false},isl,{r:rr});}
      }
      if(!best)return {h:-1,biome:BIOME.AETHER_CLOUD,surf:ID.AIR,sub:ID.AIR,temp:.4,hum:.8,island:null};
      const d=Math.hypot(x-best.cx,z-best.cz),f=Math.max(0,1-d/best.r),h=Math.max(68,Math.min(180,Math.floor(best.base+noise+f*2)));
      const biome=best.center?BIOME.AETHER_GOLD:best.kind<.34?BIOME.AETHER_GOLD:best.kind<.68?BIOME.AETHER_SILVER:BIOME.AETHER_CRYSTAL;
      const surf=biome===BIOME.AETHER_GOLD?ID.AETHER_GRASS:biome===BIOME.AETHER_SILVER?ID.AETHER_GRASS:ID.AETHER_STONE;
      return {h:h,biome:biome,surf:surf,sub:ID.AETHER_DIRT,island:best,temp:.35,hum:.8};
    }
    genEndChunk(cx,cz){
      const d=new Uint16Array(CH),x0=cx*CS,z0=cz*CS,cols=new Array(256),chests=[];
      const put=(x,y,z,b)=>{if(y<0||y>=H||(x>>4)!==cx||(z>>4)!==cz)return;const i=(x&15)+(z&15)*16+y*256;d[i]=b;if(b===ID.CHEST)chests.push([x,y,z]);};
      for(let lz=0;lz<CS;lz++)for(let lx=0;lx<CS;lx++){
        const x=x0+lx,z=z0+lz,col=this.column(x,z),i=lx+lz*16;cols[i]=col;
        if(!col.island)continue;
        const isl=col.island,dist=Math.hypot(x-isl.cx,z-isl.cz),f=Math.max(0,1-dist/isl.r),thick=Math.floor(4+f*14),bottom=Math.max(22,col.h-thick);
        for(let y=bottom;y<=col.h;y++){
          let b=ID.END_STONE;
          if(y===col.h)b=ID.END_STONE;
          else if(y>=col.h-2)b=ID.END_STONE_POLISHED||ID.END_STONE;
          else if(y<col.h-5&&hash2(x+y,z-y,this.seed+2051)>.993)b=ID.END_CRYSTAL_ORE||ID.END_STONE;
          d[i+y*256]=b;
        }
        const deco=hash2(x,z,this.seed+2052);
        if(!isl.center&&deco>.988&&col.h<H-8){
          const ht=2+Math.floor(hash2(x,z,this.seed+2053)*4);
          for(let y=1;y<=ht;y++)put(x,col.h+y,z,ID.CHORUS_STEM);
          put(x,col.h+ht+1,z,ID.CHORUS_FLOWER);
        }
        if(isl.center&&Math.abs(x)<8&&Math.abs(z)<8)put(x,col.h,z,ID.END_STONE_BRICKS||ID.END_STONE);
      }
      // Eight deterministic obsidian pillars and crystals around the central arena.
      const pillars=[[-34,0],[34,0],[0,-34],[0,34],[-24,-24],[24,-24],[-24,24],[24,24]];
      for(let pi=0;pi<pillars.length;pi++){
        const px=pillars[pi][0],pz=pillars[pi][1],pc=this.column(px,pz);if(!pc.island||!pc.island.center)continue;
        const ht=10+Math.floor(hash2(px,pz,this.seed+2060)*13),r=hash2(px,pz,this.seed+2061)>.5?2:1;
        for(let dy=1;dy<=ht;dy++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++)put(px+dx,pc.h+dy,pz+dz,ID.OBSIDIAN_PILLAR||ID.OBSIDIAN);
        for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++)if(Math.abs(dx)===2||Math.abs(dz)===2)put(px+dx,pc.h+ht,pz+dz,ID.OBSIDIAN);
        put(px,pc.h+ht+1,pz,ID.END_CRYSTAL_BLOCK);
      }
      // A small central exit dais is generated on the central island.
      const c0=this.column(0,0),cy=c0.h;
      for(let z=-4;z<=4;z++)for(let x=-4;x<=4;x++)if(Math.abs(x)<=3&&Math.abs(z)<=3)put(x,cy,z,(Math.abs(x)===3||Math.abs(z)===3)?(ID.PURPUR_BLOCK_V8||ID.END_STONE):ID.END_STONE_BRICKS||ID.END_STONE);
      // End city on selected outer islands; nearby chunks independently write their slice.
      const step=192,rx0=Math.floor((x0-52)/step),rx1=Math.floor((x0+CS+52)/step),rz0=Math.floor((z0-52)/step),rz1=Math.floor((z0+CS+52)/step);
      for(let rz=rz0;rz<=rz1;rz++)for(let rx=rx0;rx<=rx1;rx++){
        const isl=this._endOuterIsland(rx,rz);if(!isl||isl.r<30||(rx!==1||rz!==0)&&hash2(rx,rz,this.seed+2070)<.95)continue; // города только на 5% подходящих островов
        const sx=Math.round(isl.cx),sz=Math.round(isl.cz),sc=this.column(sx,sz);if(!sc.island)continue;const y=sc.h+1;
        for(let zz=-6;zz<=6;zz++)for(let xx=-6;xx<=6;xx++){
          put(sx+xx,y-1,sz+zz,ID.END_CITY_BRICKS||ID.END_STONE);
          const edge=Math.abs(xx)===6||Math.abs(zz)===6;
          if(edge)for(let yy=0;yy<=6;yy++)put(sx+xx,y+yy,sz+zz,ID.END_CITY_BRICKS||ID.END_STONE);
        }
        for(const [tx,tz] of [[-5,-5],[5,-5],[-5,5],[5,5]]){
          for(let yy=0;yy<=14;yy++)for(let xx=-1;xx<=1;xx++)for(let zz=-1;zz<=1;zz++)put(sx+tx+xx,y+yy,sz+tz+zz,ID.PURPUR_PILLAR||ID.END_STONE_BRICKS);
          for(let xx=-2;xx<=2;xx++)for(let zz=-2;zz<=2;zz++)put(sx+tx+xx,y+15,sz+tz+zz,ID.PURPUR_BLOCK_V8||ID.END_STONE_BRICKS);
        }
        for(let yy=1;yy<=7;yy++){
          put(sx,y+yy,sz,ID.PURPUR_PILLAR||ID.END_STONE_BRICKS);
          for(const q of [[-2,0],[2,0],[0,-2],[0,2]])put(sx+q[0],y+yy,sz+q[1],yy===7?(ID.PURPUR_BLOCK_V8||ID.END_STONE_BRICKS):ID.AIR);
        }
        put(sx,y+1,sz,ID.CHEST);
        // End ship: a compact floating hull with sail, mast and treasure.
        if(rx===1&&rz===0||hash2(rx,rz,this.seed+2071)<.06){
          const hx=sx+isl.r*.55+8,hz=sz+5,hy=y+6;
          for(let xx=-7;xx<=7;xx++)for(let zz=-3;zz<=3;zz++){
            const edge=Math.abs(xx)===7||Math.abs(zz)===3;
            put(hx+xx,hy+(Math.abs(xx)>4?Math.floor((7-Math.abs(xx))*.5):0),hz+zz,edge?(ID.PURPUR_BLOCK_V8||ID.END_STONE_BRICKS):(ID.PURPUR_SLAB_BLOCK||ID.PURPUR_BLOCK_V8));
          }
          for(let yy=1;yy<=10;yy++)put(hx,hy+yy,hz,ID.PURPUR_PILLAR||ID.PURPUR_BLOCK_V8);
          for(let xx=-3;xx<=3;xx++)for(let yy=3;yy<=9;yy++)if(Math.abs(xx)+Math.abs(yy-6)<=6)put(hx+xx,hy+yy,hz,ID.END_ROD_BLOCK||ID.PURPUR_PILLAR);
          put(hx+5,hy+1,hz,ID.CHEST);
        }
      }
      const ent=this.mods.get(K(cx,cz));if(ent)for(const kv of ent.m)d[kv[0]]=kv[1];
      const top=new Int16Array(256).fill(-1),lights=[];
      for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const base=x+z*16;for(let y=H-1;y>=0;y--)if(OPAQUE[d[base+y*256]]&&d[base+y*256]!==ID.LAVA){top[base]=y;break;}}
      for(let i=0;i<CH;i++){const lr=(defs[d[i]]||defs[ID.AIR]).lr;if(lr)lights.push([x0+(i&15),i>>8,z0+((i>>4)&15),lr]);}
      for(const q of chests){if((q[0]>>4)!==cx||(q[2]>>4)!==cz)continue;const k=q[0]+','+q[1]+','+q[2];if(this.tiles.has(k))continue;const slots=new Array(27).fill(null);let st=(Math.imul(q[0]+37,1664525)^Math.imul(q[2]-19,1013904223)^this.seed)>>>0;const rnd=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};const loot=[[IT.ENDER_PEARL,4,.8],[IT.END_CRYSTAL||IT.ENDER_EYE,2,.35],[IT.DIAMOND,3,.35],[IT.GOLD,5,.45],[IT.DRAGON_BONE||IT.BONE,2,.12],[IT.ELYTRA||IT.PHANTOM_MEMBRANE,1,.08]];for(const L of loot)if(rnd()<L[2])slots[(rnd()*27)|0]={id:L[0],n:1+Math.floor(rnd()*L[1]),d:0};this.tiles.set(k,{chest:true,slots:slots});}
      const c={cx:cx,cz:cz,d:d,top:top,lights:lights,mesh:null,wmesh:null,meshed:false};this.chunks.set(K(cx,cz),c);return c;
    }
    genAetherChunk(cx,cz){
      const d=new Uint16Array(CH),x0=cx*CS,z0=cz*CS,chests=[];
      const put=(x,y,z,b)=>{if(y<0||y>=H||(x>>4)!==cx||(z>>4)!==cz)return;const i=(x&15)+(z&15)*16+y*256;d[i]=b;if(b===ID.CHEST)chests.push([x,y,z]);};
      for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){
        const wx=x0+x,wz=z0+z,col=this.column(wx,wz),i=x+z*16;if(!col.island)continue;
        const isl=col.island,dist=Math.hypot(wx-isl.cx,wz-isl.cz),f=Math.max(0,1-dist/isl.r),thick=Math.floor(5+f*12),bottom=Math.max(45,col.h-thick);
        const topMat=col.biome===BIOME.AETHER_GOLD?ID.AETHER_GRASS:col.biome===BIOME.AETHER_SILVER?ID.AETHER_GRASS:ID.AETHER_STONE;
        for(let y=bottom;y<=col.h;y++){
          let b=ID.AETHER_STONE;
          if(y===col.h)b=topMat;else if(y>=col.h-2)b=ID.AETHER_DIRT;
          else if(y<col.h-4&&hash2(wx+y,wz-y,this.seed+3111)>.987)b=ID.AETHER_ORE||ID.AETHER_STONE;
          d[i+y*256]=b;
        }
        const r=hash2(wx,wz,this.seed+3112);
        if(r>.996&&col.h<H-9){
          const log=col.biome===BIOME.AETHER_GOLD?(ID.GOLDEN_OAK_LOG||ID.AETHER_LOG):col.biome===BIOME.AETHER_SILVER?(ID.SILVER_OAK_LOG||ID.AETHER_LOG):ID.AETHER_LOG;
          const leaves=col.biome===BIOME.AETHER_GOLD?(ID.GOLDEN_OAK_LEAVES||ID.AETHER_LEAVES):col.biome===BIOME.AETHER_SILVER?(ID.SILVER_OAK_LEAVES||ID.AETHER_LEAVES):ID.AETHER_LEAVES;
          const ht=4+Math.floor(hash2(wx,wz,this.seed+3113)*3);
          for(let dy=1;dy<=ht;dy++)put(wx,col.h+dy,wz,log);
          for(let dy=ht-1;dy<=ht+2;dy++){const rr=dy>=ht+1?1:2;for(let dz=-rr;dz<=rr;dz++)for(let dx=-rr;dx<=rr;dx++)if(dx*dx+dz*dz<=rr*rr+1)put(wx+dx,col.h+dy,wz+dz,leaves);}
        }
        if(r>.976&&r<.981&&col.h<H-5){for(let dy=1;dy<=3;dy++)put(wx,col.h+dy,wz,ID.GLOWING_CRYSTAL||ID.CRYSTAL_BLOCK);}
      }
      // A compact temple on the home island; the Queen's altar is its centre.
      const home=this.column(0,0),hy=home.h+1;
      for(let z=-8;z<=8;z++)for(let x=-8;x<=8;x++){
        const edge=Math.abs(x)===8||Math.abs(z)===8;
        put(x,hy-1,z,ID.AETHER_BRICKS||ID.AETHER_STONE);
        if(edge)for(let y=0;y<=7;y++)put(x,hy+y,z,ID.AETHER_BRICKS||ID.AETHER_STONE);
      }
      for(const [x,z] of [[-7,-7],[7,-7],[-7,7],[7,7]])for(let y=0;y<=10;y++)put(x,hy+y,z,ID.AETHER_PILLAR||ID.AETHER_STONE);
      for(let x=-3;x<=3;x++)for(let z=-3;z<=3;z++)if(Math.abs(x)===3||Math.abs(z)===3)put(x,hy+8,z,ID.AETHER_PILLAR||ID.AETHER_BRICKS);
      put(0,hy,0,ID.CRYSTAL_BLOCK||ID.AETHER_STONE);put(0,hy+1,0,ID.GLOWING_CRYSTAL||ID.CRYSTAL_BLOCK);put(0,hy+2,0,ID.CHEST);
      // Outer-island village and crystal shrine. Both structures are generated in chunk slices.
      const step=82,rx0=Math.floor((x0-34)/step)-1,rx1=Math.floor((x0+CS+34)/step)+1,rz0=Math.floor((z0-34)/step)-1,rz1=Math.floor((z0+CS+34)/step)+1;
      for(let rz=rz0;rz<=rz1;rz++)for(let rx=rx0;rx<=rx1;rx++){
        const isl=this._aetherOuterIsland(rx,rz);if(!isl)continue;
        const cx=Math.round(isl.cx),cz=Math.round(isl.cz),cc=this.column(cx,cz);if(!cc.island)continue;const y=cc.h+1;
        if(rx===2&&rz===0&&isl.r>=20){
          for(const [ox,oz] of [[-8,-7],[8,-7],[-8,7],[8,7]]){
            for(let xx=-3;xx<=3;xx++)for(let zz=-3;zz<=3;zz++){
              const edge=Math.abs(xx)===3||Math.abs(zz)===3;put(cx+ox+xx,y-1,cz+oz+zz,ID.CLOUD_BRICKS||ID.AETHER_BRICKS);
              if(edge)for(let yy=0;yy<=4;yy++)put(cx+ox+xx,y+yy,cz+oz+zz,ID.AETHER_BRICKS||ID.AETHER_STONE);
            }
            for(let yy=0;yy<=5;yy++)put(cx+ox,y+yy,cz+oz,ID.AETHER_PILLAR||ID.AETHER_STONE);
            put(cx+ox,y,cz+oz,ID.CHEST);
          }
          for(let xx=-13;xx<=13;xx++)for(let zz=-1;zz<=1;zz++)put(cx+xx,y-1,cz+zz,ID.CLOUD_BLOCK||ID.AETHER_CLOUD);
        }else if(rx===-2&&rz===1&&isl.r>=20){
          for(let zz=-6;zz<=6;zz++)for(let xx=-6;xx<=6;xx++){
            const edge=Math.abs(xx)===6||Math.abs(zz)===6;put(cx+xx,y-1,cz+zz,ID.CRYSTAL_BLOCK||ID.AETHER_STONE);
            if(edge)for(let yy=0;yy<=5;yy++)put(cx+xx,y+yy,cz+zz,ID.AETHER_CRYSTAL_BRICKS||ID.AETHER_BRICKS);
          }
          for(const [xx,zz] of [[-4,-4],[4,-4],[-4,4],[4,4]])for(let yy=0;yy<=9;yy++)put(cx+xx,y+yy,cz+zz,ID.GLOWING_CRYSTAL||ID.CRYSTAL_BLOCK);
          put(cx,y,cz,ID.CHEST);
        }else if(hash2(rx,rz,this.seed+3120)>.996&&isl.r>17){
          put(cx,y-1,cz,ID.CLOUD_BRICKS||ID.AETHER_BRICKS);put(cx,y,cz,ID.CHEST);
          for(const [xx,zz] of [[-2,-2],[2,-2],[-2,2],[2,2]])for(let yy=0;yy<=3;yy++)put(cx+xx,y+yy,cz+zz,ID.AETHER_PILLAR||ID.AETHER_STONE);
        }
      }
      // Clouds form a broken, navigable sea below the lowest islands.
      const cloudStep=10,crx0=Math.floor(x0/cloudStep)-1,crx1=Math.floor((x0+CS)/cloudStep)+1,crz0=Math.floor(z0/cloudStep)-1,crz1=Math.floor((z0+CS)/cloudStep)+1;
      for(let rz=crz0;rz<=crz1;rz++)for(let rx=crx0;rx<=crx1;rx++){
        if(hash2(rx,rz,this.seed+3130)<.75)continue;
        const cx=rx*cloudStep,cz=rz*cloudStep,yy=70+Math.floor(hash2(rx,rz,this.seed+3131)*8),r=1+Math.floor(hash2(rx,rz,this.seed+3132)*2);
        for(let zz=-r;zz<=r;zz++)for(let xx=-r;xx<=r;xx++)if(xx*xx+zz*zz<=r*r+1)put(cx+xx,yy,cz+zz,ID.CLOUD_BLOCK||ID.AETHER_CLOUD);
      }
      const ent=this.mods.get(K(cx,cz));if(ent)for(const kv of ent.m)d[kv[0]]=kv[1];
      const top=new Int16Array(256).fill(-1),lights=[];
      for(let z=0;z<CS;z++)for(let x=0;x<CS;x++){const base=x+z*16;for(let y=H-1;y>=0;y--)if(OPAQUE[d[base+y*256]]&&d[base+y*256]!==ID.LAVA){top[base]=y;break;}}
      for(let i=0;i<CH;i++){const lr=(defs[d[i]]||defs[ID.AIR]).lr;if(lr)lights.push([x0+(i&15),i>>8,z0+((i>>4)&15),lr]);}
      for(const q of chests){if((q[0]>>4)!==cx||(q[2]>>4)!==cz)continue;const k=q[0]+','+q[1]+','+q[2];if(this.tiles.has(k))continue;const slots=new Array(27).fill(null);let st=(Math.imul(q[0]+71,1664525)^Math.imul(q[2]-31,1013904223)^this.seed)>>>0;const rnd=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};const loot=[[IT.AETHER_CRYSTAL||IT.ENDER_EYE,4,.7],[IT.SILVER_INGOT||IT.IRON,4,.42],[IT.MYTHRIL_INGOT||IT.DIAMOND,2,.18],[IT.AETHER_EYE||IT.ENDER_EYE,1,.08],[IT.GOLD,4,.3]];for(const L of loot)if(rnd()<L[2])slots[(rnd()*27)|0]={id:L[0],n:1+Math.floor(rnd()*L[1]),d:0};this.tiles.set(k,{chest:true,slots:slots});}
      const c={cx:cx,cz:cz,d:d,top:top,lights:lights,mesh:null,wmesh:null,meshed:false};this.chunks.set(K(cx,cz),c);return c;
    }
    /* ---------- планы структур (детерминированы зерном, кэшируются) ---------- */
  
  
  
    /* ---------- отрисовка структур в чанк (кусок, попавший в чанк) ---------- */
    // v5 D: храм пустыни — пирамида из песчаника + ловушка-сундук
  
    // v5 D: затонувший корабль в океане
  
    // v5 D: аванпост — башня из булыжника/досок
  
  
  
  
  
  
  
  }
  

  // Preserve native class-method semantics: extracted methods stay non-enumerable
  // on the prototype, just as they were before the World class was split.
  const extractedWorldMethods = Object.assign(
    {},
    createWorldChunkMethods(worldDependencies),
    createWorldStructureMethods(worldDependencies)
  );
  for (const [name, method] of Object.entries(extractedWorldMethods)) {
    Object.defineProperty(World.prototype, name, {
      configurable: true,
      enumerable: false,
      writable: true,
      value: method
    });
  }

  function generateChunkSnapshot(seed, dimension, cx, cz) {
    const world = new World(seed, dimension);
    const chunk = world.genChunk(cx, cz);
    const entriesForChunk = map => Array.from(map.entries())
      .filter(([key]) => {
        const parts = String(key).split(',');
        if (parts.length < 3) return false;
        const x = Number(parts[0]);
        const z = Number(parts[2]);
        return Number.isInteger(x) && Number.isInteger(z) &&
          (x >> 4) === cx && (z >> 4) === cz;
      })
      .sort(([a], [b]) => String(a).localeCompare(String(b)))
      .map(([key, value]) => [String(key), value]);
    const jsonSafe = value => JSON.parse(JSON.stringify(value));
    return {
      seed: world.seed,
      dimension: world.dimension,
      cx,
      cz,
      blocks: Array.from(chunk.d),
      top: Array.from(chunk.top),
      lights: chunk.lights.map(light => light.slice()),
      tiles: jsonSafe(entriesForChunk(world.tiles)),
      crops: jsonSafe(entriesForChunk(world.crops)),
      flows: jsonSafe(entriesForChunk(world.flows))
    };
  }
  return { World, TREE, PLANTS, VC, MC, generateChunkSnapshot };
}
