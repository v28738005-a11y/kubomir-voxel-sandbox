
import { getCoreState } from './state.js';
import { getExtensionApi } from './extension-api.js';

'use strict';
if(typeof THREE==='undefined'){
  if(!document.getElementById('engineError'))document.body.insertAdjacentHTML('afterbegin','<style>#engineError{position:fixed;z-index:99999;inset:0;background:#12161a;color:#e9efe4;padding:24px;font:16px monospace;display:grid;place-content:center;text-align:center}</style><div id=engineError><h2>Не удалось загрузить 3D-движок</h2><p>Для запуска этой версии нужен Three.js. Проверьте подключение к интернету и обновите страницу.</p></div>');
}else{
const coreState = getCoreState(window);
const extensionApi = getExtensionApi(window);
coreState.app.phase = 'core-initializing';
/* ================= ДАННЫЕ: блоки, предметы, рецепты ================= */
const CS=16,H=192,SEA=48,CH=CS*CS*H;
// Keep the chunk cache within a predictable memory envelope. A chunk's block
// array alone is 96 KiB; the previous 32-chunk setting could retain >300 MiB
// before meshes, entity data and GPU buffers. deviceMemory is intentionally
// treated as a coarse hint, with a conservative fallback.
const DEVICE_MEMORY_GB=Number.isFinite(navigator.deviceMemory)?navigator.deviceMemory:4;
const MAX_RENDER_DISTANCE=DEVICE_MEMORY_GB<=2?4:DEVICE_MEMORY_GB<=4?6:8;
// Conservative default framebuffer budget: voxel scenes can retain many chunk meshes.
const MAX_DEVICE_PIXEL_RATIO=DEVICE_MEMORY_GB<=2?1:DEVICE_MEMORY_GB<=4?1.1:1.25;
const clampRenderDistance=value=>Math.max(3,Math.min(MAX_RENDER_DISTANCE,Math.floor(Number(value)||6)));
const ID={AIR:0,GRASS:1,DIRT:2,STONE:3,COBBLE:4,LOG:5,LEAVES:6,PLANKS:7,SAND:8,WATER:9,GLASS:10,BRICK:11,COAL:12,IRON:13,BEDROCK:14,SNOW:15,GLOW:16,GRAVEL:17,WOOLW:18,WOOLR:19,WOOLB:20,TALL:21,FLOWR:22,FLOWY:23,
  CACTUS:24,SANDSTONE:25,SLOG:26,SLEAVES:27,BLOG:28,BLEAVES:29,ICE:30,GOLD:31,DIAMOND:32,LAVA:33,CRAFT:34,FURNACE:35,FURNACE_ON:36,TORCH:37,SNOWB:38,IRONB:39,GOLDB:40,DIAMONDB:41,COALB:42,STONEBR:43,CHEST:44,TNT:45,BED:46,FARM:47,WHEAT0:48,WHEAT1:49,WHEAT2:50,WHEAT3:51,REDSAND:52,TERRA_O:53,TERRA_W:54,TERRA_R:55,TERRA_Y:56,TERRA_B:57,MOSSC:58,GRANITE:59,ANDESITE:60,DEEPSLATE:61,MUSHR:62,TULIP:63,ORCHID:64,FERN:65,JLEAVES:66,JLOG:67,CRYSTAL:68,COPPER:69,STAIRP:70,STAIRC:74,FENCE:78,DOORL:79,DOORH:87,OBSIDIAN:220,NETHERRACK:221,SOUL_SAND:222,QUARTZ_ORE:223,NETHER_BRICK:224,BLACKSTONE:225,GLOWSTONE:226,NETHER_PORTAL:227,BASALT:228,SHROOMLIGHT:229,QUARTZ_BLOCK:230,MYCELIUM:95,
  BED_FOOT_0:240,BED_FOOT_1:241,BED_FOOT_2:242,BED_FOOT_3:243,BED_HEAD_0:244,BED_HEAD_1:245,BED_HEAD_2:246,BED_HEAD_3:247};
const NB=1024; // v8.2: 10-bit block registry; voxel chunks use Uint16Array
const IT={STICK:100,COAL:101,IRON:102,GOLD:103,DIAMOND:104,APPLE:105,PORK:106,PORK_C:107,BEEF:108,STEAK:109,FLESH:110,BONE:111,POWDER:112,MUTTON:113,MUTTON_C:114,
  PICK:120,AXE:124,SHOVEL:128,SWORD:132,GPICK:140,GAXE:141,GSHOVEL:142,GSWORD:143,HOE:144,
  SEEDS:150,WHEAT:151,BREAD:152,LEATHER:153,STRING:154,FLINT:155,ARROW:156,BOW:157,BUCKET:158,BUCKET_W:159,BUCKET_L:160,FSTEEL:161,GAPPLE:162,FEATHER:163,CHICKEN:164,CHICKEN_C:165,COPPER:166,DOOR:167,
  ARM_L:170,ARM_I:174,ARM_G:178,ARM_D:182,GOLD_NUGGET:190,EMERALD:191,QUARTZ:192,GHAST_TEAR:193,ENDER_PEARL:194,BLAZE_ROD:195,NETHER_BRICK_ITEM:196,FIRE_CHARGE:197,BLAZE_POWDER:198,NETHERITE_SCRAP:199,NETHERITE_INGOT:200,SLIMEBALL:201,MAGMA_CREAM:202,HONEY_BOTTLE:203,CARROT:204,GOLDEN_CARROT:205,PUMPKIN:206,PUMPKIN_PIE:207,RAW_FISH:208,COOKED_FISH:209,PRISMARINE_SHARD:210,PRISMARINE_CRYSTALS:211,NAUTILUS_SHELL:212,HEART_OF_SEA:213,ENDER_EYE:214,GLOW_BERRIES:215,PHANTOM_MEMBRANE:216,TOTEM:217,RUBY:218,SAPPHIRE:219,
  BOWL:700,SADDLE:701,MUSHROOM_STEW:702,FISH_PIE:703,SHIELD:704,NPICK:705,NAXE:706,NSHOVEL:707,NSWORD:708,FISHING_ROD:709,
  POTION_HEAL:710,POTION_SPEED:711,POTION_STR:712,POTION_NIGHT:713,XP_BOTTLE:714,QUEST_MEDAL:720,HERO_BLADE:721,ANCIENT_RELIC:722,VILLAGE_CREST:723,EXPLORER_MAP:724,
  WARDEN_TROPHY:725,WARDEN_BLADE:726,WARDEN_CORE:727,ARM_N:730};
const T={GRASS_T:0,GRASS_S:1,DIRT:2,STONE:3,COBBLE:4,LOG_S:5,LOG_T:6,LEAVES:7,PLANKS:8,SAND:9,WATER:10,GLASS:11,BRICK:12,COAL:13,IRON:14,BEDROCK:15,SNOW:16,SNOW_S:17,GLOW:18,GRAVEL:19,WOOLW:20,TALL:21,FLOWR:22,FLOWY:23,WOOLR:24,WOOLB:25,
  CACTUS_S:26,CACTUS_T:27,SANDSTONE:28,SANDSTONE_T:29,SLOG_S:30,SLEAVES:31,BLOG_S:32,BLEAVES:33,ICE:34,GOLD:35,DIAMOND:36,LAVA:37,CRAFT_T:38,CRAFT_S:39,FURN_T:40,FURN_F:41,FURN_FL:42,TORCH:43,SLOG_T:44,BLOG_T:45,IRONB:46,GOLDB:47,DIAMONDB:48,COALB:49,STONEBR:50,CHEST_T:51,CHEST_S:52,TNT_S:53,TNT_T:54,BED_T:55,BED_S:56,FARM_T:57,WHEAT0:58,WHEAT1:59,WHEAT2:60,WHEAT3:61,REDSAND:62,TERRA_O:63,TERRA_W:64,TERRA_R:65,TERRA_Y:66,TERRA_B:67,MOSSC:68,GRANITE:69,ANDESITE:70,DEEPSLATE:71,MUSHR:72,TULIP:73,ORCHID:74,FERN:75,JLEAVES:76,JLOG_S:77,JLOG_T:78,CRYSTAL:79,COPPER:80,DOOR_B:81,DOOR_T:82,OBSIDIAN:83,NETHERRACK:84,SOUL_SAND:85,QUARTZ_ORE:86,NETHER_BRICK:87,BLACKSTONE:88,GLOWSTONE:89,PORTAL:90,BASALT:91,SHROOMLIGHT:92,QUARTZ_BLOCK:93,MYCELIUM:94};

const defs=[];
function def(id,name,top,bot,side,o){
  defs[id]=Object.assign({name:name,top:top,bot:bot,side:side,solid:true,opaque:true,cross:false,hard:1,snd:'stone',tool:'',req:-1,lr:0,emit:false},o||{});
}
const DROP_NONE=[];
def(ID.AIR,'Воздух',0,0,0,{solid:false,opaque:false,hard:0});
def(ID.GRASS,'Трава',T.GRASS_T,T.DIRT,T.GRASS_S,{hard:.6,snd:'grass',tool:'shovel',drops:[[ID.DIRT,1]]});
def(ID.DIRT,'Земля',T.DIRT,T.DIRT,T.DIRT,{hard:.5,snd:'grass',tool:'shovel'});
def(ID.STONE,'Камень',T.STONE,T.STONE,T.STONE,{hard:1.5,tool:'pick',req:0,drops:[[ID.COBBLE,1]]});
def(ID.COBBLE,'Булыжник',T.COBBLE,T.COBBLE,T.COBBLE,{hard:2,tool:'pick',req:0});
def(ID.LOG,'Дубовое бревно',T.LOG_T,T.LOG_T,T.LOG_S,{hard:2,snd:'wood',tool:'axe'});
def(ID.LEAVES,'Дубовая листва',T.LEAVES,T.LEAVES,T.LEAVES,{opaque:false,hard:.2,snd:'grass',drops:function(r){const o=[];if(r()<.07)o.push([IT.APPLE,1]);if(r()<.1)o.push([IT.STICK,1]);return o;}});
def(ID.PLANKS,'Доски',T.PLANKS,T.PLANKS,T.PLANKS,{hard:2,snd:'wood',tool:'axe'});
def(ID.SAND,'Песок',T.SAND,T.SAND,T.SAND,{hard:.5,snd:'sand',tool:'shovel'});
def(ID.WATER,'Вода',T.WATER,T.WATER,T.WATER,{solid:false,opaque:false,hard:0,snd:'water',liquid:true});
def(ID.GLASS,'Стекло',T.GLASS,T.GLASS,T.GLASS,{opaque:false,hard:.3,snd:'glass',drops:DROP_NONE});
def(ID.BRICK,'Кирпич',T.BRICK,T.BRICK,T.BRICK,{hard:2,tool:'pick',req:0});
def(ID.COAL,'Угольная руда',T.COAL,T.COAL,T.COAL,{hard:3,tool:'pick',req:0,drops:function(r){return [[IT.COAL,1]];}});
def(ID.IRON,'Железная руда',T.IRON,T.IRON,T.IRON,{hard:3,tool:'pick',req:1});
def(ID.BEDROCK,'Коренная порода',T.BEDROCK,T.BEDROCK,T.BEDROCK,{hard:-1});
def(ID.SNOW,'Заснеженная земля',T.SNOW,T.DIRT,T.SNOW_S,{hard:.5,snd:'sand',tool:'shovel',drops:[[ID.DIRT,1]]});
def(ID.GLOW,'Светокамень',T.GLOW,T.GLOW,T.GLOW,{hard:.3,snd:'glass',lr:11,emit:true});
def(ID.GRAVEL,'Гравий',T.GRAVEL,T.GRAVEL,T.GRAVEL,{hard:.6,snd:'sand',tool:'shovel',drops:function(r){return [[r()<.15?IT.FLINT:ID.GRAVEL,1]];}});
def(ID.WOOLW,'Белая шерсть',T.WOOLW,T.WOOLW,T.WOOLW,{hard:.8,snd:'grass'});
def(ID.WOOLR,'Красная шерсть',T.WOOLR,T.WOOLR,T.WOOLR,{hard:.8,snd:'grass'});
def(ID.WOOLB,'Синяя шерсть',T.WOOLB,T.WOOLB,T.WOOLB,{hard:.8,snd:'grass'});
def(ID.TALL,'Высокая трава',T.TALL,T.TALL,T.TALL,{solid:false,opaque:false,cross:true,hard:0,snd:'grass',drops:function(r){return r()<.12?[[IT.SEEDS,1]]:[];}});
def(ID.FLOWR,'Мак',T.FLOWR,T.FLOWR,T.FLOWR,{solid:false,opaque:false,cross:true,hard:0,snd:'grass'});
def(ID.FLOWY,'Одуванчик',T.FLOWY,T.FLOWY,T.FLOWY,{solid:false,opaque:false,cross:true,hard:0,snd:'grass'});
def(ID.CACTUS,'Кактус',T.CACTUS_T,T.CACTUS_T,T.CACTUS_S,{hard:.4,snd:'grass'});
def(ID.SANDSTONE,'Песчаник',T.SANDSTONE_T,T.SANDSTONE_T,T.SANDSTONE,{hard:.8,tool:'pick',req:0});
def(ID.SLOG,'Еловое бревно',T.SLOG_T,T.SLOG_T,T.SLOG_S,{hard:2,snd:'wood',tool:'axe'});
def(ID.SLEAVES,'Еловая хвоя',T.SLEAVES,T.SLEAVES,T.SLEAVES,{opaque:false,hard:.2,snd:'grass',drops:function(r){return r()<.08?[[IT.STICK,1]]:[];}});
def(ID.BLOG,'Берёзовое бревно',T.BLOG_T,T.BLOG_T,T.BLOG_S,{hard:2,snd:'wood',tool:'axe'});
def(ID.BLEAVES,'Берёзовая листва',T.BLEAVES,T.BLEAVES,T.BLEAVES,{opaque:false,hard:.2,snd:'grass',drops:function(r){return r()<.08?[[IT.STICK,1]]:[];}});
def(ID.ICE,'Лёд',T.ICE,T.ICE,T.ICE,{hard:.5,snd:'glass',drops:DROP_NONE});
def(ID.COPPER,'Медная руда',T.COPPER,T.COPPER,T.COPPER,{hard:3,tool:'pick',req:0});
for(let i=0;i<4;i++){
  def(ID.STAIRP+i,'Деревянная ступенька',T.PLANKS,T.PLANKS,T.PLANKS,{opaque:false,part:1,hard:1.5,snd:'wood',tool:'axe',drops:[[ID.STAIRP,1]],hid:i>0});
  def(ID.STAIRC+i,'Каменная ступенька',T.COBBLE,T.COBBLE,T.COBBLE,{opaque:false,part:1,hard:2,snd:'stone',tool:'pick',req:0,drops:[[ID.STAIRC,1]],hid:i>0});
}
def(ID.FENCE,'Деревянный забор',T.PLANKS,T.PLANKS,T.PLANKS,{opaque:false,part:1,hard:1.5,snd:'wood',tool:'axe'});
for(let i=0;i<8;i++){
  def(ID.DOORL+i,'Дверь',T.DOOR_B,T.DOOR_B,T.DOOR_B,{opaque:false,part:1,hard:1.5,snd:'wood',tool:'axe',drops:[[IT.DOOR,1]],hid:1});
  def(ID.DOORH+i,'Дверь',T.DOOR_T,T.DOOR_T,T.DOOR_T,{opaque:false,part:1,hard:1.5,snd:'wood',tool:'axe',drops:[[IT.DOOR,1]],hid:1});
}
def(ID.GOLD,'Золотая руда',T.GOLD,T.GOLD,T.GOLD,{hard:3,tool:'pick',req:2});
def(ID.DIAMOND,'Алмазная руда',T.DIAMOND,T.DIAMOND,T.DIAMOND,{hard:3,tool:'pick',req:2,drops:[[IT.DIAMOND,1]]});
def(ID.LAVA,'Лава',T.LAVA,T.LAVA,T.LAVA,{solid:false,opaque:true,hard:0,snd:'water',liquid:true,lava:true,emit:true,lr:14});
def(ID.CRAFT,'Верстак',T.CRAFT_T,T.PLANKS,T.CRAFT_S,{hard:2.5,snd:'wood',tool:'axe'});
def(ID.FURNACE,'Печь',T.FURN_T,T.FURN_T,T.FURN_F,{hard:3.5,tool:'pick',req:0});
def(ID.FURNACE_ON,'Печь',T.FURN_T,T.FURN_T,T.FURN_FL,{hard:3.5,tool:'pick',req:0,lr:6,drops:[[ID.FURNACE,1]]});
def(ID.TORCH,'Факел',T.TORCH,T.TORCH,T.TORCH,{solid:false,opaque:false,cross:true,hard:0,snd:'wood',lr:9,emit:true});
def(ID.SNOWB,'Снег',T.SNOW,T.SNOW,T.SNOW,{hard:.3,snd:'sand',tool:'shovel',drops:DROP_NONE});
def(ID.IRONB,'Железный блок',T.IRONB,T.IRONB,T.IRONB,{hard:5,tool:'pick',req:1});
def(ID.GOLDB,'Золотой блок',T.GOLDB,T.GOLDB,T.GOLDB,{hard:3,tool:'pick',req:2});
def(ID.DIAMONDB,'Алмазный блок',T.DIAMONDB,T.DIAMONDB,T.DIAMONDB,{hard:5,tool:'pick',req:2});
def(ID.COALB,'Угольный блок',T.COALB,T.COALB,T.COALB,{hard:5,tool:'pick',req:0});
def(ID.STONEBR,'Каменные кирпичи',T.STONEBR,T.STONEBR,T.STONEBR,{hard:1.5,tool:'pick',req:0});
def(ID.CHEST,'Сундук',T.CHEST_T,T.CHEST_T,T.CHEST_S,{hard:2.5,snd:'wood',tool:'axe'});
def(ID.TNT,'Динамит',T.TNT_T,T.TNT_T,T.TNT_S,{hard:0,snd:'grass'});
def(ID.BED,'Кровать',T.BED_T,T.PLANKS,T.BED_S,{hard:.2,snd:'wood'});
// Двухклеточная кровать: отдельные части нужны для корректного выбора направления,
// коллизии, разрушения и сохранения точки возрождения. В инвентаре остаётся один предмет ID.BED.
for(let d=0;d<4;d++){
  def(ID.BED_FOOT_0+d,'Кровать (ножная часть)',T.BED_T,T.PLANKS,T.BED_S,{opaque:false,part:1,hard:.2,snd:'wood',drops:[[ID.BED,1]],hid:true});
  def(ID.BED_HEAD_0+d,'Кровать (изголовье)',T.BED_T,T.PLANKS,T.BED_S,{opaque:false,part:1,hard:.2,snd:'wood',drops:[[ID.BED,1]],hid:true});
}
def(ID.FARM,'Грядка',T.FARM_T,T.DIRT,T.DIRT,{hard:.6,snd:'grass',tool:'shovel',drops:[[ID.DIRT,1]]});
for(let k=0;k<4;k++){
  const mature=k===3;
  def(ID.WHEAT0+k,'Пшеница',T.WHEAT0+k,T.WHEAT0+k,T.WHEAT0+k,{solid:false,opaque:false,cross:true,hard:0,snd:'grass',
    drops:mature?function(r){return [[IT.WHEAT,1],[IT.SEEDS,Math.floor(r()*3)]];}:[[IT.SEEDS,1]]});
}
def(ID.REDSAND,'Красный песок',T.REDSAND,T.REDSAND,T.REDSAND,{hard:.5,snd:'sand',tool:'shovel'});
[[ID.TERRA_O,'Оранжевая терракота'],[ID.TERRA_W,'Белая терракота'],[ID.TERRA_R,'Красная терракота'],[ID.TERRA_Y,'Жёлтая терракота'],[ID.TERRA_B,'Коричневая терракота']].forEach(function(a,i){
  def(a[0],a[1],T.TERRA_O+i,T.TERRA_O+i,T.TERRA_O+i,{hard:1.25,tool:'pick',req:0});
});
def(ID.MOSSC,'Замшелый булыжник',T.MOSSC,T.MOSSC,T.MOSSC,{hard:2,tool:'pick',req:0});
def(ID.GRANITE,'Гранит',T.GRANITE,T.GRANITE,T.GRANITE,{hard:1.5,tool:'pick',req:0});
def(ID.ANDESITE,'Андезит',T.ANDESITE,T.ANDESITE,T.ANDESITE,{hard:1.5,tool:'pick',req:0});
def(ID.DEEPSLATE,'Глубинный сланец',T.DEEPSLATE,T.DEEPSLATE,T.DEEPSLATE,{hard:3,tool:'pick',req:0});
def(ID.MUSHR,'Гриб',T.MUSHR,T.MUSHR,T.MUSHR,{solid:false,opaque:false,cross:true,hard:0,snd:'grass'});
def(ID.TULIP,'Тюльпан',T.TULIP,T.TULIP,T.TULIP,{solid:false,opaque:false,cross:true,hard:0,snd:'grass'});
def(ID.ORCHID,'Синяя орхидея',T.ORCHID,T.ORCHID,T.ORCHID,{solid:false,opaque:false,cross:true,hard:0,snd:'grass'});
def(ID.FERN,'Папоротник',T.FERN,T.FERN,T.FERN,{solid:false,opaque:false,cross:true,hard:0,snd:'grass',drops:function(r){return r()<.1?[[IT.SEEDS,1]]:[];}});
def(ID.JLEAVES,'Листва джунглей',T.JLEAVES,T.JLEAVES,T.JLEAVES,{opaque:false,hard:.2,snd:'grass',drops:function(r){return r()<.08?[[IT.STICK,1]]:[];}});
def(ID.JLOG,'Бревно джунглей',T.JLOG_T,T.JLOG_T,T.JLOG_S,{hard:2,snd:'wood',tool:'axe'});
def(ID.CRYSTAL,'Аметист',T.CRYSTAL,T.CRYSTAL,T.CRYSTAL,{hard:1.5,snd:'glass',tool:'pick',req:0,lr:8,emit:true});
def(ID.OBSIDIAN,'Обсидиан',T.OBSIDIAN,T.OBSIDIAN,T.OBSIDIAN,{hard:8,tool:'pick',req:3,drops:[[ID.OBSIDIAN,1]]});
def(ID.NETHERRACK,'Незерак',T.NETHERRACK,T.NETHERRACK,T.NETHERRACK,{hard:.4,tool:'pick',drops:[[ID.NETHERRACK,1]]});
def(ID.SOUL_SAND,'Песок душ',T.SOUL_SAND,T.SOUL_SAND,T.SOUL_SAND,{hard:.5,snd:'sand',tool:'shovel'});
def(ID.QUARTZ_ORE,'Кварцевая руда Нижнего мира',T.QUARTZ_ORE,T.QUARTZ_ORE,T.QUARTZ_ORE,{hard:3,tool:'pick',req:1,drops:[[IT.QUARTZ,1]]});
def(ID.NETHER_BRICK,'Кирпичи Нижнего мира',T.NETHER_BRICK,T.NETHER_BRICK,T.NETHER_BRICK,{hard:2,tool:'pick',req:0});
def(ID.BLACKSTONE,'Чернит',T.BLACKSTONE,T.BLACKSTONE,T.BLACKSTONE,{hard:2,tool:'pick',req:0});
def(ID.GLOWSTONE,'Светокамень Нижнего мира',T.GLOWSTONE,T.GLOWSTONE,T.GLOWSTONE,{hard:.3,snd:'glass',lr:12,emit:true,drops:[[ID.GLOWSTONE,1]]});
def(ID.NETHER_PORTAL,'Портал в Нижний мир',T.PORTAL,T.PORTAL,T.PORTAL,{solid:false,opaque:false,cross:true,hard:-1,emit:true});
def(ID.BASALT,'Базальт',T.BASALT,T.BASALT,T.BASALT,{hard:1.5,tool:'pick',req:0});
def(ID.SHROOMLIGHT,'Грибосвет',T.SHROOMLIGHT,T.SHROOMLIGHT,T.SHROOMLIGHT,{hard:1,lr:10,emit:true});
def(ID.QUARTZ_BLOCK,'Кварцевый блок',T.QUARTZ_BLOCK,T.QUARTZ_BLOCK,T.QUARTZ_BLOCK,{hard:.8,tool:'pick',req:0});
def(ID.MYCELIUM,'Мицелий',T.MYCELIUM,T.DIRT,T.MYCELIUM,{hard:.6,snd:'grass',tool:'shovel',drops:[[ID.DIRT,1]]});
const SOLID=new Uint8Array(NB),OPAQUE=new Uint8Array(NB),LIQ=new Uint8Array(NB),PART=new Uint8Array(NB);
for(let i=0;i<NB;i++)if(defs[i]){PART[i]=defs[i].part?1:0;}
/* не-кубические блоки: ступеньки (70-77), забор (78), двери (79-94). Бокс: [x0,y0,z0,x1,y1,z1] внутри клетки */
const FD=[[0,-1],[1,0],[0,1],[-1,0]];
function partBoxes(b,x,y,z,g,mesh){
  // Authored non-cubic workstations. The same boxes drive chunk meshes,
  // held-item models, ray selection and player collision.
  const shape=defs[b]&&defs[b].shape;
  if(shape){
    const shapes={
      anvil:[
        [.24,0,.22,.76,.09,.78], [.32,.09,.30,.68,.22,.70],
        [.24,.22,.22,.76,.42,.78], [.12,.42,.22,.88,.58,.82],
        [.03,.48,.36,.27,.60,.64], [.88,.47,.40,.98,.58,.60],
        [.17,.58,.28,.83,.64,.72]
      ],
      enchanting_table:[
        [.08,0,.08,.92,.16,.92], [.16,.16,.16,.84,.24,.84],
        [.39,.24,.39,.61,.79,.61], [.16,.76,.16,.84,.84,.84],
        [.04,.84,.06,.96,.94,.94], [.20,.91,.14,.50,.96,.86],
        [.50,.91,.14,.80,.96,.86], [.47,.88,.42,.53,.99,.58]
      ],
      brewing_stand:[
        [.18,0,.18,.82,.10,.82], [.43,.10,.43,.57,.76,.57],
        [.37,.70,.37,.63,.84,.63], [.08,.76,.42,.92,.84,.58],
        [.08,.76,.42,.25,.84,.58], [.75,.76,.42,.92,.84,.58],
        [.37,0,.37,.46,.28,.46], [.54,0,.37,.63,.28,.46],
        [.20,.70,.20,.31,.86,.38], [.69,.70,.62,.80,.86,.80]
      ],
      stonecutter:[
        [0,0,0,1,.18,1], [.08,.18,.08,.92,.30,.92],
        [.34,.28,.32,.66,.74,.68], [.30,.70,.28,.70,.77,.72],
        [.22,.74,.45,.78,.85,.55], [.22,.84,.45,.78,.95,.55]
      ],
      smithing_table:[
        [.08,.72,.08,.92,.94,.92], [.14,.15,.14,.28,.72,.28],
        [.72,.15,.14,.86,.72,.28], [.14,.15,.72,.28,.72,.86],
        [.72,.15,.72,.86,.72,.86], [.08,.82,.08,.92,.94,.92]
      ],
      grindstone:[
        [.12,0,.18,.25,.69,.34], [.75,0,.18,.88,.69,.34],
        [.13,.62,.18,.87,.75,.34], [.25,.68,.38,.75,.80,.62],
        [.28,.37,.40,.72,.68,.60], [.34,.39,.44,.66,.66,.56],
        [.40,.43,.47,.60,.62,.53], [.42,.48,.20,.58,.54,.80]
      ],
      loom:[
        [.10,0,.12,.24,.78,.25], [.76,0,.12,.90,.78,.25],
        [.10,0,.75,.24,.78,.88], [.76,0,.75,.90,.78,.88],
        [.06,.72,.08,.94,.86,.92], [.12,.86,.12,.88,.96,.88],
        [.18,.28,.12,.82,.36,.88]
      ],
      cartography_table:[
        [.06,.72,.06,.94,.86,.94], [.12,0,.12,.25,.72,.25],
        [.75,0,.12,.88,.72,.25], [.12,0,.75,.25,.72,.88],
        [.75,0,.75,.88,.72,.88], [.18,.86,.18,.82,.94,.82]
      ],
      fletching_table:[
        [.08,.70,.08,.92,.86,.92], [.14,0,.14,.28,.70,.28],
        [.72,0,.14,.86,.70,.28], [.14,0,.72,.28,.70,.86],
        [.72,0,.72,.86,.70,.86], [.27,.86,.27,.73,.94,.73],
        [.36,.94,.36,.64,1,.64]
      ],
      lectern:[
        [.39,0,.39,.61,.62,.61], [.30,.58,.30,.70,.70,.70],
        [.08,.68,.08,.92,.80,.92], [.10,.78,.10,.90,.88,.90],
        [.16,.82,.16,.84,.98,.84], [.21,.91,.18,.79,.97,.82],
        [.43,.82,.44,.57,.96,.56]
      ],
      blast_furnace:[
        [.08,0,.08,.92,.12,.92], [.12,.12,.12,.88,.84,.88],
        [.06,.84,.06,.94,.96,.94], [.24,.25,.06,.76,.67,.14],
        [.34,.30,.14,.66,.62,.18]
      ],
      smoker:[
        [.08,0,.08,.92,.12,.92], [.12,.12,.12,.88,.78,.88],
        [.20,.78,.20,.80,.96,.80], [.30,.86,.30,.70,1,.70],
        [.30,.34,.10,.70,.64,.16]
      ],
      thin_carpet:[[0,.015,0,1,.075,1]],
      moss_patch:[[.02,.01,.03,.96,.07,.97],[.08,.07,.18,.24,.12,.34],[.42,.07,.38,.62,.13,.57],[.71,.07,.62,.92,.12,.88]],
      petal_layer:[[.05,.015,.06,.95,.055,.94],[.14,.055,.18,.42,.085,.47],[.55,.055,.52,.88,.085,.82]],
      snow_layer:[[0,0,0,1,.125,1]],
      lily_pad:[[.08,.025,.08,.92,.075,.92],[.43,.025,.08,.57,.09,.92],[.46,.04,.08,.54,.06,.92]],
      bamboo:[
        [.17,0,.18,.27,1,.28],[.63,0,.67,.73,.84,.77],[.38,0,.48,.45,.63,.54],
        [.16,.22,.17,.28,.25,.29],[.16,.48,.17,.28,.51,.29],[.16,.75,.17,.28,.78,.29],
        [.62,.22,.66,.74,.25,.78],[.62,.48,.66,.74,.51,.78]
      ],
      sugar_cane:[ [.42,0,.42,.58,1,.58],[.22,0,.23,.34,.82,.35],[.66,0,.66,.76,.72,.76],[.40,.28,.40,.60,.31,.60],[.40,.61,.40,.60,.64,.60] ],
      pointed_dripstone:[ [.27,0,.27,.73,.18,.73],[.34,.18,.34,.66,.38,.66],[.41,.38,.41,.58,.58,.58],[.46,.58,.46,.54,.78,.54],[.49,.78,.49,.51,.96,.51] ],
      amethyst_bud_small:[ [.42,.12,.42,.58,.62,.58],[.28,.34,.28,.72,.66,.72],[.38,.04,.38,.62,.16,.62] ],
      amethyst_bud_medium:[ [.38,.08,.38,.62,.72,.62],[.23,.30,.23,.77,.76,.77],[.32,.18,.32,.68,.28,.68] ],
      amethyst_bud_large:[ [.34,.06,.34,.66,.82,.66],[.18,.28,.18,.82,.75,.82],[.28,.15,.28,.72,.24,.72],[.22,.42,.22,.78,.88,.78] ],
      amethyst_cluster:[ [.43,0,.43,.57,.24,.57],[.30,.18,.30,.70,.64,.70],[.20,.42,.20,.80,.84,.80],[.39,.56,.39,.61,.98,.61],[.07,.48,.07,.40,.82,.40],[.60,.46,.60,.93,.80,.93] ],
      turtle_eggs:[ [.12,.02,.12,.42,.23,.42],[.16,.23,.16,.38,.29,.38],[.53,.02,.16,.84,.23,.46],[.57,.23,.20,.80,.29,.42],[.35,.02,.55,.65,.24,.86],[.40,.24,.60,.60,.30,.82] ],
      sea_pickle:[ [.20,.03,.20,.34,.36,.34],[.43,.03,.43,.57,.55,.57],[.66,.03,.66,.80,.42,.80],[.25,.34,.25,.29,.43,.29],[.47,.52,.47,.53,.63,.53] ],
      ice_spike:[ [.23,0,.23,.77,.14,.77],[.32,.14,.32,.68,.38,.68],[.40,.38,.40,.60,.65,.60],[.45,.65,.45,.55,.86,.55],[.48,.86,.48,.52,1,.52] ],
      pebble_pile:[ [.08,.02,.12,.44,.24,.49],[.34,.02,.42,.72,.31,.78],[.62,.02,.16,.91,.22,.48],[.22,.02,.60,.58,.19,.92],[.65,.02,.57,.88,.16,.88] ],
      ash_pile:[ [.08,.015,.12,.92,.07,.88],[.16,.07,.20,.84,.14,.80],[.27,.14,.30,.72,.20,.68] ],
      crystal_shard:[ [.13,.03,.18,.38,.68,.43],[.18,.68,.23,.33,.96,.38],[.43,.02,.42,.66,.88,.65],[.58,.01,.59,.83,.55,.86],[.70,.03,.18,.86,.61,.34] ],
      cloud_pillar:[ [.34,0,.34,.66,.76,.66],[.20,.76,.20,.80,.90,.80],[.12,.90,.12,.88,1,.88] ],
      crystal_lantern:[ [.35,0,.35,.65,.10,.65],[.20,.10,.20,.80,.18,.80],[.12,.18,.12,.88,.83,.88],[.20,.83,.20,.80,.92,.80],[.35,.92,.35,.65,1,.65],[.24,.26,.24,.76,.75,.76] ],
      amber_lantern:[ [.32,0,.32,.68,.10,.68],[.18,.10,.18,.82,.18,.82],[.12,.18,.12,.88,.82,.88],[.18,.82,.18,.82,.90,.82],[.32,.90,.32,.68,1,.68],[.27,.27,.27,.73,.74,.73] ],
      wall_lichen:[ [0,.04,.08,1,.10,.92],[.02,.13,.04,.16,.17,.96],[.78,.12,.08,.94,.18,.88],[.08,.05,.08,.92,.09,.92] ]
    };
    if(shapes[shape])return shapes[shape].map(q=>q.slice());
  }
  if(b>=ID.BED_FOOT_0&&b<=ID.BED_HEAD_3){
    const isHead=b>=ID.BED_HEAD_0,dir=isHead?b-ID.BED_HEAD_0:b-ID.BED_FOOT_0;
    const B=[[0,0,0,1,.12,1],[0,.12,0,1,.56,1]];
    if(isHead){
      const pillow=dir===0?[0,.56,0,1,.68,.28]:dir===1?[.72,.56,0,1,.68,1]:dir===2?[0,.56,.72,1,.68,1]:[0,.56,0,.28,.68,1];
      B.push(pillow);
    }
    return B;
  }
  if(b>=70&&b<=77){const d=FD[(b-70)&3],B=[[0,0,0,1,.5,1]];B.push(d[0]<0?[0,.5,0,.5,1,1]:d[0]>0?[.5,.5,0,1,1,1]:d[1]<0?[0,.5,0,1,1,.5]:[0,.5,.5,1,1,1]);return B;}
  if(b===78){
    // Меш (mesh=true): пост высотой ровно 1 блок + две перекладины (в клетку, без вылезания за её пределы
    // и без выхода UV за границы тайла). Коллизия (mesh=false): пост и все перекладины высотой 1.5,
    // чтобы нельзя было пройти сквозь «щели» между перекладинами и запрыгнуть на перекладину.
    const B=[[.375,0,.375,.625,mesh?1:1.5,.625]];
    const canConnect=nb=>nb===78||(!!SOLID[nb]&&!PART[nb]&&(!!OPAQUE[nb]||nb===ID.GLASS||nb===ID.ICE||nb===ID.GLOW));
    for(let k=0;k<4;k++){
      const d=FD[k],nb=g(x+d[0],y,z+d[1]);if(!canConnect(nb))continue;
      const A=k===0?[.4375,0,0,.5625,0,.375]:k===1?[.625,0,.4375,1,0,.5625]:k===2?[.4375,0,.625,.5625,0,1]:[0,0,.4375,.375,0,.5625];
      if(mesh){
        B.push([A[0],.375,A[2],A[3],.5625,A[5]]);
        B.push([A[0],.75,A[2],A[3],.9375,A[5]]);
      }else B.push([A[0],0,A[2],A[3],1.5,A[5]]);
    }
    return B;
  }
  const code=b>=87?b-87:b-79,f=code>>1,sd=(code&1)?(f+1)&3:f;
  return [sd===0?[0,0,0,1,1,.1875]:sd===1?[.8125,0,0,1,1,1]:sd===2?[0,0,.8125,1,1,1]:[0,0,0,.1875,1,1]];
}
const gW=function(a,b,c){return world&&world.loaded(a,c)?world.get(a,b,c):ID.AIR;};
/* Луч против «частичных» блоков (забор, ступени, двери): попадание только в реальную форму, а не во всю клетку. */
function rayPartHit(b,x,y,z,ox,oy,oz,dx,dy,dz,maxD){
  const B=partBoxes(b,x,y,z,gW,false),o=[ox-x,oy-y,oz-z],d=[dx,dy,dz];
  let best=null;
  for(let i=0;i<B.length;i++){
    const q=B[i],mn=[q[0],q[1],q[2]],mx=[q[3],Math.min(q[4],1),q[5]];
    let t0=0,t1=1e9,ax=-1,sg=0,ok=true;
    for(let a=0;a<3;a++){
      if(Math.abs(d[a])<1e-9){if(o[a]<mn[a]||o[a]>mx[a]){ok=false;break;}continue;}
      let ta=(mn[a]-o[a])/d[a],tb=(mx[a]-o[a])/d[a],sn=-1;
      if(ta>tb){const tt=ta;ta=tb;tb=tt;sn=1;}
      if(ta>t0){t0=ta;ax=a;sg=sn;}
      if(tb<t1)t1=tb;
      if(t0>t1){ok=false;break;}
    }
    if(!ok||t0>maxD)continue;
    if(!best||t0<best.t)best={t:t0,nx:ax===0?sg:0,ny:ax===1?sg:0,nz:ax===2?sg:0,inside:ax<0};
  }
  return best;
}
for(let i=0;i<NB;i++)if(defs[i]){SOLID[i]=defs[i].solid?1:0;OPAQUE[i]=defs[i].opaque?1:0;LIQ[i]=defs[i].liquid?1:0;}
const WOOLS={};WOOLS[ID.WOOLW]=1;WOOLS[ID.WOOLR]=1;WOOLS[ID.WOOLB]=1;
const LOGS={}; LOGS[ID.LOG]=1;LOGS[ID.SLOG]=1;LOGS[ID.BLOG]=1;LOGS[ID.JLOG]=1;

/* ---------- предметы ---------- */
const items={};
function item(id,name,o){items[id]=Object.assign({name:name,stack:64},o||{});}
item(IT.STICK,'Палка',{fuel:5});
item(IT.COAL,'Уголь',{fuel:80});
item(IT.IRON,'Железный слиток');
item(IT.GOLD,'Золотой слиток');
item(IT.COPPER,'Медный слиток');
item(IT.DOOR,'Деревянная дверь');
item(IT.DIAMOND,'Алмаз');
item(IT.APPLE,'Яблоко',{food:4,sat:2.4});
item(IT.PORK,'Сырая свинина',{food:3,sat:1.8});
item(IT.PORK_C,'Жареная свинина',{food:8,sat:12.8});
item(IT.BEEF,'Сырая говядина',{food:3,sat:1.8});
item(IT.STEAK,'Стейк',{food:8,sat:12.8});
item(IT.MUTTON,'Сырая баранина',{food:2,sat:1.2});
item(IT.MUTTON_C,'Жареная баранина',{food:6,sat:9.6});
item(IT.FLESH,'Гнилая плоть',{food:2,sat:.4});
item(IT.BONE,'Кость');
item(IT.POWDER,'Порох');
const TIERS=[{n:['деревянная','деревянный'],speed:2,dur:59},{n:['каменная','каменный'],speed:4,dur:131},{n:['железная','железный'],speed:6,dur:250},{n:['алмазная','алмазный'],speed:8,dur:1561}];
const TOOLS=[['pick','Кирка',0,IT.PICK,2],['axe','Топор',1,IT.AXE,3],['shovel','Лопата',0,IT.SHOVEL,1],['sword','Меч',1,IT.SWORD,4]];
TOOLS.forEach(function(t){
  TIERS.forEach(function(ti,k){
    item(t[3]+k,t[1]+' '+ti.n[t[2]],{stack:1,tool:t[0],tier:k,mat:k,speed:ti.speed,dmg:t[4]+k,dur:ti.dur});
  });
});
/* золотые инструменты и мотыги */
[['pick','Кирка',IT.GPICK,2,'Золотая'],['axe','Топор',IT.GAXE,3,'Золотой'],['shovel','Лопата',IT.GSHOVEL,1,'Золотая'],['sword','Меч',IT.GSWORD,4,'Золотой']].forEach(function(t){
  item(t[2],t[4]+' '+t[1].toLowerCase(),{stack:1,tool:t[0],tier:0,mat:4,speed:12,dmg:t[3],dur:32});
});
TIERS.forEach(function(ti,k){item(IT.HOE+k,'Мотыга '+ti.n[1].replace(/ый$/,'ая').replace(/ой$/,'ая'),{stack:1,tool:'hoe',tier:k,mat:k,speed:ti.speed,dmg:1,dur:ti.dur});});
item(IT.HOE+4,'Золотая мотыга',{stack:1,tool:'hoe',tier:0,mat:4,speed:12,dmg:1,dur:32});
item(IT.SEEDS,'Семена пшеницы');
item(IT.WHEAT,'Пшеница');
item(IT.BREAD,'Хлеб',{food:5,sat:6});
item(IT.LEATHER,'Кожа');
item(IT.STRING,'Нить');
item(IT.FLINT,'Кремень');
item(IT.ARROW,'Стрела');
item(IT.BOW,'Лук',{stack:1,bow:true,dur:384});
item(IT.BUCKET,'Ведро',{stack:1});
item(IT.BUCKET_W,'Ведро с водой',{stack:1});
item(IT.BUCKET_L,'Ведро с лавой',{stack:1,fuel:1000});
item(IT.FSTEEL,'Огниво',{stack:1,dur:65});
item(IT.GAPPLE,'Золотое яблоко',{food:4,sat:9.6,heal:8});
item(IT.FEATHER,'Перо');
item(IT.CHICKEN,'Сырая курица',{food:2,sat:1.2});
item(IT.CHICKEN_C,'Жареная курица',{food:6,sat:7.2});
item(IT.GOLD_NUGGET,'Золотой самородок');item(IT.EMERALD,'Изумруд');item(IT.QUARTZ,'Незер-кварц');
item(IT.GHAST_TEAR,'Слеза гаста');item(IT.ENDER_PEARL,'Жемчуг Эндера');item(IT.BLAZE_ROD,'Огненный стержень',{fuel:120});
item(IT.NETHER_BRICK_ITEM,'Кирпич Нижнего мира');item(IT.FIRE_CHARGE,'Огненный заряд',{stack:64});item(IT.BLAZE_POWDER,'Огненный порошок',{fuel:30});
item(IT.NETHERITE_SCRAP,'Обломок незерита');item(IT.NETHERITE_INGOT,'Слиток незерита');item(IT.SLIMEBALL,'Сгусток слизи');item(IT.MAGMA_CREAM,'Магмовый крем',{fuel:20});item(IT.HONEY_BOTTLE,'Бутылочка мёда',{food:6,sat:4.8});item(IT.CARROT,'Морковь',{food:3,sat:3.6});item(IT.GOLDEN_CARROT,'Золотая морковь',{food:6,sat:14.4});item(IT.PUMPKIN,'Тыква');item(IT.PUMPKIN_PIE,'Тыквенный пирог',{food:8,sat:4.8});item(IT.RAW_FISH,'Сырая рыба',{food:2,sat:1.2});item(IT.COOKED_FISH,'Жареная рыба',{food:6,sat:9.6});item(IT.PRISMARINE_SHARD,'Осколок призмарина');item(IT.PRISMARINE_CRYSTALS,'Кристаллы призмарина');item(IT.NAUTILUS_SHELL,'Раковина наутилуса');item(IT.HEART_OF_SEA,'Сердце моря');item(IT.ENDER_EYE,'Око Эндера',{stack:16});item(IT.GLOW_BERRIES,'Светящиеся ягоды',{food:2,sat:1.2});item(IT.PHANTOM_MEMBRANE,'Кожа фантома');item(IT.TOTEM,'Тотем бессмертия',{stack:1,food:1,sat:0,heal:20});item(IT.RUBY,'Рубин');item(IT.SAPPHIRE,'Сапфир');
// v5: новые предметы
item(IT.BOWL,'Миска',{stack:16});
item(IT.SADDLE,'Седло',{stack:1});
item(IT.MUSHROOM_STEW,'Грибной суп',{food:6,sat:7.2,stack:1});
item(IT.FISH_PIE,'Рыбный пирог',{food:7,sat:8});
item(IT.SHIELD,'Щит',{stack:1,shield:true,dur:336});
item(IT.NPICK,'Незеритовая кирка',{stack:1,tool:'pick',tier:4,mat:5,speed:9,dmg:5,dur:1872});
item(IT.NAXE,'Незеритовый топор',{stack:1,tool:'axe',tier:4,mat:5,speed:9,dmg:7,dur:1872});
item(IT.NSHOVEL,'Незеритовая лопата',{stack:1,tool:'shovel',tier:4,mat:5,speed:9,dmg:4,dur:1872});
item(IT.NSWORD,'Незеритовый меч',{stack:1,tool:'sword',tier:4,mat:5,speed:9,dmg:8,dur:1872});
// v5 D: удочка, зелья, опыт
item(IT.FISHING_ROD,'Удочка',{stack:1,fishing:true,dur:64});
item(IT.POTION_HEAL,'Зелье лечения',{stack:16,potion:true,heal:8,food:0});
item(IT.POTION_SPEED,'Зелье скорости',{stack:16,potion:true,effect:'speed',durSec:45});
item(IT.POTION_STR,'Зелье силы',{stack:16,potion:true,effect:'str',durSec:45});
item(IT.POTION_NIGHT,'Зелье ночного зрения',{stack:16,potion:true,effect:'night',durSec:90});
item(IT.XP_BOTTLE,'Пузырёк опыта',{stack:16,xpBottle:true});
// v6: уникальные награды заданий (не крафтятся)
item(IT.QUEST_MEDAL,'Медаль исследователя',{stack:1});
item(IT.HERO_BLADE,'Клинок героя',{stack:1,tool:'sword',tier:4,mat:5,speed:10,dmg:10,dur:2200});
item(IT.ANCIENT_RELIC,'Древняя реликвия',{stack:1});
item(IT.VILLAGE_CREST,'Герб деревни',{stack:1});
item(IT.EXPLORER_MAP,'Карта исследователя',{stack:1});
item(IT.WARDEN_TROPHY,'Трофей Стража',{stack:1});
item(IT.WARDEN_BLADE,'Клинок Стража',{stack:1,tool:'sword',tier:4,mat:5,speed:11,dmg:12,dur:2800});
item(IT.WARDEN_CORE,'Ядро Стража',{stack:16});


const ARMOR=[
  {base:IT.ARM_L,mat:'leather',names:['Кожаный шлем','Кожаная куртка','Кожаные штаны','Кожаные ботинки'],def:[1,3,2,1],dur:[55,80,75,65]},
  {base:IT.ARM_I,mat:'iron',names:['Железный шлем','Железный нагрудник','Железные поножи','Железные ботинки'],def:[2,6,5,2],dur:[165,240,225,195]},
  {base:IT.ARM_G,mat:'gold',names:['Золотой шлем','Золотой нагрудник','Золотые поножи','Золотые ботинки'],def:[2,5,3,1],dur:[77,112,105,91]},
  {base:IT.ARM_D,mat:'diamond',names:['Алмазный шлем','Алмазный нагрудник','Алмазные поножи','Алмазные ботинки'],def:[3,8,6,3],dur:[363,528,495,429]},
  {base:IT.ARM_N,mat:'netherite',names:['Незеритовый шлем','Незеритовый нагрудник','Незеритовые поножи','Незеритовые ботинки'],def:[3,8,6,3],dur:[436,634,594,515]}
];
ARMOR.forEach(function(a,mi){for(let i=0;i<4;i++)item(a.base+i,a.names[i],{stack:1,armor:i,def:a.def[i],dur:a.dur[i],amat:mi});});
function info(id){return defs[id]||items[id];}
function itemMetaSafe(id){const n=Number(id);return Number.isInteger(n)&&n>=0?items[n]||null:null;}
function stackMax(id){const it=itemMetaSafe(id);return defs[id]?64:(it&&it.stack)||1;}
function isBlockItem(id){const meta=items[id];return !!defs[id]||!!(meta&&Number.isInteger(meta.placeBlock)&&defs[meta.placeBlock]);}
function creativeCategoryMatches(id,isBlock,tab){
  const meta=items[id]||{},placeDef=Number.isInteger(meta.placeBlock)?defs[meta.placeBlock]:null;
  const baseInfo=info(id);
  const nm=((baseInfo&&baseInfo.name||('item'+id))+' '+(placeDef&&placeDef.name||'')).toLowerCase();
  const category=String(meta.category||'').toLowerCase();
  const equipment=!!(meta.tool||meta.armor!==undefined||meta.shield||meta.dmg||meta.bow||meta.fishing);
  if(tab==='all')return true;
  if(tab==='blocks')return !!isBlock;
  if(tab==='items')return !isBlock&&!equipment;
  if(tab==='materials')return !isBlock&&(['material','ingredient','dye'].includes(category)||/руда|слиток|пыль|порошок|осколок|кристалл|самоцвет/.test(nm));
  if(tab==='stations')return category==='station';
  if(tab==='potions')return !!meta.potion||category==='potion';
  if(tab==='enchantments')return category==='enchantment'||!!meta.enchantment||!!meta.enchantKey;
  if(tab==='decor')return ['decor','concrete','glass','terracotta','candle','bed','banner','shulker'].includes(category);
  if(tab==='food')return category==='food'||Number.isFinite(meta.food);
  if(tab==='nature')return (isBlock||!!placeDef)&&/трава|земля|песок|гравий|лист|бревн|дерев|цвет|гриб|папорот|снег|лёд|мох|хвоя|коралл|водорос|хорус/i.test(nm);
  if(tab==='nether')return /нижн|незер|пиглин|блейз|магм|базальт|чернит|душ|грибосвет|багров|искаж|адск|кварцевая руда/i.test(nm);
  if(tab==='dimensions')return /эндер|края|дракон|пурпур|хорус|эфир|облач|серебр|мифрил|элитр|кристалл края/i.test(nm);
  if(tab==='equipment')return !isBlock&&equipment;
  return false;
}
// Catalog station/decor items are inventory aliases of real placeable blocks.
function placeableBlockId(id){
  if(Number.isInteger(id)&&defs[id])return id;
  const meta=itemMetaSafe(id),blockId=meta&&Number(meta.placeBlock);
  return Number.isInteger(blockId)&&defs[blockId]?blockId:null;
}
function matId(k){return [ID.PLANKS,ID.COBBLE,IT.IRON,IT.DIAMOND][k];}

/* ---------- рецепты ---------- */
const RECIPES=[];
function specOk(spec,v){
  if(spec===null)return !v;
  if(!v)return false;
  if(spec==='#log')return !!LOGS[v];
  if(spec==='#wool')return !!WOOLS[v];
  return v===spec;
}
function shaped(rows,map,out,n){
  const h=rows.length,w=Math.max.apply(null,rows.map(function(r){return r.length;}));
  const cells=rows.map(function(r){const a=[];for(let x=0;x<w;x++){const ch=r[x]||' ';a.push(ch===' '?null:map[ch]);}return a;});
  RECIPES.push({w:w,h:h,cells:cells,out:out,n:n||1});
}
shaped(['L'],{L:'#log'},ID.PLANKS,4);
shaped(['P','P'],{P:ID.PLANKS},IT.STICK,4);
shaped(['PP','PP'],{P:ID.PLANKS},ID.CRAFT,1);
shaped(['C','S'],{C:IT.COAL,S:IT.STICK},ID.TORCH,4);
shaped(['CCC','C C','CCC'],{C:ID.COBBLE},ID.FURNACE,1);
shaped(['SS','SS'],{S:ID.SAND},ID.SANDSTONE,1);
shaped(['PP','PP'],{P:ID.COBBLE},ID.BRICK,1);
shaped(['P  ','PP ','PPP'],{P:ID.PLANKS},ID.STAIRP,4);
shaped(['C  ','CC ','CCC'],{C:ID.COBBLE},ID.STAIRC,4);
shaped(['PSP','PSP'],{P:ID.PLANKS,S:IT.STICK},ID.FENCE,3);
shaped(['PP','PP','PP'],{P:ID.PLANKS},IT.DOOR,3);
shaped(['GG','GG'],{G:IT.COAL},ID.GLOW,1);
for(let k=0;k<4;k++){
  const m=matId(k),s=IT.STICK;
  shaped(['MMM',' S ',' S '],{M:m,S:s},IT.PICK+k,1);
  shaped(['MM','MS',' S'],{M:m,S:s},IT.AXE+k,1);
  shaped(['M','S','S'],{M:m,S:s},IT.SHOVEL+k,1);
  shaped(['M','M','S'],{M:m,S:s},IT.SWORD+k,1);
}

/* золотые, мотыги, броня и прочее */
[[IT.GOLD,IT.GPICK,IT.GAXE,IT.GSHOVEL,IT.GSWORD,IT.HOE+4]].forEach(function(a){
  shaped(['MMM',' S ',' S '],{M:a[0],S:IT.STICK},a[1],1);shaped(['MM','MS',' S'],{M:a[0],S:IT.STICK},a[2],1);
  shaped(['M','S','S'],{M:a[0],S:IT.STICK},a[3],1);shaped(['M','M','S'],{M:a[0],S:IT.STICK},a[4],1);
  shaped(['MM',' S',' S'],{M:a[0],S:IT.STICK},a[5],1);
});
for(let k=0;k<4;k++)shaped(['MM',' S',' S'],{M:matId(k),S:IT.STICK},IT.HOE+k,1);
[[IT.LEATHER,IT.ARM_L],[IT.IRON,IT.ARM_I],[IT.GOLD,IT.ARM_G],[IT.DIAMOND,IT.ARM_D]].forEach(function(a){
  const m={M:a[0]};
  shaped(['MMM','M M'],m,a[1],1);shaped(['M M','MMM','MMM'],m,a[1]+1,1);
  shaped(['MMM','M M','M M'],m,a[1]+2,1);shaped(['M M','M M'],m,a[1]+3,1);
});
shaped(['WWW'],{W:IT.WHEAT},IT.BREAD,1);
shaped([' ST','S T',' ST'],{S:IT.STICK,T:IT.STRING},IT.BOW,1);
shaped(['F','S','E'],{F:IT.FLINT,S:IT.STICK,E:IT.FEATHER},IT.ARROW,4);
shaped(['I I',' I '],{I:IT.IRON},IT.BUCKET,1);
shaped(['I I',' I '],{I:IT.COPPER},IT.BUCKET,1);
shaped(['I','F'],{I:IT.IRON,F:IT.FLINT},IT.FSTEEL,1);
shaped(['GGG','GAG','GGG'],{G:IT.GOLD,A:IT.APPLE},IT.GAPPLE,1);
shaped(['PPP','P P','PPP'],{P:ID.PLANKS},ID.CHEST,1);
shaped(['GSG','SGS','GSG'],{G:IT.POWDER,S:ID.SAND},ID.TNT,1);
shaped(['WWW','PPP'],{W:'#wool',P:ID.PLANKS},ID.BED,1);
shaped(['SS','SS'],{S:ID.STONE},ID.STONEBR,4);
shaped(['NN','NN'],{N:IT.NETHER_BRICK_ITEM},ID.NETHER_BRICK,4);
shaped(['QQ','QQ'],{Q:IT.QUARTZ},ID.QUARTZ_BLOCK,1);
shaped(['G'],{G:IT.GOLD},IT.GOLD_NUGGET,9);
shaped(['NNN','NNN','NNN'],{N:IT.GOLD_NUGGET},IT.GOLD,1);
shaped(['BB'],{B:IT.BLAZE_ROD},IT.BLAZE_POWDER,4);
shaped(['PBC'],{P:IT.POWDER,B:IT.BLAZE_POWDER,C:IT.COAL},IT.FIRE_CHARGE,3);
[[IT.IRON,ID.IRONB],[IT.GOLD,ID.GOLDB],[IT.DIAMOND,ID.DIAMONDB],[IT.COAL,ID.COALB]].forEach(function(a){
  shaped(['MMM','MMM','MMM'],{M:a[0]},a[1],1);shaped(['B'],{B:a[1]},a[0],9);
});
/* новые рецепты: редкие ресурсы, еда и материалы Нижнего мира */
shaped(['SSS','SGS','SSS'],{S:IT.NETHERITE_SCRAP,G:IT.GOLD},IT.NETHERITE_INGOT,1);
// v5: новые крафты
shaped(['P P',' P '],{P:ID.PLANKS},IT.BOWL,4);
shaped(['MM',' B'],{M:ID.MUSHR,B:IT.BOWL},IT.MUSHROOM_STEW,1);
shaped(['L L','LLL',' L '],{L:IT.LEATHER},IT.SADDLE,1);
shaped(['WWW','WPW'],{W:IT.WHEAT,P:IT.RAW_FISH},IT.FISH_PIE,1);
shaped(['PPP','PIP','PPP'],{P:ID.PLANKS,I:IT.IRON},IT.SHIELD,1);
shaped(['NNN',' N ',' S '],{N:IT.NETHERITE_INGOT,S:IT.STICK},IT.NPICK,1);
shaped(['NN','NS',' S'],{N:IT.NETHERITE_INGOT,S:IT.STICK},IT.NAXE,1);
shaped(['N','S','S'],{N:IT.NETHERITE_INGOT,S:IT.STICK},IT.NSHOVEL,1);
shaped(['N','N','S'],{N:IT.NETHERITE_INGOT,S:IT.STICK},IT.NSWORD,1);
shaped(['NNN','N N'],{N:IT.NETHERITE_INGOT},IT.ARM_N,1);
shaped(['N N','NNN','NNN'],{N:IT.NETHERITE_INGOT},IT.ARM_N+1,1);
shaped(['NNN','N N','N N'],{N:IT.NETHERITE_INGOT},IT.ARM_N+2,1);
shaped(['N N','N N'],{N:IT.NETHERITE_INGOT},IT.ARM_N+3,1);
// v5 D: крафты удочки и зелий (упрощённо)
shaped(['  S',' ST','S T'],{S:IT.STICK,T:IT.STRING},IT.FISHING_ROD,1);
shaped(['G','B'],{G:IT.GLOW_BERRIES,B:IT.BOWL},IT.POTION_NIGHT,1);
shaped(['R','B'],{R:IT.RUBY,B:IT.BOWL},IT.POTION_HEAL,1);
shaped(['S','B'],{S:IT.POWDER,B:IT.BOWL},IT.POTION_SPEED,1);
shaped(['L','B'],{L:IT.BLAZE_POWDER,B:IT.BOWL},IT.POTION_STR,1);
shaped(['G','G','G'],{G:IT.GAPPLE},IT.XP_BOTTLE,1);


shaped(['BS'],{B:IT.BLAZE_POWDER,S:IT.SLIMEBALL},IT.MAGMA_CREAM,1);
shaped(['NNN','NCN','NNN'],{N:IT.GOLD_NUGGET,C:IT.CARROT},IT.GOLDEN_CARROT,1);
shaped(['WPA'],{W:IT.WHEAT,P:IT.PUMPKIN,A:IT.APPLE},IT.PUMPKIN_PIE,1);
shaped(['EP'],{E:IT.ENDER_PEARL,P:IT.BLAZE_POWDER},IT.ENDER_EYE,1);
shaped(['QG'],{Q:IT.QUARTZ,G:IT.GOLD_NUGGET},IT.RUBY,2);
shaped(['QD'],{Q:IT.QUARTZ,D:IT.DIAMOND},IT.SAPPHIRE,2);
shaped(['GA'],{G:ID.GLOW,A:IT.APPLE},IT.GLOW_BERRIES,2);
function matchRecipe(g,size){
  let minx=9,miny=9,maxx=-1,maxy=-1;
  for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(g[y*size+x]){if(x<minx)minx=x;if(x>maxx)maxx=x;if(y<miny)miny=y;if(y>maxy)maxy=y;}
  if(maxx<0)return null;
  const w=maxx-minx+1,h=maxy-miny+1;
  for(let i=0;i<RECIPES.length;i++){
    const r=RECIPES[i];if(r.w!==w||r.h!==h)continue;
    for(let flip=0;flip<2;flip++){
      let ok=true;
      for(let y=0;y<h&&ok;y++)for(let x=0;x<w;x++){
        if(!specOk(r.cells[y][flip?w-1-x:x],g[(miny+y)*size+minx+x])){ok=false;break;}
      }
      if(ok)return r;
    }
  }
  return null;
}
/* плавка */
const SMELT={};
SMELT[ID.IRON]=IT.IRON;SMELT[ID.COPPER]=IT.COPPER;SMELT[ID.GOLD]=IT.GOLD;SMELT[ID.SAND]=ID.GLASS;SMELT[ID.COBBLE]=ID.STONE;
SMELT[IT.CHICKEN]=IT.CHICKEN_C;SMELT[IT.PORK]=IT.PORK_C;SMELT[IT.BEEF]=IT.STEAK;SMELT[IT.MUTTON]=IT.MUTTON_C;SMELT[IT.RAW_FISH]=IT.COOKED_FISH;
SMELT[ID.JLOG]=IT.COAL;SMELT[ID.LOG]=IT.COAL;SMELT[ID.SLOG]=IT.COAL;SMELT[ID.BLOG]=IT.COAL;SMELT[ID.NETHERRACK]=IT.NETHER_BRICK_ITEM;
function fuelValue(id){
  if(id===ID.PLANKS||LOGS[id]||id===ID.CRAFT)return 15;
  if(isBlockItem(id))return 0;
  return items[id].fuel||0;
}
const BIOME={OCEAN:0,BEACH:1,PLAINS:2,FOREST:3,BIRCH:4,DESERT:5,TAIGA:6,TUNDRA:7,MOUNTAIN:8,RIVER:9,SWAMP:10,JUNGLE:11,BADLANDS:12,MUSHROOM:18,CHERRY:19,SAVANNA:20,MANGROVE:21,ICE_SPIKES:22};
const BNAME=['Океан','Пляж','Равнина','Лес','Берёзовый лес','Пустыня','Тайга','Снежная тундра','Горы','Река','Болото','Джунгли','Бесплодные земли','Пустоши Нижнего мира','Багровый лес','Искажённый лес','Долина песка душ','Базальтовые дельты','Грибной остров','Вишнёвая роща','Саванна','Мангровые заросли','Ледяные пики'];
// Additional biome IDs are append-only so legacy biome indices stay unchanged.
Object.assign(BIOME,{END_CENTER:23,END_OUTER:24,END_VOID:25,AETHER_GOLD:26,AETHER_SILVER:27,AETHER_CRYSTAL:28,AETHER_FLOAT:29,AETHER_CLOUD:30});
BNAME[23]='Центральный остров Края';BNAME[24]='Внешние острова Края';BNAME[25]='Пустота Края';BNAME[26]='Золотые поля Эфира';BNAME[27]='Серебряные рощи';BNAME[28]='Кристальные пещеры Эфира';BNAME[29]='Парящие острова Эфира';BNAME[30]='Облачное море';

/* ================= МИР: шум, биомы, генерация, меши ================= */
function makeNoise(seed){
  const p=new Uint8Array(512);let s=(seed>>>0)||1;
  const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
  const perm=[];for(let i=0;i<256;i++)perm.push(i);
  for(let i=255;i>0;i--){const j=Math.floor(rnd()*(i+1));const t=perm[i];perm[i]=perm[j];perm[j]=t;}
  for(let i=0;i<512;i++)p[i]=perm[i&255];
  const fade=t=>t*t*t*(t*(t*6-15)+10),lerp=(a,b,t)=>a+(b-a)*t;
  const grad=(h,x,y,z)=>{h&=15;const u=h<8?x:y,v=h<4?y:(h===12||h===14?x:z);return((h&1)?-u:u)+((h&2)?-v:v);};
  function n3(x,y,z){
    const fx=Math.floor(x),fy=Math.floor(y),fz=Math.floor(z);
    const X=fx&255,Y=fy&255,Z=fz&255;x-=fx;y-=fy;z-=fz;
    const u=fade(x),v=fade(y),w=fade(z);
    const A=p[X]+Y,AA=p[A]+Z,AB=p[A+1]+Z,B=p[X+1]+Y,BA=p[B]+Z,BB=p[B+1]+Z;
    return lerp(lerp(lerp(grad(p[AA],x,y,z),grad(p[BA],x-1,y,z),u),lerp(grad(p[AB],x,y-1,z),grad(p[BB],x-1,y-1,z),u),v),
                lerp(lerp(grad(p[AA+1],x,y,z-1),grad(p[BA+1],x-1,y,z-1),u),lerp(grad(p[AB+1],x,y-1,z-1),grad(p[BB+1],x-1,y-1,z-1),u),v),w);
  }
  return {n3:n3,n2:(x,y)=>n3(x,y,0.37)};
}
function hash2(x,z,s){
  let h=Math.imul(x|0,374761393)^Math.imul(z|0,668265263)^Math.imul(s|0,2147483629);
  h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;
}
const K=(cx,cz)=>(cx+4096)*8192+(cz+4096);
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
  genChunk(cx,cz){
    const key=K(cx,cz);
    let task=this._streamJobs.get(key);
    if(!task)task=this.genChunkSteps(cx,cz);
    let step;
    do{step=task.next();}while(!step.done);
    this._streamJobs.delete(key);
    return step.value;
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
  }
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
  }
  inMine(x,y,z){
    const p=this.minePlan(Math.floor(x/MC),Math.floor(z/MC));
    if(!p||Math.abs(y-p.y0)>4)return null;
    for(const r of p.rects)if(x>=r[0]-3&&x<=r[1]+4&&z>=r[2]-3&&z<=r[3]+4)return p;
    return null;
  }
  /* ---------- отрисовка структур в чанк (кусок, попавший в чанк) ---------- */
  // v5 D: храм пустыни — пирамида из песчаника + ловушка-сундук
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
  }
  // v5 D: затонувший корабль в океане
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
  }
  // v5 D: аванпост — башня из булыжника/досок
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
  }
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
  }
  get(x,y,z){
    if(y<0)return (this.dimension==='end'||this.dimension==='aether')?ID.AIR:ID.STONE;if(y>=H)return ID.AIR;
    const c=this.chunks.get(K(x>>4,z>>4));if(!c)return ID.STONE;
    return c.d[(x&15)+(z&15)*16+y*256];
  }
  loaded(x,z){return this.chunks.has(K(x>>4,z>>4));}
  mark(cx,cz){const k=K(cx,cz);if(this.chunks.has(k))this.dirty.add(k);}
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
  }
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
  }
}

// Test-only interface for immutable world-generation baselines. This is absent
// from ordinary game sessions and always creates an isolated World instance.
if (typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('test-api') === '1') {
  window.KubomirTestAPI = {
    generateChunkSnapshot(seed, dimension, cx, cz) {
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
  };
}

/* ---------- меш чанка ---------- */
const FACES=[
  [[1,0,0],[0,1,0],[0,0,1],.58],[[-1,0,0],[0,0,1],[0,1,0],.58],
  [[0,1,0],[0,0,1],[1,0,0],1],[[0,-1,0],[1,0,0],[0,0,1],.42],
  [[0,0,1],[1,0,0],[0,1,0],.76],[[0,0,-1],[0,1,0],[1,0,0],.76]
];
// v6: более выразительное AO
const AOV=[.34,.55,.78,1];
const QA=[0,1,1,0],QB=[0,0,1,1];
function tileUV(t){const u0=(t%32)/32,v0=1-(((t/32)|0)+1)/32,e=.0002;return [u0+e,v0+e,u0+1/32-e,v0+1/32-e];}
function newBuf(){return {P:[],U:[],A:[],I:[]};}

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

/* ================= ТЕКСТУРЫ (процедурные) ================= */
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

/* ================= ТЕКСТУРЫ 32x32: детальный атлас ================= */
const TS=32;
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

const atlasCv=makeAtlasHi();
const atlasCtx=atlasCv.getContext('2d');
const avgCol=[];
for(let id=0;id<NB;id++){
  if(!defs[id])continue;
  const t=defs[id].side,d=atlasCtx.getImageData((t%32)*TS,((t/32)|0)*TS,TS,TS).data;
  let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>128){r+=d[i];g+=d[i+1];b+=d[i+2];n++;}
  avgCol[id]=n?((r/n)<<16|(g/n)<<8|(b/n)):0x888888;
}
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
  const surface=typeof OffscreenCanvas==='function'
    ?new OffscreenCanvas(44,44)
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
// Accessible to browser-based CI without exposing mutable registries.
window.KubomirIconAudit=Object.freeze({run:auditIconRegistry});

const ICON_AUDIT_MODE=new URLSearchParams(location.search).get('test')==='icons';
if(ICON_AUDIT_MODE){
  const report=auditIconRegistry();
  document.documentElement.setAttribute('data-icon-audit',report.ok?'pass':'fail');
  document.documentElement.setAttribute('data-icon-count',String(report.total));
  document.title='Kubomir icon audit: '+(report.ok?'PASS':'FAIL');
  console[report.ok?'info':'error']('KUBOMIR_ICON_AUDIT '+JSON.stringify(report));
  document.body.insertAdjacentHTML('beforeend','<pre id="iconAuditReport"></pre>');
  document.getElementById('iconAuditReport').textContent=JSON.stringify(report,null,2);
}else{
/* ================= THREE: сцена, шейдер, небо ================= */
const $=id=>document.getElementById(id);
const canvas=$('c'),app=$('app');
const renderer=new THREE.WebGLRenderer({canvas:canvas,antialias:false,powerPreference:'default',alpha:false,depth:true,stencil:false,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:false});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,MAX_DEVICE_PIXEL_RATIO));
renderer.autoClear=false;
// v6: меньше работы GPU по умолчанию
try{renderer.shadowMap.enabled=false;}catch(e){}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(75,1,.05,520);
camera.rotation.order='YXZ';scene.add(camera);
// Небо рендерится отдельно: skyCamera имеет постоянную позицию (0,0,0) и
// получает от игровой камеры только ориентацию и проекцию. Поэтому трансляция
// игрока/P.x/P.y/P.z физически не может переместить светила или звёзды.
const skyScene=new THREE.Scene(),skyCamera=new THREE.PerspectiveCamera(75,1,.05,520);
skyCamera.rotation.order='YXZ';skyCamera.position.set(0,0,0);
const handScene=new THREE.Scene(),handCam=new THREE.PerspectiveCamera(55,1,.01,10);
scene.fog=new THREE.Fog(0x87bfe8,40,120);
const ambient=new THREE.AmbientLight(0xffffff,.7),sunLight=new THREE.DirectionalLight(0xffffff,.6);
scene.add(ambient,sunLight);

const atlasTex=new THREE.CanvasTexture(atlasCv);
atlasTex.magFilter=THREE.NearestFilter;atlasTex.minFilter=THREE.NearestMipmapLinearFilter;atlasTex.generateMipmaps=true;atlasTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy?renderer.capabilities.getMaxAnisotropy():4);
// v5: цветное освещение суток — uMoon
const U={uAtlas:{value:atlasTex},uDay:{value:1},uMoon:{value:0},uTint:{value:new THREE.Vector3(1,1,1)},uFog:{value:new THREE.Color(0x87bfe8)},uNear:{value:40},uFar:{value:120},uAlpha:{value:1},uTime:{value:0},uHP:{value:new THREE.Vector4(0,0,0,0)},uCamera:{value:new THREE.Vector3()}};
const VS=`uniform float uTime;attribute vec3 aLight;varying vec2 vUv;varying vec3 vL;varying float vD;varying vec3 vWP;
void main(){vec4 wp=modelMatrix*vec4(position,1.0);
// Слегка колышется верх эмиссионных крестовых блоков (факелы/порталы).

#ifdef WATER
wp.y+=sin(wp.x*1.35+uTime*1.2)*0.045+cos(wp.z*1.1-uTime*.9)*0.035;
#endif
vWP=wp.xyz;vUv=uv;vL=aLight;vec4 mv=viewMatrix*wp;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}`;
const FS='uniform sampler2D uAtlas;uniform float uDay,uMoon,uNear,uFar,uAlpha,uTime;uniform vec3 uTint,uFog,uCamera;uniform vec4 uHP;varying vec3 vWP;varying vec2 vUv;varying vec3 vL;varying float vD;'+
'void main(){vec4 t=texture2D(uAtlas,vUv);if(t.a<0.5)discard;'+
// v6: небо + тёплый блок-свет + мягкий ambient; контрастнее и атмосфернее
'vec3 sk=vec3(vL.y*uDay)*uTint;'+
'float hdist=length(vWP-uHP.xyz);float ht=clamp(1.0-hdist/8.5,0.0,1.0);float hl=uHP.w*ht*ht*(3.0-2.0*ht);'+
'float blv=max(vL.z,hl);'+
'vec3 warm=vec3(1.0,0.78,0.48);vec3 cool=vec3(0.55,0.68,1.0);'+
'vec3 bl=blv*mix(warm,vec3(1.0,0.9,0.7),0.25+0.35*uDay);'+
'vec3 amb=mix(vec3(0.04,0.045,0.07),vec3(0.06,0.07,0.09),uDay);'+
'amb+=cool*uMoon*0.06;'+
'vec3 Lc=max(max(sk,bl),amb);'+
'Lc+=bl*uMoon*0.28;'+
// лёгкий подъём яркости у emissive (vL.z высокий)
'Lc+=blv*blv*vec3(0.24,0.12,0.045);'+
'vec3 c=t.rgb*vL.x*Lc;'+
// лёгкий «contrast curve»
'c=mix(c,c*c*1.05,0.12);\n'+
'#ifdef WATER\nfloat wave=sin(vWP.x*1.7+uTime)*cos(vWP.z*1.35-uTime*.8);float fresnel=pow(1.0-max(dot(normalize(uCamera-vWP),vec3(0.0,1.0,0.0)),0.0),2.0);float caustic=.5+.5*sin(vWP.x*2.1+uTime*1.4)*sin(vWP.z*1.9-uTime);c*=.96+.04*wave;c=mix(c,vec3(.12,.34,.54),.13+fresnel*.2);c+=vec3(.06,.16,.2)*caustic*.12;\n#endif\n'+
'float f=smoothstep(uNear,uFar,vD);c=mix(c,uFog,f);gl_FragColor=vec4(c,uAlpha);}';
const solidMat=new THREE.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide});
const UW=Object.assign({},U,{uAlpha:{value:.74}});
const waterMat=new THREE.ShaderMaterial({uniforms:UW,vertexShader:VS,fragmentShader:FS,side:THREE.DoubleSide,transparent:true,depthWrite:false,defines:{WATER:''}});

function makeGeo(b){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b.P),3));
  g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(b.U),2));
  g.setAttribute('aLight',new THREE.BufferAttribute(new Float32Array(b.A),3));
  g.setIndex(new THREE.BufferAttribute(new Uint32Array(b.I),1));
  g.computeBoundingSphere();return g;
}
function disposeChunkMesh(c){
  if(c.mesh){scene.remove(c.mesh);c.mesh.geometry.dispose();c.mesh=null;}
  if(c.wmesh){scene.remove(c.wmesh);c.wmesh.geometry.dispose();c.wmesh=null;}
}
function meshChunk(w,c){
  const r=buildMesh(w,c);disposeChunkMesh(c);
  if(r.solid.I.length){const m=new THREE.Mesh(makeGeo(r.solid),solidMat);m.position.set(c.cx*CS,0,c.cz*CS);scene.add(m);c.mesh=m;}
  if(r.water.I.length){const m=new THREE.Mesh(makeGeo(r.water),waterMat);m.position.set(c.cx*CS,0,c.cz*CS);m.renderOrder=2;scene.add(m);c.wmesh=m;}
  c.meshed=true;
}

/* небо */
const skyGroup=new THREE.Group();skyScene.add(skyGroup);
// Группа неба остаётся в начале координат skyScene навсегда.
skyGroup.position.set(0,0,0);skyGroup.quaternion.identity();
const domeMat=new THREE.ShaderMaterial({
  uniforms:{uTop:{value:new THREE.Color(0x3f78c8)},uBot:{value:new THREE.Color(0x9fd0f0)}},
  vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'uniform vec3 uTop,uBot;varying float h;void main(){gl_FragColor=vec4(mix(uBot,uTop,smoothstep(-0.05,0.65,h)),1.0);}',
  side:THREE.BackSide,depthWrite:false,depthTest:false});
const dome=new THREE.Mesh(new THREE.SphereGeometry(400,16,10),domeMat);dome.renderOrder=-10;skyGroup.add(dome);
function bodyTex(kind){
  const cv=document.createElement('canvas');cv.width=cv.height=32;const g=cv.getContext('2d');
  if(kind==='sun'){g.fillStyle='#ffd23c';g.fillRect(0,0,32,32);g.fillStyle='#fff3a8';g.fillRect(5,5,22,22);g.fillStyle='#fffbe0';g.fillRect(10,10,12,12);}
  else{g.fillStyle='#c9d0de';g.fillRect(0,0,32,32);g.fillStyle='#aab2c4';[[4,6,7,6],[18,4,8,7],[10,19,9,7],[23,21,5,5]].forEach(r=>g.fillRect(r[0],r[1],r[2],r[3]));}
  const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;return t;
}
const sunMesh=new THREE.Mesh(new THREE.PlaneGeometry(82,82),new THREE.MeshBasicMaterial({map:bodyTex('sun'),fog:false,depthTest:false,depthWrite:false}));
const moonMesh=new THREE.Mesh(new THREE.PlaneGeometry(59,59),new THREE.MeshBasicMaterial({map:bodyTex('moon'),fog:false,depthTest:false,depthWrite:false}));
sunMesh.renderOrder=-9;moonMesh.renderOrder=-9;skyGroup.add(sunMesh,moonMesh);
// v5: звёзды-созвездия — 5 процедурных фигур + медленное вращение
const starGroup=new THREE.Group();starGroup.renderOrder=-8;skyGroup.add(starGroup);
const starMat=new THREE.PointsMaterial({color:0xffffff,size:2.4,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false,depthTest:false});
const starLineMat=new THREE.LineBasicMaterial({color:0xa8b8d8,transparent:true,opacity:0,fog:false,depthWrite:false,depthTest:false});
(function buildConstellations(){
  const R=360,toXYZ=(az,el)=>{const c=Math.cos(el);return[Math.cos(az)*c*R,Math.sin(el)*R,Math.sin(az)*c*R];};
  const sets=[
    {pts:[[0.2,0.55],[0.35,0.62],[0.5,0.58],[0.42,0.45],[0.28,0.48],[0.55,0.7]],ln:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5]]},
    {pts:[[1.8,0.4],[2.0,0.5],[2.2,0.45],[2.1,0.3],[1.9,0.28],[2.3,0.55],[2.05,0.65]],ln:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[5,6]]},
    {pts:[[3.5,0.5],[3.7,0.6],[3.9,0.55],[3.8,0.4],[3.6,0.35]],ln:[[0,1],[1,2],[2,3],[3,4],[4,0]]},
    {pts:[[4.8,0.35],[5.0,0.48],[5.2,0.4],[5.1,0.25],[4.9,0.22],[5.3,0.55]],ln:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5]]},
    {pts:[[0.9,-0.1],[1.1,0.05],[1.3,-0.05],[1.2,-0.2],[1.0,-0.22],[1.4,0.15],[0.8,0.1]],ln:[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[0,6]]}
  ];
  const allPts=[];
  sets.forEach(s=>{
    const xyz=s.pts.map(p=>toXYZ(p[0],p[1]));
    xyz.forEach(p=>allPts.push(p[0],p[1],p[2]));
    const linePos=[];
    s.ln.forEach(([a,b])=>{linePos.push(xyz[a][0],xyz[a][1],xyz[a][2],xyz[b][0],xyz[b][1],xyz[b][2]);});
    const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(linePos,3));
    const lines=new THREE.LineSegments(lg,starLineMat);lines.renderOrder=-8;starGroup.add(lines);
  });
  for(let i=0;i<80;i++){const a=Math.random()*Math.PI*2,y=Math.random()*1.6-.4,r=Math.sqrt(Math.max(0,1-y*y*.25));allPts.push(Math.cos(a)*r*R,y*R*.5,Math.sin(a)*r*R);}
  const starGeo=new THREE.BufferGeometry();starGeo.setAttribute('position',new THREE.Float32BufferAttribute(allPts,3));
  const starsPts=new THREE.Points(starGeo,starMat);starsPts.renderOrder=-8;starGroup.add(starsPts);
})();
const stars=starGroup;

/* облака */
function cloudTex(){
  const N=32,grid=[];for(let i=0;i<N*N;i++)grid.push(Math.random());
  const val=(x,y)=>grid[((y%N+N)%N)*N+((x%N+N)%N)];
  const smooth=(x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),fx=x-xi,fy=y-yi,sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
    const a=val(xi,yi),b=val(xi+1,yi),c=val(xi,yi+1),d=val(xi+1,yi+1);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy;};
  const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    const v=smooth(x/64*N*.5,y/64*N*.5)*.65+smooth(x/64*N,y/64*N)*.35;
    if(v>.56){g.fillStyle='#fff';g.fillRect(x,y,1,1);}
  }
  const t=new THREE.CanvasTexture(cv);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;
  t.repeat.set(.5,.5);return t;
}
const cTex=cloudTex(),CSIZE=1100,CELL=12;
const cloudMat=new THREE.MeshBasicMaterial({map:cTex,transparent:true,opacity:.88,fog:false,depthWrite:false,side:THREE.DoubleSide});
const clouds=new THREE.Mesh(new THREE.PlaneGeometry(CSIZE,CSIZE),cloudMat);
clouds.rotation.x=-Math.PI/2;clouds.renderOrder=-5;scene.add(clouds);

/* выделение, трещины, частицы */
// Подгоняет единичный бокс (рамка/трещины) под реальную форму блока; для обычных блоков — целая клетка.
function fitBoxToBlock(mesh,x,y,z,b,base){
  if(!PART[b]){mesh.scale.set(1,1,1);mesh.position.set(x+.5,y+.5,z+.5);return;}
  const B=partBoxes(b,x,y,z,gW,false);let mn=[1,1,1],mx=[0,0,0];
  for(let i=0;i<B.length;i++){const q=B[i];for(let a=0;a<3;a++){mn[a]=Math.min(mn[a],q[a]);mx[a]=Math.max(mx[a],Math.min(q[a+3],1));}}
  const pad=(base-1)/2;
  mesh.scale.set((mx[0]-mn[0]+pad*2)/base,(mx[1]-mn[1]+pad*2)/base,(mx[2]-mn[2]+pad*2)/base);
  mesh.position.set(x+(mn[0]+mx[0])/2,y+(mn[1]+mx[1])/2,z+(mn[2]+mx[2])/2);
}
const selBox=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.006,1.006,1.006)),new THREE.LineBasicMaterial({color:0x000000}));
selBox.visible=false;scene.add(selBox);
function crackTex(){
  const cv=document.createElement('canvas');cv.width=160;cv.height=16;const g=cv.getContext('2d');
  const r=[];for(let i=0;i<256;i++)r.push(Math.random());
  for(let s=0;s<10;s++)for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const dx=Math.abs(x-7.5),dy=Math.abs(y-7.5),line=(x+y)%5===0||(x*2+y)%7===0;
    const lim=(s+1)/10*.62;
    if(r[x+y*16]<lim*(line?1.5:.45)){g.fillStyle='rgba(0,0,0,.72)';g.fillRect(s*16+x,y,1,1);}
  }
  const t=new THREE.CanvasTexture(cv);t.magFilter=t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;t.repeat.set(.1,1);return t;
}
const cTexCr=crackTex();
const crackMesh=new THREE.Mesh(new THREE.BoxGeometry(1.008,1.008,1.008),new THREE.MeshBasicMaterial({map:cTexCr,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
crackMesh.visible=false;crackMesh.renderOrder=3;scene.add(crackMesh);

const pGeo=new THREE.BoxGeometry(.11,.11,.11),pMats={};
const parts=[];
function spawnParts(x,y,z,id,n){
  // v6.1: убрать «дым» (id -2) — не спавним дымовые частицы
  if(id===-2)return;
  const cap=quality<=1?40:quality===2?70:100;
  if(parts.length>=cap)return;
  n=Math.min(n,cap-parts.length,quality<=1?6:12);
  const col=avgCol[id]||0x888888;
  if(!pMats[id])pMats[id]=new THREE.MeshBasicMaterial({color:col});
  for(let i=0;i<n;i++){
    const m=new THREE.Mesh(pGeo,pMats[id]);
    m.position.set(x+.5+(Math.random()-.5)*.8,y+.5+(Math.random()-.5)*.8,z+.5+(Math.random()-.5)*.8);
    m.scale.setScalar(.6+Math.random()*.9);scene.add(m);
    parts.push({m:m,vx:(Math.random()-.5)*3,vy:Math.random()*3.2+.8,vz:(Math.random()-.5)*3,life:.5+Math.random()*.4});
  }
}
function updateParts(dt){
  for(let i=parts.length-1;i>=0;i--){
    const p=parts[i];p.life-=dt;p.vy-=16*dt;
    p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;
    if(p.life<=0){scene.remove(p.m);parts.splice(i,1);}
  }
}

/* v7.0.5: атмосферные частицы биомов отключены глобально.
   Дождь и снег из системы погоды WX остаются независимыми. */
const biomeParts={kind:-1,mesh:null};
function biomeParticleKind(){return -1;}
function updateBiomeParts(){
  // Никаких листьев, пыли, пепла, светлячков или иных частиц окружения биомов.
  // mesh=null предотвращает создание и обновление ненужной Points-геометрии.
  biomeParts.kind=-1;
}


/* рука */
function blockGeo(id){
  const df=defs[id],b=newBuf();
  if(df.part){
    // Непрямоугольные блоки (забор, ступени, двери) рисуем по их реальной форме, а не кубом.
    // Забор — со всеми четырьмя перекладинами, как на иконке.
    const Bx=partBoxes(id,0,0,0,id===78?function(){return 78;}:function(){return 0;},true);
    for(let bi=0;bi<Bx.length;bi++){
      const q=Bx[bi];
      for(let fi=0;fi<6;fi++){
        const F=FACES[fi],n=F[0],ax=n[0]?0:n[1]?1:2,j=(ax+1)%3,k=(ax+2)%3,pl=n[ax]>0?q[ax+3]:q[ax],base=b.P.length/3;
        const uv=tileUV(n[1]>0?df.top:n[1]<0?df.bot:df.side);
        for(let m=0;m<4;m++){
          const a=(m===1||m===2)?1:0,b2=m>=2?1:0,p=[0,0,0];
          p[ax]=pl;p[j]=a?q[j+3]:q[j];p[k]=b2?q[k+3]:q[k];
          b.P.push(p[0]-.5,p[1]-.5,p[2]-.5);
          const hu=ax===0?p[2]:p[0],hv=ax===1?p[2]:p[1];
          b.U.push(uv[0]+hu*(uv[2]-uv[0]),uv[1]+hv*(uv[3]-uv[1]));b.A.push(F[3],1,0);
        }
        b.I.push(base,base+1,base+2,base,base+2,base+3);
      }
    }
    return makeGeo(b);
  }
  if(df.cross){
    const uv=tileUV(df.top);
    b.P.push(-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0);b.U.push(uv[0],uv[1],uv[2],uv[1],uv[2],uv[3],uv[0],uv[3]);
    for(let k=0;k<4;k++)b.A.push(1,1,0);b.I.push(0,1,2,0,2,3);
  }else for(let fi=0;fi<6;fi++){
    const F=FACES[fi],n=F[0],u=F[1],v=F[2],base=b.P.length/3;
    const uv=tileUV(n[1]>0?df.top:n[1]<0?df.bot:df.side),uIsY=u[1]===1;
    for(let k=0;k<4;k++){
      const a=QA[k],bb=QB[k];
      b.P.push((n[0]>0?1:0)+a*u[0]+bb*v[0]-.5,(n[1]>0?1:0)+a*u[1]+bb*v[1]-.5,(n[2]>0?1:0)+a*u[2]+bb*v[2]-.5);
      const tu=uIsY?bb:a,tv=uIsY?a:bb;
      b.U.push(uv[0]+tu*(uv[2]-uv[0]),uv[1]+tv*(uv[3]-uv[1]));b.A.push(F[3],1,0);
    }
    b.I.push(base,base+1,base+2,base,base+2,base+3);
  }
  return makeGeo(b);
}
/* ================= ЗВУК ================= */
let AC=null,master=null,noiseBuf=null,musicGain=null,sfxBus=null,wxBus=null,musicTimer=null;
let masterVolume=.55,musicVolume=.4,sfxVolume=.7,wxVolume=.6,quality=2;
function audioInit(){
  if(AC)return;
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain();master.gain.value=masterVolume;master.connect(AC.destination);
    musicGain=AC.createGain();musicGain.gain.value=musicVolume;musicGain.connect(master);
    sfxBus=AC.createGain();sfxBus.gain.value=sfxVolume;sfxBus.connect(master);
    wxBus=AC.createGain();wxBus.gain.value=wxVolume;wxBus.connect(master);
    noiseBuf=AC.createBuffer(1,AC.sampleRate*.6,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    startMusicLoop();
  }catch(e){AC=null;}
}
function startMusicLoop(){
  if(!AC||musicTimer)return;
  const notes=[196,220,247,262,294,330,349,392];
  const chord=[[0,2,4],[1,3,5],[2,4,6],[0,3,5]];
  let step=0;
  function tick(){
    if(!AC){musicTimer=setTimeout(tick,2000);return;}
    if(musicVolume<=0.01||!musicGain||state==='menu'){musicTimer=setTimeout(tick,1800);return;}
    try{
      const t=AC.currentTime,ch=chord[step%chord.length];
      for(let i=0;i<3;i++){
        const o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();
        o.type=i===0?'sine':'triangle';
        o.frequency.value=notes[ch[i]%notes.length]*(i===2?0.5:1);
        f.type='lowpass';f.frequency.value=900;
        g.gain.setValueAtTime(0.001,t);
        g.gain.linearRampToValueAtTime(0.03*(1-i*0.2),t+0.45);
        g.gain.exponentialRampToValueAtTime(0.001,t+3.2);
        o.connect(f);f.connect(g);g.connect(musicGain);
        o.start(t);o.stop(t+3.4);
      }
      step++;
    }catch(e){}
    musicTimer=setTimeout(tick,2800+Math.random()*900);
  }
  musicTimer=setTimeout(tick,1600);
}
const SND={stone:['lowpass',1500,.9,.14],grass:['lowpass',800,.8,.16],wood:['bandpass',520,.9,.13],sand:['lowpass',2600,.5,.2],glass:['bandpass',4200,.8,.22],water:['bandpass',700,.7,.34]};
function sfx(kind,vol,rate){
  if(!AC)return;const s=SND[kind]||SND.stone,t=AC.currentTime;
  const src=AC.createBufferSource();src.buffer=noiseBuf;src.playbackRate.value=(rate||1)*(.85+Math.random()*.3);
  const f=AC.createBiquadFilter();f.type=s[0];f.frequency.value=s[1];f.Q.value=s[0]==='bandpass'?3:.7;
  const g=AC.createGain();g.gain.setValueAtTime(s[2]*vol,t);g.gain.exponentialRampToValueAtTime(.001,t+s[3]);
  src.connect(f);f.connect(g);g.connect(sfxBus||master);src.start(t,Math.random()*.2,s[3]+.05);
  if(kind==='glass'||kind==='wood'){
    const o=AC.createOscillator(),og=AC.createGain();o.type=kind==='glass'?'triangle':'sine';o.frequency.value=kind==='glass'?2400+Math.random()*600:180+Math.random()*40;
    og.gain.setValueAtTime(.12*vol,t);og.gain.exponentialRampToValueAtTime(.001,t+s[3]);o.connect(og);og.connect(master);o.start(t);o.stop(t+s[3]+.02);
  }
}
function pop(){
  if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type='square';o.frequency.setValueAtTime(300,t);o.frequency.exponentialRampToValueAtTime(110,t+.09);
  g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.001,t+.1);o.connect(g);g.connect(master);o.start(t);o.stop(t+.12);
}
function oink(){
  if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type='sawtooth';o.frequency.setValueAtTime(240,t);o.frequency.linearRampToValueAtTime(130,t+.22);
  const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=700;
  g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(f);f.connect(g);g.connect(master);o.start(t);o.stop(t+.27);
}

/* ================= ИКОНКИ HUD, РУКА, ДОП. ЗВУКИ ================= */
/* иконки HUD: сердца, голод, пузыри */
const HUD={};
(function(){
  const heart=['.........','.XX...XX.','XXXX.XXXX','XXXXXXXXX','XXXXXXXXX','.XXXXXXX.','..XXXXX..','...XXX...','....X....'];
  const food=['......XXX','.....XXXX','....XXXXX','...XXXXX.','..XXXXX..','.XXXXX...','XXXXX....','.XXX.....','.XX......'];
  const bub=['..XXXXX..','.XXXXXXX.','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','.XXXXXXX.','..XXXXX..'];
  function mk(pat,fill,empty,half,hi){
    const cv=document.createElement('canvas');cv.width=cv.height=11;const g=cv.getContext('2d');
    const m=(x,y)=>x>=0&&y>=0&&x<9&&y<9&&pat[y][x]==='X';
    for(let y=-1;y<10;y++)for(let x=-1;x<10;x++){
      if(m(x,y)){
        let c=fill;if(half===1&&x>4)c=empty;if(half===2)c=empty;
        g.fillStyle=c;g.fillRect(x+1,y+1,1,1);
        if(hi&&half!==2&&((x===1&&y===2)||(x===2&&y===1)||(x===1&&y===3))){g.fillStyle=hi;g.fillRect(x+1,y+1,1,1);}
      }else if(m(x-1,y)||m(x+1,y)||m(x,y-1)||m(x,y+1)){g.fillStyle='#1a0a0a';g.fillRect(x+1,y+1,1,1);}
    }
    return cv.toDataURL();
  }
  HUD.h0=mk(heart,'#e0282c','#4a2a2c',0,'#ff9c9c');HUD.h1=mk(heart,'#e0282c','#4a2a2c',1,'#ff9c9c');HUD.h2=mk(heart,'#e0282c','#4a2a2c',2);
  HUD.f0=mk(food,'#c8823a','#4a3a2c',0,'#f0c080');HUD.f1=mk(food,'#c8823a','#4a3a2c',1,'#f0c080');HUD.f2=mk(food,'#c8823a','#4a3a2c',2);
  HUD.air=mk(bub,'#7cc2ff','#222',0,'#e4f4ff');
  const shield=['.XXXXXXX.','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','XXXXXXXXX','.XXXXXXX.','..XXXXX..','...XXX...','....X....'];
  HUD.a0=mk(shield,'#c4cad6','#3a3e48',0,'#ffffff');HUD.a1=mk(shield,'#c4cad6','#3a3e48',1,'#ffffff');HUD.a2=mk(shield,'#c4cad6','#3a3e48',2);
})();

/* рука игрока — исправленная привязка предметов к кисти (v7.0.2) */
const planeGeo=new THREE.PlaneGeometry(1,1);
const armGeo=new THREE.BoxGeometry(.3,.3,.8);
const armMat=new THREE.MeshBasicMaterial({color:0xc89268});
// Маленькая пиксельная кисть поверх нижней части рукояти: предмет больше не выглядит парящим.
const handGripGeo=new THREE.BoxGeometry(.16,.14,.12);
const handGripMat=new THREE.MeshBasicMaterial({color:0xc89268});
// Dedicated torch viewmodel: visible wooden handle + layered emissive-looking flame.
// Using real 3D boxes avoids the paper-thin cross-plane that was used for a world block.
const torchHandleGeo=new THREE.BoxGeometry(.055,.34,.055);
const torchFlameGeo=new THREE.BoxGeometry(.105,.14,.085);
const torchCoreGeo=new THREE.BoxGeometry(.052,.085,.052);
const torchHandleMat=new THREE.MeshBasicMaterial({color:0x80502b});
const torchFlameMat=new THREE.MeshBasicMaterial({color:0xff7a18});
const torchCoreMat=new THREE.MeshBasicMaterial({color:0xffe36a});
function makeTorchViewModel(){
  const root=new THREE.Group();
  const handle=new THREE.Mesh(torchHandleGeo,torchHandleMat);handle.position.set(0,-.035,0);
  const flame=new THREE.Mesh(torchFlameGeo,torchFlameMat);flame.position.set(0,.19,0);
  const core=new THREE.Mesh(torchCoreGeo,torchCoreMat);core.position.set(0,.205,-.006);
  root.add(handle);root.add(flame);root.add(core);
  return root;
}
const itemMats={};
function itemMat(id){
  if(!itemMats[id])itemMats[id]=new THREE.MeshBasicMaterial({map:itemTex(id),transparent:true,alphaTest:.5,side:THREE.DoubleSide});
  return itemMats[id];
}
const hand=new THREE.Group();handScene.add(hand);
let handMesh=null,handGripMesh=null,handId=-2,torchI=0,bobK=0,swapT=0,prevHeld=-1,handLSw=0,camOff=0,prevPY=null;
const handL=new THREE.Group();handScene.add(handL);let handLMesh=null,handLId=-2;
function setHandL(id){
  if(id===handLId)return;handLId=id;handLSw=1;
  if(handLMesh){handL.remove(handLMesh);handLMesh=null;}
  if(!id)return;
  // v6.1: в левой руке только факел и щит
  if(id!==ID.TORCH && !(items[id]&&items[id].shield))return;
  if(id===ID.TORCH){
    handLMesh=makeTorchViewModel();
    handLMesh.rotation.set(.08,-.18,.06);handLMesh.scale.set(.68,.72,.7);handLMesh.position.set(0,.09,-.055);
  }else if(isBlockItem(id)){
    handLMesh=new THREE.Mesh(blockGeo(id),solidMat);
    handLMesh.rotation.set(.25,-.6,0);handLMesh.scale.set(.45,.45,.45);
  }else{
    handLMesh=new THREE.Mesh(planeGeo,itemMat(id));
    // щит
    handLMesh.scale.set(.85,.95,1);handLMesh.rotation.set(.15,.35,-.25);handLMesh.position.set(0,.02,.05);
  }
  handL.add(handLMesh);
}
function heldItemClass(id,it){
  if(isBlockItem(id))return 'block';
  if(it.tool)return it.tool==='sword'?'sword':'tool';
  if(it.fishing)return 'fishing';
  if(it.bow)return 'bow';
  if(it.shield)return 'shield';
  if(it.potion||it.xpBottle)return 'bottle';
  if(it.armor!==undefined)return 'armor';
  if(it.food!==undefined)return 'food';
  if(id===IT.EXPLORER_MAP||id===IT.QUEST_MEDAL||id===IT.VILLAGE_CREST)return 'paper';
  if(id===IT.SADDLE||id===IT.BUCKET||id===IT.BUCKET_W||id===IT.BUCKET_L||id===IT.BOWL)return 'utility';
  if(id===IT.ANCIENT_RELIC||id===IT.WARDEN_TROPHY||id===IT.WARDEN_CORE||id===IT.TOTEM)return 'relic';
  return 'material';
}
function setHand(id){
  if(id===handId)return;handId=id;
  if(handMesh){hand.remove(handMesh);handMesh=null;}
  if(handGripMesh){hand.remove(handGripMesh);handGripMesh=null;}
  if(!id){
    handMesh=new THREE.Mesh(armGeo,armMat);
    handMesh.rotation.set(.3,-.3,0);handMesh.position.set(.1,-.15,.15);
  }else if(id===ID.TORCH){
    handMesh=makeTorchViewModel();
    const sx=.78,sy=.78,px=.02,py=.15,pz=-.035;
    handMesh.userData.handClass='torch';
    handMesh.userData.baseHandScale=[sx,sy];
    handMesh.userData.baseHandPosition=[px,py,pz];
    handMesh.scale.set(sx,sy,1);handMesh.rotation.set(.04,-.08,.06);handMesh.position.set(px,py,pz);
    handGripMesh=new THREE.Mesh(handGripGeo,handGripMat);
    handGripMesh.userData.baseHandPosition=[.02,-.075,.035];
    handGripMesh.position.set(.02,-.075,.035);handGripMesh.rotation.set(.08,0,.08);
  }else if(isBlockItem(id)){
    handMesh=new THREE.Mesh(blockGeo(id),solidMat);
    handMesh.rotation.set(.35,.55,.12);handMesh.scale.set(.42,.42,.42);handMesh.position.set(.02,-.02,-.02);
    handMesh.userData.handClass='block';
  }else{
    handMesh=new THREE.Mesh(planeGeo,itemMat(id));
    const it=items[id]||{},kind=heldItemClass(id,it);
    let sx=.62,sy=.62,rx=.08,ry=-.16,rz=.24,px=.02,py=-.12,pz=0;
    switch(kind){
      case 'tool':
        sx=.78;sy=.78;rx=-.08;ry=-.12;rz=.88;px=.02;py=.26;pz=-.02;break;
      case 'sword':
        sx=.82;sy=.82;rx=-.04;ry=-.08;rz=(id===IT.HERO_BLADE||id===IT.WARDEN_BLADE)?.02:.88;
        px=.02;py=(id===IT.HERO_BLADE||id===IT.WARDEN_BLADE)?.23:.27;pz=-.02;break;
      case 'bow':
        sx=.84;sy=.88;rx=.08;ry=-.25;rz=-.12;px=.02;py=.14;pz=.02;break;
      case 'fishing':
        sx=.9;sy=.98;rx=.12;ry=-.12;rz=.82;px=.03;py=.28;pz=0;break;
      case 'shield':
        sx=.82;sy=.9;rx=.1;ry=-.25;rz=.12;px=.03;py=.12;pz=.05;break;
      case 'bottle':
        sx=.62;sy=.76;rx=.02;ry=-.12;rz=.02;px=.04;py=-.08;pz=.02;break;
      case 'food':
        sx=.64;sy=.64;rx=.24;ry=-.2;rz=.56;px=.05;py=-.13;pz=.01;break;
      case 'armor':
        sx=.72;sy=.72;rx=.16;ry=-.2;rz=.34;px=.03;py=-.12;pz=.02;break;
      case 'paper':
        sx=.76;sy=.7;rx=-.08;ry=.08;rz=-.28;px=.02;py=-.12;pz=.03;break;
      case 'utility':
        sx=.7;sy=.74;rx=.18;ry=-.22;rz=.18;px=.04;py=-.1;pz=.02;break;
      case 'relic':
        sx=.68;sy=.68;rx=.1;ry=-.18;rz=.38;px=.04;py=-.12;pz=.02;break;
      default:
        sx=.58;sy=.58;rx=.1;ry=-.16;rz=.28;px=.04;py=-.14;pz=.02;break;
    }
    handMesh.userData.handClass=kind;
    handMesh.scale.set(sx,sy,1);
    handMesh.userData.baseHandScale=[sx,sy];
    handMesh.userData.baseHandPosition=[px,py,pz];
    handMesh.rotation.set(rx,ry,rz);handMesh.position.set(px,py,pz);
    if(it.tool||it.fishing){
      handGripMesh=new THREE.Mesh(handGripGeo,handGripMat);
      handGripMesh.userData.baseHandPosition=[.05,it.fishing?-.14:-.09,.12];
      handGripMesh.position.set(.05,it.fishing?-.14:-.09,.12);
      handGripMesh.rotation.set(.12,0,.12);
    }
  }
  hand.add(handMesh);
  if(handGripMesh)hand.add(handGripMesh);
}

/* дополнительные звуки */
function voice(wave,f0,f1,dur,gain,filt,vib){
  if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),f=AC.createBiquadFilter();
  o.type=wave;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f1,t+dur);
  f.type='lowpass';f.frequency.value=filt;
  g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  if(vib){const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=vib;lg.gain.value=f0*.08;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur);}
  o.connect(f);f.connect(g);g.connect(sfxBus||master);o.start(t);o.stop(t+dur+.02);
}
function noiseBurst(type,freq,dur,gain){
  if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;f.type=type;f.frequency.value=freq;g.gain.setValueAtTime(gain,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);
  s.connect(f);f.connect(g);g.connect(sfxBus||master);s.start(t,Math.random()*.1,dur+.02);
}
function sfxHurt(){voice('sawtooth',260,90,.2,.18,900);}
function sfxEat(){for(let i=0;i<3;i++)setTimeout(()=>noiseBurst('bandpass',900+i*200,.07,.35),i*110);}
function sfxBoom(v){noiseBurst('lowpass',380,.9,.9*(v==null?1:v));voice('sine',90,30,.7,.5*(v==null?1:v),300);}
function sfxMob(type,v){
  v=v==null?1:v;
  switch(type){
    case 'pig':voice('sawtooth',250,130,.22,.14*v,700);break;
    case 'cow':voice('sawtooth',140,95,.55,.16*v,500,5);break;
    case 'sheep':voice('sawtooth',320,250,.5,.12*v,900,22);break;
    case 'zombie':voice('sawtooth',95,60,.6,.16*v,420,6);break;
    case 'skeleton':noiseBurst('bandpass',2600,.12,.3*v);noiseBurst('bandpass',3200,.1,.25*v);break;
    case 'wither_skeleton':noiseBurst('lowpass',780,.22,.38*v);noiseBurst('bandpass',1900,.14,.24*v);break;
    case 'magma_cube':noiseBurst('lowpass',420,.2,.34*v);voice('sine',180,95,.18,.18*v,250);break;
    case 'creeper':noiseBurst('highpass',3000,.9,.3*v);break;
    case 'spider':noiseBurst('highpass',2500,.35,.25*v);break;
    case 'enderman':noiseBurst('bandpass',420,.28,.22*v);voice('sine',90,58,.38,.18*v,180);break;
  }
}
function sfxTwang(){voice('triangle',420,160,.12,.14,1600);}

/* ================= ИГРА: состояние, выживание, инвентарь ================= */
const IS_TOUCH=('ontouchstart' in window)&&matchMedia('(pointer:coarse)').matches;
const SAVE_KEY='kubomir-save-v3';
const SAVE_SCHEMA=11;
let world=null,seed=0,rd=5,state='menu',dragMode=false,timeOfDay=.27,spawn={x:.5,y:40,z:.5},gameMode='survival',biomeNow=-1;
let dimension='overworld',dimWorlds={overworld:null,nether:null,end:null,aether:null},pendingDims=null,portalReturn=null,portalTimer=0,portalCooldown=0,portalAwaitExit=true,dimDrops={overworld:[],nether:[],end:[],aether:[]};
const P={x:.5,y:40,z:.5,vx:0,vy:0,vz:0,yaw:0,pitch:0,ground:false,fly:false,bob:0,hitX:false,hitZ:false,
  hp:20,food:20,sat:5,exh:0,air:10,invuln:0,maxY:40,regen:0,starve:0,drown:0,dead:false,
  xp:0,level:0,effects:{speed:0,str:0,night:0},fishT:0,fishing:false,potT:0};
const inv=new Array(36).fill(null);
const armor=[null,null,null,null];let spawnPoint=null,bowT=0;
const offArr=[null];
// v5: точечный апдейт инвентаря — invDirtySlots + hotbarDirty
let sel=0,breaking=false,target=null,mobTarget=null,swing=0,swingT=0,nameT=0,debugOn=false,hurtFlash=0,invDirty=true,hotbarDirty=true,statDirty=true,cursor=null;
const invDirtySlots=new Set();
const keys={},mv={x:0,y:0};
const gamepadInput={x:0,y:0,jump:false,active:false,prevJump:false,prevAttack:false,prevUse:false,prevPause:false};
const strHash=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h|0;};
const survival=()=>gameMode==='survival';
/* v5 C: сложность — 0 peaceful (нет врагов), 1 easy, 2 normal, 3 hard */
let difficulty=2;
function diffMul(){return difficulty<=0?0:difficulty===1?.7:difficulty===3?1.35:1;}
function diffDmg(base){return Math.max(1,Math.round(base*diffMul()));}
function diffHostileCap(){return difficulty<=0?0:difficulty===1?8:difficulty===3?18:14;}
/* v5 D: опыт и уровни */
function xpToLevel(lv){return 7+lv*3;}
function addXP(n){
  if(!survival()||!n)return;
  if(window.KubomirV9&&window.KubomirV9.onXpGained)window.KubomirV9.onXpGained(n);
  P.xp+=n;
  let up=0;
  while(P.xp>=xpToLevel(P.level)){P.xp-=xpToLevel(P.level);P.level++;up++;}
  if(up){
    showMsg('Уровень '+P.level+'!');sfx('pop',.9,1.4);statDirty=true;
    if(P.level>=5)unlockAch('level5');
    // hero: уровень 8 + уже был в аду
    if(P.level>=8&&questState.hero&&questState.hero.s==='active'){
      if(questState.hero._nether||dimension==='nether')questSetProgress('hero',2);
      else questSetProgress('hero',1);
    }
  }
}
function drinkPotion(it){
  if(window.KubomirV9&&typeof window.KubomirV9.applyPotion==='function'&&window.KubomirV9.applyPotion(it)){
    sfx('water',.6,1.2);return;
  }
  if(it.heal){P.hp=Math.min(20,P.hp+it.heal);statDirty=true;}
  if(it.effect==='speed')P.effects.speed=it.durSec||45;
  if(it.effect==='str')P.effects.str=it.durSec||45;
  if(it.effect==='night')P.effects.night=it.durSec||90;
  sfx('water',.6,1.2);showMsg(it.name);
  unlockAch('potion');
}
/* v5.1: достижения */
const ACH_DEF={
  first_block:{title:'Первый блок',desc:'Сломайте любой блок'},
  first_craft:{title:'Крафт',desc:'Скрафтите предмет'},
  first_kill:{title:'Охотник',desc:'Убейте моба'},
  fish:{title:'Рыбак',desc:'Поймайте что-нибудь на удочку'},
  potion:{title:'Алхимик',desc:'Выпейте зелье'},
  nether:{title:'В ад',desc:'Откройте портал в Нижний мир'},
  level5:{title:'Опытный',desc:'Достигните 5 уровня'}
};
let achievements={};
try{achievements=JSON.parse(localStorage.getItem('kubomir_ach')||'{}')||{};}catch(e){achievements={};}
let achToastT=0;
function unlockAch(id){
  if(!ACH_DEF[id]||achievements[id])return;
  achievements[id]=1;
  try{localStorage.setItem('kubomir_ach',JSON.stringify(achievements));}catch(e){}
  const el=$('achToast');
  if(el){el.textContent='🏆 '+ACH_DEF[id].title+' — '+ACH_DEF[id].desc;el.classList.add('on');achToastT=4;}
  sfx('pop',.9,1.5);
}

/* ================= v6: СИСТЕМА ЗАДАНИЙ ================= */
const QUEST_STORY=['shelter','explorer','miner','traveler','warrior','hero','warden','legend'];
const QUEST_DEF={
  shelter:{
    title:'Убежище', cat:'story', order:1,
    desc:'Построй укрытие: поставь 25 блоков или переночуй на кровати.',
    target:25, reward:[[IT.QUEST_MEDAL,1],[IT.BREAD,8],[ID.TORCH,16]], xp:15,
    unlockNext:'explorer'
  },
  explorer:{
    title:'Исследователь', cat:'story', order:2,
    desc:'Найди деревню и поговори с жителем (открой торговлю).',
    target:1, reward:[[IT.EXPLORER_MAP,1],[IT.EMERALD,3],[IT.APPLE,6]], xp:20,
    unlockNext:'miner'
  },
  miner:{
    title:'Шахтёр', cat:'story', order:3,
    desc:'Добудь алмаз (сломай алмазную руду или получи алмаз).',
    target:1, reward:[[IT.IRON,12],[IT.PICK+2,1],[ID.TORCH,24]], xp:30,
    unlockNext:'traveler'
  },
  traveler:{
    title:'Путешественник', cat:'story', order:4,
    desc:'Открой портал в Нижний мир огнивом.',
    target:1, reward:[[IT.ANCIENT_RELIC,1],[IT.GAPPLE,2],[IT.OBSIDIAN,8]], xp:40,
    unlockNext:'warrior'
  },
  warrior:{
    title:'Воин', cat:'story', order:5,
    desc:'Убей 20 враждебных мобов.',
    target:20, reward:[[IT.HERO_BLADE,1],[IT.ARM_D+1,1],[IT.ARROW,32]], xp:50,
    unlockNext:'hero'
  },
  hero:{
    title:'Герой', cat:'story', order:6,
    desc:'Достигни 8 уровня и побывай в Нижнем мире.',
    target:2, reward:[[IT.ARM_D,1],[IT.ARM_D+3,1],[IT.GAPPLE,3],[IT.DIAMOND,5]], xp:60,
    unlockNext:'warden'
  },
  warden:{
    title:'Страж Нижнего мира', cat:'story', order:7,
    desc:'Найди крепость в Нижнем мире и победи Стража на арене.',
    target:1, reward:[[IT.WARDEN_TROPHY,1],[IT.WARDEN_BLADE,1],[IT.WARDEN_CORE,4],[IT.NETHERITE_SCRAP,3]], xp:120,
    unlockNext:'legend'
  },
  legend:{
    title:'Легенда', cat:'story', order:8,
    desc:'Скрафти незеритовый слиток или добудь незеритовый лом.',
    target:1, reward:[[IT.NETHERITE_INGOT,2],[IT.TOTEM,1],[IT.DIAMONDB,1]], xp:100,
    unlockNext:'end_portal'
  },
  end_portal:{title:'Путь в Край',cat:'story',order:9,desc:'Собери рамку из 12 блоков, вставь Очи Эндера и активируй портал.',target:1,reward:[[IT.END_CRYSTAL||IT.ENDER_EYE,2],[IT.DIAMOND,4]],xp:70,unlockNext:'end_visit'},
  end_visit:{title:'За гранью мира',cat:'story',order:10,desc:'Войди в измерение Край и исследуй центральный остров.',target:1,reward:[[IT.DRAGON_BONE||IT.BONE,3],[IT.ENDER_PEARL,8]],xp:60,unlockNext:'end_dragon'},
  end_dragon:{title:'Последний полёт',cat:'story',order:11,desc:'Разрушь кристаллы на обсидиановых колоннах и победи Дракона Края.',target:1,reward:[[IT.DRAGON_BONE||IT.BONE,8],[IT.ELYTRA||IT.PHANTOM_MEMBRANE,1]],xp:180,unlockNext:'aether_portal'},
  aether_portal:{title:'Врата в Эфир',cat:'story',order:12,desc:'Создай Око Эфира и активируй портал из эфирного камня.',target:1,reward:[[IT.AETHER_EYE,1],[IT.AETHER_CRYSTAL||IT.END_CRYSTAL||IT.ENDER_EYE,3]],xp:80,unlockNext:'aether_visit'},
  aether_visit:{title:'Небесные острова',cat:'story',order:13,desc:'Доберись до парящих островов Эфира и найди храм.',target:1,reward:[[IT.AETHER_CRYSTAL||IT.END_CRYSTAL||IT.ENDER_EYE,5],[IT.SILVER_INGOT||IT.IRON,4]],xp:75,unlockNext:'aether_queen'},
  aether_queen:{title:'Королева облаков',cat:'story',order:14,desc:'Победи Королеву Эфира в небесном храме.',target:1,reward:[[IT.AETHER_EYE,2],[IT.MYTHRIL_INGOT||IT.DIAMOND,4],[IT.AETHER_BLADE||IT.DIAMOND_SWORD,1]],xp:200,unlockNext:null},
  /* цепочки жителей */
  v_bread:{
    title:'Хлеб для деревни', cat:'village', order:10,
    desc:'Принеси жителю 12 хлеба (сдай через торговлю задания).',
    target:12, reward:[[IT.EMERALD,4],[IT.VILLAGE_CREST,1],[IT.SEEDS,16]], xp:12,
    unlockNext:'v_guard'
  },
  v_guard:{
    title:'Защитник поселения', cat:'village', order:11,
    desc:'Убей 8 зомби или скелетов недалеко от деревни.',
    target:8, reward:[[IT.IRON,8],[IT.SWORD+2,1],[IT.BREAD,10]], xp:18,
    unlockNext:'v_wool'
  },
  v_wool:{
    title:'Тёплые дома', cat:'village', order:12,
    desc:'Принеси 16 блоков любой шерсти.',
    target:16, reward:[[IT.EMERALD,6],[IT.BED,2],[IT.GLOW,4]], xp:15,
    unlockNext:'v_rare'
  },
  v_rare:{
    title:'Редкий обмен', cat:'village', order:13,
    desc:'Доставь 3 изумруда и 1 алмаз (сдай через торговлю задания).',
    target:1, reward:[[IT.GAPPLE,2],[IT.DIAMOND,2],[IT.XP_BOTTLE,4]], xp:25,
    unlockNext:null
  }
};
let questState={}; // id -> {s:'locked'|'active'|'done', p:number}
let journalOpen=false;
function defaultQuestState(){
  const o={};
  for(const id in QUEST_DEF){
    const q=QUEST_DEF[id];
    o[id]={s:(id==='shelter'||id==='v_bread')?'active':'locked',p:0};
  }
  return o;
}
function initQuests(saved){
  questState=defaultQuestState();
  if(saved&&saved.quests){
    for(const id in saved.quests){
      if(QUEST_DEF[id]&&saved.quests[id]){
        questState[id]={s:saved.quests[id].s||'locked',p:saved.quests[id].p|0};
      }
    }
  }
  // гарантируем, что хотя бы стартовые активны, если ничего не пройдено
  if(!Object.keys(questState).some(id=>questState[id].s==='done'||(questState[id].s==='active'&&questState[id].p>0))){
    questState.shelter.s='active';
    questState.v_bread.s='active';
  }
  // v11+: сохраняем прогресс старых миров и добавляем продолжение цепочки после легенды.
  if(questState.legend&&questState.legend.s==='done'&&questState.end_portal&&questState.end_portal.s==='locked')questState.end_portal.s='active';
}
function questSnapshot(){
  const o={};
  for(const id in questState)o[id]={s:questState[id].s,p:questState[id].p|0};
  return o;
}
function giveQuestReward(q){
  if(!q.reward)return;
  for(const r of q.reward){
    const left=addItem(r[0],r[1],0);
    if(left>0)spawnItem(P.x,P.y+1.2,P.z,r[0],left,0,0,1,0);
  }
  if(q.xp)addXP(q.xp);
}
function completeQuest(id){
  const st=questState[id],q=QUEST_DEF[id];
  if(!st||!q||st.s==='done')return;
  st.s='done';st.p=q.target;
  giveQuestReward(q);
  showMsg('Задание выполнено: '+q.title);
  const el=$('achToast');
  if(el){el.textContent='📜 '+q.title+' — награда получена';el.classList.add('on');achToastT=4.5;}
  sfx('pop',1,1.2);
  if(q.unlockNext&&questState[q.unlockNext]&&questState[q.unlockNext].s==='locked'){
    questState[q.unlockNext].s='active';
    setTimeout(()=>showMsg('Новое задание: '+QUEST_DEF[q.unlockNext].title),900);
  }
  // hero special: need level + nether visit tracked as 2 flags via progress bits
}
function questProgress(id,amount){
  if(!survival())return;
  const st=questState[id],q=QUEST_DEF[id];
  if(!st||!q||st.s!=='active')return;
  const add=amount==null?1:amount;
  st.p=Math.min(q.target,(st.p|0)+add);
  if(st.p>=q.target)completeQuest(id);
  else if(q.target>1){
    // лёгкая подсказка прогресса для длинных заданий
    if(st.p===1||st.p===Math.floor(q.target/2)||st.p===q.target-1)
      showMsg(q.title+': '+st.p+'/'+q.target);
  }
}
function questSetProgress(id,val){
  if(!survival())return;
  const st=questState[id],q=QUEST_DEF[id];
  if(!st||!q||st.s!=='active')return;
  st.p=Math.min(q.target,Math.max(st.p|0,val|0));
  if(st.p>=q.target)completeQuest(id);
}
function hasItemCount(id){
  let n=0;for(let i=0;i<36;i++)if(inv[i]&&inv[i].id===id)n+=inv[i].n;return n;
}
function tryTurnInVillageQuest(){
  // вызывается из расширенной торговли
  if(questState.v_bread&&questState.v_bread.s==='active'){
    const n=hasItemCount(IT.BREAD);
    if(n>=12){consumeItem(IT.BREAD,12);questSetProgress('v_bread',12);return true;}
  }
  if(questState.v_wool&&questState.v_wool.s==='active'){
    let wool=0;
    for(let i=0;i<36;i++){
      const s=inv[i];if(s&&(s.id===ID.WOOLW||s.id===ID.WOOLR||s.id===ID.WOOLB))wool+=s.n;
    }
    if(wool>=16){
      let need=16;
      for(let i=0;i<36&&need>0;i++){
        const s=inv[i];if(!s||!(s.id===ID.WOOLW||s.id===ID.WOOLR||s.id===ID.WOOLB))continue;
        const t=Math.min(s.n,need);s.n-=t;need-=t;if(s.n<=0)inv[i]=null;
      }
      invDirty=true;questSetProgress('v_wool',16);return true;
    }
  }
  if(questState.v_rare&&questState.v_rare.s==='active'){
    if(hasItemCount(IT.EMERALD)>=3&&hasItemCount(IT.DIAMOND)>=1){
      consumeItem(IT.EMERALD,3);consumeItem(IT.DIAMOND,1);questSetProgress('v_rare',1);return true;
    }
  }
  return false;
}
function renderJournal(){
  const list=$('questList');if(!list)return;
  list.innerHTML='';
  const mkSec=t=>{const h=document.createElement('div');h.className='questSec';h.textContent=t;list.appendChild(h);};
  const mkRow=(id)=>{
    const q=QUEST_DEF[id],st=questState[id]||{s:'locked',p:0};
    const row=document.createElement('div');
    row.className='questRow '+(st.s==='done'?'done':st.s==='active'?'active':'locked');
    const status=st.s==='done'?'✓ Выполнено':st.s==='active'?'В процессе':'Закрыто';
    let prog='';
    if(st.s==='active')prog='<div class="qProg">Прогресс: '+(st.p|0)+' / '+q.target+'</div>';
    else if(st.s==='done')prog='<div class="qProg">'+status+'</div>';
    else prog='<div class="qProg">'+status+'</div>';
    const rew=(q.reward||[]).map(r=>{const inf=info(r[0]);return (inf?inf.name:('#'+r[0]))+(r[1]>1?' ×'+r[1]:'');}).join(', ');
    row.innerHTML='<div class="qTitle">'+q.title+'</div><div class="qDesc">'+(st.s==='locked'?'???':q.desc)+'</div>'+prog+(st.s!=='locked'&&rew?'<div class="qReward">Награда: '+rew+'</div>':'');
    list.appendChild(row);
  };
  mkSec('СЮЖЕТ');
  QUEST_STORY.forEach(mkRow);
  mkSec('ЗАДАНИЯ ЖИТЕЛЕЙ');
  ['v_bread','v_guard','v_wool','v_rare'].forEach(mkRow);
  const done=Object.keys(QUEST_DEF).filter(id=>questState[id]&&questState[id].s==='done').length;
  const total=Object.keys(QUEST_DEF).length;
  const hint=$('journalHint');
  if(hint)hint.textContent='Выполнено '+done+' из '+total+' · клавиша J';
}
function openJournal(){
  if(state!=='play'&&state!=='pause'&&state!=='inv')return;
  if(state==='play'){if(document.pointerLockElement)document.exitPointerLock();}
  // v6.1: закрываем инвентарь, чтобы журнал не перекрывался
  if(state==='inv'){show('inv',false);show('cursor',false);cursor=null;}
  journalOpen=true;renderJournal();show('journal',true);
  if(state==='play'||state==='inv')state='journal';
}
function closeJournal(){
  if(!journalOpen)return;
  journalOpen=false;show('journal',false);
  if(state==='journal'){state='play';lockPointer();}
}

/* ---------- инвентарь ---------- */
function held(){return inv[sel];}
function addItem(id,n,dur){
  const mx=stackMax(id);
  if(mx>1)for(let i=0;i<36&&n>0;i++){const s=inv[i];if(s&&s.id===id&&s.n<mx){const t=Math.min(mx-s.n,n);s.n+=t;n-=t;}}
  for(let i=0;i<36&&n>0;i++){if(!inv[i]){const t=Math.min(mx,n);inv[i]={id:id,n:t,d:dur||0};n-=t;}}
  invDirty=true;
  if(id===IT.DIAMOND)questProgress('miner',1);
  if(id===IT.NETHERITE_INGOT||id===IT.NETHERITE_SCRAP)questProgress('legend',1);
  return n;
}
function consumeHeld(n){
  const s=inv[sel];if(!s)return;s.n-=n;if(s.n<=0)inv[sel]=null;invDirty=true;
}
function wearTool(amount){
  const s=inv[sel];if(!s||isBlockItem(s.id))return;
  const meta=itemMetaSafe(s.id);if(!meta||!meta.tool)return;
  if(window.KubomirV9&&window.KubomirV9.durabilityChance&&!window.KubomirV9.durabilityChance(s))return;
  s.d=(s.d||0)+amount;
  if(meta.dur>0&&s.d>=meta.dur){inv[sel]=null;sfx('glass',.6,1.4);}
  invDirty=true;
}
function wearShieldStack(stack,isOffhand){
  if(!stack)return;const meta=itemMetaSafe(stack.id);if(!meta||!meta.shield||!(meta.dur>0))return;
  if(window.KubomirV9&&window.KubomirV9.durabilityChance&&!window.KubomirV9.durabilityChance(stack))return;
  stack.d=(stack.d||0)+1;if(stack.d>=meta.dur){if(isOffhand)offArr[0]=null;else if(inv[sel]===stack)inv[sel]=null;sfx('glass',.6,1.4);}
  if(isOffhand)handLId=-2;else handId=-2;invDirty=true;hotbarDirty=true;
}
function toolOf(s){const meta=s&&!isBlockItem(s.id)?itemMetaSafe(s.id):null;return meta&&meta.tool?meta:null;}
function canHarvest(id,s){
  const df=defs[id];if(!df)return false;if(df.req<0)return true;
  const t=toolOf(s);return !!t&&t.tool==='pick'&&t.tier>=df.req;
}
function breakTime(id,s){
  const df=defs[id];if(df.hard<0)return Infinity;
  if(!survival())return .12;
  if(df.hard===0)return .1;
  const t=toolOf(s);let speed=1;
  if(t&&df.tool&&t.tool===df.tool)speed=t.speed;
  const base=Math.max(.1,df.hard*(canHarvest(id,s)?1.5:5)/speed);
  return window.KubomirV9&&window.KubomirV9.modifyBreakTime?window.KubomirV9.modifyBreakTime(base,s):base;
}
function getDrops(id,s){
  if(!survival()||!canHarvest(id,s))return [];
  const dr=defs[id].drops;
  let drops=Number.isInteger(defs[id].dropItemId)?[[defs[id].dropItemId,1]]:(dr===undefined?[[id,1]]:typeof dr==='function'?dr(Math.random):dr);
  if(window.KubomirV9&&window.KubomirV9.modifyBlockDrops)drops=window.KubomirV9.modifyBlockDrops(id,drops,s);
  return drops;
}

/* ---------- физика ---------- */
function collides(x,y,z,hw,h){
  const x0=Math.floor(x-hw),x1=Math.floor(x+hw),y0=Math.floor(y),y1=Math.floor(y+h-.001),z0=Math.floor(z-hw),z1=Math.floor(z+hw);
  for(let yy=y0;yy<=y1;yy++)for(let zz=z0;zz<=z1;zz++)for(let xx=x0;xx<=x1;xx++){
    const bb=world.get(xx,yy,zz);if(!SOLID[bb])continue;if(!PART[bb])return true;
    const B=partBoxes(bb,xx,yy,zz,gW,false);
    for(let i=0;i<B.length;i++){const q=B[i];if(x+hw>xx+q[0]&&x-hw<xx+q[3]&&y+h>yy+q[1]&&y<yy+q[4]&&z+hw>zz+q[2]&&z-hw<zz+q[5])return true;}
  }
  return false;
}
function moveBody(b,dt,hw,h){
  b.hitX=b.hitZ=false;
  // v6.1: при выходе из воды разрешаем step-up до 1.05 блока (берег)
  const wetStep=(b===P)&&!P.fly&&(inWaterAt(b.x,b.y+.2,b.z)||inLavaAt(b.x,b.y+.2,b.z));
  const stepH=wetStep?1.05:.5001;
  const canStep=()=> (b.ground||wetStep)&&(b.vy<=0.15);
  const nx=b.x+b.vx*dt;
  if(collides(nx,b.y,b.z,hw,h)){
    if(canStep()&&!collides(nx,b.y+stepH,b.z,hw,h)&&!collides(b.x,b.y+stepH,b.z,hw,h)){b.x=nx;b.y+=stepH;if(wetStep)b.vy=Math.max(b.vy,2.2);}
    else{b.vx=0;b.hitX=true;}
  }else b.x=nx;
  const nz=b.z+b.vz*dt;
  if(collides(b.x,b.y,nz,hw,h)){
    if(canStep()&&!collides(b.x,b.y+stepH,nz,hw,h)&&!collides(b.x,b.y+stepH,b.z,hw,h)){b.z=nz;b.y+=stepH;if(wetStep)b.vy=Math.max(b.vy,2.2);}
    else{b.vz=0;b.hitZ=true;}
  }else b.z=nz;
  // Sweep the vertical movement in small slices. This prevents fast falls from
  // skipping half-block collision shapes and gives the ground probe a stable result.
  const dy=b.vy*dt;
  const ySteps=Math.max(1,Math.ceil(Math.abs(dy)/.12));
  const yStep=dy/ySteps;
  let yBlocked=false;
  for(let yi=0;yi<ySteps;yi++){
    if(Math.abs(yStep)<1e-9)break;
    const ny=b.y+yStep;
    if(collides(b.x,ny,b.z,hw,h)){
      yBlocked=true;
      if(yStep<0){
        b.ground=true;
        const cy=Math.floor(ny*2)/2+.5001;
        if(!collides(b.x,cy,b.z,hw,h))b.y=cy;
        else{let fy=Math.floor(ny)+1.0001;while(collides(b.x,fy,b.z,hw,h)&&fy<ny+3)fy+=0.5;b.y=fy;}
        // Critical fix: clear accumulated downward velocity on landing.
        // Otherwise gravity keeps accelerating the stationary player to terminal speed,
        // and walking off an edge causes an apparently instantaneous fall.
        b.vy=0;
      }else{b.ground=false;b.vy=0;}
      break;
    }
    b.y=ny;
  }
  if(!yBlocked){
    b.ground=b.vy<=0&&collides(b.x,b.y-.02,b.z,hw,h);
    // The support probe can detect a floor before the next movement slice collides.
    if(b.ground)b.vy=0;
  }
}
const blockAt=(x,y,z)=>world.get(Math.floor(x),Math.floor(y),Math.floor(z));
// Точка внутри твёрдой формы блока (для забора/ступеней/дверей — по реальным боксам, а не по всей клетке).
function solidAtPoint(x,y,z){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),b=world.get(ix,iy,iz);
  if(!SOLID[b])return false;if(!PART[b])return true;
  const B=partBoxes(b,ix,iy,iz,gW,false),fx=x-ix,fy=y-iy,fz=z-iz;
  for(let i=0;i<B.length;i++){const q=B[i];if(fx>=q[0]&&fx<=q[3]&&fy>=q[1]&&fy<=q[4]&&fz>=q[2]&&fz<=q[5])return true;}
  return false;
}
const inWaterAt=(x,y,z)=>blockAt(x,y,z)===ID.WATER;
const inLavaAt=(x,y,z)=>blockAt(x,y,z)===ID.LAVA;
let lastSpace=0,jumpBuf=0,coyote=0;
function setFly(v){P.fly=v;P.vy=0;$('flyTag').classList.toggle('hidden',!v);$('tDown').classList.toggle('hidden',!v);}
function jumpPress(){
  const n=performance.now();
  if(!survival()&&n-lastSpace<280)setFly(!P.fly);
  lastSpace=n;jumpBuf=.10;
}

/* v7: нативный Gamepad API — левый стик, правый стик, A, LT/RT и Start. */
function pollGamepad(dt){
  let pad=null;
  try{if(navigator.getGamepads){const list=navigator.getGamepads();for(let i=0;i<list.length;i++)if(list[i]&&list[i].connected){pad=list[i];break;}}}catch(e){}
  if(!pad){
    if(gamepadInput.prevUse)useEnd();if(gamepadInput.prevAttack)breaking=false;
    gamepadInput.x=gamepadInput.y=0;gamepadInput.jump=gamepadInput.active=false;
    gamepadInput.prevJump=gamepadInput.prevAttack=gamepadInput.prevUse=gamepadInput.prevPause=false;return;
  }
  const axis=(i)=>{const v=Number.isFinite(pad.axes[i])?pad.axes[i]:0;return Math.abs(v)<.18?0:v;};
  const btn=(i)=>!!(pad.buttons[i]&&(pad.buttons[i].pressed||pad.buttons[i].value>.35));
  gamepadInput.x=axis(0);gamepadInput.y=axis(1);gamepadInput.active=true;
  const active=state==='play'||state==='inv';
  if(active){
    P.yaw-=axis(2)*dt*2.6;
    P.pitch=Math.max(-1.52,Math.min(1.52,P.pitch-axis(3)*dt*2.1));
    const jump=btn(0),attack=btn(7),use=btn(6);
    if(jump&&!gamepadInput.prevJump)jumpPress();
    if(attack&&!gamepadInput.prevAttack)pressAttack();
    if(!attack&&gamepadInput.prevAttack)breaking=false;
    if(use&&!gamepadInput.prevUse)useStart();
    if(!use&&gamepadInput.prevUse)useEnd();
    gamepadInput.jump=jump;gamepadInput.prevJump=jump;
    gamepadInput.prevAttack=attack;gamepadInput.prevUse=use;
  }else{
    if(gamepadInput.prevUse)useEnd();if(gamepadInput.prevAttack)breaking=false;
    gamepadInput.jump=false;gamepadInput.prevJump=false;gamepadInput.prevAttack=false;gamepadInput.prevUse=false;
  }
  const pause=btn(9);
  if(pause&&!gamepadInput.prevPause){if(state==='play'||state==='inv')pauseGame();else if(state==='pause')resumeGame();}
  gamepadInput.prevPause=pause;
}
addEventListener('gamepadconnected',()=>showMsg('Геймпад подключён'));
addEventListener('gamepaddisconnected',()=>showMsg('Геймпад отключён'));

/* ---------- урон и смерть ---------- */
let deathWhy='';
function hurtPlayer(dmg,fx,fz,why){
  if(typeof fz==='string'){why=fz;fz=undefined;}
  if(!survival()||P.dead||P.invuln>0||state==='menu')return;
  if(window.KubomirV9&&window.KubomirV9.modifyIncomingDamage)dmg=window.KubomirV9.modifyIncomingDamage(dmg,why,fx,fz);
  if(dmg<=0)return;
  // Щит блокирует 50% урона, пока удерживается ПКМ: поддерживается левая и правая рука.
  const offShield=offArr[0]&&items[offArr[0].id]&&items[offArr[0].id].shield?offArr[0]:null;
  const mainShield=held()&&items[held().id]&&items[held().id].shield?held():null;
  if(dmg>0&&useHeld&&(offShield||mainShield)){
    dmg=Math.max(1,Math.round(dmg*0.5));wearShieldStack(offShield||mainShield,!!offShield);sfx('stone',.5,1.6);
  }
  if(dmg>0&&!NOARMOR[why||'']){const df=armorDef();if(df>0)dmg=Math.max(1,Math.round(dmg*(1-Math.min(.8,df*.04))));wearArmor();}
  P.hp-=dmg;P.invuln=.5;hurtFlash=1;sfxHurt();deathWhy=why||'';
  if(fx!==undefined){
    const dx=P.x-fx,dz=P.z-fz,l=Math.hypot(dx,dz)||1;P.vx+=dx/l*6;P.vz+=dz/l*6;if(P.ground)P.vy=4.2;
  }
  statDirty=true;
  if(P.hp<=0){P.hp=0;die();}
}
function die(){
  stopFishing();P.dead=true;state='dead';breaking=false;useHeld=false;
  if(document.pointerLockElement)document.exitPointerLock();
  for(let i=0;i<36;i++){const s=inv[i];if(s){if(!(s.ench&&s.ench.curse_vanish))spawnItem(P.x,P.y+1,P.z,s.id,s.n,(Math.random()-.5)*5,(Math.random()-.5)*5,1.5,s.d);inv[i]=null;}}
  for(let i=0;i<4;i++){const a=armor[i];if(a){if(!(a.ench&&a.ench.curse_vanish))spawnItem(P.x,P.y+1,P.z,a.id,1,(Math.random()-.5)*5,(Math.random()-.5)*5,1.5,a.d);armor[i]=null;}}
  {const o=offArr[0];if(o){if(!(o.ench&&o.ench.curse_vanish))spawnItem(P.x,P.y+1,P.z,o.id,o.n,(Math.random()-.5)*5,(Math.random()-.5)*5,1.5,o.d);offArr[0]=null;}}
  if(cursor){if(!(cursor.ench&&cursor.ench.curse_vanish))spawnItem(P.x,P.y+1,P.z,cursor.id,cursor.n,0,0,1.5,cursor.d);cursor=null;}
  invDirty=true;
  $('deadWhy').textContent=(deathWhy||'Вы погибли')+'. Вещи остались на '+Math.floor(P.x)+', '+Math.floor(P.y)+', '+Math.floor(P.z)+'.';
  const ds=$('deadStats');
  if(ds)ds.innerHTML='Уровень <b>'+(P.level|0)+'</b> · XP <b>'+(P.xp|0)+'</b> · Режим: <b>'+(difficulty===0?'Мирная':difficulty===1?'Лёгкая':difficulty===3?'Сложная':'Обычная')+'</b>';

  show('hud',false);show('inv',false);show('book',false);show('dead',true);
  saveGame();
}
function respawn(){
  lastSafePlayerState=null;lastPhysicsErrorReport='';
  let sp=spawn;
  if(spawnPoint){
    const bx=Math.floor(spawnPoint.x),bz=Math.floor(spawnPoint.z),by=Math.floor(spawnPoint.y);
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(!world.chunks.has(K((bx>>4)+dx,(bz>>4)+dz)))world.genChunk((bx>>4)+dx,(bz>>4)+dz);
    let valid=false;
    if(spawnPoint.bed){const q=spawnPoint.bed,d=FD[q.dir|0]||FD[0],hx=q.x+d[0],hz=q.z+d[1];if(!world.loaded(q.x,q.z))world.genChunk(q.x>>4,q.z>>4);if(!world.loaded(hx,hz))world.genChunk(hx>>4,hz>>4);valid=world.get(q.x,q.y,q.z)===ID.BED_FOOT_0+(q.dir|0)&&world.get(hx,q.y,hz)===ID.BED_HEAD_0+(q.dir|0);}
    else valid=world.get(bx,by-1,bz)===ID.BED; // migration: old one-block beds
    if(valid)sp=spawnPoint;else spawnPoint=null;
  }
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const cx=(Math.floor(sp.x)>>4)+dx,cz=(Math.floor(sp.z)>>4)+dz;if(!world.chunks.has(K(cx,cz)))world.genChunk(cx,cz);}
  // v5: respawn — сброс полёта
  Object.assign(P,{x:sp.x,y:sp.y,z:sp.z,vx:0,vy:0,vz:0,hp:20,food:20,sat:5,exh:0,air:10,invuln:2,maxY:sp.y,dead:false,pitch:0});
  setFly(false);
  while(collides(P.x,P.y,P.z,.3,1.8)&&P.y<H-3)P.y++;
  statDirty=true;show('dead',false);show('hud',true);show('touch',IS_TOUCH);state='play';lockPointer();
}
function eatFood(){
  const s=held();if(!s||isBlockItem(s.id))return;
  const it=itemMetaSafe(s.id);if(!it||!it.food)return;
  P.food=Math.min(20,P.food+it.food);P.sat=Math.min(P.food,P.sat+(it.sat||0));
  if(it.heal)P.hp=Math.min(20,P.hp+it.heal);
  if(s.id===IT.FLESH&&Math.random()<.8)P.sat=0;
  consumeHeld(1);statDirty=true;
}

/* ---------- обновление игрока ---------- */
let eatT=0,eatSnd=0,useHeld=false,lastGround=false,useDown=false,placeRep=.25;
function useStart(){useDown=true;placeRep=.3;pressUse();}
function useEnd(){useDown=false;useHeld=false;}
function updatePlayer(dt){
  const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-mv.y-gamepadInput.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+mv.x+gamepadInput.x;
  const l=Math.hypot(f,s),nf=l>1?f/l:f,ns=l>1?s/l:s;
  const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
  const wx=-sy*nf+cy*ns,wz=-cy*nf-sy*ns;
  const lava=inLavaAt(P.x,P.y+.4,P.z),wet=inWaterAt(P.x,P.y+.4,P.z)||lava;
  const ctrl=keys.ControlLeft||keys.ControlRight,shift=keys.ShiftLeft||keys.ShiftRight;
  const hungryStop=survival()&&P.food<=6;
  const sprint=!hungryStop&&(ctrl||(!P.fly&&shift))&&nf>0;
  let sp=P.fly?(ctrl?18:10):(sprint?6.2:4.3);
  if(P.effects&&P.effects.speed>0)sp*=1.35*(P.effects.speedPower===2?1.18:1);
  if(P.effects&&P.effects.slow>0)sp*=.62;
  if(P.effects&&P.effects.turtle>0)sp*=.68;
  if(window.KubomirV9&&window.KubomirV9.modifyMoveSpeed)sp=window.KubomirV9.modifyMoveSpeed(sp,shift,wet,blockAt(P.x,P.y-.05,P.z));
  if(window.KubomirV9&&window.KubomirV9.isInBoat&&window.KubomirV9.isInBoat())sp=7.2;
  if(wet&&!P.fly&&!(window.KubomirV9&&window.KubomirV9.isInBoat&&window.KubomirV9.isInBoat()))sp*=lava?.35:.6;
  if(eatT>0)sp*=.6;
  const k=Math.min(1,dt*(P.ground||P.fly?12:3.5));
  P.vx+=(wx*sp-P.vx)*k;P.vz+=(wz*sp-P.vz)*k;
  const up=keys.Space||keys.jump||gamepadInput.jump,down=shift||keys.down;
  if(window.KubomirV9&&window.KubomirV9.boatControl)window.KubomirV9.boatControl(dt,wx,wz);
  jumpBuf=Math.max(0,jumpBuf-dt);coyote=P.ground?.15:Math.max(0,coyote-dt);
  if(P.fly){
    P.vy+=(((up?1:0)-(down?1:0))*(ctrl?14:8)-P.vy)*Math.min(1,dt*10);
  }else if(wet){
    const inBoat=window.KubomirV9&&window.KubomirV9.isInBoat&&window.KubomirV9.isInBoat();
    P.vy-=(inBoat?.7:lava?5:9)*dt;if(up)P.vy+=(inBoat?1:lava?14:24)*dt;
    // v6.1: у берега — лёгкий «выталкивающий» подъём, чтобы всплыть на блок
    if(!lava){
      const fx=P.x-Math.sin(P.yaw)*.6,fz=P.z-Math.cos(P.yaw)*.6;
      const ahead=blockAt(fx,P.y+.2,fz),aheadUp=blockAt(fx,P.y+1.1,fz);
      if(SOLID[ahead]&&!SOLID[aheadUp]&&up)P.vy=Math.max(P.vy,4.2);
    }
    P.vy=Math.max(-4,Math.min(lava?2.2:4.2,P.vy));
  }else{
    const gliding=window.KubomirV9&&window.KubomirV9.updateGlide?window.KubomirV9.updateGlide(dt,up):false;
    if(!gliding){const grav=P.effects&&P.effects.slowfall>0?7:(dimension==='aether'?13:28);P.vy-=grav*dt;if(P.vy<-52)P.vy=-52;}
    if((up||jumpBuf>0)&&(P.ground||coyote>0)){P.vy=8.6*(P.effects&&P.effects.jump>0?(P.effects.jumpPower===2?1.55:1.3):1);P.ground=false;jumpBuf=0;coyote=0;P.exh+=sprint?.2:.05;}
  }
  const steps=Math.max(1,Math.ceil(dt/.0167)),h=dt/steps;
  // v5: верховая езда — игрок следует за лошадью, скорость ×1.6
  if(P.riding&&mobs.includes(P.riding)&&P.riding.hp>0){
    const h0=P.riding;h0.ridden=true;
    const spd=h0.spd*1.6;
    const sy=Math.sin(P.yaw),cy=Math.cos(P.yaw);
    const f=(keys.KeyW?1:0)-(keys.KeyS?1:0)-mv.y,s=(keys.KeyD?1:0)-(keys.KeyA?1:0)+mv.x;
    const l=Math.hypot(f,s)||1,nf=f/l,ns=s/l;
    h0.vx=(-sy*nf+cy*ns)*spd;h0.vz=(-cy*nf-sy*ns)*spd;
    h0.yaw=P.yaw;
    if((keys.Space||keys.jump)&&h0.ground)h0.vy=9;
    for(let i=0;i<steps;i++)moveBody(h0,h,h0.hw,h0.h);
    P.x=h0.x;P.y=h0.y+h0.h*.85;P.z=h0.z;P.vx=h0.vx;P.vz=h0.vz;P.vy=0;P.ground=h0.ground;
    if(keys.ShiftLeft||keys.ShiftRight||keys.KeyE){P.riding=null;h0.ridden=false;P.y=h0.y+h0.h;showMsg('Вы спешились');}
  }else{
    if(P.riding){P.riding.ridden=false;P.riding=null;}
    for(let i=0;i<steps;i++)moveBody(P,h,.3,1.8);
  }
  if(dimension==='end'&&(P.y<0||P.y>128)){const upper=P.y>128;P.x=spawn.x;P.y=spawn.y+1;P.z=spawn.z;P.vx=P.vy=P.vz=0;P.maxY=P.y;hurtPlayer(10,undefined,undefined,upper?'Поглощён верхней пустотой Края':'Поглощён пустотой Края');}
  else if(dimension==='aether'&&P.y<-14){P.x=spawn.x;P.y=spawn.y+1;P.z=spawn.z;P.vx=P.vy=P.vz=0;P.maxY=P.y;hurtPlayer(6,undefined,undefined,'Падение сквозь облака Эфира');}
  else if(P.y<-30){P.y=spawn.y+2;P.vy=0;hurtPlayer(6,undefined,undefined,'Упал в бездну');}
  // В творческом режиме полёт остаётся включённым и на земле.
  /* падение */
  if(P.fly||wet){P.maxY=P.y;}
  else if(P.ground){
    if(!lastGround){const fall=P.maxY-P.y;if(fall>3.4){hurtPlayer(Math.ceil(fall-3),undefined,'Разбился при падении');sfx('stone',1,.6);}}
    P.maxY=P.y;
  }else if(P.y>P.maxY)P.maxY=P.y;
  lastGround=P.ground;
  const spd=Math.hypot(P.vx,P.vz);
  if(P.ground&&spd>.6){const before=Math.sin(P.bob);P.bob+=dt*spd*2.1;if(before>0&&Math.sin(P.bob)<=0){const footDef=defs[blockAt(P.x,P.y-.2,P.z)];sfx(footDef&&footDef.snd||'stone',.35,1.1);}}
  /* выживание */
  if(survival()){
    P.invuln=Math.max(0,P.invuln-dt);
    P.exh+=dt*(.04+(sprint&&spd>1?.5:0));
    if(P.exh>=4){P.exh-=4;if(P.sat>0)P.sat=Math.max(0,P.sat-1);else P.food=Math.max(0,P.food-1);statDirty=true;}
    if(P.food>=18&&P.hp<20){P.regen+=dt;if(P.regen>=3.5){P.regen=0;P.hp=Math.min(20,P.hp+1);P.exh+=1.5;statDirty=true;}}
    else P.regen=0;
    if(P.food<=0){P.starve+=dt;if(P.starve>=4){P.starve=0;if(P.hp>1)hurtPlayer(1,undefined,'Умер от голода');}}
    const eyeW=inWaterAt(P.x,P.y+1.62,P.z);
    const waterBreath=(P.effects&&P.effects.water>0)||armor.some(a=>a&&a.ench&&a.ench.water>0);
    if(eyeW&&!waterBreath){P.air-=dt;if(P.air<=0){P.drown+=dt;if(P.drown>=1){P.drown=0;hurtPlayer(2,undefined,'Утонул');}}statDirty=true;}
    else if(P.air<10){P.air=Math.min(10,P.air+dt*5);statDirty=true;}
    if(lava||inLavaAt(P.x,P.y+1.2,P.z)){if(P.invuln<=0&&!(P.effects&&P.effects.fire>0))hurtPlayer(4,undefined,'Сгорел в лаве');} // bugfix: один кулдаун — invuln
    for(const o of [[.4,0],[-.4,0],[0,.4],[0,-.4]]){
      if(blockAt(P.x+o[0],P.y+.3,P.z+o[1])===ID.CACTUS||blockAt(P.x+o[0],P.y+1.2,P.z+o[1])===ID.CACTUS){hurtPlayer(1,P.x+o[0],P.z+o[1],'Уколот кактусом');break;}
    }
  }
  if(useDown&&state==='play'){const h0=held();if(h0&&placeableBlockId(h0.id)!==null&&target){placeRep-=dt;if(placeRep<=0){placeRep=.25;placeBlock();}}}
  /* еда */
  const hs=held(),hsItem=hs?itemMetaSafe(hs.id):null;
  if(useHeld&&hs&&hs.id===IT.BOW){const q=hs.ench&&hs.ench.quick_charge||0;bowT=Math.min(1,bowT+dt*(1+.35*q));}
  else if(bowT>0){if(state==='play')releaseBow(bowT);bowT=0;}
  // v5.1: зелья/xp — отдельный potT
  if(useHeld&&survival()&&hs&&hsItem&&(hsItem.potion||hsItem.xpBottle)&&state==='play'){
    P.potT=(P.potT||0)+dt;
    if(P.potT>.7){
      if(hsItem.xpBottle){addXP(5+Math.floor(Math.random()*6));consumeHeld(1);showMsg('Опыт получен');}
      else{drinkPotion(hsItem);consumeHeld(1);}
      P.potT=0;useEnd();
    }
  }else P.potT=0;
  if(useHeld&&survival()&&hs&&!isBlockItem(hs.id)&&hsItem&&hsItem.food&&!hsItem.potion&&(P.food<20||(hsItem.heal&&P.hp<20))){
    eatT+=dt;eatSnd-=dt;if(eatSnd<=0){eatSnd=.35;sfxEat();}
    if(eatT>=1.4){eatT=0;eatFood();}
  }else eatT=0;
}

/* ---------- ломание и установка ---------- */
let brk={x:0,y:0,z:0,p:0,on:false},brkSnd=0,attackCd=0;
function breakBlock(t){
  const id=t.b;if(defs[id].hard<0)return;
  if(isBedPart(id))removeBedPair(t.x,t.y,t.z,id);
  if(id>=ID.DOORL&&id<ID.DOORH+8){const oy=id>=ID.DOORH?t.y-1:t.y+1,ob=world.get(t.x,oy,t.z);if(ob>=ID.DOORL&&ob<ID.DOORH+8)world.setBlock(t.x,oy,t.z,ID.AIR);}
  if(id===ID.FURNACE||id===ID.FURNACE_ON)dropFurnace(t.x,t.y,t.z);
  if(id===ID.CHEST)dropChest(t.x,t.y,t.z);
  const drops=getDrops(id,held());
  world.setBlock(t.x,t.y,t.z,ID.AIR);spawnParts(t.x,t.y,t.z,id,14);sfx(defs[id].snd,1,.9);swing=1;
  try{if(navigator.vibrate)navigator.vibrate(12);}catch(e){}
  unlockAch('first_block');
  for(const d of drops)if(d[1]>0)spawnItem(t.x+.5,t.y+.5,t.z+.5,d[0],d[1],(Math.random()-.5)*2,(Math.random()-.5)*2,.3);
  if(survival()){
    const tl=toolOf(held());if(tl&&defs[id].hard>0)wearTool(tl.tool==='sword'?2:1);
    P.exh+=.02;
    // v6 quests
    if(id===ID.DIAMOND)questProgress('miner',1);
    for(const d of drops)if(d[0]===IT.DIAMOND)questProgress('miner',1);
    if(id===ID.NETHERITE_SCRAP||(drops.some&&drops.some(dd=>dd[0]===IT.NETHERITE_SCRAP)))questProgress('legend',1);
    for(const d of drops)if(d[0]===IT.NETHERITE_SCRAP||d[0]===IT.NETHERITE_INGOT)questProgress('legend',1);
  }
}
function pressAttack(){
  const mobFirst=mobTarget&&(!target||mobTarget.t<target.t);
  const villagerFirst=villagerTarget&&(!target||villagerTarget.t<target.t)&&(!mobFirst||villagerTarget.t<mobTarget.t);
  if(mobFirst){attackMob(mobTarget.mob);return;}
  if(villagerFirst){if(attackCd>0)return;attackCd=.42;swing=1;damageVillager(villagerTarget.v,attackDamage(),P.x,P.z);if(survival())P.exh+=.08;return;}
  if(dragMode&&target){breakBlock(target);return;}
  breaking=true;
}
function updateBreak(dt){
  attackCd=Math.max(0,attackCd-dt);
  const mobFirst=mobTarget&&(!target||mobTarget.t<target.t);
  if(!breaking||!target||mobFirst){if(breaking&&mobFirst&&attackCd<=0)attackMob(mobTarget.mob);brk.on=false;crackMesh.visible=false;return;}
  if(!brk.on||brk.x!==target.x||brk.y!==target.y||brk.z!==target.z)brk={x:target.x,y:target.y,z:target.z,p:0,on:true};
  const hd=defs[target.b].hard;if(hd<0){crackMesh.visible=false;return;}
  // v6.1: более заметный замах руки при ломании
  swingT+=dt*11;swing=Math.max(swing,.72+.55*Math.sin(swingT*1.15));
  brk.p+=dt/breakTime(target.b,held());
  brkSnd-=dt;if(brkSnd<=0){brkSnd=.2;sfx(defs[target.b].snd,.45,1.2);}
  if(brk.p>=1){breakBlock(target);brk.on=false;crackMesh.visible=false;return;}
  crackMesh.visible=true;fitBoxToBlock(crackMesh,brk.x,brk.y,brk.z,target.b,1.008);
  cTexCr.offset.x=Math.min(9,Math.floor(brk.p*10))*.1;
}
function isBedPart(id){return id>=ID.BED_FOOT_0&&id<=ID.BED_HEAD_3;}
function bedPartInfo(x,y,z,id){
  if(!isBedPart(id))return null;
  const head=id>=ID.BED_HEAD_0,dir=head?id-ID.BED_HEAD_0:id-ID.BED_FOOT_0,d=FD[dir];
  const fx=head?x-d[0]:x,fz=head?z-d[1]:z;
  return {x:fx,y:y,z:fz,dir:dir,hx:fx+d[0],hz:fz+d[1]};
}
function removeBedPair(x,y,z,id){
  const info=bedPartInfo(x,y,z,id);if(!info)return false;
  const head=id>=ID.BED_HEAD_0,mate=head?ID.BED_FOOT_0+info.dir:ID.BED_HEAD_0+info.dir;
  const mx=head?info.x:info.hx,mz=head?info.z:info.hz;
  if(world.get(mx,y,mz)===mate)world.setBlock(mx,y,mz,ID.AIR);
  if(spawnPoint&&spawnPoint.bed&&spawnPoint.bed.x===info.x&&spawnPoint.bed.y===y&&spawnPoint.bed.z===info.z)spawnPoint=null;
  return info;
}
function bedCellCanOccupy(x,y,z){
  if(!world.loaded(x,z))world.genChunk(x>>4,z>>4);
  const b=world.get(x,y,z),below=world.get(x,y-1,z);
  return (b===ID.AIR||(defs[b]&&defs[b].cross))&&SOLID[below]&&!PART[below]&&!LIQ[below];
}
function placeBedCells(x,y,z){
  if(y<1||y>=H-1)return false;
  const dir=yawFace(),d=FD[dir],hx=x+d[0],hz=z+d[1];
  if(!world.loaded(x,z))world.genChunk(x>>4,z>>4);
  if(!world.loaded(hx,hz))world.genChunk(hx>>4,hz>>4);
  if(!bedCellCanOccupy(x,y,z)||!bedCellCanOccupy(hx,y,hz))return false;
  const overlaps=(cx,cz)=>cx+1>P.x-.3&&cx<P.x+.3&&cz+1>P.z-.3&&cz<P.z+.3&&y+.68>P.y&&y<P.y+1.8;
  if(overlaps(x,z)||overlaps(hx,hz))return false;
  if(!world.setBlock(x,y,z,ID.BED_FOOT_0+dir))return false;
  if(!world.setBlock(hx,y,hz,ID.BED_HEAD_0+dir)){world.setBlock(x,y,z,ID.AIR);return false;}
  return true;
}
function placeBlock(){
  const s=held(),b=s?placeableBlockId(s.id):null;if(!s||b===null||!target)return;
  const x=target.x+target.nx,y=target.y+target.ny,z=target.z+target.nz;
  if(y<0||y>=H)return;
  if(b===ID.BED){if(placeBedCells(x,y,z)){sfx('wood',.9,.8);swing=1;if(survival())consumeHeld(1);}else showMsg('Для кровати нужны две свободные клетки и твёрдая опора под обеими частями');return;}
  const cur=world.get(x,y,z);
  if(cur!==ID.AIR&&!LIQ[cur]&&(!defs[cur]||!defs[cur].cross))return; // bugfix: defs[cur] guard
  if(SOLID[b]&&x+1>P.x-.3&&x<P.x+.3&&z+1>P.z-.3&&z<P.z+.3&&y+1>P.y&&y<P.y+1.8)return;
  if(defs[b].cross&&(!SOLID[world.get(x,y-1,z)]||LIQ[world.get(x,y-1,z)]))return;
  const pb=(b===ID.STAIRP||b===ID.STAIRC)?b+yawFace():b;
  if(world.setBlock(x,y,z,pb)){sfx(defs[pb].snd,.9,.8);swing=1;if(survival()){consumeHeld(1);if(SOLID[pb])questProgress('shelter',1);}}
}
function yawFace(){const dx=-Math.sin(P.yaw),dz=-Math.cos(P.yaw);return Math.abs(dz)>=Math.abs(dx)?(dz<0?0:2):(dx>0?1:3);}
function placeDoor(){
  if(!target)return;
  const x=target.x+target.nx,y=target.y+target.ny,z=target.z+target.nz;
  if(y<1||y>=H-1)return;
  const ok=function(a){return a===ID.AIR||defs[a].cross;};
  if(!ok(world.get(x,y,z))||!ok(world.get(x,y+1,z)))return;
  const bl=world.get(x,y-1,z);if(!SOLID[bl]||PART[bl])return;
  if(x+1>P.x-.3&&x<P.x+.3&&z+1>P.z-.3&&z<P.z+.3&&y+2>P.y&&y<P.y+1.8)return;
  const f=yawFace();
  world.setBlock(x,y,z,ID.DOORL+f*2);world.setBlock(x,y+1,z,ID.DOORH+f*2);
  sfx('wood',.9,.8);swing=1;if(survival())consumeHeld(1);
}
function toggleDoor(t){
  const up=t.b>=ID.DOORH,yl=up?t.y-1:t.y,code=(up?t.b-ID.DOORH:t.b-ID.DOORL)^1;
  const q=partBoxes(ID.DOORL+code,t.x,yl,t.z,gW,false)[0];
  if(P.x+.3>t.x+q[0]&&P.x-.3<t.x+q[3]&&P.z+.3>t.z+q[2]&&P.z-.3<t.z+q[5]&&P.y+1.8>yl&&P.y<yl+2)return;
  world.setBlock(t.x,yl,t.z,ID.DOORL+code);world.setBlock(t.x,yl+1,t.z,ID.DOORH+code);
  sfx('wood',.8,(code&1)?1.15:.85);swing=1;
}
function saveEntityDrops(){return ents.slice(0,512).map(e=>[e.id,e.n,e.d,e.x,e.y,e.z,e.vx,e.vy,e.vz,e.age,e.delay,e.ground?1:0]);}
function clearEntityDrops(){while(ents.length){const e=ents.pop();scene.remove(e.m);}}
function spawnPortalFrame(w,x,y,z){
  // Плоская рамка 2x3; игрок появляется перед ней, а не внутри портала.
  for(let dx=-1;dx<=2;dx++){w.setBlock(x+dx,y-1,z,ID.OBSIDIAN);w.setBlock(x+dx,y+3,z,ID.OBSIDIAN);}
  for(let yy=0;yy<3;yy++){w.setBlock(x-1,y+yy,z,ID.OBSIDIAN);w.setBlock(x+2,y+yy,z,ID.OBSIDIAN);}
  for(let dx=0;dx<2;dx++)for(let yy=0;yy<3;yy++)w.setBlock(x+dx,y+yy,z,ID.NETHER_PORTAL);
}
function spawnDimensionPortalPad(w,dim,x,z){
  // Под площадкой заранее готовим все чанки; World.setBlock не пишет в ещё не созданный чанк.
  for(let cz=Math.floor((z-4)/CS);cz<=Math.floor((z+4)/CS);cz++)for(let cx=Math.floor((x-4)/CS);cx<=Math.floor((x+4)/CS);cx++)if(!w.chunks.has(K(cx,cz)))w.genChunk(cx,cz);
  const col=w.column(x,z);const y=Math.max(2,Math.min(H-4,col.h+1));
  const floor=dim==='end'?(ID.END_STONE_BRICKS||ID.END_STONE):(ID.AETHER_BRICKS||ID.AETHER_STONE);
  const portal=dim==='end'?ID.END_PORTAL_TILE:ID.AETHER_PORTAL_TILE;
  for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){
    const edge=Math.abs(dx)===4||Math.abs(dz)===4;
    w.setBlock(x+dx,y-1,z+dz,edge?(ID.PURPUR_BLOCK_V8||floor):floor);
  }
  for(let dz=-1;dz<=0;dz++)for(let dx=-1;dx<=0;dx++)w.setBlock(x+dx,y,z+dz,portal);
  for(const [dx,dz] of [[-2,-2],[1,-2],[-2,1],[1,1]]){
    w.setBlock(x+dx,y,z+dz,dim==='end'?(ID.END_PORTAL_FRAME_BLOCK||floor):(ID.AETHER_PORTAL_STONE||floor));
  }
  return {x:x,y:y,z:z,arrival:{x:x+3.5,y:y+.01,z:z+.5}};
}
function dimensionPortalCandidateCenters(x,y,z){
  // Любой из 12 блоков периметра может быть последним активированным.
  // Ищем центры по всем позициям 5×5 периметра и во всех трёх плоскостях.
  const planes=[
    [[1,0,0],[0,1,0]], // XY — вертикальная рамка
    [[1,0,0],[0,0,1]], // XZ — горизонтальная рамка
    [[0,1,0],[0,0,1]]  // YZ — вертикальная рамка
  ];
  const out=[],seen=new Set();
  for(const [u,v] of planes){
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){
      if(!((Math.abs(a)===2||Math.abs(b)===2)&&!(Math.abs(a)===2&&Math.abs(b)===2)))continue;
      const cx=x-a*u[0]-b*v[0],cy=y-a*u[1]-b*v[1],cz=z-a*u[2]-b*v[2];
      const key=[cx,cy,cz,u.join(':'),v.join(':')].join('|');
      if(seen.has(key))continue;seen.add(key);
      out.push({cx:cx,cy:cy,cz:cz,u:u,v:v});
    }
  }
  return out;
}
function dimensionPortalEntryDelay(portalBlock){
  // End and Aether gates are horizontal floor portals: players fall through
  // them, so they must trigger promptly. Nether portals are vertical and keep
  // the familiar dwell delay.
  return portalBlock===ID.NETHER_PORTAL?1.4:.08;
}
function ensureDimensionPortalChunks(x,z){
  if(!world||!world.chunks||typeof world.genChunk!=='function')return;
  for(let cz=Math.floor((z-2)/CS);cz<=Math.floor((z+2)/CS);cz++)
    for(let cx=Math.floor((x-2)/CS);cx<=Math.floor((x+2)/CS);cx++)
      if(!world.chunks.has(K(cx,cz)))world.genChunk(cx,cz);
}
function activateDimensionFrame(type,x,y,z){
  const spec=type==='end'?{frame:ID.END_PORTAL_FRAME_BLOCK,filled:ID.END_FRAME_FILLED,eye:IT.ENDER_EYE,portal:ID.END_PORTAL_TILE,dim:'end'}
    :{frame:ID.AETHER_PORTAL_STONE,filled:ID.AETHER_FRAME_FILLED,eye:IT.AETHER_EYE,portal:ID.AETHER_PORTAL_TILE,dim:'aether'};
  const s=held();if(!s||s.id!==spec.eye||!world||world.get(x,y,z)!==spec.frame)return false;
  ensureDimensionPortalChunks(x,z);
  if(!world.setBlock(x,y,z,spec.filled))return false;
  if(survival())consumeHeld(1);
  let bestFilled=0,blockedInterior=false;
  for(const c of dimensionPortalCandidateCenters(x,y,z)){
    const ring=[];
    for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){
      if(!((Math.abs(a)===2||Math.abs(b)===2)&&!(Math.abs(a)===2&&Math.abs(b)===2)))continue;
      ring.push([c.cx+a*c.u[0]+b*c.v[0],c.cy+a*c.u[1]+b*c.v[1],c.cz+a*c.u[2]+b*c.v[2]]);
    }
    let filled=0;
    for(const q of ring)if(world.get(q[0],q[1],q[2])===spec.filled)filled++;
    if(filled>bestFilled)bestFilled=filled;
    if(filled!==12)continue;
    const inner=[];
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++)
      inner.push([c.cx+a*c.u[0]+b*c.v[0],c.cy+a*c.u[1]+b*c.v[1],c.cz+a*c.u[2]+b*c.v[2]]);
    const clear=inner.every(q=>{
      const b=world.get(q[0],q[1],q[2]);
      return b===ID.AIR||b===ID.NETHER_PORTAL||b===spec.portal||!!(defs[b]&&defs[b].cross);
    });
    if(!clear){blockedInterior=true;continue;}
    let placed=0;
    for(const q of inner)if(world.setBlock(q[0],q[1],q[2],spec.portal)||world.get(q[0],q[1],q[2])===spec.portal)placed++;
    if(placed!==inner.length){showMsg('Не удалось полностью открыть портал: '+placed+'/9 блоков. Проверь загруженность чанков и попробуй ещё раз.');return true;}
    portalAwaitExit=false;portalTimer=0;
    showMsg(type==='end'?'Портал в Край активирован!':'Портал в Эфир активирован!');
    sfx('glass',1,type==='end'?.42:.72);
    questProgress(type==='end'?'end_portal':'aether_portal',1);
    saveGame();return true;
  }
  if(blockedInterior)showMsg('Рамка заполнена. Освободи внутреннее отверстие 3×3.');
  else if(bestFilled>0)showMsg('Заполнено '+bestFilled+'/12 рамок. Вставь глаза в остальные блоки.');
  else showMsg('Собери плоскую рамку 5×5 из 12 блоков без углов и вставь глаза.');
  sfx('glass',.6,1.05);return true;
}
function ensureArrivalChunks(w,x,z){
  // Только центральный чанк. Соседи будут загружены обычным stream() с бюджетом кадра.
  const cx=Math.floor(x)>>4,cz=Math.floor(z)>>4,k=K(cx,cz);
  if(!w.chunks.has(k))w.genChunk(cx,cz);
}
function findArrivalSpot(w,originX,originZ,preferredY){
  // Ищем прочную поверхность рядом с порталом. Не ставим игрока в портал,
  // жидкость, над лавовым озером или в ещё не загруженный чанк.
  const offsets=[[0,0]];
  for(let r=2;r<=14;r+=2){
    offsets.push([0,r],[0,-r],[r,0],[-r,0],[r,r],[r,-r],[-r,r],[-r,-r]);
  }
  let generatedChecks=0;
  for(const [dx,dz] of offsets){
    const x=Math.floor(originX+dx)+.5,z=Math.floor(originZ+dz)+.5,bx=Math.floor(x),bz=Math.floor(z);
    // Сначала дешёвая проверка heightmap, не генерируем чанк для заведомо плохого места.
    const col=w.column(bx,bz);
    if(w.dimension==='nether'&&col.lavaLake)continue;
    if(w.dimension==='overworld'&&col.h<SEA-1)continue;
    const chunkKey=K(bx>>4,bz>>4);
    if(!w.chunks.has(chunkKey)){
      // Структурные/водные исключения иногда требуют следующей позиции,
      // но поиск никогда не генерирует десятки чанков за один телепорт.
      if(generatedChecks>=4)continue;
      w.genChunk(bx>>4,bz>>4);generatedChecks++;
    }
    const ys=[Math.floor(col.h)+1];
    if(Number.isFinite(preferredY)){
      const py=Math.floor(preferredY);
      for(let d=0;d<=8;d++){ys.push(py+d);if(py-d>1)ys.push(py-d);}
    }
    for(const y0 of ys){
      const y=y0+.01;if(y<1||y>H-2)continue;
      const floorB=w.get(bx,y0-1,bz),feetB=w.get(bx,y0,bz),headB=w.get(bx,y0+1,bz);
      if(!SOLID[floorB]||LIQ[floorB]||floorB===ID.NETHER_PORTAL)continue;
      if(LIQ[feetB]||LIQ[headB]||feetB===ID.NETHER_PORTAL||headB===ID.NETHER_PORTAL)continue;
      if(SOLID[feetB]||SOLID[headB])continue;
      if(collides(x,y,z,.3,1.8))continue;
      return {x:x,y:y,z:z};
    }
  }
  // Крайний fallback — поверхность рядом с точкой привязки.
  // v5: findArrivalSpot — безопасный телепорт
  const bx=Math.floor(originX),bz=Math.floor(originZ);ensureArrivalChunks(w,bx+.5,bz+.5);
  const col=w.column(bx,bz);
  let y=Math.min(H-3,col.h+1.01);
  while(collides(bx+.5,y,bz+.5,.3,1.8)&&y<H-3)y+=1;
  return {x:bx+.5,y:y,z:bz+.5};
}
function switchDimension(next){
  stopFishing();
  const allowed=['overworld','nether','end','aether'];
  if(!world||!allowed.includes(next)||next===dimension||portalCooldown>0)return;
  lastSafePlayerState=null;lastPhysicsErrorReport='';
  const enteringFrom=dimension;
  if(enteringFrom==='overworld')portalReturn={dimension:'overworld',x:P.x,y:P.y,z:P.z,yaw:P.yaw,pitch:P.pitch};
  dimDrops[dimension]=saveEntityDrops();clearEntityDrops();clearMobs();clearVillagers();
  const old=world;for(const c of old.chunks.values()){disposeChunkMesh(c);c.meshed=false;}old.chunks.clear();old.dirty.clear();dimWorlds[dimension]=old;
  dimension=next;
  const dimSalt={nether:0x5f3759df,end:0x3c6ef372,aether:0x1bf5a9d7};
  if(dimWorlds[next])world=dimWorlds[next];
  else{
    const ns=next==='overworld'?seed:(seed^(dimSalt[next]||0));
    world=new World(ns,next);dimWorlds[next]=world;
    if(pendingDims&&pendingDims[next]){restoreDimension(world,pendingDims[next]);dimDrops[next]=Array.isArray(pendingDims[next].drops)?pendingDims[next].drops:[];}
  }
  lastKey='';order=[];lastGround=false;lastChunkGenAt=0;
  failedChunkRetry.clear();failedMeshRetry.clear();
  furnaceIterator=null;furnaceLastTick.clear();cropIterator=null;cropLastTick.clear();furnKey=null;
  let arrival;
  if(next==='nether'){
    const mx=portalReturn?portalReturn.x/8:P.x/8,mz=portalReturn?portalReturn.z/8:P.z/8;
    const site=findArrivalSpot(world,mx,mz,56),fx=Math.floor(site.x),fz=Math.floor(site.z);
    const fc=world.column(fx,fz),portalFeet=Math.max(fc.h+2,56);
    spawnPortalFrame(world,fx,Math.floor(portalFeet)-1,fz);
    arrival=findArrivalSpot(world,fx+.5,fz+2.5,portalFeet);
  }else if(next==='end'){
    const cx=-36,cz=0;
    ensureArrivalChunks(world,cx,cz);
    const pad=spawnDimensionPortalPad(world,'end',cx,cz);
    arrival=pad.arrival;
    ensureArrivalChunks(world,arrival.x,arrival.z);
  }else if(next==='aether'){
    const cx=24,cz=0;
    ensureArrivalChunks(world,cx,cz);
    const pad=spawnDimensionPortalPad(world,'aether',cx,cz);
    arrival=pad.arrival;
    ensureArrivalChunks(world,arrival.x,arrival.z);
  }else if(portalReturn&&(!portalReturn.dimension||portalReturn.dimension==='overworld')){
    arrival=findArrivalSpot(world,portalReturn.x,portalReturn.z,portalReturn.y);
  }else{
    const sp=findSpawn(world);arrival={x:sp.x,y:sp.y,z:sp.z};
  }
  ensureArrivalChunks(world,arrival.x,arrival.z);
  spawn={x:arrival.x,y:arrival.y,z:arrival.z};
  P.x=arrival.x;P.y=arrival.y;P.z=arrival.z;P.vx=P.vy=P.vz=0;P.fly=false;P.ground=false;P.maxY=arrival.y;
  P.yaw=portalReturn?portalReturn.yaw:0;P.pitch=portalReturn?portalReturn.pitch:0;
  if(next==='overworld')portalReturn=null;
  portalTimer=0;portalCooldown=1.25;portalAwaitExit=true;
  const labels={overworld:'Обычный мир',nether:'Нижний мир',end:'Край',aether:'Эфир'};
  showMsg('Вы вошли: '+labels[next]);
  if(next==='nether'&&questState.hero&&questState.hero.s==='active'){
    questState.hero._nether=1;
    if((P.level|0)>=8)questSetProgress('hero',2);else questSetProgress('hero',1);
  }
  if(next==='end'){questProgress('end_portal',1);questProgress('end_visit',1);}
  if(next==='aether'){questProgress('aether_portal',1);questProgress('aether_visit',1);}
  for(const e of (dimDrops[next]||[]).slice(0,512)){
    const st=safeStack({id:e[0],n:e[1],d:e[2]});if(!st)continue;
    spawnItem(e[3],Math.max(0,Math.min(H-1,e[4])),e[5],st.id,st.n,e[6],e[8],Math.max(0,+e[10]||0),st.d);
    const ent=ents[ents.length-1];if(ent){ent.vy=e[7];ent.age=Math.max(0,+e[9]||0);ent.ground=!!e[11];}
  }
  dimDrops[next]=[];biomeNow=-1;show('biome',false);show('hud',true);saveGame();
}
function activatePortal(x,y,z){
  // v5: activatePortal — кэш рамки (ограничиваем bounding box обсидиана в радиусе 24)
  // Разрешаем внутренний проём от 2x3 до 21x21 блоков.
  // Угловые блоки рамки необязательны, все четыре стороны обязательны.
  const maxW=21,maxH=21,R=24;
  const readPlane=(axis,u,v)=>axis===0?world.get(u,v,z):world.get(x,v,u);
  for(let axis=0;axis<2;axis++){
    const clickU=axis===0?x:z,clickY=y;
    // Собираем bounding box обсидиана вокруг клика
    let minU=clickU,maxU=clickU,minV=clickY,maxV=clickY,found=false;
    for(let du=-R;du<=R;du++)for(let dv=-R;dv<=R;dv++){
      if(readPlane(axis,clickU+du,clickY+dv)===ID.OBSIDIAN){
        found=true;
        if(clickU+du<minU)minU=clickU+du;if(clickU+du>maxU)maxU=clickU+du;
        if(clickY+dv<minV)minV=clickY+dv;if(clickY+dv>maxV)maxV=clickY+dv;
      }
    }
    if(!found)continue;
    // Ограничиваем размеры рамки найденным box
    const boxW=Math.min(maxW,maxU-minU),boxH=Math.min(maxH,maxV-minV);
    let best=null;
    for(let w=2;w<=boxW;w++){
      for(let u0=minU;u0<=maxU-w;u0++){
        for(let h=3;h<=boxH;h++){
          for(let v0=minV;v0<=maxV-h;v0++){
            const left=clickU===u0-1,right=clickU===u0+w;
            const bottom=clickY===v0-1,top=clickY===v0+h;
            if(!(left||right||bottom||top))continue;
            let frame=true;
            for(let v=0;v<h&&frame;v++){
              if(readPlane(axis,u0-1,v0+v)!==ID.OBSIDIAN||readPlane(axis,u0+w,v0+v)!==ID.OBSIDIAN)frame=false;
            }
            for(let u=0;u<w&&frame;u++){
              if(readPlane(axis,u0+u,v0-1)!==ID.OBSIDIAN||readPlane(axis,u0+u,v0+h)!==ID.OBSIDIAN)frame=false;
            }
            if(!frame)continue;
            for(let u=0;u<w&&frame;u++)for(let v=0;v<h;v++){
              const b=readPlane(axis,u0+u,v0+v);
              if(b!==ID.AIR&&b!==ID.NETHER_PORTAL&&!(defs[b]&&defs[b].cross)){frame=false;break;}
            }
            if(frame&&(!best||w*h<best.w*best.h))best={axis,u0,v0,w,h};
          }
        }
      }
    }
    if(best){
      for(let u=0;u<best.w;u++)for(let v=0;v<best.h;v++){
        const wx=best.axis===0?best.u0+u:x;
        const wz=best.axis===0?z:best.u0+u;
        world.setBlock(wx,best.v0+v,wz,ID.NETHER_PORTAL);
      }
      return true;
    }
  }
  return false;
}
function removeFishingVisuals(){
  if(!fishingState)return;
  if(fishingState.bobber){scene.remove(fishingState.bobber);fishingState.bobber.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}
  if(fishingState.line){scene.remove(fishingState.line);if(fishingState.line.geometry)fishingState.line.geometry.dispose();if(fishingState.line.material)fishingState.line.material.dispose();}
}
function stopFishing(message){
  removeFishingVisuals();fishingState=null;P.fishing=false;P.fishT=0;
  if(message)showMsg(message);
}
function castFishingRod(){
  const o=camera.position,cp=Math.cos(P.pitch),dx=-Math.sin(P.yaw)*cp,dy=Math.sin(P.pitch),dz=-Math.cos(P.yaw)*cp;
  let hasWater=false;
  for(let t=.35;t<=10;t+=.12){const x=Math.floor(o.x+dx*t),y=Math.floor(o.y+dy*t),z=Math.floor(o.z+dz*t);if(world.get(x,y,z)===ID.WATER){hasWater=true;break;}}
  if(!hasWater){showMsg('Для рыбалки забрось поплавок в воду');sfx('wood',.35,.8);return false;}
  const bobber=new THREE.Group();
  const red=new THREE.Mesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:0xe64a3b}));red.position.y=.055;bobber.add(red);
  const white=new THREE.Mesh(new THREE.SphereGeometry(.105,10,8),new THREE.MeshBasicMaterial({color:0xf2eee0}));white.position.y=-.045;bobber.add(white);scene.add(bobber);
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));
  const line=new THREE.Line(geo,new THREE.LineBasicMaterial({color:0xd8d0b9,transparent:true,opacity:.82}));scene.add(line);
  const sx=o.x+dx*.55,sy=o.y+dy*.55,sz=o.z+dz*.55;
  bobber.position.set(sx,sy,sz);
  fishingState={phase:'flying',x:sx,y:sy,z:sz,vx:dx*11.5,vy:dy*11.5+.6,vz:dz*11.5,age:0,wait:0,bite:0,elapsed:0,waterY:null,bobber,line,origin:{x:o.x,y:o.y-.08,z:o.z}};
  P.fishing=true;P.fishT=0;sfxTwang();return true;
}
function fishingLoot(){
  const r=Math.random();
  if(r<.52)return [IT.RAW_FISH,1+Math.floor(Math.random()*2)];
  if(r<.64)return [IT.STRING,1+Math.floor(Math.random()*3)];
  if(r<.74)return [IT.BONE,1+Math.floor(Math.random()*2)];
  if(r<.84)return [IT.PRISMARINE_SHARD,1+Math.floor(Math.random()*2)];
  if(r<.91)return [IT.COOKED_FISH,1];
  if(r<.96)return [IT.NAUTILUS_SHELL,1];
  if(r<.99)return [IT.HEART_OF_SEA,1];
  return [IT.GHAST_TEAR,1];
}
function reelFishingRod(){
  if(!fishingState)return;
  const state=fishingState;
  if(state.phase==='bite'&&state.bite>0){
    const loot=fishingLoot(),left=addItem(loot[0],loot[1]);if(left)spawnItem(P.x,P.y+1,P.z,loot[0],left,0,0,.5);
    showMsg('Поймано: '+(items[loot[0]]?items[loot[0]].name:'добыча')+' ×'+loot[1]);
    addXP(2);if(survival())wearItem(sel,1);unlockAch('fish');sfx('water',.95,1.25);
    for(let i=0;i<5;i++)spawnParts(state.x-.3+Math.random()*.6,state.y,state.z-.3+Math.random()*.6,ID.WATER,1);
  }else{
    showMsg(state.phase==='flying'?'Поплавок ещё летит':'Поклёвки нет — попробуй ещё раз');
    if(state.phase==='waiting')wearItem(sel,1);
    sfx('water',.4,.8);
  }
  stopFishing();
}
function toggleFishingRod(){
  if(fishingState){reelFishingRod();return;}
  castFishingRod();
}
function updateFishing(dt){
  const f=fishingState;if(!f)return;
  if(!held()||held().id!==IT.FISHING_ROD){stopFishing('Леска смотана');return;}
  f.age+=dt;f.elapsed+=dt;P.fishing=true;P.fishT=f.elapsed;
  if(f.phase==='flying'){
    f.vy-=16*dt;const steps=Math.max(1,Math.ceil(Math.hypot(f.vx,f.vy,f.vz)*dt/.1));let landed=false;
    for(let i=0;i<steps;i++){
      const h=dt/steps;f.x+=f.vx*h;f.y+=f.vy*h;f.z+=f.vz*h;
      const bx=Math.floor(f.x),by=Math.floor(f.y),bz=Math.floor(f.z),b=world.get(bx,by,bz);
      if(b===ID.WATER){f.phase='waiting';f.waterY=by+1;f.y=by+.88;f.vx=f.vz=0;f.vy=0;f.wait=3.5+Math.random()*6.5;f.age=0;landed=true;sfx('water',.45,1.4);break;}
      if(SOLID[b]&&!LIQ[b]){stopFishing('Поплавок зацепился за блок');return;}
    }
    if(!landed&&(f.age>5||f.y<-2)){stopFishing('Поплавок не попал в воду');return;}
  }else if(f.phase==='waiting'){
    if(world.get(Math.floor(f.x),Math.floor(f.waterY-1),Math.floor(f.z))!==ID.WATER){stopFishing('Вода исчезла — леска смотана');return;}
    f.y=f.waterY-.12+Math.sin(f.elapsed*2.4)*.035;f.wait-=dt;
    if(f.wait<=0){f.phase='bite';f.bite=1.35+Math.random()*.55;f.y=f.waterY-.42;sfx('water',.8,1.8);showMsg('Клюёт! Нажми ПКМ, чтобы подсечь!');}
  }else if(f.phase==='bite'){
    f.bite-=dt;f.y=f.waterY-.4+Math.sin(f.elapsed*14)*.09;
    if(f.bite<=0){f.phase='waiting';f.wait=2+Math.random()*3;showMsg('Рыба сорвалась с крючка…');}
  }
  f.bobber.position.set(f.x,f.y,f.z);
  const attr=f.line.geometry.attributes.position;attr.setXYZ(0,f.origin.x,f.origin.y,f.origin.z);attr.setXYZ(1,f.x,f.y,f.z);attr.needsUpdate=true;
}
function throwEnderPearl(){
  const s=held();if(!s||s.id!==IT.ENDER_PEARL)return false;
  if(pearlCooldown>0){showMsg('Жемчуг ещё не готов');return false;}
  const cp=Math.cos(P.pitch),dx=-Math.sin(P.yaw)*cp,dy=Math.sin(P.pitch),dz=-Math.cos(P.yaw)*cp;
  const sx=camera.position.x+dx*.45,sy=camera.position.y+dy*.45,sz=camera.position.z+dz*.45;
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(.17,10,8),new THREE.MeshBasicMaterial({color:0x39c7a0}));scene.add(mesh);
  arrows.push({m:mesh,x:sx,y:sy,z:sz,vx:dx*15,vy:dy*15+1.1,vz:dz*15,age:0,stuck:0,own:true,enderPearl:true});
  if(survival())consumeHeld(1);pearlCooldown=1.0;sfx('glass',.8,1.35);swing=.45;return true;
}
function landEnderPearl(a){
  let dest=findArrivalSpot(world,a.x,a.z,a.y);
  if(!dest||collides(dest.x,dest.y,dest.z,.3,1.8))dest=findArrivalSpot(world,spawn.x,spawn.z,spawn.y);
  // Последний страховочный вариант: даже при пустом измерении игрок не остаётся
  // с координатами NaN и не ломает физику следующего кадра.
  if(!dest)dest={x:safeSpawnX(),y:Math.min(H-3,Math.max(2,safeSpawnY())),z:safeSpawnZ()};
  P.x=dest.x;P.y=dest.y;P.z=dest.z;P.vx=P.vy=P.vz=0;P.ground=false;P.maxY=P.y;
  camera.position.set(P.x,P.y+1.62,P.z);statDirty=true;
  spawnParts(a.x-.5,a.y,a.z-.5,-2,12);spawnParts(P.x-.5,P.y+.3,P.z-.5,-2,12);
  if(survival())hurtPlayer(5,undefined,undefined,'Телепортация жемчугом Эндера');
  showMsg('Телепортация!');sfx('glass',.9,.75);
}
function pressUse(){
  if(villagerTarget&&(!target||villagerTarget.t<target.t)){openVillagerTrade(villagerTarget.v);return;}
  if(mobTarget&&(!target||mobTarget.t<target.t)&&mobTarget.mob.type==='piglin'){openPiglinTrade(mobTarget.mob);return;}
  // v5: оседлать лошадь с седлом
  if(mobTarget&&(!target||mobTarget.t<target.t)&&mobTarget.mob.type==='horse'){
    const s=held();
    // v5.1: всегда нужно седло в руке
    if(s&&s.id===IT.SADDLE){
      const h=mobTarget.mob;h.tamed=true;h.ridden=true;h.hasSaddle=true;
      if(survival())consumeHeld(1);
      P.riding=h;showMsg('Вы оседлали лошадь');sfx('wood',.7,1.1);
      return;
    }else{showMsg('Нужно седло в руке');return;}
  }
  const s=held(),shift=keys.ShiftLeft||keys.ShiftRight,it=s&&!isBlockItem(s.id)?items[s.id]:null;
  if(mobTarget&&(!target||mobTarget.t<target.t)&&window.KubomirV9&&window.KubomirV9.tameTarget&&window.KubomirV9.tameTarget())return;
  if(target&&!shift){
    const tk=target.x+','+target.y+','+target.z;
    if(target.b===ID.CRAFT){openInv('table');return;}
    if(window.KubomirV9&&window.KubomirV9.openStation&&window.KubomirV9.openStation(target.b))return;
    if(target.b===ID.FURNACE||target.b===ID.FURNACE_ON){openInv('furnace',tk);return;}
    if(target.b===ID.CHEST){
      // v5.1: подсказка ловушки храма
      if(world.get(target.x,target.y-1,target.z)===ID.TNT)showMsg('Осторожно: под сундуком TNT!');
      openInv('chest',tk);return;
    }
    if(target.b===ID.BED||isBedPart(target.b)){useBed(target);return;}
    if(target.b>=ID.DOORL&&target.b<ID.DOORH+8){toggleDoor(target);return;}
    if(target.b===ID.TNT&&s&&s.id===IT.FSTEEL){primeTnt(target.x,target.y,target.z,3);if(survival())wearItem(sel,1);swing=1;return;}
    if(target.b===ID.END_PORTAL_FRAME_BLOCK&&s&&s.id===IT.ENDER_EYE){activateDimensionFrame('end',target.x,target.y,target.z);return;}
    if(target.b===ID.AETHER_PORTAL_STONE&&s&&s.id===IT.AETHER_EYE){activateDimensionFrame('aether',target.x,target.y,target.z);return;}
    if(target.b===ID.OBSIDIAN&&s&&s.id===IT.FSTEEL){if(activatePortal(target.x,target.y,target.z)){showMsg('Портал в Нижний мир открыт!');sfx('glass',1,.55);unlockAch('nether');questProgress('traveler',1);}else showMsg('Нужна прямоугольная рамка из обсидиана (проём 2×3–21×21)');if(survival())wearItem(sel,1);return;}
  }
  if(it){
    if(window.KubomirV9&&window.KubomirV9.useItem&&window.KubomirV9.useItem(s.id,target))return;
    if(s.id===IT.ENDER_PEARL){throwEnderPearl();return;}
    if(s.id===IT.FISHING_ROD){toggleFishingRod();return;}
    if(s.id===IT.DOOR){placeDoor();return;}
    if(it.shield){useHeld=true;return;}
    if(it.armor!==undefined){equipArmor();return;}
    if(it.food||it.bow||it.potion||it.xpBottle){useHeld=true;return;}
    if(s.id===IT.BUCKET||s.id===IT.BUCKET_W||s.id===IT.BUCKET_L){useBucket();return;}
    if(it.tool==='hoe'&&target&&target.ny===1&&(target.b===ID.GRASS||target.b===ID.DIRT||target.b===ID.SNOW)){
      const up=world.get(target.x,target.y+1,target.z);
      if(up===ID.AIR||defs[up].cross){
        if(up!==ID.AIR)world.setBlock(target.x,target.y+1,target.z,ID.AIR);
        world.setBlock(target.x,target.y,target.z,ID.FARM);sfx('grass',.8,.9);swing=1;if(survival())wearTool(1);return;
      }
    }
    if(s.id===IT.SEEDS){
      if(target&&target.b===ID.FARM&&target.ny===1&&world.get(target.x,target.y+1,target.z)===ID.AIR){
        world.setBlock(target.x,target.y+1,target.z,ID.WHEAT0);world.crops.set(target.x+','+(target.y+1)+','+target.z,25+Math.random()*25);
        sfx('grass',.7,1.2);swing=1;if(survival())consumeHeld(1);
      }
      return;
    }
  }
  if(offArr[0]&&items[offArr[0].id]&&items[offArr[0].id].shield){useHeld=true;return;}
  placeBlock();
}
/* ---------- печи ---------- */
function getTile(k){let t=world.tiles.get(k);if(!t){t={in:null,fuel:null,out:null,burn:0,burnMax:0,cook:0};world.tiles.set(k,t);}return t;}
function dropFurnace(x,y,z){
  const k=x+','+y+','+z,t=world.tiles.get(k);if(!t)return;
  [t.in,t.fuel,t.out].forEach(s=>{if(s)spawnItem(x+.5,y+.5,z+.5,s.id,s.n,(Math.random()-.5)*2,(Math.random()-.5)*2,.3,s.d);});
  world.tiles.delete(k);
}
let furnUi=false;
let furnKey=null,furnaceIterator=null;
const furnaceLastTick=new Map();
function tickFurnace(k,t,dt){
  const p=k.split(',');const x=Number(p[0]),y=Number(p[1]),z=Number(p[2]);
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z))return;
  if(!world.loaded(x,z))return;
  const b=world.get(x,y,z);
  if(t.chest){if(b!==ID.CHEST){world.tiles.delete(k);furnaceLastTick.delete(k);}return;}
  if(b!==ID.FURNACE&&b!==ID.FURNACE_ON){world.tiles.delete(k);furnaceLastTick.delete(k);return;}
  const rec=t.in?SMELT[t.in.id]:undefined;
  const canOut=rec!==undefined&&(!t.out||(t.out.id===rec&&t.out.n<stackMax(rec)));
  if(t.burn>0)t.burn-=dt;
  if(canOut){
    if(t.burn<=0&&t.fuel){
      const fv=fuelValue(t.fuel.id);
      if(fv>0){t.burn=t.burnMax=fv;t.fuel.n--;if(t.fuel.n<=0)t.fuel=null;}
    }
    if(t.burn>0){
      t.cook+=dt;
      if(t.cook>=10){t.cook-=10;t.in.n--;if(t.in.n<=0)t.in=null;if(t.out)t.out.n++;else t.out={id:rec,n:1,d:0};}
    }else t.cook=Math.max(0,t.cook-dt*2);
  }else t.cook=0;
  const lit=t.burn>0;
  if(lit&&b===ID.FURNACE)world.setBlock(x,y,z,ID.FURNACE_ON);
  else if(!lit&&b===ID.FURNACE_ON)world.setBlock(x,y,z,ID.FURNACE);
  if(furnKey===k)furnUi=true;
}
function updateFurnaces(dt){
  // Не сканируем все сундуки/печи в каждом кадре: максимум 48 записей за кадр.
  if(!furnaceIterator)furnaceIterator=world.tiles.entries();
  const now=performance.now()/1000;let processed=0;
  while(processed<48){
    const next=furnaceIterator.next();
    if(next.done){furnaceIterator=null;break;}
    const k=next.value[0],t=next.value[1];processed++;
    if(world.tiles.get(k)!==t||t.chest)continue;
    const prev=furnaceLastTick.get(k),elapsed=prev===undefined?dt:Math.max(0,Math.min(2,now-prev));
    furnaceLastTick.set(k,now);
    tickFurnace(k,t,elapsed);
  }
  // Открытая печь обновляется каждый кадр даже в большом мире с тысячами сундуков.
  if(furnKey){const t=world.tiles.get(furnKey);if(t&&!t.chest){const prev=furnaceLastTick.get(furnKey),elapsed=prev===undefined?dt:Math.max(0,Math.min(2,now-prev));furnaceLastTick.set(furnKey,now);if(!world.tiles.has(furnKey))furnKey=null;else if(processed>=48)tickFurnace(furnKey,t,elapsed);}}
}


/* ---------- выпавшие предметы ---------- */
const ents=[],geoCache={};
function cachedBlockGeo(id){return geoCache[id]||(geoCache[id]=blockGeo(id));}
function spawnItem(x,y,z,id,n,vx,vz,delay,dur){
  if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!Number.isInteger(id)||(!defs[id]&&!items[id])||!Number.isFinite(n)||n<1)return null;
  n=Math.min(stackMax(id),Math.floor(n));
  let m;
  if(isBlockItem(id)){m=new THREE.Mesh(cachedBlockGeo(id),solidMat);m.scale.setScalar(.28);}
  else{m=new THREE.Mesh(planeGeo,itemMat(id));m.scale.set(.42,.42,1);}
  m.position.set(x,y,z);scene.add(m);
  ents.push({m:m,id:id,n:n,d:dur||0,x:x,y:y,z:z,vx:vx||0,vy:3,vz:vz||0,age:0,delay:delay==null?.5:delay,ground:false,hitX:false,hitZ:false,ph:Math.random()*6});
}
function updateItems(dt){
  for(let i=ents.length-1;i>=0;i--){
    const e=ents[i];e.age+=dt;e.delay-=dt;
    const dx=P.x-e.x,dy=P.y+.8-e.y,dz=P.z-e.z,dist=Math.hypot(dx,dy,dz);
    if(e.age>300||dist>120||e.y<-10){scene.remove(e.m);ents.splice(i,1);continue;}
    if(!world.loaded(Math.floor(e.x),Math.floor(e.z)))continue;
    if(e.delay<=0&&dist<2.6&&!P.dead&&(state==='play'||state==='inv')){
      const safeDist=Math.max(.001,dist);e.vx+=dx/safeDist*22*dt;e.vz+=dz/safeDist*22*dt;e.vy+=dy/safeDist*22*dt+25*dt;
    }
    e.vy-=24*dt;if(e.vy<-30)e.vy=-30;
    if(e.ground){e.vx*=Math.pow(.02,dt);e.vz*=Math.pow(.02,dt);}
    moveBody(e,dt,.12,.24);
    if(inLavaAt(e.x,e.y+.1,e.z)){scene.remove(e.m);ents.splice(i,1);continue;}
    e.ph+=dt;
    e.m.position.set(e.x,e.y+(id=>isBlockItem(id)?.18:.22)(e.id)+Math.sin(e.ph*3)*.05,e.z);e.m.rotation.y+=dt*1.6;
    if(e.delay<=0&&dist<1.25&&!P.dead&&(state==='play'||state==='inv')){
      const left=addItem(e.id,e.n,e.d);
      if(left<e.n){pop();}
      if(left<=0){scene.remove(e.m);ents.splice(i,1);}else e.n=left;
    }
  }
}
function dropHeld(all){
  const s=held();if(!s)return;
  const n=all?s.n:1;
  const cp=Math.cos(P.pitch),dx=-Math.sin(P.yaw)*cp,dz=-Math.cos(P.yaw)*cp;
  spawnItem(P.x+dx*.5,P.y+1.4,P.z+dz*.5,s.id,n,dx*4.5,dz*4.5,1,s.d);
  s.n-=n;if(s.n<=0)inv[sel]=null;invDirty=true;
}

/* ---------- потоковая загрузка чанков ---------- */
let lastKey='',order=[],lastChunkGenAt=0,activeChunkJob=null;
const failedChunkRetry=new Map(),failedMeshRetry=new Map();
function stream(cx,cz,gBudget,mBudget){
  // v6: адаптивные бюджеты по FPS
  const slow=fps<28,verySlow=fps<20;
  if(verySlow){gBudget=Math.min(gBudget,3);mBudget=Math.min(mBudget,4);}
  else if(slow){gBudget=Math.min(gBudget,4);mBudget=Math.min(mBudget,6);}
  const bootstrap=state==='menu'&&!ready;
  const key=cx+','+cz+','+rd+','+(bootstrap?'bootstrap':'stream');
  if(key!==lastKey){
    lastKey=key;order=[];const R=bootstrap?2:rd+1;
    for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const d=dx*dx+dz*dz;if(d<=R*R+1)order.push([dx,dz,d]);}
    order.sort((a,b)=>a[2]-b[2]);
    const removeChunks=[];
    for(const [k,c] of world.chunks){
      if((c.cx-cx)*(c.cx-cx)+(c.cz-cz)*(c.cz-cz)>(rd+2)*(rd+2))removeChunks.push([k,c]);
    }
    const removing=new Set(removeChunks.map(v=>v[0]));
    // A chunk mesh may contain fence rails connected to a neighbour that is about to unload.
    // Drop adjacent meshes too; stream() rebuilds them only after their 3x3 neighbourhood exists.
    for(const [k,c] of removeChunks){
      for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
        if(!dx&&!dz)continue;
        const nk=K(c.cx+dx,c.cz+dz),n=world.chunks.get(nk);
        if(n&&!removing.has(nk)&&n.meshed){disposeChunkMesh(n);n.meshed=false;world.dirty.delete(nk);}
      }
      disposeChunkMesh(c);world.chunks.delete(k);world.dirty.delete(k);failedChunkRetry.delete(k);failedMeshRetry.delete(k);
    }
  }
  const t0=performance.now(),nowMs=t0;
  // Overworld generation is resumable: each frame advances a bounded number of terrain columns.
  const genInterval=verySlow?70:slow?38:18;
  if(activeChunkJob&&(activeChunkJob.world!==world||(activeChunkJob.cx-cx)*(activeChunkJob.cx-cx)+(activeChunkJob.cz-cz)*(activeChunkJob.cz-cz)>(rd+2)*(rd+2))){
    activeChunkJob.world._streamJobs.delete(activeChunkJob.key);activeChunkJob=null;
  }
  if(!activeChunkJob&&(frameCpuMs<48||state==='menu'&&!ready)&&nowMs-lastChunkGenAt>=genInterval){
    for(const o of order){
      const x=cx+o[0],z=cz+o[1],k=K(x,z);
      if(world.chunks.has(k))continue;
      const retry=failedChunkRetry.get(k)||0;if(retry>nowMs)continue;
      if(world.dimension==='overworld'){
        const iterator=world.genChunkSteps(x,z);world._streamJobs.set(k,iterator);
        activeChunkJob={world:world,cx:x,cz:z,key:k,iterator:iterator};
      }else{
        try{world.genChunk(x,z);failedChunkRetry.delete(k);lastChunkGenAt=nowMs;}
        catch(err){failedChunkRetry.set(k,nowMs+5000);recordLocalError(err&&err.message||err,'chunk-generation',x,z);console.warn('chunk generation skipped',k,err);}
      }
      break;
    }
  }
  if(activeChunkJob&&activeChunkJob.world===world){
    const job=activeChunkJob,started=performance.now();let steps=0;
    try{
      while(steps<32&&performance.now()-started<Math.max(1,gBudget)){
        const result=job.iterator.next();steps++;
        if(result.done){job.world._streamJobs.delete(job.key);failedChunkRetry.delete(job.key);lastChunkGenAt=performance.now();activeChunkJob=null;break;}
      }
    }catch(err){
      job.world._streamJobs.delete(job.key);failedChunkRetry.set(job.key,performance.now()+5000);
      recordLocalError(err&&err.message||err,'chunk-generation',job.cx,job.cz);console.warn('chunk generation skipped',job.key,err);activeChunkJob=null;
    }
  }
  const hasNb=c=>{for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(!world.chunks.has(K(c.cx+dx,c.cz+dz)))return false;return true;};
  let n=0;const td=performance.now();
  const dirtyCap=verySlow?2:slow?4:6;
  const dirtyMs=verySlow?5:slow?7:9;
  for(const k of world.dirty){
    const c=world.chunks.get(k);world.dirty.delete(k);
    if(c&&c.meshed&&hasNb(c)){
      const retry=failedMeshRetry.get(k)||0;
      if(retry<=performance.now())try{meshChunk(world,c);failedMeshRetry.delete(k);}catch(err){failedMeshRetry.set(k,performance.now()+5000);recordLocalError(err&&err.message||err,'chunk-remesh',c.cx,c.cz);}
      if(++n>=dirtyCap||performance.now()-td>dirtyMs)break;
    }
  }
  const t1=performance.now(),lim=rd*rd+1;
  for(const o of order){
    if(o[2]>lim)break;if(performance.now()-t1>mBudget)break;
    const c=world.chunks.get(K(cx+o[0],cz+o[1]));
    if(c&&!c.meshed&&hasNb(c)){const k=K(c.cx,c.cz),retry=failedMeshRetry.get(k)||0;if(retry<=performance.now())try{meshChunk(world,c);failedMeshRetry.delete(k);}catch(err){failedMeshRetry.set(k,performance.now()+5000);recordLocalError(err&&err.message||err,'chunk-mesh',c.cx,c.cz);}}
  }
}
function readyCount(){
  // A 3x3 generated neighborhood is enough to build the central spawn mesh.
  // Far chunks are streamed after entering the world instead of blocking startup.
  let n=0;const sx=Math.floor(spawn.x)>>4,sz=Math.floor(spawn.z)>>4;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if(world.chunks.has(K(sx+dx,sz+dz)))n++;
  return n;
}

/* ---------- мир: запуск, сохранение ---------- */
function findSpawn(w){
  for(let r=0;r<50;r++)for(let k=0;k<8;k++){
    const a=k/8*Math.PI*2,x=Math.round(Math.cos(a)*r*10),z=Math.round(Math.sin(a)*r*10),c=w.column(x,z);
    if(c.h>SEA+2&&c.h<SEA+14&&c.biome!==BIOME.DESERT&&c.biome!==BIOME.BEACH)return {x:x+.5,y:c.h+1.01,z:z+.5};
  }
  return {x:.5,y:SEA+12,z:.5};
}
function startWorld(sd,saved){
  ready=false;
  stopFishing();pearlCooldown=0;
  lastSafePlayerState=null;lastPhysicsErrorReport='';
  if(world){for(const c of world.chunks.values())disposeChunkMesh(c);}
  furnaceIterator=null;furnaceLastTick.clear();cropIterator=null;cropLastTick.clear();
  lastKey='';lastChunkGenAt=0;activeChunkJob=null;failedChunkRetry.clear();failedMeshRetry.clear();
  clearMobs();clearVillagers();deadVillagerKeys.clear();while(ents.length)scene.remove(ents.pop().m);
  portalTimer=0;portalCooldown=0;portalAwaitExit=false;villageSyncT=0;
  lastKey='';seed=sd;dimension=saved&&['overworld','nether','end','aether'].includes(saved.dimension)?saved.dimension:'overworld';dimWorlds={overworld:null,nether:null,end:null,aether:null};pendingDims=saved&&saved.dims?saved.dims:null;portalReturn=saved&&saved.portalReturn?saved.portalReturn:null;dimDrops={overworld:[],nether:[],end:[],aether:[]};
  const dimSalt={nether:0x5f3759df,end:0x3c6ef372,aether:0x1bf5a9d7};
  world=new World(dimension==='overworld'?sd:(sd^(dimSalt[dimension]||0)),dimension);dimWorlds[dimension]=world;
  coreState.world.instance = world;
  coreState.world.dimension = dimension;
  coreState.world.seed = sd;
  coreState.player.instance = P;
  coreState.entities.mobs = mobs;
  coreState.entities.villagers = villagers;
  coreState.entities.projectiles = arrows;
  if(dimension==='end'){const c=world.column(-36,0);spawn={x:-32.5,y:c.h+1.01,z:.5};}
  else if(dimension==='aether'){const c=world.column(24,0);spawn={x:27.5,y:c.h+1.01,z:.5};}
  else spawn=findSpawn(world);
  Object.assign(P,{x:spawn.x,y:spawn.y,z:spawn.z,vx:0,vy:0,vz:0,yaw:0,pitch:0,fly:false,hp:20,food:20,sat:5,exh:0,air:10,invuln:0,dead:false,maxY:spawn.y});
  P.effects={speed:0,str:0,night:0};
  timeOfDay=.27;inv.fill(null);armor.fill(null);offArr[0]=null;spawnPoint=null;cursor=null;sel=0;
  WX.state=0;WX.timer=120+Math.random()*180;WX.sky=WX.pk=0;WX.flash=0;
  if(saved){
    if(saved.wx){WX.state=saved.wx.s|0;WX.timer=+saved.wx.t||150;WX.mode=saved.wx.m|0;const b=$('bWx');if(b)b.textContent='Погода: '+WMODES[WX.mode];}
    gameMode=saved.mode||'survival';
    // bugfix: legacyShift — корректный пересчёт индексов, пропуск OOB
    const legacyShift=(saved.v||2)<4&&dimension==='overworld'?20:0;
    const shiftIdx=i=>{const lx=i&15,lz=(i>>4)&15,y=i>>8;const ny=y+legacyShift;if(ny>=H)return -1;return lx+lz*16+ny*256;};
    for(const e of saved.mods){const mm=new Map();for(const q of e[2]){const ni=legacyShift?shiftIdx(q[0]):q[0];if(ni>=0)mm.set(ni,q[1]);}world.mods.set(K(e[0],e[1]),{cx:e[0],cz:e[1],m:mm});}
    const shiftKey=k=>{if(!legacyShift)return k;const a=String(k).split(',').map(Number);if(a.length===3&&a.every(Number.isFinite))a[1]+=legacyShift;return a.join(',');};
    for(const e of (saved.tiles||[]))world.tiles.set(shiftKey(e[0]),e[1]);
    for(const e of (saved.crops||[]))world.crops.set(shiftKey(e[0]),e[1]);
    if(saved.armor)for(let i=0;i<4;i++)armor[i]=safeStack(saved.armor[i]);
    offArr[0]=safeStack(saved.off);
    if(saved.sp&&Number.isFinite(saved.sp.x)&&Number.isFinite(saved.sp.y)&&Number.isFinite(saved.sp.z)){const syShift=(saved.v||2)<4&&dimension==='overworld'?20:0,spCopy={x:saved.sp.x,y:Math.max(1,Math.min(H-2,saved.sp.y+syShift)),z:saved.sp.z};if(saved.sp.bed&&Number.isFinite(saved.sp.bed.x)&&Number.isFinite(saved.sp.bed.y)&&Number.isFinite(saved.sp.bed.z))spCopy.bed={x:saved.sp.bed.x,y:saved.sp.bed.y+syShift,z:saved.sp.bed.z,dir:Math.max(0,Math.min(3,saved.sp.bed.dir|0))};spawnPoint=spCopy;}
    if(saved.pos){
      const px=Math.max(-100000,Math.min(100000,saved.pos[0])),pz=Math.max(-100000,Math.min(100000,saved.pos[2]));
      const yShift=(saved.v||2)<4&&dimension==='overworld'?20:0;Object.assign(P,{x:px,y:Math.max(1,Math.min(H-2,saved.pos[1]+yShift)),z:pz,yaw:saved.pos[3],pitch:Math.max(-1.55,Math.min(1.55,saved.pos[4])),maxY:saved.pos[1]+yShift});
    }
    if(typeof saved.t==='number'&&Number.isFinite(saved.t))timeOfDay=((saved.t%1)+1)%1;
    if(saved.inv)for(let i=0;i<36;i++)inv[i]=safeStack(saved.inv[i]);
    if(saved.stats){P.hp=Math.max(0,Math.min(20,+saved.stats[0]||0));P.food=Math.max(0,Math.min(20,+saved.stats[1]||0));P.sat=Math.max(0,Math.min(20,+saved.stats[2]||0));P.xp=Math.max(0,+saved.stats[3]||0);P.level=Math.max(0,+saved.stats[4]||0);}
    if(saved.effects){for(const k of Object.keys(P.effects))P.effects[k]=0;for(const k of Object.keys(saved.effects)){if(/^[a-zA-Z][a-zA-Z0-9]{0,24}$/.test(k)&&Number.isFinite(+saved.effects[k]))P.effects[k]=Math.max(0,Math.min(3600,+saved.effects[k]));}}
    if(saved.skin){P.skin=saved.skin;try{localStorage.setItem('kubomir_skin',JSON.stringify(P.skin));}catch(e){}}
    P.dead=!!saved.dead;
    if(saved.settings){
      rd=clampRenderDistance(saved.settings.rd);
      masterVolume=Math.max(0,Math.min(1,Number.isFinite(+saved.settings.volume)?+saved.settings.volume:.55));
      quality=Math.max(1,Math.min(3,Math.floor(+saved.settings.quality||2)));
      if(saved.settings.difficulty!==undefined)difficulty=Math.max(0,Math.min(3,Math.floor(+saved.settings.difficulty||2)));
      for(let i=0;i<=3;i++){const el=$('d'+i);if(el)el.classList.toggle('on',i===difficulty);}
      $('rd').value=rd;$('rdVal').textContent=rd;
      $('volume').value=Math.round(masterVolume*100);$('volVal').textContent=Math.round(masterVolume*100)+'%';
      $('quality').value=quality;applyQuality();
    }
    if(Array.isArray(saved.flows))for(const e of saved.flows){if(Array.isArray(e)&&typeof e[0]==='string'&&e[1]&&LIQ[e[1].b]&&Number.isInteger(e[1].x)&&Number.isInteger(e[1].y)&&Number.isInteger(e[1].z)){const fy=e[1].y+((saved.v||2)<4&&dimension==='overworld'?20:0);world.flows.set(e[1].x+','+fy+','+e[1].z,{x:e[1].x,y:fy,z:e[1].z,b:e[1].b,level:Math.max(0,Math.min(8,e[1].level|0)),source:!!e[1].source,falling:!!e[1].falling,spread:!!e[1].spread,pool:typeof e[1].pool==='string'?e[1].pool:(e[1].source?e[1].x+','+fy+','+e[1].z:null)});}}
    if(saved.dims)pendingDims=saved.dims;
    sel=Math.max(0,Math.min(8,saved.sel|0));
    initQuests(saved);
    bossDefeated=(saved.bossDefeated&&typeof saved.bossDefeated==='object')?Object.assign({},saved.bossDefeated):{};
  }else{
    initQuests(null);
    bossDefeated={};
  }
  if(window.KubomirV9&&window.KubomirV9.load)window.KubomirV9.load(saved&&saved.v9||null);
  if(window.KubomirV9&&window.KubomirV9.noteDimensionVisit)window.KubomirV9.noteDimensionVisit();
  activeBoss=null;bossZones=[];updateBossBar(null);
  const pcx=Math.floor(P.x)>>4,pcz=Math.floor(P.z)>>4;
  // v7: создаём только центральный чанк синхронно; соседние чанки
  // stream() подгружает по приоритету по одному за кадр.
  if(!world.chunks.has(K(pcx,pcz)))world.genChunk(pcx,pcz);
  while(collides(P.x,P.y,P.z,.3,1.8)&&P.y<H-3)P.y++;
  if(saved&&Array.isArray(saved.drops))for(const e of saved.drops.slice(0,512)){
    if(!Array.isArray(e)||e.length<12)continue;
    const st=safeStack({id:e[0],n:e[1],d:e[2]});
    if(!st||![e[3],e[4],e[5],e[6],e[7],e[8]].every(Number.isFinite))continue;
    if(Math.hypot(e[3]-P.x,e[5]-P.z)>128)continue;
    spawnItem(e[3],Math.max(0,Math.min(H-1,e[4]+((saved.v||2)<4&&dimension==='overworld'?20:0))),e[5],st.id,st.n,e[6],e[8],Math.max(0,+e[10]||0),st.d);
    const ent=ents[ents.length-1];ent.vy=e[7];ent.age=Math.max(0,+e[9]||0);ent.ground=!!e[11];
  }
  setFly(false);invDirty=true;statDirty=true;
  $('bPlay').disabled=true;$('bNew').disabled=true;$('bPlay').textContent='Создаю мир…';$('loadBar').style.width='0%';
  const progress=$('loadProgressText');if(progress)progress.textContent='Подготовка мира: 0/9 чанков';
  const lcw=$('loadCubeWrap');if(lcw)lcw.classList.add('on');
  const tips=['Совет: факелы отпугивают монстров','Совет: удочка ловит у воды','Совет: зелья — миска + ингредиент','Совет: волки злятся стаей','Совет: седло нужно для лошади'];
  const lt=$('loadTip');if(lt)lt.textContent=tips[(Math.random()*tips.length)|0];

}
let idb=null,saveRaw=null,lastBak=0,saveWriteQueue=Promise.resolve(),saveRevision=0;
let testPersistenceAdapters=null;
function saveLocalStorage(){return testPersistenceAdapters&&testPersistenceAdapters.localStorage?testPersistenceAdapters.localStorage:localStorage;}
const BAK_KEY=SAVE_KEY+'-bak'; // legacy single-backup key
const BAK_KEYS=[SAVE_KEY+'-bak-1',SAVE_KEY+'-bak-2',SAVE_KEY+'-bak-3'];
const CRC32_TABLE=(()=>{
  const table=new Uint32Array(256);
  for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);table[n]=c>>>0;}
  return table;
})();
const SAVE_ENCODER=new TextEncoder();
function crc32(text){
  const bytes=SAVE_ENCODER.encode(text);let crc=0xffffffff;
  for(let i=0;i<bytes.length;i++)crc=(crc>>>8)^CRC32_TABLE[(crc^bytes[i])&255];
  return ((crc^0xffffffff)>>>0).toString(16).padStart(8,'0');
}
function encodeSave(payload){
  const body=JSON.stringify(payload);
  return JSON.stringify(Object.assign({},payload,{crc:crc32(body)}));
}
function idbOpen(){if(testPersistenceAdapters&&typeof testPersistenceAdapters.idbOpen==='function')return Promise.resolve(testPersistenceAdapters.idbOpen());return new Promise(function(res){try{const r=indexedDB.open('kubomir',1);r.onupgradeneeded=function(){r.result.createObjectStore('s');};r.onsuccess=function(){res(r.result);};r.onerror=r.onblocked=function(){res(null);};}catch(e){res(null);}});}
function idbGet(k){if(testPersistenceAdapters&&typeof testPersistenceAdapters.idbGet==='function')return Promise.resolve(testPersistenceAdapters.idbGet(k));return new Promise(function(res){if(!idb)return res(null);try{const q=idb.transaction('s').objectStore('s').get(k);q.onsuccess=function(){res(q.result||null);};q.onerror=function(){res(null);};}catch(e){res(null);}});}
function idbPut(k,v){if(testPersistenceAdapters&&typeof testPersistenceAdapters.idbPut==='function')return Promise.resolve(testPersistenceAdapters.idbPut(k,v));return new Promise(function(res){if(!idb)return res(false);try{const t=idb.transaction('s','readwrite');t.objectStore('s').put(v,k);t.oncomplete=function(){res(true);};t.onerror=t.onabort=function(){res(false);};}catch(e){res(false);}});}
function idbDel(k){return new Promise(function(res){if(!idb)return res(false);try{const t=idb.transaction('s','readwrite');t.objectStore('s').delete(k);t.oncomplete=function(){res(true);};t.onerror=t.onabort=function(){res(false);};}catch(e){res(false);}});}
function safeStack(s){
  // Не принимать AIR (id=0) и отрицательные id; сохранять целостность стак-данных.
  if(!s||!Number.isInteger(s.id)||s.id<=0||(!defs[s.id]&&!items[s.id])||!Number.isFinite(s.n)||s.n<1)return null;
  const id=s.id;
  const mx=stackMax(id),n=Math.min(mx,Math.floor(s.n));
  const out={id:id,n:n,d:Number.isFinite(s.d)?Math.max(0,s.d):0};
  if(s.ench&&typeof s.ench==='object'){
    out.ench={};for(const k of Object.keys(s.ench).slice(0,32)){const v=Math.max(0,Math.min(5,s.ench[k]|0));if(v)out.ench[k]=v;}
  }
  return out;
}
function saveStatus(state,msg){
  const el=$('saveState');if(!el)return;
  el.classList.toggle('saving',state==='saving');el.classList.toggle('error',state==='error');
  el.textContent=(state==='saving'?'◌ ':state==='error'?'⚠ ':'● ')+(msg||'Сохранено');
}
const saveOk=function(r){
  try{
    const s=JSON.parse(r),validStack=q=>q===null||!!(q&&Number.isInteger(q.id)&&(defs[q.id]||items[q.id])&&Number.isFinite(q.n)&&q.n>=1&&q.n<=stackMax(q.id));
    // Форматы v4-v8 читаются; начиная с v8 сохранения дополнительно защищены CRC32.
    if(!s||(s.v!==undefined&&(typeof s.v!=='number'||s.v<4||s.v>SAVE_SCHEMA))||!Number.isFinite(s.seed)||!Array.isArray(s.mods)||s.mods.length>100000)return false;
    if(s.v>=8){
      if(s.crc===undefined){if(s.v>=SAVE_SCHEMA)return false;}
      else{
        if(typeof s.crc!=='string'||!/^[0-9a-f]{8}$/i.test(s.crc))return false;
        const payload=Object.assign({},s);delete payload.crc;
        if(crc32(JSON.stringify(payload))!==s.crc.toLowerCase())return false;
      }
    }
    if(s.dimension!==undefined&&!['overworld','nether','end','aether'].includes(s.dimension))return false;
    if(s.dims!==undefined){if(!s.dims||typeof s.dims!=='object'||Array.isArray(s.dims))return false;for(const dn of Object.keys(s.dims)){const d=s.dims[dn];if(!['overworld','nether','end','aether'].includes(dn)||!d||typeof d!=='object'||!Array.isArray(d.mods)||d.mods.length>100000||!Array.isArray(d.tiles)||d.tiles.length>100000||!Array.isArray(d.crops)||d.crops.length>100000||!Array.isArray(d.flows)||d.flows.length>4096||!Array.isArray(d.drops)||d.drops.length>512)return false;}}
    if(s.mode!==undefined&&s.mode!=='survival'&&s.mode!=='creative')return false;
    for(const e of s.mods){
      if(!Array.isArray(e)||e.length<3||!Number.isInteger(e[0])||!Number.isInteger(e[1])||Math.abs(e[0])>1000000||Math.abs(e[1])>1000000||!Array.isArray(e[2])||e[2].length>CH)return false;
      for(const q of e[2])if(!Array.isArray(q)||q.length<2||!Number.isInteger(q[0])||q[0]<0||q[0]>=CH||!Number.isInteger(q[1])||q[1]<0||q[1]>=NB||!defs[q[1]])return false;
    }
    if(s.inv!==undefined&&(!Array.isArray(s.inv)||s.inv.length>36||!s.inv.every(validStack)))return false;
    if(s.armor!==undefined&&(!Array.isArray(s.armor)||s.armor.length>4||!s.armor.every(validStack)))return false;
    if(s.off!==undefined&&!validStack(s.off))return false;
    if(s.pos!==undefined&&(!Array.isArray(s.pos)||s.pos.length<5||!s.pos.slice(0,5).every(Number.isFinite)||Math.abs(s.pos[0])>1000000||Math.abs(s.pos[2])>1000000))return false;
    if(s.stats!==undefined&&(!Array.isArray(s.stats)||s.stats.length<3||!s.stats.slice(0,3).every(Number.isFinite)))return false;
    if(s.sp!==undefined&&s.sp!==null&&(!Number.isFinite(s.sp.x)||!Number.isFinite(s.sp.y)||!Number.isFinite(s.sp.z)))return false;
    if(s.tiles!==undefined){
      if(!Array.isArray(s.tiles)||s.tiles.length>100000)return false;
      for(const e of s.tiles){
        if(!Array.isArray(e)||typeof e[0]!=='string'||!e[1]||typeof e[1]!=='object')return false;
        const t=e[1];
        if(t.chest){if(!Array.isArray(t.slots)||t.slots.length!==27||!t.slots.every(validStack))return false;}
        else if(!validStack(t.in)||!validStack(t.fuel)||!validStack(t.out)||![t.burn,t.burnMax,t.cook].every(v=>Number.isFinite(v)&&v>=0))return false;
      }
    }
    if(s.crops!==undefined){if(!Array.isArray(s.crops)||s.crops.length>100000)return false;for(const e of s.crops)if(!Array.isArray(e)||typeof e[0]!=='string'||!Number.isFinite(e[1])||e[1]<0)return false;}
    if(s.flows!==undefined){if(!Array.isArray(s.flows)||s.flows.length>4096)return false;for(const e of s.flows)if(!Array.isArray(e)||typeof e[0]!=='string'||!e[1]||!LIQ[e[1].b]||![e[1].x,e[1].y,e[1].z,e[1].level].every(Number.isFinite)||!Number.isInteger(e[1].x)||!Number.isInteger(e[1].y)||!Number.isInteger(e[1].z))return false;}
    if(s.drops!==undefined){if(!Array.isArray(s.drops)||s.drops.length>512)return false;for(const e of s.drops)if(!Array.isArray(e)||e.length<12||!Number.isInteger(e[0])||(!defs[e[0]]&&!items[e[0]])||!Number.isFinite(e[1])||e[1]<1||e[1]>stackMax(e[0])||!e.slice(2,11).every(Number.isFinite))return false;}
    if(s.settings!==undefined&&(!s.settings||!Number.isFinite(s.settings.rd)||!Number.isFinite(s.settings.volume)||!Number.isFinite(s.settings.quality)))return false;
    if(s.wx!==undefined&&(!s.wx||!Number.isFinite(s.wx.s)||!Number.isFinite(s.wx.t)||!Number.isFinite(s.wx.m)))return false;
    return true;
  }catch(e){return false;}
};
async function initStorage(){
  idb=await idbOpen();
  let r=await idbGet(SAVE_KEY);
  if(!r||!saveOk(r)){
    const candidates=[];
    for(const k of BAK_KEYS)candidates.push(await idbGet(k));
    candidates.push(await idbGet(BAK_KEY));
    r=candidates.find(x=>x&&saveOk(x))||null;
    if(r)console.warn('save: восстановлено из резервной копии');
  }
  // Compare local emergency snapshots with IndexedDB by savedAt. An urgent
  // pagehide write may reach saveLocalStorage() while an older IDB transaction is still pending.
  try{
    const localCandidates=[saveLocalStorage().getItem(SAVE_KEY),...BAK_KEYS.map(k=>saveLocalStorage().getItem(k)),saveLocalStorage().getItem(BAK_KEY)]
      .filter(x=>x&&saveOk(x));
    const newestLocal=localCandidates.reduce((best,x)=>{
      if(!best)return x;
      const timeOf=v=>{try{const q=JSON.parse(v);return Number.isFinite(q.savedAt)?q.savedAt:0;}catch(e){return 0;}};
      return timeOf(x)>=timeOf(best)?x:best;
    },null);
    const saveTime=v=>{try{const q=JSON.parse(v);return Number.isFinite(q.savedAt)?q.savedAt:0;}catch(e){return 0;}};
    if(newestLocal&&(!r||saveTime(newestLocal)>=saveTime(r))){r=newestLocal;if(idb)await idbPut(SAVE_KEY,r);}
  }catch(e){}
  saveRaw=r;
}
function rotateLocalBackups(prev){
  try{
    const b1=saveLocalStorage().getItem(BAK_KEYS[0]),b2=saveLocalStorage().getItem(BAK_KEYS[1]);
    if(b2)saveLocalStorage().setItem(BAK_KEYS[2],b2);if(b1)saveLocalStorage().setItem(BAK_KEYS[1],b1);
    if(prev)saveLocalStorage().setItem(BAK_KEYS[0],prev);
  }catch(e){}
}
function persistSave(str,urgent){
  if(!str||str.length<20||!saveOk(str))return false;
  const prev=saveRaw,now=Date.now(),rotate=!!prev&&(now-lastBak>300000),revision=++saveRevision;
  saveRaw=str;
  saveStatus('saving','Сохранение…');
  // Urgent saves reach saveLocalStorage() synchronously before an unload/pagehide can interrupt IndexedDB.
  let localEmergencyWritten=false;
  if(urgent){
    try{
      if(rotate)rotateLocalBackups(prev);
      saveLocalStorage().setItem(SAVE_KEY,str);
      localEmergencyWritten=true;
      if(rotate)lastBak=now;
    }catch(e){}
  }
  if(!idb){
    try{
      if(rotate&&!localEmergencyWritten)rotateLocalBackups(prev);
      if(!localEmergencyWritten)saveLocalStorage().setItem(SAVE_KEY,str);
      if(rotate)lastBak=now;
      if(revision===saveRevision)saveStatus('saved','Сохранено');
      return true;
    }catch(e){
      if(revision===saveRevision)saveStatus('error','Ошибка сохранения');
      return false;
    }
  }

  // IndexedDB writes are serialized. Older queued snapshots are skipped if a newer
  // snapshot arrives before their transaction starts, preventing stale writes winning races.
  const writeLatest=async()=>{
    if(revision!==saveRevision)return;
    let old=[];
    if(rotate){
      try{old=await Promise.all([idbGet(BAK_KEYS[0]),idbGet(BAK_KEYS[1])]);}
      catch(e){old=[];}
    }
    if(revision!==saveRevision)return;
    await new Promise(resolve=>{
      let settled=false;
      const finish=()=>{if(settled)return;settled=true;resolve();};
      const fallback=()=>{
        if(revision===saveRevision){
          try{
            if(rotate&&!localEmergencyWritten)rotateLocalBackups(prev);
            saveLocalStorage().setItem(SAVE_KEY,str);
            if(rotate)lastBak=now;
            saveStatus('saved','Локальная копия');
          }catch(e){
            saveStatus('error','Ошибка сохранения');
            showMsg('Не удалось сохранить мир: хранилище недоступно');
          }
        }
        finish();
      };
      try{
        const tx=idb.transaction('s','readwrite'),store=tx.objectStore('s');
        if(rotate){if(old[1])store.put(old[1],BAK_KEYS[2]);if(old[0])store.put(old[0],BAK_KEYS[1]);if(prev)store.put(prev,BAK_KEYS[0]);}
        store.put(str,SAVE_KEY);
        tx.oncomplete=()=>{
          if(revision===saveRevision){if(rotate)lastBak=now;saveStatus('saved','Сохранено');}
          finish();
        };
        tx.onerror=tx.onabort=fallback;
      }catch(e){fallback();}
    });
  };
  saveWriteQueue=saveWriteQueue.then(writeLatest,writeLatest).catch(e=>{
    if(revision===saveRevision){saveStatus('error','Ошибка сохранения');showMsg('Не удалось сохранить мир: '+(e&&e.message||'ошибка хранилища'));}
  });
  return true;
}
function snapshotDimension(w,dropList){if(!w)return null;const mods=[];for(const e of w.mods.values())mods.push([e.cx,e.cz,Array.from(e.m.entries())]);return {mods:mods,tiles:Array.from(w.tiles.entries()),crops:Array.from(w.crops.entries()),flows:Array.from(w.flows.entries()),drops:dropList||[]};}
function restoreDimension(w,snap){if(!w||!snap)return;for(const e of snap.mods||[])if(Array.isArray(e)&&Array.isArray(e[2]))w.mods.set(K(e[0],e[1]),{cx:e[0],cz:e[1],m:new Map(e[2])});for(const e of snap.tiles||[])w.tiles.set(e[0],e[1]);for(const e of snap.crops||[])w.crops.set(e[0],e[1]);for(const e of snap.flows||[])if(e[1]&&LIQ[e[1].b])w.flows.set(e[0],e[1]);}
function saveGame(urgent){
  if(!world)return false;
  try{
    const mods=[];for(const e of world.mods.values())mods.push([e.cx,e.cz,Array.from(e.m.entries())]);
    const drops=ents.filter(e=>e.age<300&&Math.hypot(e.x-P.x,e.z-P.z)<120).slice(0,512).map(e=>[e.id,e.n,e.d,e.x,e.y,e.z,e.vx,e.vy,e.vz,e.age,e.delay,e.ground?1:0]);
    const dims={};for(const dn of ["overworld","nether","end","aether"]){const dw=dimWorlds[dn];if(dw&&dw!==world)dims[dn]=snapshotDimension(dw,dimDrops[dn]||[]);else if(dn!==dimension&&pendingDims&&pendingDims[dn])dims[dn]=pendingDims[dn];}
    const payload={v:SAVE_SCHEMA,savedAt:Date.now(),seed:seed,dimension:dimension,dims:dims,portalReturn:portalReturn,mode:gameMode,t:timeOfDay,pos:[P.x,P.y,P.z,P.yaw,P.pitch],inv:inv,sel:sel,stats:[P.hp,P.food,P.sat,P.xp,P.level],effects:Object.assign({},P.effects),v9:window.KubomirV9&&window.KubomirV9.snapshot?window.KubomirV9.snapshot():null,skin:P.skin,armor:armor,off:offArr[0],sp:spawnPoint,dead:!!P.dead,wx:{s:WX.state,t:WX.timer,m:WX.mode},settings:{rd:rd,volume:masterVolume,quality:quality,difficulty:difficulty},quests:questSnapshot(),bossDefeated:bossDefeated,drops:drops,flows:Array.from(world.flows.entries()),crops:Array.from(world.crops.entries()),tiles:Array.from(world.tiles.entries()),mods:mods};
    return persistSave(encodeSave(payload),!!urgent);
  }catch(e){console.warn('save: serialize failed',e);saveStatus('error','Ошибка сохранения');return false;}
}
function loadSave(){
  try{
    if(!saveRaw)return null;
    const parsed=JSON.parse(saveRaw);
    return window.KubomirV8&&typeof window.KubomirV8.migrateLegacySave==='function'
      ?window.KubomirV8.migrateLegacySave(parsed):parsed;
  }catch(e){console.warn('save: load/migration failed',e);return null;}
}

/* ---------- броня, лук, вёдра, земледелие, сундук, кровать ---------- */
const NOARMOR={'Утонул':1,'Умер от голода':1,'Упал в бездну':1,'Разбился при падении':1,'Сгорел в лаве':1};
function armorDef(){let d=0;for(const a of armor)if(a&&items[a.id])d+=items[a.id].def||0;return d;}
function wearArmor(){
  for(let i=0;i<4;i++){const a=armor[i];if(!a)continue;const meta=itemMetaSafe(a.id);if(!meta||meta.armor!==i)continue;if(window.KubomirV9&&window.KubomirV9.durabilityChance&&!window.KubomirV9.durabilityChance(a))continue;a.d=(a.d||0)+1;if(meta.dur>0&&a.d>=meta.dur){armor[i]=null;sfx('glass',.6,1.4);}}
  invDirty=true;statDirty=true;
}
function equipArmor(){
  const s=held();if(!s)return;const meta=itemMetaSafe(s.id);if(!meta||!Number.isInteger(meta.armor)||meta.armor<0||meta.armor>3)return;
  const slot=meta.armor,old=armor[slot];
  if(old&&old.ench&&old.ench.curse_binding){showMsg('Проклятие несъёмности не позволяет снять эту броню');return;}
  armor[slot]=s;inv[sel]=old;invDirty=true;statDirty=true;sfx('stone',.6,1.5);showMsg('Надето: '+meta.name);
}
function wearItem(i,n){const s=inv[i];if(!s)return;const meta=itemMetaSafe(s.id);if(!meta||!(meta.dur>0))return;if(window.KubomirV9&&window.KubomirV9.durabilityChance&&!window.KubomirV9.durabilityChance(s))return;s.d=(s.d||0)+n;if(s.d>=meta.dur){inv[i]=null;sfx('glass',.6,1.4);}invDirty=true;}
function releaseBow(power){
  if(power<.2)return;
  const bw=held();if(!bw||bw.id!==IT.BOW)return;
  const v9=window.KubomirV9,consumeArrow=!v9||!v9.canConsumeArrow||v9.canConsumeArrow(bw);
  if(survival()){
    let ai=-1;for(let i=0;i<36;i++)if(inv[i]&&inv[i].id===IT.ARROW){ai=i;break;}
    if(ai<0){showMsg('Нет стрел');return;}
    if(consumeArrow){inv[ai].n--;if(inv[ai].n<=0)inv[ai]=null;}
  }
  const count=v9&&v9.getArrowCount?v9.getArrowCount(bw):1;
  for(let i=0;i<count;i++)spawnPlayerArrow(power,bw,count===3?(i-1)*.12:0);
  wearItem(sel,1);invDirty=true;swing=.6;
}
function raycastLiquid(maxD){
  const o=camera.position,cp=Math.cos(P.pitch),dx=-Math.sin(P.yaw)*cp,dy=Math.sin(P.pitch),dz=-Math.cos(P.yaw)*cp;
  for(let t=0;t<maxD;t+=.07){
    const x=Math.floor(o.x+dx*t),y=Math.floor(o.y+dy*t),z=Math.floor(o.z+dz*t),b=world.get(x,y,z);
    if(LIQ[b])return {x:x,y:y,z:z,b:b};
    if(b!==ID.AIR&&!defs[b].cross)return null;
  }
  return null;
}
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
function useBucket(){
  const s=held();if(!s)return;
  if(s.id===IT.BUCKET){
    const l=raycastLiquid(5);if(!l)return;
    const gathered=collectFluidPool(world,l.x,l.y,l.z,l.b,12000),picked=gathered.cells;
    if(!picked.length)return;
    for(const [cx,cy,cz] of picked){world.setBlock(cx,cy,cz,ID.AIR);world.flows.delete(cx+','+cy+','+cz);}
    inv[sel]={id:l.b===ID.WATER?IT.BUCKET_W:IT.BUCKET_L,n:1,d:0};invDirty=true;
    showMsg(gathered.pool?'Ведро собрало весь связанный разлив ('+picked.length+' блоков)':'Ведро наполнено');
    sfx('water',.8,1);swing=1;
  }else if(target){
    const x=target.x+target.nx,y=target.y+target.ny,z=target.z+target.nz,cur=world.get(x,y,z);
    const placed=s.id===IT.BUCKET_W?ID.WATER:ID.LAVA,other=placed===ID.WATER?ID.LAVA:ID.WATER;
    if(cur===other){const solid=placed===ID.WATER&&cur===ID.LAVA?ID.OBSIDIAN:ID.COBBLE;world.setBlock(x,y,z,solid);inv[sel]={id:IT.BUCKET,n:1,d:0};invDirty=true;showMsg(solid===ID.OBSIDIAN?'Образовался обсидиан':'Вода и лава образовали булыжник');sfx('stone',.8,.8);return;}
    if(cur!==ID.AIR&&!defs[cur].cross)return;
    if(world.setBlock(x,y,z,placed))registerFluid(x,y,z,placed,0);
    inv[sel]={id:IT.BUCKET,n:1,d:0};invDirty=true;sfx('water',.8,.8);swing=1;
  }
}
function bedSpawnSpot(info){
  const d=FD[info.dir],side=[-d[1],d[0]],candidates=[
    [info.x-d[0],info.z-d[1]],[info.hx+d[0],info.hz+d[1]],
    [info.x+side[0],info.z+side[1]],[info.x-side[0],info.z-side[1]]
  ];
  for(const q of candidates){const x=q[0],z=q[1];if(!world.loaded(x,z))world.genChunk(x>>4,z>>4);const floor=world.get(x,info.y-1,z),feet=world.get(x,info.y,z),head=world.get(x,info.y+1,z);if(!SOLID[floor]||PART[floor]||LIQ[floor]||LIQ[feet]||LIQ[head])continue;const sx=x+.5,sz=z+.5;if(!collides(sx,info.y,sz,.3,1.8))return {x:sx,y:info.y,z:sz};}
  return null;
}
function useBed(t){
  const id=t.b;let info=bedPartInfo(t.x,t.y,t.z,id);
  if(!info&&id===ID.BED)info={x:t.x,y:t.y,z:t.z,hx:t.x,hz:t.z,dir:0};
  if(!info)return;
  if(isBedPart(id)){const foot=world.get(info.x,info.y,info.z),head=world.get(info.hx,info.y,info.hz);if(foot!==ID.BED_FOOT_0+info.dir||head!==ID.BED_HEAD_0+info.dir){showMsg('Кровать повреждена');return;}}
  const spot=bedSpawnSpot(info);if(!spot){showMsg('Вокруг кровати нет свободного места для пробуждения');return;}
  const point={x:spot.x,y:spot.y,z:spot.z};if(isBedPart(id))point.bed={x:info.x,y:info.y,z:info.z,dir:info.dir};
  if(dayF<.35){
    for(const m of mobs)if(MOBS[m.type]&&MOBS[m.type].hostile&&Math.hypot(m.x-P.x,m.z-P.z)<14){showMsg('Рядом монстры, спать нельзя');return;}
    spawnPoint=point;timeOfDay=.27;showMsg('Вы проспали ночь. Точка возрождения сохранена');
    questSetProgress('shelter',25);
  }else {spawnPoint=point;showMsg('Точка возрождения сохранена. Спать можно ночью');}
}
function getChest(k){
  let t=world.tiles.get(k);
  if(!t||!t.chest){t={chest:true,slots:new Array(27).fill(null)};world.tiles.set(k,t);}
  return t;
}
function dropChest(x,y,z){
  const k=x+','+y+','+z,t=world.tiles.get(k);if(!t||!t.chest)return;
  t.slots.forEach(s=>{if(s)spawnItem(x+.5,y+.5,z+.5,s.id,s.n,(Math.random()-.5)*2,(Math.random()-.5)*2,.3,s.d);});
  world.tiles.delete(k);
}
let cropIterator=null;
const cropLastTick=new Map();
function updateCrops(dt){
  // Рост культур работает порциями: большой старый сейв не блокирует игровой кадр.
  if(!cropIterator)cropIterator=world.crops.entries();
  const now=performance.now()/1000;let processed=0;
  while(processed<96){
    const next=cropIterator.next();
    if(next.done){cropIterator=null;break;}
    const k=next.value[0],t=next.value[1];processed++;
    if(world.crops.get(k)!==t)continue;
    const p=k.split(',');const x=Number(p[0]),y=Number(p[1]),z=Number(p[2]);
    if(!Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)){world.crops.delete(k);cropLastTick.delete(k);continue;}
    if(!world.loaded(x,z))continue;
    const b=world.get(x,y,z);
    if(b<ID.WHEAT0||b>ID.WHEAT3||world.get(x,y-1,z)!==ID.FARM){world.crops.delete(k);cropLastTick.delete(k);continue;}
    const prev=cropLastTick.get(k),elapsed=prev===undefined?0:Math.max(0,Math.min(60,now-prev));
    cropLastTick.set(k,now);
    const nt=t-elapsed;
    if(nt<=0){
      if(b<ID.WHEAT3){world.setBlock(x,y,z,b+1);if(b+1<ID.WHEAT3)world.crops.set(k,25+Math.random()*25);else{world.crops.delete(k);cropLastTick.delete(k);}}
      else{world.crops.delete(k);cropLastTick.delete(k);}
    }else world.crops.set(k,nt);
  }
  if(cropLastTick.size>world.crops.size+512){let n=0;for(const k of cropLastTick.keys()){if(!world.crops.has(k))cropLastTick.delete(k);if(++n>=128)break;}}
}

/* Полноценная клеточная физика жидкостей.
   Источники бесконечны; поток падает вниз, растекается по горизонтали,
   теряет силу с расстоянием, реагирует с противоположной жидкостью и
   отступает, если потерял связь с источником. Бюджет ограничивает нагрузку. */
let fluidClock=0;
function registerFluid(x,y,z,b,level,poolKey){
  if(!LIQ[b]||world.flows.size>=12000)return;
  const source=(level|0)===0,key=x+','+y+','+z,pool=poolKey||key;
  world.flows.set(key,{x,y,z,b,level:Math.max(0,level|0),source,falling:false,spread:false,pool:pool});
}
function updateFluids(dt){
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

/* ================= МОБЫ ================= */
const MOBS={
  pig:{name:'Свинья',hp:10,hw:.32,h:.9,spd:1.3,hostile:false,drops:[[IT.PORK,1,3]]},
  cow:{name:'Корова',hp:10,hw:.4,h:1.4,spd:1.2,hostile:false,drops:[[IT.BEEF,1,3],[IT.LEATHER,0,2]]},
  sheep:{name:'Овца',hp:8,hw:.4,h:1.25,spd:1.2,hostile:false,drops:[[ID.WOOLW,1,1],[IT.MUTTON,1,2]]},
  chicken:{name:'Курица',hp:4,hw:.22,h:.7,spd:1.1,hostile:false,drops:[[IT.CHICKEN,1,1],[IT.FEATHER,0,2]]},
  zombie:{name:'Зомби',hp:20,hw:.3,h:1.85,spd:2.4,hostile:true,dmg:3,burn:true,drops:[[IT.FLESH,0,2]]},
  skeleton:{name:'Скелет',hp:20,hw:.3,h:1.9,spd:2.1,hostile:true,burn:true,ranged:true,drops:[[IT.BONE,0,2],[IT.ARROW,0,2]]},
  creeper:{name:'Крипер',hp:20,hw:.3,h:1.6,spd:2.3,hostile:true,boom:true,drops:[[IT.POWDER,0,2]]},
  spider:{name:'Паук',hp:16,hw:.55,h:.8,spd:3.3,hostile:true,dmg:2,spider:true,drops:[[IT.STRING,0,2],[IT.BONE,0,1],[IT.SLIMEBALL,0,1]]},
  piglin:{name:'Пиглин',hp:16,hw:.32,h:1.8,spd:2.2,hostile:false,neutral:true,dmg:4,drops:[[IT.GOLD_NUGGET,2,5],[IT.LEATHER,0,1],[IT.NETHERITE_SCRAP,0,1]]},
  wither_skeleton:{name:'Визер-скелет',hp:28,hw:.31,h:2.05,spd:2.35,hostile:true,dmg:6,ranged:false,drops:[[IT.BONE,1,3],[IT.COAL,1,2],[IT.BLAZE_POWDER,0,1]]},
  magma_cube:{name:'Магмовый куб',hp:20,hw:.52,h:1.0,spd:1.65,hostile:true,dmg:4,slime:true,slimeSmall:true,drops:[[IT.MAGMA_CREAM,1,3],[IT.BLAZE_POWDER,0,1]]},
  ghast:{name:'Гаст',hp:10,hw:.65,h:1.5,spd:2.5,hostile:true,flying:true,ranged:true,dmg:6,drops:[[IT.GHAST_TEAR,0,1],[IT.POWDER,1,3],[IT.PHANTOM_MEMBRANE,0,1]]},
  // v5: новые мобы
  bat:{name:'Летучая мышь',hp:3,hw:.25,h:.4,spd:3.2,hostile:false,flying:true,drops:[[IT.PHANTOM_MEMBRANE,0,1]]},
  slime:{name:'Слизень',hp:16,hw:.45,h:.9,spd:1.4,hostile:true,dmg:2,slime:true,drops:[[IT.SLIMEBALL,0,2]]},
  slime_small:{name:'Малый слизень',hp:4,hw:.22,h:.45,spd:1.6,hostile:true,dmg:1,slime:true,slimeSmall:true,drops:[[IT.SLIMEBALL,0,1]]},
  horse:{name:'Лошадь',hp:15,hw:.45,h:1.55,spd:2.8,hostile:false,rideable:true,drops:[[IT.LEATHER,0,2]]},
  mooshroom:{name:'Муухомор',hp:10,hw:.4,h:1.4,spd:1.15,hostile:false,drops:[[IT.LEATHER,0,2],[ID.MUSHR,1,3]]},
  // v5 C: мобы и сложность
  wolf:{name:'Волк',hp:12,hw:.32,h:.85,spd:3.0,hostile:false,neutral:true,dmg:4,pack:true,drops:[[IT.BONE,0,2]]},
  cat:{name:'Кошка',hp:8,hw:.22,h:.55,spd:2.4,hostile:false,drops:[[IT.STRING,0,1]]},
  drowned:{name:'Утопленник',hp:20,hw:.3,h:1.85,spd:2.0,hostile:true,dmg:3,aquatic:true,drops:[[IT.FLESH,0,2],[IT.COPPER,0,1]]},
  guardian:{name:'Страж',hp:30,hw:.45,h:1.2,spd:1.8,hostile:true,dmg:5,aquatic:true,drops:[[IT.PRISMARINE_SHARD,1,3],[IT.PRISMARINE_CRYSTALS,0,2]]},
  // v6: босс крепости
  nether_warden:{name:'Страж Нижнего мира',hp:200,hw:.72,h:2.85,spd:2.15,hostile:true,dmg:8,boss:true,noflee:true,drops:[]},
  enderman:{name:'Эндермен',hp:40,hw:.34,h:2.9,spd:3.35,hostile:true,dmg:5,enderman:true,noflee:true,drops:[[IT.ENDER_PEARL,1,3]]},
  end_dragon:{name:'Дракон Края',hp:360,hw:1.35,h:2.8,spd:5.5,hostile:true,dmg:9,boss:true,noflee:true,flying:true,drops:[]},
  aether_queen:{name:'Королева Эфира',hp:280,hw:.62,h:2.5,spd:3.8,hostile:true,dmg:7,boss:true,noflee:true,flying:true,drops:[]},
  aether_wisp:{name:'Эфирный дух',hp:14,hw:.28,h:.8,spd:3.0,hostile:true,dmg:4,flying:true,ranged:true,drops:[[IT.AETHER_CRYSTAL||IT.END_CRYSTAL||IT.ENDER_EYE,1,2]]}
};
/* спецификация моделей: parts [w,h,d,x,y,z,цвет]; legs/arms [w,h,d,x,топ-y,z,цвет,фаза,поворот] */
const MODEL={
  pig:{parts:[[.6,.5,.9,0,.55,0,0xe99aa3],[.46,.42,.42,0,.72,.58,0xf0a0a8],[.24,.16,.1,0,.64,.83,0xcf707c],[.07,.07,.02,-.12,.8,.8,0x1a1a1a],[.07,.07,.02,.12,.8,.8,0x1a1a1a]],
    legs:[[.17,.32,.17,-.18,.32,.3,0xd98892,0],[.17,.32,.17,.18,.32,.3,0xd98892,1],[.17,.32,.17,-.18,.32,-.3,0xd98892,1],[.17,.32,.17,.18,.32,-.3,0xd98892,0]]},
  cow:{parts:[[.8,.7,1.2,0,1.0,0,0x5a3b22],[.82,.32,.5,0,1.12,.2,0xe8e4dc],[.5,.5,.4,0,1.2,.85,0x5a3b22],[.3,.2,.1,0,1.1,1.07,0xd8b8a8],[.08,.18,.08,-.2,1.5,.82,0xe8e0c8],[.08,.18,.08,.2,1.5,.82,0xe8e0c8],[.07,.07,.02,-.15,1.28,1.06,0x1a1a1a],[.07,.07,.02,.15,1.28,1.06,0x1a1a1a]],
    legs:[[.2,.6,.2,-.25,.6,.45,0x4a2f1a,0],[.2,.6,.2,.25,.6,.45,0x4a2f1a,1],[.2,.6,.2,-.25,.6,-.45,0x4a2f1a,1],[.2,.6,.2,.25,.6,-.45,0x4a2f1a,0]]},
  sheep:{parts:[[.82,.72,1.0,0,.95,0,0xf2f2f2],[.36,.4,.36,0,1.15,.65,0x8b7d6b],[.4,.2,.4,0,1.36,.6,0xf2f2f2],[.07,.07,.02,-.1,1.2,.84,0x151515],[.07,.07,.02,.1,1.2,.84,0x151515]],
    legs:[[.14,.55,.14,-.2,.55,.35,0x8b7d6b,0],[.14,.55,.14,.2,.55,.35,0x8b7d6b,1],[.14,.55,.14,-.2,.55,-.35,0x8b7d6b,1],[.14,.55,.14,.2,.55,-.35,0x8b7d6b,0]]},
  chicken:{parts:[[.34,.3,.48,0,.42,0,0xf4f4f0],[.2,.26,.2,0,.62,.28,0xf4f4f0],[.1,.06,.12,0,.6,.42,0xe8a020],[.04,.08,.04,0,.52,.4,0xd03030],[.04,.07,.1,0,.78,.28,0xd03030],[.03,.04,.02,-.07,.66,.38,0x111111],[.03,.04,.02,.07,.66,.38,0x111111],[.04,.2,.3,-.19,.46,0,0xe4e4de],[.04,.2,.3,.19,.46,0,0xe4e4de],[.2,.2,.08,0,.52,-.28,0xe4e4de]],
    legs:[[.05,.22,.05,-.08,.22,0,0xe8a020,0],[.05,.22,.05,.08,.22,0,0xe8a020,1]]},
  zombie:{parts:[[.5,.75,.25,0,1.125,0,0x2f6fa0],[.5,.5,.5,0,1.75,0,0x4d8a3b],[.1,.08,.02,-.12,1.8,.255,0x101010],[.1,.08,.02,.12,1.8,.255,0x101010],[.22,.05,.02,0,1.66,.255,0x1f2a1a]],
    legs:[[.25,.75,.25,-.125,.75,0,0x3a3f8a,0],[.25,.75,.25,.125,.75,0,0x3a3f8a,1]],
    arms:[[.25,.75,.25,-.375,1.5,0,0x4d8a3b,0,-1.45],[.25,.75,.25,.375,1.5,0,0x4d8a3b,1,-1.45]]},
  skeleton:{parts:[[.4,.7,.2,0,1.15,0,0xc8c8be],[.45,.45,.45,0,1.7,0,0xd8d8cf],[.09,.09,.02,-.1,1.72,.23,0x181818],[.09,.09,.02,.1,1.72,.23,0x181818],[.18,.04,.02,0,1.6,.23,0x303030],[.06,.62,.06,.3,1.3,.45,0x5a3a1e]],
    legs:[[.12,.8,.12,-.1,.8,0,0xbcbcb0,0],[.12,.8,.12,.1,.8,0,0xbcbcb0,1]],
    arms:[[.12,.7,.12,-.26,1.48,0,0xc8c8be,0,-1.25],[.12,.7,.12,.26,1.48,0,0xc8c8be,1,-1.25]]},
  creeper:{parts:[[.5,.75,.3,0,.775,0,0x4fae45],[.5,.5,.5,0,1.4,0,0x56b84a],[.12,.12,.02,-.13,1.46,.26,0x0e160e],[.12,.12,.02,.13,1.46,.26,0x0e160e],[.1,.2,.02,0,1.28,.26,0x0e160e],[.24,.08,.02,0,1.33,.26,0x0e160e],[.2,.2,.31,-.14,.9,0,0x3c8a34]],
    legs:[[.22,.4,.22,-.13,.4,.2,0x3f8a36,0],[.22,.4,.22,.13,.4,.2,0x3f8a36,1],[.22,.4,.22,-.13,.4,-.2,0x3f8a36,1],[.22,.4,.22,.13,.4,-.2,0x3f8a36,0]]},
  spider:{parts:[[.5,.45,.5,0,.5,.1,0x2c2420],[.7,.5,.85,0,.5,-.5,0x3a302a],[.45,.4,.4,0,.5,.55,0x2c2420],[.07,.07,.02,-.1,.58,.76,0xcc1a1a],[.07,.07,.02,.1,.58,.76,0xcc1a1a]],spiderLegs:true},
  piglin:{parts:[[.48,.75,.28,0,1.02,0,0x805d42],[.52,.52,.48,0,1.68,.04,0x8c684b],[.22,.16,.16,0,1.52,.3,0x694431],[.09,.08,.03,-.12,1.75,.29,0xf0c85e],[.09,.08,.03,.12,1.75,.29,0xf0c85e],[.12,.24,.09,-.34,1.98,0,0x805d42],[.12,.24,.09,.34,1.98,0,0x805d42]],legs:[[.2,.72,.2,-.13,.72,0,0x503a31,0],[.2,.72,.2,.13,.72,0,0x503a31,1]],arms:[[.17,.68,.17,-.34,1.34,0,0x805d42,0,-.08],[.17,.68,.17,.34,1.34,0,0x805d42,1,-.08]]},
  ghast:{parts:[[1.35,1.25,1.35,0,1.2,0,0xe9e6df],[.18,.09,.04,-.28,1.34,.69,0x302529],[.18,.09,.04,.28,1.34,.69,0x302529],[.42,.08,.04,0,.98,.69,0x53444a]],arms:[[.12,.65,.12,-.52,.55,-.36,0xd7d2ca,0,0],[.12,.72,.12,-.25,.5,-.48,0xd7d2ca,1,0],[.12,.62,.12,0,.52,-.45,0xd7d2ca,0,0],[.12,.7,.12,.25,.5,-.48,0xd7d2ca,1,0],[.12,.66,.12,.52,.55,-.36,0xd7d2ca,0,0]]},
  bat:{parts:[[.28,.18,.22,0,.25,0,0x3a3028],[.16,.14,.14,0,.32,.14,0x2a221c],[.04,.03,.02,-.05,.36,.2,0x111111],[.04,.03,.02,.05,.36,.2,0x111111],[.02,.18,.28,-.2,.28,0,0x4a3a30],[.02,.18,.28,.2,.28,0,0x4a3a30]]},
  slime:{parts:[[.85,.85,.85,0,.42,0,0x6ecf4a],[.12,.12,.04,-.18,.55,.42,0x102010],[.12,.12,.04,.18,.55,.42,0x102010],[.2,.08,.04,0,.38,.42,0x204020]]},
  slime_small:{parts:[[.4,.4,.4,0,.2,0,0x6ecf4a],[.07,.07,.03,-.08,.26,.2,0x102010],[.07,.07,.03,.08,.26,.2,0x102010]]},
  horse:{parts:[[.7,.6,1.15,0,1.05,0,0x8b5a2b],[.42,.42,.5,0,1.35,.7,0x8b5a2b],[.12,.08,.2,0,1.25,1.0,0x3a2a1a],[.08,.08,.03,-.12,1.45,.95,0x1a1a1a],[.08,.08,.03,.12,1.45,.95,0x1a1a1a],[.15,.45,.15,0,1.1,-.65,0x6b4420]],
    legs:[[.16,.7,.16,-.22,.7,.4,0x6b4420,0],[.16,.7,.16,.22,.7,.4,0x6b4420,1],[.16,.7,.16,-.22,.7,-.35,0x6b4420,1],[.16,.7,.16,.22,.7,-.35,0x6b4420,0]]},
  mooshroom:{parts:[[.8,.7,1.2,0,1.0,0,0xc03030],[.82,.32,.5,0,1.12,.2,0xe8e4dc],[.5,.5,.4,0,1.2,.85,0xc03030],[.3,.2,.1,0,1.1,1.07,0xd8b8a8],[.08,.18,.08,-.2,1.5,.82,0xe8e0c8],[.08,.18,.08,.2,1.5,.82,0xe8e0c8],[.2,.2,.2,-.25,1.45,0,0x6ecf4a],[.2,.2,.2,.3,1.5,.1,0x6ecf4a],[.07,.07,.02,-.15,1.28,1.06,0x1a1a1a],[.07,.07,.02,.15,1.28,1.06,0x1a1a1a]],
    legs:[[.2,.6,.2,-.25,.6,.45,0x4a2f1a,0],[.2,.6,.2,.25,.6,.45,0x4a2f1a,1],[.2,.6,.2,-.25,.6,-.45,0x4a2f1a,1],[.2,.6,.2,.25,.6,-.45,0x4a2f1a,0]]},
  wolf:{parts:[[.45,.4,.7,0,.55,0,0xb0b0b0],[.32,.32,.36,0,.7,.42,0xc8c8c8],[.18,.1,.22,0,.55,.65,0x909090],[.06,.06,.02,-.08,.78,.58,0x1a1a1a],[.06,.06,.02,.08,.78,.58,0x1a1a1a],[.12,.2,.08,0,.65,-.42,0xa0a0a0]],
    legs:[[.1,.4,.1,-.14,.4,.25,0x909090,0],[.1,.4,.1,.14,.4,.25,0x909090,1],[.1,.4,.1,-.14,.4,-.25,0x909090,1],[.1,.4,.1,.14,.4,-.25,0x909090,0]]},
  cat:{parts:[[.28,.22,.48,0,.35,0,0xe8a84a],[.22,.2,.22,0,.42,.28,0xf0b85a],[.08,.06,.1,0,.38,.4,0xd09030],[.04,.04,.02,-.05,.48,.36,0x1a1a1a],[.04,.04,.02,.05,.48,.36,0x1a1a1a],[.06,.14,.06,0,.4,-.28,0xe8a84a]],
    legs:[[.06,.22,.06,-.08,.22,.15,0xd09030,0],[.06,.22,.06,.08,.22,.15,0xd09030,1],[.06,.22,.06,-.08,.22,-.12,0xd09030,1],[.06,.22,.06,.08,.22,-.12,0xd09030,0]]},
  drowned:{parts:[[.5,.75,.25,0,1.125,0,0x2a6a6a],[.5,.5,.5,0,1.75,0,0x3a8a7a],[.1,.08,.02,-.12,1.8,.255,0x101010],[.1,.08,.02,.12,1.8,.255,0x101010],[.22,.05,.02,0,1.66,.255,0x1a3a3a]],
    legs:[[.25,.75,.25,-.125,.75,0,0x2a5a5a,0],[.25,.75,.25,.125,.75,0,0x2a5a5a,1]],
    arms:[[.25,.75,.25,-.375,1.5,0,0x3a8a7a,0,-1.45],[.25,.75,.25,.375,1.5,0,0x3a8a7a,1,-1.45]]},
  guardian:{parts:[[.9,.7,.9,0,.45,0,0x4a8a7a],[.35,.35,.2,0,.55,.5,0x2a5a4a],[.2,.2,.08,0,.55,.62,0xf0f0a0],[.12,.12,.04,0,.55,.68,0x101010]]},
  nether_warden:{parts:[
    [.95,1.2,.55,0,1.55,0,0x3a1218],[.7,.7,.7,0,2.45,0,0x5a1820],[.18,.12,.05,-.18,2.55,.36,0xff4020],[.18,.12,.05,.18,2.55,.36,0xff4020],
    [.35,.12,.08,0,2.28,.38,0x1a0808],[.25,.35,.2,0,2.75,.05,0x2a0c10],[.5,.2,.5,0,1.0,0,0x2a0c12]
  ],
    legs:[[.32,1.0,.32,-.28,1.0,0,0x2a0c10,0],[.32,1.0,.32,.28,1.0,0,0x2a0c10,1]],
    arms:[[.28,1.15,.28,-.62,2.1,0,0x4a1820,0,-.35],[.28,1.15,.28,.62,2.1,0,0x4a1820,1,-.35]]}
};
// Измерения: угловатые низкополигональные модели без внешних ассетов.
MODEL.end_dragon={parts:[[1.35,.62,3.0,0,1.25,-.15,0x342343],[.92,.72,.95,0,1.58,1.62,0x503266],[.62,.32,.62,0,1.35,2.25,0x74549a],[.16,.14,.08,-.25,1.7,2.02,0xe2b9ff],[.16,.14,.08,.25,1.7,2.02,0xe2b9ff],[.62,.42,.62,0,1.15,-2.0,0x342343],[.48,.32,.58,0,1.0,-2.55,0x503266],[.3,.2,.5,0,.9,-3.0,0x74549a]],legs:[[.28,.55,.28,-.48,.55,.72,0x39274b,0],[.28,.55,.28,.48,.55,.72,0x39274b,1]],arms:[[3.2,.12,2.0,-1.9,1.55,.15,0x382548,0,0],[3.2,.12,2.0,1.9,1.55,.15,0x382548,1,0]]};
MODEL.aether_queen={parts:[[.68,.9,.4,0,1.18,0,0xe5d7ff],[.58,.58,.55,0,1.95,.02,0xf4eaff],[.22,.18,.1,0,1.85,.3,0x6d4eaa],[.08,.08,.05,-.15,2.02,.27,0xffe89a],[.08,.08,.05,.15,2.02,.27,0xffe89a],[.72,.12,.18,0,2.36,-.02,0xc7a85c],[.12,.42,.12,-.3,2.22,-.02,0xd9c58d],[.12,.42,.12,.3,2.22,-.02,0xd9c58d]],legs:[[.2,.62,.2,-.19,.62,0,0xd8c9ee,0],[.2,.62,.2,.19,.62,0,0xd8c9ee,1]],arms:[[.16,.72,.16,-.48,1.5,0,0xe5d7ff,0,-.2],[.16,.72,.16,.48,1.5,0,0xe5d7ff,1,.2]]};
MODEL.aether_wisp={parts:[[.42,.48,.42,0,.48,0,0x9ae8f4],[.2,.2,.2,0,.52,.22,0xf4ffff],[.06,.06,.03,-.07,.55,.34,0x7459bf],[.06,.06,.03,.07,.55,.34,0x7459bf]],arms:[[.08,.55,.08,-.28,.62,0,0xc9f7ff,0,0],[.08,.55,.08,.28,.62,0,0xc9f7ff,1,0]]};
MODEL.enderman={parts:[[.52,1.12,.32,0,1.5,0,0x17131f],[.62,.62,.62,0,2.42,0,0x201629],[.12,.055,.025,-.16,2.47,.316,0xd94cff],[.12,.055,.025,.16,2.47,.316,0xd94cff],[.12,.08,.025,0,2.25,.316,0x09070d]],legs:[[.15,1.12,.15,-.15,1.12,0,0x17131f,0],[.15,1.12,.15,.15,1.12,0,0x17131f,1]],arms:[[.14,1.35,.14,-.39,1.65,0,0x1b1624,0,.04],[.14,1.35,.14,.39,1.65,0,0x1b1624,1,-.04]]};
// Nether variants reuse robust primitive rigs but have their own palette silhouettes.
MODEL.wither_skeleton=JSON.parse(JSON.stringify(MODEL.skeleton));
MODEL.wither_skeleton.parts.forEach(p=>{if(p[6]===0xc8c8be)p[6]=0x39353b;else if(p[6]===0xd8d8cf)p[6]=0x514a50;else if(p[6]===0x5a3a1e)p[6]=0x211c21;});
MODEL.wither_skeleton.legs.forEach(p=>p[6]=0x373239);MODEL.wither_skeleton.arms.forEach(p=>p[6]=0x454047);
MODEL.magma_cube=JSON.parse(JSON.stringify(MODEL.slime));
MODEL.magma_cube.parts.forEach(p=>{if(p[6]===0x6ecf4a)p[6]=0xd75a28;else if(p[6]===0x102010)p[6]=0x3b1714;else if(p[6]===0x204020)p[6]=0xffbd55;});
const mobs=[],arrows=[];
// Краткоживущие игровые сущности не записываются в сохранение: леска/поплавок и перезарядка жемчуга.
let fishingState=null,pearlCooldown=0;
const villagers=[];let villagerTarget=null,tradeTarget=null,villageSyncT=0;
pMats[-2]=new THREE.MeshBasicMaterial({color:0xff8a20});avgCol[-2]=0xff8a20;
function mobMesh(m,w,h,d,col,parent){
  const mat=new THREE.MeshBasicMaterial({color:col});
  m.mats.push({mat:mat,base:new THREE.Color(col)});
  return new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
}
function buildMob(type,m){
  const spec=MODEL[type],g=new THREE.Group();
  spec.parts.forEach(p=>{const me=mobMesh(m,p[0],p[1],p[2],p[6]);me.position.set(p[3],p[4],p[5]);g.add(me);});
  const limb=(arr,out)=>{(arr||[]).forEach(p=>{
    const lg=new THREE.Group();lg.position.set(p[3],p[4],p[5]);
    const me=mobMesh(m,p[0],p[1],p[2],p[6]);me.position.y=-p[1]/2;lg.add(me);lg.rotation.x=p[8]||0;lg.userData={ph:p[7],rot:p[8]||0};g.add(lg);out.push(lg);
  });};
  limb(spec.legs,m.legs);limb(spec.arms,m.arms);
  if(spec.spiderLegs){
    for(let side=-1;side<=1;side+=2)for(let i=0;i<4;i++){
      const lg=new THREE.Group();lg.position.set(side*.22,.45,.45-i*.3);
      const me=mobMesh(m,.85,.07,.07,0x1c1612);me.position.x=side*.42;lg.add(me);
      lg.rotation.z=side*-.55;lg.rotation.y=side*(.5-i*.33);lg.userData={ph:(i+(side>0?1:0))%2,spider:true,ry:lg.rotation.y};
      g.add(lg);m.legs.push(lg);
    }
  }
  return g;
}
// v5: тени мобов и игрока
const shadowGeo=new THREE.PlaneGeometry(1.1,1.1);
const shadowMat=new THREE.MeshBasicMaterial({color:0x000000,transparent:true,opacity:0.25,depthWrite:false,fog:false});
function makeShadow(scale){
  const m=new THREE.Mesh(shadowGeo,shadowMat.clone());
  m.rotation.x=-Math.PI/2;m.scale.setScalar(scale||1);m.renderOrder=1;m.frustumCulled=false;
  m.userData.groundY=0;m.userData.t=0;scene.add(m);return m;
}
function groundYAt(x,y,z){
  const ix=Math.floor(x),iz=Math.floor(z);
  if(!world||!world.loaded(ix,iz))return y-0.01;
  let gy=Math.floor(y);
  for(let k=0;k<12&&gy>=0;k++,gy--){
    const b=world.get(ix,gy,iz);
    if(SOLID[b]&&!LIQ[b])return gy+1.01;
  }
  const col=world.column(ix,iz);return col.h+1.01;
}
function updateEntityShadow(sh,x,y,z,dt,force){
  if(!sh)return;
  sh.userData.t=(sh.userData.t||0)+dt;
  if(force||sh.userData.t>=0.25){sh.userData.t=0;sh.userData.groundY=groundYAt(x,y,z);}
  const gy=sh.userData.groundY||(y-0.01);
  sh.position.set(x,gy+0.02,z);
  const rainK=1-Math.min(1,(typeof WX!=='undefined'?WX.pk:0)*1.4);
  sh.material.opacity=Math.max(0,0.25*dayF*rainK*(dayF>0.15?1:0.3));
  // bugfix: не прятать тени мобов из‑за P.fly игрока
  sh.visible=sh.material.opacity>0.02;
}
const playerShadow=makeShadow(1.0);

function spawnMob(type,x,y,z){
  const d=MOBS[type];if(!d||!MODEL[type])return null;
  const m={type:type,mats:[],legs:[],arms:[],x:x,y:y,z:z,vx:0,vy:0,vz:0,yaw:Math.random()*6.28,ty:0,timer:1,walk:false,anim:0,ground:false,hp:d.hp,flash:0,cd:1,fuse:0,panic:0,burnT:0,idle:5+Math.random()*10,lastK:-1,hitX:false,hitZ:false,hw:d.hw,h:d.h,shoot:2,angry:0};
  m.g=buildMob(type,m);m.g.position.set(x,y,z);scene.add(m.g);
  m.shadow=makeShadow(d.hw?d.hw*2.2:1);mobs.push(m);
  if(window.KubomirV9&&window.KubomirV9.onMobSpawn)window.KubomirV9.onMobSpawn(m);
  return m;
}
function removeMob(m){
  scene.remove(m.g);m.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});
  if(m.shadow){scene.remove(m.shadow);if(m.shadow.material)m.shadow.material.dispose();}
  const i=mobs.indexOf(m);if(i>=0)mobs.splice(i,1);
}
function clearMobs(){
  while(mobs.length)removeMob(mobs[0]);
  while(arrows.length){const a=arrows.pop();scene.remove(a.m);if(a.m.geometry)a.m.geometry.dispose();if(a.m.material&&a.m.material!==solidMat&&a.m.material!==waterMat)a.m.material.dispose();}
  while(tnts.length)scene.remove(tnts.pop().m);
  activeBoss=null;bossZones=[];if(typeof updateBossBar==='function')updateBossBar(null);
}
function rayBox(ox,oy,oz,dx,dy,dz,mn,mx){
  let t0=0,t1=1e9;const o=[ox,oy,oz],d=[dx,dy,dz];
  for(let i=0;i<3;i++){
    if(Math.abs(d[i])<1e-8){if(o[i]<mn[i]||o[i]>mx[i])return null;}
    else{let a=(mn[i]-o[i])/d[i],b=(mx[i]-o[i])/d[i];if(a>b){const t=a;a=b;b=t;}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return null;}
  }
  return t0;
}
function exposedSky(x,y,z){
  const c=world.chunks.get(K(Math.floor(x)>>4,Math.floor(z)>>4));if(!c)return false;
  return c.top[(Math.floor(x)&15)+(Math.floor(z)&15)*16]<y+1;
}
/* ---------- бой ---------- */
function attackDamage(targetMob){const t=toolOf(held());let d=survival()?(t?t.dmg:1):100;if(P.effects&&P.effects.str>0)d=Math.round(d*(P.effects.strPower===2?1.7:1.4));if(P.level>0)d+=Math.min(3,(P.level/5)|0);return window.KubomirV9&&window.KubomirV9.modifyAttackDamage?window.KubomirV9.modifyAttackDamage(d,held(),targetMob&&targetMob.type):d;}
function attackMob(m){
  if(attackCd>0)return;attackCd=.42;swing=1;
  const baseDamage=attackDamage(m),knock=window.KubomirV9&&window.KubomirV9.getKnockbackMultiplier?window.KubomirV9.getKnockbackMultiplier(held()):1;
  damageMob(m,baseDamage,P.x,P.z,knock);
  if(window.KubomirV9&&window.KubomirV9.applySweeping)window.KubomirV9.applySweeping(m,baseDamage);
  if(survival()){P.exh+=.1;const t=toolOf(held());if(t)wearTool(t.tool==='sword'?1:2);}
}
function endDragonCrystalNodes(){
  if(!world||dimension!=='end')return [];
  const pts=[],pillars=[[-34,0],[34,0],[0,-34],[0,34],[-24,-24],[24,-24],[-24,24],[24,24]];
  for(const p of pillars){const col=world.column(p[0],p[1]);if(!col.island||!col.island.center)continue;const ht=10+Math.floor(hash2(p[0],p[1],world.seed+2060)*13);pts.push({x:p[0],y:col.h+ht+1,z:p[1]});}
  return pts;
}
function countEndDragonCrystals(m){
  const pts=m&&m.crystalNodes?m.crystalNodes:endDragonCrystalNodes();let n=0;for(const q of pts)if(world.get(q.x,q.y,q.z)===ID.END_CRYSTAL_BLOCK)n++;return n;
}
function damageMob(m,dmg,fx,fz,knockbackMult){
  if(m.type==='end_dragon'){const remaining=countEndDragonCrystals(m);m.crystalsRemaining=remaining;if(remaining>0)dmg=Math.max(1,dmg*.12);}
  m.hp-=dmg;m.flash=.3;
  if(m.type==='enderman')m.teleportPending=true;
  const dx=m.x-fx,dz=m.z-fz,l=Math.hypot(dx,dz)||1,kb=Number.isFinite(knockbackMult)?Math.max(.2,Math.min(2.5,knockbackMult)):1;m.vx+=dx/l*5*kb;m.vz+=dz/l*5*kb;if(m.ground)m.vy=4.2;
  if(MOBS[m.type].neutral){m.angry=12;m.panic=0;}else if(!MOBS[m.type].hostile)m.panic=5;else m.angry=8;
  // v5 C: стая волков злится вместе
  if(MOBS[m.type].pack){
    m.angry=16;
    for(const o of mobs){if(o!==m&&o.type==='wolf'&&Math.hypot(o.x-m.x,o.z-m.z)<18){o.angry=14;}}
  }
  sfx('wood',.7,1.3);if(Math.random()<.5)sfxMob(m.type,.8);
  if(m.hp<=0)killMob(m);
}
function killMob(m){
  const d=MOBS[m.type];
  if(window.KubomirV9&&window.KubomirV9.onMobKilled)window.KubomirV9.onMobKilled(m);
  // bugfix: цвет частиц смерти по типу моба
  const partId=m.type==='zombie'?-10:m.type==='spider'?-11:m.type==='skeleton'||m.type==='wither_skeleton'?-12:m.type==='slime'||m.type==='slime_small'||m.type==='magma_cube'?-10:m.type==='nether_warden'||m.type==='end_dragon'||m.type==='aether_queen'?-2:-1;
  spawnParts(m.x-.5,m.y+d.h*.4,m.z-.5,partId,d.boss?28:16);
  // v5: слизень делится на 2 малых
  if(d.slime&&!d.slimeSmall){
    for(let k=0;k<2;k++){
      const sm=spawnMob('slime_small',m.x+(k?0.35:-0.35),m.y+.1,m.z+(Math.random()-.5)*.3);
      if(sm){sm.vx=(Math.random()-.5)*3;sm.vz=(Math.random()-.5)*3;sm.vy=3;}
    }
  }
  if(d.boss){onBossDefeated(m);sfx('glass',1,.4);sfx('pop',1,1.2);removeMob(m);updateBossBar(null);return;}
  if(survival()){
    const lootMult=window.KubomirV9&&window.KubomirV9.getLootMultiplier?window.KubomirV9.getLootMultiplier():1;
    for(const dr of d.drops){const base=dr[1]+Math.floor(Math.random()*(dr[2]-dr[1]+1));const n=base>0?Math.max(1,Math.floor(base*lootMult)):0;if(n>0)spawnItem(m.x,m.y+.5,m.z,dr[0],n,(Math.random()-.5)*2,(Math.random()-.5)*2,.4);}
    // bat: 5% мембрана
    if(m.type==='bat'&&Math.random()<0.05)spawnItem(m.x,m.y+.3,m.z,IT.PHANTOM_MEMBRANE,1,(Math.random()-.5)*2,(Math.random()-.5)*2,.3);
    // v5 D: опыт за убийство
    const xp=d.hostile||d.neutral?3+Math.floor((d.hp||10)/8):1;
    addXP(xp);
    unlockAch('first_kill');
    if(d.hostile){
      questProgress('warrior',1);
      if(m.type==='zombie'||m.type==='skeleton'||m.type==='wither_skeleton'){
        // рядом с деревней?
        let nearV=false;
        for(const v of villagers){if(Math.hypot(v.x-m.x,v.z-m.z)<48){nearV=true;break;}}
        if(nearV)questProgress('v_guard',1);
      }
    }
  }
  sfxMob(m.type,.9);removeMob(m);
}

/* ================= v6: БОСС — Страж Нижнего мира ================= */
let bossDefeated={}; // fortress key -> 1
let activeBoss=null;
let bossZones=[]; // temporary damage zones {x,y,z,r,t,dmg}
function updateBossBar(m){
  const el=$('bossBar');if(!el)return;
  if(!m||m.hp<=0){el.classList.remove('on');activeBoss=m&&m.hp>0?m:null;return;}
  activeBoss=m;
  el.classList.add('on');
  const max=MOBS[m.type]?MOBS[m.type].hp:100,pct=Math.max(0,Math.min(100,(m.hp/max)*100));
  const fill=$('bossFill');if(fill)fill.style.width=pct+'%';
  const nm=$('bossName');if(nm)nm.textContent=(MOBS[m.type]&&MOBS[m.type].name)||'Босс';
  const ph=$('bossPhase');
  if(ph){
    const phase=m.bossPhase||1,labels={nether_warden:['Натиск','Пламя','Ярость'],end_dragon:['Полёт','Пикирование','Ярость пустоты'],aether_queen:['Кристальные стрелы','Призыв духов','Подъём облаков']};
    const set=labels[m.type]||['Фаза I','Фаза II','Фаза III'];
    const detail=m.type==='end_dragon'?' · кристаллов '+(m.crystalsRemaining==null?countEndDragonCrystals(m):m.crystalsRemaining):'';
    ph.textContent='Фаза '+phase+' — '+set[Math.max(0,Math.min(2,phase-1))]+detail+' · '+Math.ceil(m.hp)+' HP';
  }
}
function onBossDefeated(m){
  const key=m.bossKey||'';
  if(m.type==='end_dragon'||m.type==='aether_queen'){
    if(key&&bossDefeated[key]){if(survival())addXP(20);showMsg('Босс уже побеждён в этом мире');return;}
    if(key)bossDefeated[key]=1;
    if(survival()){
      const rewards=m.type==='end_dragon'?[[ID.DRAGON_EGG_BLOCK,1],[IT.DRAGON_BONE||IT.BONE,10],[IT.END_CRYSTAL||IT.ENDER_EYE,6],[IT.PHANTOM_MEMBRANE,2]]:[[IT.AETHER_EYE,2],[IT.AETHER_CRYSTAL||IT.END_CRYSTAL||IT.ENDER_EYE,12],[IT.AETHER_BLADE||IT.DIAMOND_SWORD,1],[IT.MYTHRIL_INGOT||IT.DIAMOND,5],[IT.SILVER_INGOT||IT.IRON,8]];
      for(const dr of rewards){const left=addItem(dr[0],dr[1]);if(left>0)spawnItem(m.x,m.y+1,m.z,dr[0],left,(Math.random()-.5)*2,(Math.random()-.5)*2,.5);}
      addXP(m.type==='end_dragon'?180:200);questProgress(m.type==='end_dragon'?'end_dragon':'aether_queen',1);
    }
    showMsg(m.type==='end_dragon'?'Дракон Края повержен!':'Королева Эфира повержена!');
    for(let i=0;i<7;i++)spawnParts(m.x-.5+Math.random(),m.y+Math.random()*2,m.z-.5+Math.random(),-2,8);
    try{saveGame();}catch(e){}
    return;
  }
  if(key&&bossDefeated[key]){
    // уже награждён в этом мире — только опыт за повтор
    if(survival())addXP(15);
    showMsg('Страж повержен (награда уже получена)');
    return;
  }
  if(key)bossDefeated[key]=1;
  if(survival()){
    const drops=[[IT.WARDEN_TROPHY,1],[IT.WARDEN_BLADE,1],[IT.WARDEN_CORE,3+((Math.random()*3)|0)],[IT.NETHERITE_SCRAP,2], [IT.GAPPLE,2],[IT.BLAZE_ROD,4]];
    for(const dr of drops){
      const left=addItem(dr[0],dr[1]);
      if(left>0)spawnItem(m.x,m.y+1,m.z,dr[0],left,(Math.random()-.5)*2,(Math.random()-.5)*2,.5);
    }
    addXP(80);
    questProgress('warden',1);
    unlockAch('nether');
  }
  showMsg('Страж Нижнего мира побеждён!');
  const el=$('achToast');
  if(el){el.textContent='☠ Страж пал — уникальные награды получены';el.classList.add('on');achToastT=5;}
  // вспышка смерти
  for(let i=0;i<4;i++)spawnParts(m.x-.5+(Math.random()-0.5),m.y+1+Math.random(),m.z-.5+(Math.random()-0.5),-2,10);
  try{saveGame();}catch(e){}
}
function spawnNetherWarden(site){
  if(!site||bossDefeated[site.key])return null;
  if(mobs.some(m=>m.type==='nether_warden'&&m.bossKey===site.key))return null;
  // очистить площадку
  for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){
    const x=Math.floor(site.x)+dx,z=Math.floor(site.z)+dz,y=Math.floor(site.y);
    if(world.get(x,y,z)!==ID.AIR&&world.get(x,y,z)!==ID.TORCH){/* leave floor */}
    if(world.get(x,y+1,z)!==ID.AIR&&!SOLID[world.get(x,y+1,z)]){}
  }
  const m=spawnMob('nether_warden',site.x,site.y,site.z);
  if(!m)return null;
  m.bossKey=site.key;
  m.bossPhase=1;
  m.bossAtk=1.5;
  m.bossTele=0;
  m.bossTeleKind=0;
  m.bossEnraged=false;
  m.angry=99;
  m.cd=1;
  m.shoot=2;
  showMsg('Страж Нижнего мира пробудился!');
  sfx('glass',.9,.35);
  updateBossBar(m);
  return m;
}
function spawnEndDragon(site){
  if(!site||bossDefeated[site.key]||mobs.some(m=>m.type==='end_dragon'))return null;
  const pts=endDragonCrystalNodes();
  for(const q of pts){const cx=q.x>>4,cz=q.z>>4;if(!world.chunks.has(K(cx,cz)))world.genChunk(cx,cz);}
  const m=spawnMob('end_dragon',site.x,site.y+13,site.z);if(!m)return null;
  m.bossKey=site.key;m.crystalNodes=pts;m.crystalsRemaining=countEndDragonCrystals(m);m.bossPhase=1;m.bossAtk=2.3;m.orbit=Math.random()*Math.PI*2;m.diveT=0;m.angry=999;
  showMsg('Дракон Края пробудился! Разрушь кристаллы на колоннах!');sfx('glass',1,.28);updateBossBar(m);return m;
}
function spawnAetherQueen(site){
  if(!site||bossDefeated[site.key]||mobs.some(m=>m.type==='aether_queen'))return null;
  const m=spawnMob('aether_queen',site.x,site.y,site.z);if(!m)return null;
  m.bossKey=site.key;m.bossPhase=1;m.bossAtk=1.8;m.orbit=Math.random()*Math.PI*2;m.summonT=5;m.angry=999;
  showMsg('Королева Эфира пробудилась!');sfx('glass',1,.7);updateBossBar(m);return m;
}
function shootAetherBolt(m){
  const dx=P.x-m.x,dy=P.y+1-m.y-1,dz=P.z-m.z,len=Math.hypot(dx,dy,dz)||1,mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.22,1),new THREE.MeshBasicMaterial({color:0xb7eaff}));
  scene.add(mesh);arrows.push({m:mesh,x:m.x,y:m.y+1,z:m.z,vx:dx/len*13,vy:dy/len*13,vz:dz/len*13,age:0,stuck:0,own:false,fireball:false,crystalBolt:true,dmg:diffDmg(5)});sfx('glass',.45,1.5);
}
function updateEndDragonAI(m,dt){
  if(!m||m.hp<=0)return;
  const rem=countEndDragonCrystals(m);if(m.crystalsRemaining!==rem){if(rem<m.crystalsRemaining)showMsg(rem?'Кристалл разрушен! Осталось: '+rem:'Щит Дракона разрушен!');m.crystalsRemaining=rem;}
  const ratio=m.hp/MOBS.end_dragon.hp,phase=ratio>.66?1:ratio>.33?2:3;
  if(phase!==m.bossPhase){m.bossPhase=phase;showMsg(phase===2?'Дракон переходит в пикирование!':'Дракон впадает в ярость пустоты!');sfx('glass',1,.35);}
  updateBossBar(m);
  m.orbit+=dt*(phase===3?1.05:.62);const radius=phase===1?22:phase===2?17:25;
  let tx=Math.cos(m.orbit)*radius,tz=Math.sin(m.orbit)*radius,ty=76+Math.sin(m.orbit*1.7)*6;
  m.diveT=Math.max(0,m.diveT-dt);if(phase>=2&&m.diveT>0){tx=P.x;tz=P.z;ty=P.y+3;}
  const speed=phase===3?10:phase===2?8:6,k=Math.min(1,dt*1.7);
  const dx=tx-m.x,dz=tz-m.z,dy=ty-m.y,len=Math.hypot(dx,dy,dz)||1;m.x+=dx/len*speed*dt;m.y+=dy/len*speed*dt;m.z+=dz/len*speed*dt;
  m.y=Math.max(68,Math.min(96,m.y));m.yaw=Math.atan2(dx,dz);
  // Дракон не должен застревать за пределами арены, а в фазе пикирования возвращается на орбиту после атаки.
  m.bossAtk-=dt;if(m.bossAtk<=0){
    if(phase===1){shootFireball(m,null);m.bossAtk=2.8+Math.random()*.7;}
    else if(phase===2){m.diveT=1.4;m.bossAtk=3.5;bossZones.push({x:P.x,y:P.y,z:P.z,r:3.4,t:1.0,dmg:diffDmg(8),label:'дракона'});}
    else{for(let i=-1;i<=1;i++){const old=m.yaw;m.yaw+=i*.3;shootFireball(m,null);m.yaw=old;}bossZones.push({x:P.x,y:P.y,z:P.z,r:5,t:.9,dmg:diffDmg(10),label:'пустоты'});m.bossAtk=2.2;}
  }
  m.anim+=dt*6;for(let i=0;i<m.arms.length;i++){const a=m.arms[i];a.rotation.z=Math.sin(m.anim+(i?Math.PI:0))*(phase===3?.9:.65);}
  m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw+Math.PI;m.g.scale.set(1.5,1.35,1.65);
  const flash=m.flash>0;m.flash=Math.max(0,m.flash-dt*3);for(const e of m.mats){e.mat.color.copy(e.base);if(flash)e.mat.color.lerp(new THREE.Color(1,.35,.7),.65);}
}
function updateAetherQueenAI(m,dt){
  if(!m||m.hp<=0)return;const ratio=m.hp/MOBS.aether_queen.hp,phase=ratio>.66?1:ratio>.33?2:3;
  if(phase!==m.bossPhase){m.bossPhase=phase;showMsg(phase===2?'Королева призывает эфирных духов!':'Острова отвечают на зов Королевы!');sfx('glass',.9,.65);}
  updateBossBar(m);m.orbit+=dt*.7;const tx=4.5+Math.cos(m.orbit)*4,tz=4.5+Math.sin(m.orbit)*4,ty=99+Math.sin(m.orbit*1.6)*2;
  m.x+=(tx-m.x)*Math.min(1,dt*1.5);m.z+=(tz-m.z)*Math.min(1,dt*1.5);m.y+=(ty-m.y)*Math.min(1,dt*1.2);m.yaw=Math.atan2(P.x-m.x,P.z-m.z);
  m.bossAtk-=dt;m.summonT-=dt;if(phase>=2&&m.summonT<=0){const cnt=mobs.filter(o=>o.type==='aether_wisp').length;if(cnt<3){for(let i=0;i<2&&cnt+i<3;i++){const a=Math.random()*Math.PI*2,w=spawnMob('aether_wisp',m.x+Math.cos(a)*3,m.y+1,m.z+Math.sin(a)*3);if(w){w.angry=60;w.shoot=1.5;}}}m.summonT=phase===3?5:7;}
  if(m.bossAtk<=0){if(phase===1){shootAetherBolt(m);m.bossAtk=1.6;}else if(phase===2){shootAetherBolt(m);if(Math.random()<.5)shootAetherBolt(m);m.bossAtk=1.3;}else{for(let i=-1;i<=1;i++){const dx=P.x-m.x,dz=P.z-m.z,a=Math.atan2(dx,dz)+i*.32,l=Math.hypot(dx,dz)||1;const mesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.25,1),new THREE.MeshBasicMaterial({color:0xffdf9b}));scene.add(mesh);arrows.push({m:mesh,x:m.x,y:m.y+1,z:m.z,vx:Math.sin(a)*12,vy:(P.y-m.y)*.4,vz:Math.cos(a)*12,age:0,stuck:0,own:false,fireball:false,crystalBolt:true,dmg:diffDmg(7)});}bossZones.push({x:P.x,y:P.y,z:P.z,r:4.5,t:1.0,dmg:diffDmg(7),label:'Эфира'});P.vy=Math.max(P.vy,3.5);m.bossAtk=2.2;}}
  m.anim+=dt*4;for(let i=0;i<m.arms.length;i++)m.arms[i].rotation.z=Math.sin(m.anim+(i?Math.PI:0))*.32;
  m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw+Math.PI;m.g.scale.setScalar(1.25+Math.sin(m.anim*1.5)*.035);
  const flash=m.flash>0;m.flash=Math.max(0,m.flash-dt*3);for(const e of m.mats){e.mat.color.copy(e.base);if(flash)e.mat.color.lerp(new THREE.Color(1,1,.7),.65);}
}
function bossMeleeHit(m,mult){
  const dist=Math.hypot(P.x-m.x,P.z-m.z);
  if(dist<2.4&&Math.abs(P.y-m.y)<2.5){
    hurtPlayer(diffDmg(Math.round((MOBS.nether_warden.dmg||8)*(mult||1))),m.x,m.z,'Повержен Стражем Нижнего мира');
    spawnParts(P.x-.5,P.y+1,P.z-.5,-2,6);
    sfx('stone',.9,.6);
  }
}
function bossFireVolley(m,n){
  for(let i=0;i<n;i++){
    const ang=m.yaw+(i-(n-1)/2)*.28,sp=10+i*.4;
    const dx=-Math.sin(ang),dz=-Math.cos(ang);
    const me=new THREE.Mesh(new THREE.SphereGeometry(.32,8,8),new THREE.MeshBasicMaterial({color:0xff5520}));
    scene.add(me);
    arrows.push({m:me,x:m.x+dx*.8,y:m.y+1.8,z:m.z+dz*.8,vx:dx*sp,vy:.4+Math.random()*.6,vz:dz*sp,age:0,stuck:0,own:false,fireball:true,dmg:diffDmg(7)});
  }
  sfx('glass',.7,.5);
}
function bossSummonAdds(m){
  let n=0;
  for(const mm of mobs)if(mm.type==='piglin'||mm.type==='ghast')n++;
  if(n>=4)return;
  for(let i=0;i<2;i++){
    const a=Math.random()*6.28,r=3+Math.random()*3;
    const sx=m.x+Math.cos(a)*r,sz=m.z+Math.sin(a)*r;
    const type=Math.random()<.55?'piglin':'ghast';
    const add=spawnMob(type,sx,m.y+.2,sz);
    if(add){add.angry=20;add.hp=Math.min(add.hp,type==='ghast'?8:12);}
  }
  showMsg('Страж призывает слуг!');
  sfx('pop',.8,.7);
}
function bossGroundSlam(m){
  // зона урона вокруг босса
  bossZones.push({x:m.x,y:m.y,z:m.z,r:4.2,t:.85,dmg:diffDmg(10)});
  for(let i=0;i<12;i++){
    const a=i/12*Math.PI*2;
    spawnParts(m.x+Math.cos(a)*2-.5,m.y+.2,m.z+Math.sin(a)*2-.5,-2,2);
  }
  sfx('stone',1,.4);
  // лёгкий толчок игрока
  const dist=Math.hypot(P.x-m.x,P.z-m.z);
  if(dist<5){const l=dist||1;P.vx+=(P.x-m.x)/l*8;P.vz+=(P.z-m.z)/l*8;if(P.ground)P.vy=5;}
}
function updateBossZones(dt){
  for(let i=bossZones.length-1;i>=0;i--){
    const z=bossZones[i];z.t-=dt;
    if(z.t<=0){bossZones.splice(i,1);continue;}
    if(survival()&&!P.dead&&Math.hypot(P.x-z.x,P.z-z.z)<z.r&&Math.abs(P.y-z.y)<2.5){
      if(P.invuln<=0)hurtPlayer(z.dmg,z.x,z.z,'Поражён атакой '+(z.label||'Стража'));
    }
  }
}
function updateBossAI(m,dt){
  if(!m||m.hp<=0)return;
  const max=MOBS.nether_warden.hp;
  const ratio=m.hp/max;
  const phase=ratio>.66?1:ratio>.33?2:3;
  if(phase!==m.bossPhase){
    m.bossPhase=phase;
    showMsg(phase===2?'Страж впадает в ярость!':'Страж использует последнюю силу!');
    sfx('glass',1,.3);
    if(phase===3)bossSummonAdds(m);
  }
  updateBossBar(m);
  const dx=P.x-m.x,dz=P.z-m.z,dist=Math.hypot(dx,dz)||.001;
  // поворот к игроку
  const face=Math.atan2(dx,dz);
  let da=face-m.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));
  m.yaw+=da*Math.min(1,dt*6);
  // телеграф опасной атаки
  if(m.bossTele>0){
    m.bossTele-=dt;
    m.flash=.35;
    if(m.bossTele<=0){
      if(m.bossTeleKind===1)bossGroundSlam(m);
      else if(m.bossTeleKind===2)bossFireVolley(m,phase>=3?5:3);
      else if(m.bossTeleKind===3){bossSummonAdds(m);bossFireVolley(m,2);}
      m.bossAtk=phase===1?1.6:phase===2?1.2:.9;
    }
    // во время телеграфа медленнее
    const k=Math.min(1,dt*4);
    m.vx+=(0-m.vx)*k;m.vz+=(0-m.vz)*k;
  }else{
    m.bossAtk-=dt;
    const spd=MOBS.nether_warden.spd*(phase===3?1.25:phase===2?1.1:1);
    let sp=dist>2.2?spd:0;
    if(dist<10){
      const k=Math.min(1,dt*(m.ground?10:3));
      m.vx+=(-Math.sin(m.yaw)*sp-m.vx)*k;
      m.vz+=(-Math.cos(m.yaw)*sp-m.vz)*k;
    }
    // выбор атаки
    if(m.bossAtk<=0&&dist<28){
      m.bossAtk=2;
      const r=Math.random();
      if(phase===1){
        if(r<.55&&dist<3.5){bossMeleeHit(m,1);m.bossAtk=1.1;sfxMob('zombie',1);}
        else if(r<.8){m.bossTele=.55;m.bossTeleKind=1;showMsg('!');}
        else{m.bossTele=.4;m.bossTeleKind=2;}
      }else if(phase===2){
        if(r<.35&&dist<3.2){bossMeleeHit(m,1.25);m.bossAtk=1;}
        else if(r<.7){m.bossTele=.45;m.bossTeleKind=2;}
        else{m.bossTele=.6;m.bossTeleKind=1;}
      }else{
        if(r<.25&&dist<3.5){bossMeleeHit(m,1.5);m.bossAtk=.85;}
        else if(r<.5){m.bossTele=.5;m.bossTeleKind=2;}
        else if(r<.75){m.bossTele=.7;m.bossTeleKind=1;}
        else{m.bossTele=.8;m.bossTeleKind=3;}
      }
    }
    // ближний удар при касании
    if(dist<1.6&&m.cd<=0){
      m.cd=.9;bossMeleeHit(m,phase===3?1.4:1);
    }
  }
  m.cd=Math.max(0,m.cd-dt);
  m.vy=Math.max(m.vy-28*dt,-40);
  moveBody(m,dt,m.hw,m.h);
  if((m.hitX||m.hitZ)&&m.ground)m.vy=6.5;
  m.anim+=dt*(Math.hypot(m.vx,m.vz)*2.5+.4);
  for(const l of m.legs)l.rotation.x=Math.sin(m.anim+l.userData.ph*Math.PI)*Math.min(.7,Math.hypot(m.vx,m.vz)*.5);
  for(const a of m.arms)a.rotation.x=(a.userData.rot||0)+Math.sin(m.anim*.8)*.15-(m.bossTele>0?.4:0);
  m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw+Math.PI;
  // пульс в фазе 3
  if(phase===3)m.g.scale.setScalar(1+Math.sin(performance.now()*.01)*.04);
  else m.g.scale.setScalar(1);
  if(m.shadow)updateEntityShadow(m.shadow,m.x,m.y,m.z,dt,false);
  // окраска
  const fl=m.flash>0?1:0;m.flash=Math.max(0,m.flash-dt*3);
  for(const e of m.mats){
    e.mat.color.copy(e.base).multiplyScalar(.55+phase*.12);
    if(fl)e.mat.color.lerp(new THREE.Color(1,.2,.15),.6);
  }
}
function updateBossSystem(dt){
  updateBossZones(dt);
  // AI боссов всех измерений.
  for(const m of mobs){
    if(m.type==='nether_warden')updateBossAI(m,dt);
    else if(m.type==='end_dragon')updateEndDragonAI(m,dt);
    else if(m.type==='aether_queen')updateAetherQueenAI(m,dt);
  }
  if(!world||!world._bossSites||P.dead)return;
  // Дракон должен быть доступен и в творческом режиме: игрок может прийти
  // на центральный остров и начать бой без переключения режима игры.
  if(dimension==='end'){if(mobs.some(m=>m.type==='end_dragon'))return;for(const site of world._bossSites){if(bossDefeated[site.key])continue;if(Math.hypot(P.x-site.x,P.z-site.z)<32&&Math.abs(P.y-65)<40){spawnEndDragon(site);break;}}return;}
  if(!survival())return;
  if(dimension==='aether'){if(mobs.some(m=>m.type==='aether_queen'))return;for(const site of world._bossSites){if(bossDefeated[site.key])continue;if(Math.hypot(P.x-site.x,P.z-site.z)<16&&Math.abs(P.y-site.y)<18){spawnAetherQueen(site);break;}}return;}
  if(dimension!=='nether')return;
  if(mobs.some(m=>m.type==='nether_warden'))return;
  for(const site of world._bossSites){
    if(bossDefeated[site.key])continue;
    const dist=Math.hypot(P.x-site.x,P.z-site.z);
    if(dist<18&&Math.abs(P.y-site.y)<10){
      spawnNetherWarden(site);
      break;
    }
  }
}
function explode(x,y,z,r){
  const R=Math.ceil(r);
  for(let dz=-R;dz<=R;dz++)for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){
    const dd=Math.sqrt(dx*dx+dy*dy+dz*dz);if(dd>r*(.75+Math.random()*.35))continue;
    const bx=Math.floor(x)+dx,by=Math.floor(y)+dy,bz=Math.floor(z)+dz,b=world.get(bx,by,bz);
    if(b===ID.AIR||!defs[b]||defs[b].hard<0||LIQ[b])continue; // bugfix: defs[b] guard
    if(b===ID.TNT){primeTnt(bx,by,bz,.3+Math.random()*.6);continue;}
    if(b===ID.CHEST)dropChest(bx,by,bz);
    if(b===ID.FURNACE||b===ID.FURNACE_ON)dropFurnace(bx,by,bz);
    if(survival()&&Math.random()<.25)for(const dr of getDrops(b,{id:IT.PICK+3,n:1,d:0}))spawnItem(bx+.5,by+.5,bz+.5,dr[0],dr[1],(Math.random()-.5)*3,(Math.random()-.5)*3,.6);
    world.setBlock(bx,by,bz,ID.AIR);
    if(Math.random()<.12)spawnParts(bx,by,bz,b,3);
  }
  const pd=Math.hypot(P.x-x,P.y+.9-y,P.z-z);
  sfxBoom(Math.max(.15,1-pd/40));
  if(pd<r*2)hurtPlayer(Math.round((1-pd/(r*2))*16)+1,x,z,'Взорван крипером');
  for(const m of mobs.slice()){const md=Math.hypot(m.x-x,m.y-y,m.z-z);if(md<r*2&&m.type!=='creeper')damageMob(m,Math.round((1-md/(r*2))*14)+1,x,z);}
  for(const v of villagers.slice()){const vd=Math.hypot(v.x-x,v.y-y,v.z-z);if(vd<r*2)damageVillager(v,Math.round((1-vd/(r*2))*14)+1,x,z);}
}
function shootArrow(m,target){
  const sx=m.x,sy=m.y+1.5,sz=m.z,tx=target?target.x:P.x,ty=target?target.y+1.2:P.y+1.2,tz=target?target.z:P.z,dx=tx-sx,dy=ty-sy,dz=tz-sz,d=Math.hypot(dx,dy,dz)||1,sp=20;
  const me=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.7),new THREE.MeshBasicMaterial({color:0x6a4a28}));
  scene.add(me);
  arrows.push({m:me,x:sx,y:sy,z:sz,vx:dx/d*sp,vy:dy/d*sp+d*.12,vz:dz/d*sp,age:0,stuck:0,poison:m.type==='bog_witch',crystal:m.type==='crystal_guard',dmg:m.type==='crystal_guard'?5:3});
  sfxTwang();
}
function shootFireball(m,target){const sx=m.x,sy=m.y+1.1,sz=m.z,tx=target?target.x:P.x,ty=target?target.y+1.0:P.y+1.0,tz=target?target.z:P.z,dx=tx-sx,dy=ty-sy,dz=tz-sz,d=Math.hypot(dx,dy,dz)||1,sp=11;const me=new THREE.Mesh(new THREE.SphereGeometry(.28,8,8),new THREE.MeshBasicMaterial({color:0xff7b24}));scene.add(me);arrows.push({m:me,x:sx,y:sy,z:sz,vx:dx/d*sp,vy:dy/d*sp,vz:dz/d*sp,age:0,stuck:0,own:false,fireball:true,dmg:6});}
function disposeArrowMesh(a){
  // bugfix: освобождать geometry/material стрел и файрболов
  if(!a||!a.m)return;scene.remove(a.m);
  if(a.m.geometry)a.m.geometry.dispose();
  if(a.m.material&&a.m.material!==solidMat&&a.m.material!==waterMat){if(Array.isArray(a.m.material))a.m.material.forEach(m=>m.dispose());else a.m.material.dispose();}
}
function applyPlayerArrowMobHit(a,m){
  if(!a.hitMobs)a.hitMobs=new Set();
  if(a.hitMobs.has(m))return false;
  damageMob(m,a.dmg,a.x-a.vx,a.z-a.vz);
  if(a.flame&&m.hp>0&&!(MOBS[m.type]&&MOBS[m.type].fireImmune)){m.fireT=Math.max(m.fireT||0,4);m.fireTick=Math.min(m.fireTick||1,.1);}
  a.hitMobs.add(m);
  if((a.pierceRemaining||0)>0){a.pierceRemaining--;return false;}
  return true;
}
function updateArrows(dt){
  for(let i=arrows.length-1;i>=0;i--){
    const a=arrows[i];a.age+=dt;
    if(a.enderPearl){
      a.vy-=16*dt;let hit=false;const steps=Math.max(1,Math.ceil(Math.hypot(a.vx,a.vy,a.vz)*dt/.1));
      for(let si=0;si<steps;si++){
        const h=dt/steps;a.x+=a.vx*h;a.y+=a.vy*h;a.z+=a.vz*h;const b=world.get(Math.floor(a.x),Math.floor(a.y),Math.floor(a.z));
        if((SOLID[b]&&!LIQ[b])||b===ID.WATER||b===ID.LAVA){hit=true;break;}
      }
      a.m.position.set(a.x,a.y,a.z);
      if(hit||a.age>8||a.y<-4){landEnderPearl(a);disposeArrowMesh(a);arrows.splice(i,1);continue;}
      continue;
    }
    if(a.stuck>0){a.stuck-=dt;if(a.stuck<=0||a.age>20){disposeArrowMesh(a);arrows.splice(i,1);}continue;}
    if(!a.fireball)a.vy-=9*dt;else a.vy+=0;
    // Шагаем мелкими отрезками, чтобы стрела не пролетала сквозь тонкий пост забора.
    let hitSolid=false;
    {const stp=Math.max(1,Math.ceil(Math.hypot(a.vx,a.vy,a.vz)*dt/.12));for(let si=0;si<stp;si++){a.x+=a.vx*dt/stp;a.y+=a.vy*dt/stp;a.z+=a.vz*dt/stp;if(solidAtPoint(a.x,a.y,a.z)){hitSolid=true;break;}}}
    a.m.position.set(a.x,a.y,a.z);a.m.lookAt(a.x+a.vx,a.y+a.vy,a.z+a.vz);
    if(hitSolid){if(a.fireball){explode(a.x,a.y,a.z,2.2);disposeArrowMesh(a);arrows.splice(i,1);continue;}a.stuck=3;sfx('wood',.4,1.6);continue;}
    if(!a.own){
      let hitVillager=false;for(const v of villagers.slice()){if(Math.abs(a.x-v.x)<.48&&Math.abs(a.z-v.z)<.48&&a.y>v.y&&a.y<v.y+1.95){damageVillager(v,a.dmg||3,a.x-a.vx,a.z-a.vz);hitVillager=true;break;}}
      if(hitVillager){disposeArrowMesh(a);arrows.splice(i,1);continue;}
    }
    if(a.own){
      let stopArrow=false;
      if(!a.hitMobs)a.hitMobs=new Set();
      for(const m of mobs.slice()){
        if(a.hitMobs.has(m))continue;
        if(Math.abs(a.x-m.x)<m.hw+.15&&Math.abs(a.z-m.z)<m.hw+.15&&a.y>m.y-.1&&a.y<m.y+m.h+.1){
          stopArrow=applyPlayerArrowMobHit(a,m);break;
        }
      }
      if(stopArrow){disposeArrowMesh(a);arrows.splice(i,1);continue;}
    }
    if(!a.own&&survival()&&!P.dead&&Math.abs(a.x-P.x)<.55&&Math.abs(a.z-P.z)<.55&&a.y>P.y&&a.y<P.y+1.85){
      if(a.fireball)explode(a.x,a.y,a.z,2.2);
      hurtPlayer(a.dmg||3,a.x-a.vx,a.z-a.vz,a.fireball?'Сожжён огненным шаром':a.crystal?'Поражён кристаллическим снарядом':a.poison?'Отравлен ведьмой':'Застрелен скелетом');
      if(a.poison)P.effects.poison=Math.max(P.effects.poison||0,7);
      if(a.crystal)P.effects.slow=Math.max(P.effects.slow||0,3.5);
      disposeArrowMesh(a);arrows.splice(i,1);continue;
    }
    if(a.age>6||a.y<-5){disposeArrowMesh(a);arrows.splice(i,1);}
  }
}
/* ---------- спавн ---------- */
let mobSpawnT=2;
function nearTorch(x,y,z){
  const c=world.chunks.get(K(Math.floor(x)>>4,Math.floor(z)>>4));if(!c)return false;
  for(const l of c.lights)if(Math.abs(l[0]-x)<8&&Math.abs(l[1]-y)<6&&Math.abs(l[2]-z)<8)return true;
  return false;
}
function trySpawnMob(dayF){
  // v5: улучшенная логика спавна — лимиты, биомы, глубина, свет
  let hostile=0,passive=0,bats=0,slimes=0,ghasts=0,piglins=0;
  for(const m of mobs){
    const d=MOBS[m.type];
    if(m.type==='bat')bats++;
    else if(m.type==='slime'||m.type==='slime_small'||m.type==='magma_cube')slimes++;
    else if(m.type==='ghast')ghasts++;
    else if(m.type==='piglin')piglins++;
    // bugfix: slime_small не занимает слот лимита hostile
    if(m.type==='slime_small')continue;
    if(d.hostile)hostile++;else passive++;
  }
  const a=Math.random()*6.28,r=18+Math.random()*28,x=Math.floor(P.x+Math.cos(a)*r),z=Math.floor(P.z+Math.sin(a)*r);
  const c=world.chunks.get(K(x>>4,z>>4));if(!c)return;
  const top=c.top[(x&15)+(z&15)*16];if(top<2)return;
  const col=world.column(x,z);

  if(dimension==='aether'){
    if(mobs.length>=16)return;
    if(Math.random()<.42&&hostile<8){const y=Math.max(82,Math.min(H-8,col.h+5+Math.random()*12));if(world.get(x,y,z)===ID.AIR)spawnMob('aether_wisp',x+.5,y,z+.5);}
    return;
  }
  if(dimension==='end'){
    if(mobs.length>=18)return;
    // Эндермены — основной обычный обитатель внешних островов; иногда встречаются у границы центрального острова.
    if((col.biome===BIOME.END_OUTER&&Math.random()<.48||col.biome===BIOME.END_CENTER&&Math.random()<.2)&&hostile<10){
      const y=col.h+1;
      if(world.get(x,y,z)===ID.AIR&&world.get(x,y+1,z)===ID.AIR&&world.get(x,y+2,z)===ID.AIR)spawnMob('enderman',x+.5,y,z+.5);
    }
    return;
  }
  if(dimension==='nether'){
    if(mobs.length>=22)return;
    const bi=col.biome,surface=col.h+1;
    const space=(yy)=>world.get(x,yy,z)===ID.AIR&&world.get(x,yy+1,z)===ID.AIR;
    // биомные веса: piglin в crimson/wastes, скелеты в soul sand, гасты над лавой, слизни у кварца
    const roll=Math.random();
    if((bi===14||bi===13||bi===BIOME.CRIMSON_GROVE||bi===BIOME.WARPED_GROVE)&&roll<.5&&piglins<10&&space(surface)){
      spawnMob('piglin',x+.5,surface+.01,z+.5);
    }else if((bi===16||bi===BIOME.SOUL_BONEYARD)&&roll<.62&&mobs.filter(m=>m.type==='skeleton'||m.type==='wither_skeleton').length<8&&space(surface)){
      spawnMob(Math.random()<.4?'wither_skeleton':'skeleton',x+.5,surface+.01,z+.5);
    }else if((bi===17||bi===BIOME.BASALT_SPIRES)&&roll<.35&&slimes<8&&space(surface)){
      spawnMob('slime',x+.5,surface+.01,z+.5);
    }else if((bi===BIOME.MAGMA_FIELDS||bi===BIOME.BASALT_SPIRES)&&roll<.58&&slimes<7&&space(surface)){
      spawnMob('magma_cube',x+.5,surface+.01,z+.5);
    }else if(roll<.55&&ghasts<6){
      const yy=68+Math.floor(Math.random()*28);
      if(world.get(x,yy,z)===ID.AIR&&world.get(x,yy+2,z)===ID.AIR)spawnMob('ghast',x+.5,yy,z+.5);
    }else if(roll<.7&&slimes<6){
      // слизни у лавовых озёр / низа
      const yy=Math.max(surface-8,40)+Math.floor(Math.random()*6);
      if(space(yy)&&!exposedSky(x,yy,z))spawnMob('slime',x+.5,yy+.01,z+.5);
    }
    return;
  }

  // --- Overworld ---
  // v5 C: утопленники в океане/реке
  if(col.biome===BIOME.OCEAN||col.biome===BIOME.RIVER||col.biome===BIOME.MANGROVE){
    if(difficulty>0&&survival()&&hostile<diffHostileCap()&&Math.random()<(dayF<.4?.45:.12)){
      const y=Math.max(col.h+1,SEA-8+Math.floor(Math.random()*6));
      if(world.get(x,y,z)===ID.WATER||world.get(x,y,z)===ID.AIR){
        // v5.1: у глубоких руин/дна — «страж» (усиленный drowned)
        const type=(col.deepOcean&&Math.random()<.35)?'guardian':'drowned';
        spawnMob(type,x+.5,y+.01,z+.5);
      }
    }
    return;
  }

  const night=dayF<.3||WX.sky>.7;
  const surfaceOk=top>SEA&&top<H-4;
  // v5 C: лимиты и шансы зависят от difficulty
  const hCap=diffHostileCap();
  const wantHostile=survival()&&difficulty>0&&hostile<hCap&&(night?Math.random()<(0.55+difficulty*0.12):Math.random()<(0.08+difficulty*0.05));

  if(wantHostile){
    let y=-1,cave=false;
    if(night&&surfaceOk&&Math.random()<(nearTorch(x,top+1,z)?.15:.55)){
      y=top+1;
    }else{
      for(let k=0;k<12&&y<0;k++){
        const yy=3+Math.floor(Math.random()*Math.max(1,top-5));
        if(world.get(x,yy,z)===ID.AIR&&world.get(x,yy+1,z)===ID.AIR&&SOLID[world.get(x,yy-1,z)]&&yy<top-2){
          y=yy;cave=true;
        }
      }
    }
    if(y<0)return;
    const below=world.get(x,y-1,z);
    if(!SOLID[below]||LIQ[world.get(x,y,z)]||world.get(x,y+1,z)!==ID.AIR)return;
    if(nearTorch(x,y,z))return;
    if(!cave&&y>=top&&dayF>.35&&WX.sky<.55)return;

    let type;
    if(cave&&y<28&&Math.random()<.28&&slimes<8)type='slime';
    else if(cave&&y<top-6&&Math.random()<.12&&slimes<8)type='slime';
    else{
      const w=Math.random()*100;
      // биомные веса
      if(col.biome===BIOME.DESERT||col.biome===BIOME.BADLANDS)type=w<50?'zombie':w<75?'skeleton':'spider';
      else if(col.biome===BIOME.TAIGA||col.biome===BIOME.TUNDRA)type=w<35?'zombie':w<70?'skeleton':w<88?'spider':'creeper';
      else if(col.biome===BIOME.JUNGLE)type=w<30?'zombie':w<55?'skeleton':w<85?'spider':'creeper';
      else type=w<38?'zombie':w<62?'skeleton':w<82?'creeper':'spider';
    }
    spawnMob(type,x+.5,y+.01,z+.5);
    return;
  }

  // летучие мыши — только тёмные полости
  if(bats<8&&Math.random()<.4){
    let y=-1;
    for(let k=0;k<10&&y<0;k++){
      const yy=5+Math.floor(Math.random()*Math.max(1,top-10));
      if(world.get(x,yy,z)===ID.AIR&&world.get(x,yy+1,z)===ID.AIR&&!exposedSky(x,yy,z)&&yy<top-3)y=yy;
    }
    if(y>0){spawnMob('bat',x+.5,y+.25,z+.5);return;}
  }

  // пассивные — день, трава, лимиты по биому
  if(dayF>.45&&passive<12&&surfaceOk){
    const ground=c.d[(x&15)+(z&15)*16+top*256];
    if(col.biome===BIOME.MUSHROOM){
      if(ground!==ID.MYCELIUM&&ground!==ID.GRASS)return;
      if(mobs.filter(m=>m.type==='mooshroom').length<8){
        spawnMob('mooshroom',x+.5,top+1.01,z+.5);
      }
      return;
    }
    if(ground!==ID.GRASS&&ground!==ID.SNOW)return;
    if(col.biome===BIOME.DESERT||col.biome===BIOME.BADLANDS||col.biome===BIOME.OCEAN)return;
    let type,n=1+Math.floor(Math.random()*3);
    const t=Math.random();
    if(col.biome===BIOME.PLAINS&&t<.18&&mobs.filter(m=>m.type==='horse').length<5){type='horse';n=1;}
    else if(col.biome===BIOME.TAIGA||col.biome===BIOME.TUNDRA)type=t<.45?'sheep':t<.75?'cow':'chicken';
    else if(col.biome===BIOME.JUNGLE)type=t<.4?'chicken':t<.7?'pig':'cow';
    else if(col.biome===BIOME.MOUNTAIN)type=t<.5?'sheep':t<.8?'cow':'pig';
    else if(col.biome===BIOME.CHERRY)type=t<.4?'pig':t<.7?'chicken':'sheep';
    else if(col.biome===BIOME.SAVANNA)type=t<.35?'cow':t<.65?'sheep':t<.85?'horse':'chicken';
    else if(col.biome===BIOME.MANGROVE)type=t<.5?'chicken':t<.8?'pig':'cow';
    else if(col.biome===BIOME.ICE_SPIKES)type=t<.6?'sheep':'cow';
    else if((col.biome===BIOME.TAIGA||col.biome===BIOME.FOREST)&&t<.22&&mobs.filter(m=>m.type==='wolf').length<6){type='wolf';n=1+Math.floor(Math.random()*2);}
    else if((col.biome===BIOME.PLAINS||col.biome===BIOME.CHERRY)&&t<.12&&mobs.filter(m=>m.type==='cat').length<4){type='cat';n=1;}
    else type=t<.28?'pig':t<.52?'cow':t<.78?'sheep':'chicken';
    for(let i=0;i<n;i++){
      const px=x+Math.floor(Math.random()*3)-1,pz=z+Math.floor(Math.random()*3)-1;
      const c2=world.chunks.get(K(px>>4,pz>>4));if(!c2)continue;
      const t2=c2.top[(px&15)+(pz&15)*16];
      if(t2>SEA)spawnMob(type,px+.5,t2+1.01,pz+.5);
    }
  }
}
/* ---------- обновление ---------- */
const deadVillagerKeys=new Set(),villagerFlashColor=new THREE.Color(1,.25,.25);
function removeVillager(v,dead=false){
  if(!v)return;if(dead)deadVillagerKeys.add(v.key);
  scene.remove(v.g);v.g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material.dispose();}});
  const i=villagers.indexOf(v);if(i>=0)villagers.splice(i,1);
}
function damageVillager(v,dmg,fx,fz){
  if(!v||v.hp<=0)return;v.hp-=dmg;v.flash=.28;v.panic=8;v.goalT=0;
  const dx=v.x-fx,dz=v.z-fz,l=Math.hypot(dx,dz)||1;v.vx+=dx/l*4.5;v.vz+=dz/l*4.5;if(v.ground)v.vy=3.5;
  sfx('wood',.65,1.25);
  if(v.hp<=0){
    const drops=[[IT.BREAD,1+Math.floor(Math.random()*2)]];
    if(Math.random()<.25)drops.push([IT.EMERALD,1]);
    if(survival())for(const q of drops)spawnItem(v.x,v.y+.5,v.z,q[0],q[1],(Math.random()-.5)*1.5,(Math.random()-.5)*1.5,.35);
    showMsg('Житель погиб');removeVillager(v,true);
  }
}
function clearVillagers(){while(villagers.length)removeVillager(villagers[villagers.length-1]);}
function spawnVillager(key,x,y,z,job){
  const g=new THREE.Group(),legs=[],arms=[],mats=[];const mat=c=>{const m=new THREE.MeshBasicMaterial({color:c});mats.push({m,base:new THREE.Color(c)});return m;};
  const add=(w,h,d,px,py,pz,c,parent=g)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(px,py,pz);parent.add(m);return m;};
  add(.58,.78,.34,0,1.03,0,0x77543b);const head=new THREE.Group();head.position.set(0,1.43,.02);g.add(head);
  add(.5,.52,.48,0,.25,0,0xc99b72,head);add(.2,.18,.17,0,.09,.29,0x8f6147,head);add(.07,.08,.03,-.12,.34,.24,0x26201c,head);add(.07,.08,.03,.12,.34,.24,0x26201c,head);add(.07,.27,.07,-.22,.55,0,0x77543b,head);add(.07,.27,.07,.22,.55,0,0x77543b,head);
  const limb=(w,h,d,x,y,z,c,out)=>{const pivot=new THREE.Group();pivot.position.set(x,y,z);add(w,h,d,0,-h/2,0,c,pivot);g.add(pivot);out.push(pivot);};
  limb(.2,.72,.2,-.14,.72,0,0x514a75,legs);limb(.2,.72,.2,.14,.72,0,0x514a75,legs);
  limb(.18,.7,.18,-.39,1.36,0,0x77543b,arms);limb(.18,.7,.18,.39,1.36,0,0x77543b,arms);
  g.position.set(x,y,z);scene.add(g);
  const v={key,x,y,z,g,legs,arms,head,mats,hp:20,maxHp:20,vx:0,vy:0,vz:0,yaw:Math.random()*6.28,phase:Math.random()*6.28,anim:0,ground:false,hw:.3,h:1.95,spd:1.45,goalX:x,goalZ:z,goalT:1+Math.random()*3,homeX:x,homeZ:z,panic:0,flash:0,workT:Math.random()*4,job:job|| (Math.random()<.5?'farmer':'wandering')};
  villagers.push(v);return v;
}
function syncVillagers(){
  if(dimension!=='overworld'){clearVillagers();return;}
  const rx=Math.floor(P.x/VC),rz=Math.floor(P.z/VC),keep=new Set();
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
    const plan=world.villagePlan(rx+dx,rz+dz);if(!plan)continue;
    for(const b of plan.builds){if(b.resident===false||b.t==='farm')continue;const key=(rx+dx)+','+(rz+dz)+':'+b.i;keep.add(key);if(deadVillagerKeys.has(key)||villagers.some(v=>v.key===key))continue;
      const facing=FD[b.d]||FD[0],inside=(b.half||2)-.8,x=b.x+.5+facing[0]*inside,z=b.z+.5+facing[1]*inside,col=world.column(Math.floor(x),Math.floor(z)),y=col.h+1.01;
      if(Math.hypot(x-P.x,z-P.z)<105&&world.loaded(Math.floor(x),Math.floor(z))&&y<H-3&&villagers.length<12){
        const role={smithy:'blacksmith',hall:'mayor',market:'merchant',library:'librarian',watchtower:'guard',chapel:'alchemist',house:'farmer'}[b.t]||'farmer';
        spawnVillager(key,x,y,z,role);
      }
    }
  }
  for(let i=villagers.length-1;i>=0;i--){const v=villagers[i];if(!keep.has(v.key)||Math.hypot(v.x-P.x,v.z-P.z)>140)removeVillager(v);}
}
function villagerGround(x,z,fromY){
  const ix=Math.floor(x),iz=Math.floor(z);if(!world.loaded(ix,iz))return null;
  const col=world.column(ix,iz),fy=col.h+1.01;if(fy<2||fy>=H-2||Math.abs(fy-fromY)>3)return null;
  const floor=world.get(ix,Math.floor(fy-.05),iz);
  if(!SOLID[floor]||LIQ[world.get(ix,Math.floor(fy),iz)]||LIQ[world.get(ix,Math.floor(fy+1),iz)])return null;
  if(collides(x,fy,z,.3,1.95))return null;return fy;
}
function chooseVillagerGoal(v,dayF,flee){
  if(flee){v.panic=Math.max(v.panic,3.2);v.goalT=1.5+Math.random()*1.2;
    const threat=villagers.length?mobs.filter(m=>MOBS[m.type].hostile).sort((a,b)=>Math.hypot(v.x-a.x,v.z-a.z)-Math.hypot(v.x-b.x,v.z-b.z))[0]:null;
    if(threat){const a=Math.atan2(v.z-threat.z,v.x-threat.x);for(let r=5;r<=10;r+=2){const gx=v.x+Math.cos(a)*r,gz=v.z+Math.sin(a)*r,gy=villagerGround(gx,gz,v.y);if(gy!==null){v.goalX=gx;v.goalZ=gz;v.goalT=2;return;}}}
  }
  if(dayF<.22){v.goalX=v.homeX;v.goalZ=v.homeZ;v.goalT=4+Math.random()*2;return;}
  if(v.job==='guard'){
    const a=Math.random()*Math.PI*2,r=4+Math.random()*3,gx=v.homeX+Math.cos(a)*r,gz=v.homeZ+Math.sin(a)*r,gy=villagerGround(gx,gz,v.y);
    if(gy!==null){v.goalX=gx;v.goalZ=gz;v.goalY=gy;v.goalT=2.5+Math.random()*2;return;}
  }
  const roleRadius=v.job==='farmer'?4:v.job==='blacksmith'||v.job==='alchemist'?3:v.job==='librarian'?2:7;
  for(let k=0;k<14;k++){
    const a=Math.random()*Math.PI*2,r=1+Math.random()*roleRadius,gx=v.homeX+Math.cos(a)*r,gz=v.homeZ+Math.sin(a)*r,gy=villagerGround(gx,gz,v.y);
    if(gy!==null){v.goalX=gx;v.goalZ=gz;v.goalY=gy;v.goalT=2.5+Math.random()*4;return;}
  }
  v.goalX=v.homeX;v.goalZ=v.homeZ;v.goalT=3;
}
function updateVillagers(dt,dayF){
  if(dimension!=='overworld')return;villageSyncT-=dt;if(villageSyncT<=0){villageSyncT=3;syncVillagers();}
  dayF=dayF==null?.5:dayF;
  for(const v of villagers.slice()){
    const threat=mobs.some(m=>MOBS[m.type].hostile&&Math.hypot(m.x-v.x,m.z-v.z)<10);
    v.phase+=dt*2;v.panic=Math.max(0,v.panic-dt);v.flash=Math.max(0,v.flash-dt);v.goalT-=dt;
    const dx=v.goalX-v.x,dz=v.goalZ-v.z,dist=Math.hypot(dx,dz);
    if(v.goalT<=0||dist<.8||threat&&v.panic<=0)chooseVillagerGoal(v,dayF,threat||v.panic>0);
    const gx=v.goalX-v.x,gz=v.goalZ-v.z,gd=Math.hypot(gx,gz);let speed=gd>.45?v.spd:0;
    if(threat||v.panic>0)speed*=1.7;
    let face=gd>.25?Math.atan2(-gx,-gz):v.yaw;
    if(Math.hypot(P.x-v.x,P.z-v.z)<4&&!threat){face=Math.atan2(v.x-P.x,v.z-P.z);if(gd<.65)speed=0;}
    let da=face-v.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));v.yaw+=da*Math.min(1,dt*5.5);
    const k=Math.min(1,dt*(v.ground?9:2));v.vx+=(-Math.sin(v.yaw)*speed-v.vx)*k;v.vz+=(-Math.cos(v.yaw)*speed-v.vz)*k;v.vy=Math.max(v.vy-28*dt,-40);
    moveBody(v,dt,v.hw,v.h);
    if((v.hitX||v.hitZ)&&v.ground&&speed>0){v.vy=6.5;v.goalT=Math.min(v.goalT,1.2);}
    if(Math.hypot(v.x-v.homeX,v.z-v.homeZ)>12){v.goalX=v.homeX;v.goalZ=v.homeZ;v.goalT=2;}
    v.anim+=dt*(Math.hypot(v.vx,v.vz)*3.5+.01);
    for(let i=0;i<v.legs.length;i++)v.legs[i].rotation.x=Math.sin(v.anim+i*Math.PI)*Math.min(.8,Math.hypot(v.vx,v.vz)*.55);
    for(let i=0;i<v.arms.length;i++)v.arms[i].rotation.x=-.12+Math.sin(v.anim+i*Math.PI+Math.PI)*Math.min(.45,Math.hypot(v.vx,v.vz)*.3);
    v.head.rotation.y=Math.sin(v.phase*.35)*.06;
    v.g.position.set(v.x,v.y,v.z);v.g.rotation.y=v.yaw+Math.PI;
    for(const entry of v.mats){entry.m.color.copy(entry.base);if(v.flash>0)entry.m.color.lerp(villagerFlashColor,.65);}
  }
}
function canAddItem(id,n){let left=n,mx=stackMax(id);if(mx>1)for(const s of inv)if(s&&s.id===id)left-=Math.max(0,mx-s.n);for(const s of inv)if(!s)left-=mx;return left<=0;}
function consumeItem(id,n){for(let i=0;i<inv.length&&n>0;i++){const s=inv[i];if(s&&s.id===id){const k=Math.min(n,s.n);s.n-=k;n-=k;if(s.n<=0)inv[i]=null;}}invDirty=true;return n===0;}
function tradeRows(title,rows){tradeTarget=title;state='trade';breaking=false;useEnd();for(const k in keys)keys[k]=false;if(document.pointerLockElement)document.exitPointerLock();show('trade',true);show('inv',false);renderTrade(rows);}
function renderTrade(rows){
  const list=$('tradeList');list.innerHTML='';
  rows.forEach(r=>{const row=document.createElement('div');row.className='tradeRow';const cost=document.createElement('div');cost.className='cost';cost.textContent=r.label;const btn=document.createElement('button');btn.className='btn sm go';btn.textContent=r.button||'Обменять';btn.disabled=!canAddItem(r.out,r.outN)||inv.reduce((a,s)=>a+(s&&s.id===r.cost?s.n:0),0)<r.costN;btn.addEventListener('click',()=>{if(state!=='trade')return;if(inv.reduce((a,s)=>a+(s&&s.id===r.cost?s.n:0),0)<r.costN||!canAddItem(r.out,r.outN))return;consumeItem(r.cost,r.costN);addItem(r.out,r.outN);renderTrade(rows);showMsg('Обмен выполнен');sfx('pop',.7,1.15);});row.appendChild(cost);row.appendChild(btn);list.appendChild(row);});
}
function openVillagerTrade(v){
  questProgress('explorer',1);
  const roles={farmer:'Фермер',blacksmith:'Кузнец',alchemist:'Алхимик',librarian:'Картограф-библиотекарь',guard:'Стражник',mayor:'Староста',merchant:'Торговец'};
  $('tradeTitle').textContent=roles[v.job]||'Житель деревни';$('tradeHint').textContent='Профессия влияет на товары. Обменивай ресурсы или сдавай задания.';
  const professionRows={
    farmer:[{label:'16 пшеницы → 1 изумруд',cost:IT.WHEAT,costN:16,out:IT.EMERALD,outN:1},{label:'1 изумруд → 3 хлеба',cost:IT.EMERALD,costN:1,out:IT.BREAD,outN:3},{label:'12 семян → 1 изумруд',cost:IT.SEEDS,costN:12,out:IT.EMERALD,outN:1}],
    blacksmith:[{label:'6 железа → железная кирка',cost:IT.IRON,costN:6,out:IT.PICK+1,outN:1},{label:'4 золота → золотой меч',cost:IT.GOLD,costN:4,out:IT.SWORD+2,outN:1},{label:'2 алмаза → 1 алмаз',cost:IT.EMERALD,costN:8,out:IT.DIAMOND,outN:1}],
    alchemist:[{label:'4 светящихся ягод → зелье лечения',cost:IT.GLOW_BERRIES,costN:4,out:IT.POTION_HEAL,outN:1},{label:'3 порошка → зелье скорости',cost:IT.POWDER,costN:3,out:IT.POTION_SPEED,outN:1},{label:'2 рубина → зелье силы',cost:IT.RUBY,costN:2,out:IT.POTION_STR,outN:1}],
    librarian:[{label:'5 бумаги (пшеница) → 1 изумруд',cost:IT.WHEAT,costN:10,out:IT.EMERALD,outN:1},{label:'3 изумруда → 1 карта исследователя',cost:IT.EMERALD,costN:3,out:IT.EXPLORER_MAP,outN:1},{label:'1 изумруд → 4 стрелы',cost:IT.EMERALD,costN:1,out:IT.ARROW,outN:4}],
    guard:[{label:'1 изумруд → 8 стрел',cost:IT.EMERALD,costN:1,out:IT.ARROW,outN:8},{label:'4 кости → 1 седло',cost:IT.BONE,costN:4,out:IT.SADDLE,outN:1}],
    mayor:[{label:'12 хлеба → 2 изумруда',cost:IT.BREAD,costN:12,out:IT.EMERALD,outN:2},{label:'5 изумрудов → 1 алмаз',cost:IT.EMERALD,costN:5,out:IT.DIAMOND,outN:1}],
    merchant:[{label:'3 изумруда → 1 золотое яблоко',cost:IT.EMERALD,costN:3,out:IT.GAPPLE,outN:1},{label:'2 изумруда → 1 рубин',cost:IT.EMERALD,costN:2,out:IT.RUBY,outN:1}]
  };
  const rows=professionRows[v.job]||professionRows.farmer;
  // кнопка сдачи активного деревенского задания
  const canTurn=questState.v_bread&&questState.v_bread.s==='active'&&hasItemCount(IT.BREAD)>=12
    ||questState.v_wool&&questState.v_wool.s==='active'
    ||questState.v_rare&&questState.v_rare.s==='active'&&hasItemCount(IT.EMERALD)>=3&&hasItemCount(IT.DIAMOND)>=1;
  tradeRows(v,rows);
  if(canTurn||(questState.v_bread&&questState.v_bread.s==='active')||(questState.v_wool&&questState.v_wool.s==='active')||(questState.v_rare&&questState.v_rare.s==='active')){
    const list=$('tradeList');
    const row=document.createElement('div');row.className='tradeRow';
    const cost=document.createElement('div');cost.className='cost';cost.textContent='Сдать предметы по активному заданию жителей';
    const btn=document.createElement('button');btn.className='btn sm go';btn.textContent='Сдать задание';
    btn.addEventListener('click',()=>{
      if(tryTurnInVillageQuest()){showMsg('Задание сдано');sfx('pop',.8,1.2);openVillagerTrade(v);}
      else showMsg('Не хватает предметов для сдачи');
    });
    row.appendChild(cost);row.appendChild(btn);list.appendChild(row);
  }
}
function openPiglinTrade(m){
  $('tradeTitle').textContent='Пиглин';$('tradeHint').textContent='Пиглин обменивает золотые слитки на случайную добычу';
  const row={label:'1 золотой слиток → случайный бартер',cost:IT.GOLD,costN:1,out:IT.GOLD_NUGGET,outN:1,button:'Предложить золото'};
  tradeRows(m,[row]);
  const oldBtn=$('tradeList').querySelector('button');if(oldBtn){const btn=oldBtn.cloneNode(true);oldBtn.replaceWith(btn);btn.disabled=inv.reduce((a,s)=>a+(s&&s.id===IT.GOLD?s.n:0),0)<1;btn.onclick=()=>{if(!consumeItem(IT.GOLD,1))return;const r=Math.random(),drop=r<.38?[IT.GOLD_NUGGET,5+Math.floor(Math.random()*9)]:r<.62?[IT.QUARTZ,2+Math.floor(Math.random()*5)]:r<.79?[IT.ENDER_PEARL,1+Math.floor(Math.random()*2)]:r<.91?[IT.BLAZE_ROD,1+Math.floor(Math.random()*2)]:r<.97?[IT.FIRE_CHARGE,2]:[IT.GHAST_TEAR,1];const left=addItem(drop[0],drop[1]);if(left)spawnItem(P.x,P.y+1,P.z,drop[0],left,0,0,1);showMsg('Пиглин выдал: '+items[drop[0]].name);sfx('pop',.9,.8);openPiglinTrade(m);};}
}
function closeTrade(){if(state!=='trade')return;show('trade',false);tradeTarget=null;state='play';lockPointer();}
function findEndermanLanding(m,cx,cz,approach){
  // Выбираем поверхность возле игрока, но не телепортируем моба в стену или жидкость.
  for(let i=0;i<10;i++){
    const a=Math.random()*Math.PI*2,r=approach?(4.5+Math.random()*3.5):(7+Math.random()*6);
    const x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;
    const pos=findArrivalSpot(world,x,z,P.y),bx=Math.floor(pos.x),by=Math.floor(pos.y),bz=Math.floor(pos.z);
    const dist=Math.hypot(pos.x-P.x,pos.z-P.z);
    if(dist<2.8||dist>19)continue;
    if(!world.loaded(bx,bz))continue;
    if(!SOLID[world.get(bx,by-1,bz)]||LIQ[world.get(bx,by-1,bz)]||LIQ[world.get(bx,by,bz)]||LIQ[world.get(bx,by+1,bz)])continue;
    if(collides(pos.x,pos.y,pos.z,m.hw,m.h))continue;
    return pos;
  }
  return null;
}
function teleportEnderman(m,approach){
  if(!m||m.type!=='enderman')return false;
  const old={x:m.x,y:m.y,z:m.z};
  const pos=findEndermanLanding(m,P.x,P.z,!!approach);
  if(!pos)return false;
  m.x=pos.x;m.y=pos.y;m.z=pos.z;m.vx=m.vy=m.vz=0;m.ground=true;m.g.position.set(m.x,m.y,m.z);
  m.teleT=approach?4.2+Math.random()*2.2:5.5+Math.random()*3;
  spawnParts(old.x-.5,old.y+1,old.z-.5,-2,8);spawnParts(m.x-.5,m.y+1,m.z-.5,-2,8);
  sfx('glass',.65,.55);return true;
}
function endermanSeesPlayer(m,dist){
  if(dist>22||!camera)return false;
  const ox=camera.position.x,oy=camera.position.y,oz=camera.position.z;
  const tx=m.x,ty=m.y+2.48,tz=m.z,dx=tx-ox,dy=ty-oy,dz=tz-oz,len=Math.hypot(dx,dy,dz)||1;
  const cp=Math.cos(P.pitch),vx=-Math.sin(P.yaw)*cp,vy=Math.sin(P.pitch),vz=-Math.cos(P.yaw)*cp;
  const dot=(dx/len)*vx+(dy/len)*vy+(dz/len)*vz;
  if(dot<.992)return false;
  const hit=world.raycast(ox,oy,oz,dx/len,dy/len,dz/len,Math.max(.1,len-.35));
  return !hit||hit.t>=len-.6;
}
function updateMobs(dt,dayF){
  mobSpawnT-=dt;if(mobSpawnT<=0){mobSpawnT=1.4;trySpawnMob(dayF);}
  for(let i=mobs.length-1;i>=0;i--){
    const m=mobs[i],d=MOBS[m.type],pdx=P.x-m.x,pdz=P.z-m.z,pdist=Math.hypot(pdx,pdz);
    if(d.boss)continue; // v6: босс обрабатывается в updateBossSystem
    // v6: дальние пассивные — только упрощённая физика
    if(pdist>52&&!d.hostile&&!d.neutral){
      m.vy=Math.max(m.vy-28*dt,-40);m.vx*=0.9;m.vz*=0.9;moveBody(m,dt,m.hw,m.h);
      m.g.position.set(m.x,m.y,m.z);if(m.shadow)updateEntityShadow(m.shadow,m.x,m.y,m.z,dt,false);
      continue;
    }
    let victim=null,vd=Infinity;if(d.hostile){for(const v of villagers){const q=Math.hypot(v.x-m.x,v.z-m.z);if(v.hp>0&&q<vd){vd=q;victim=v;}}}
    const attackVillager=!!(victim&&vd<Math.min(18,pdist*.92)),tx=attackVillager?victim.x:P.x,tz=attackVillager?victim.z:P.z,ty=attackVillager?victim.y:P.y;
    const dx=tx-m.x,dz=tz-m.z,dist=Math.hypot(dx,dz),dy=ty-m.y;
    if(dist>(d.hostile?85:110)||!world.loaded(Math.floor(m.x),Math.floor(m.z))){removeMob(m);continue;}
    m.cd-=dt;m.flash=Math.max(0,m.flash-dt);m.panic=Math.max(0,m.panic-dt);m.angry=Math.max(0,m.angry-dt);
    if(m.fireT>0){
      if(d.fireImmune){m.fireT=0;m.fireTick=0;}
      else{
        m.fireT=Math.max(0,m.fireT-dt);m.fireTick=(m.fireTick||0)-dt;
        if(m.fireTick<=0){m.fireTick=1;m.hp-=1;m.flash=.22;spawnParts(m.x-.25,m.y+m.h*.55,m.z-.25,-2,2);if(m.hp<=0){killMob(m);continue;}}
      }
    }
    const wet=inWaterAt(m.x,m.y+.3,m.z),underground=!exposedSky(m.x,m.y+1,m.z);
    const alive=attackVillager||(survival()&&!P.dead&&state!=='menu');
    let sp=0,face=null,aggro=false;
    if(d.enderman){
      m.teleT=Math.max(0,(m.teleT||0)-dt);
      if(m.teleportPending){m.teleportPending=false;teleportEnderman(m,false);}
      if(alive&&endermanSeesPlayer(m,dist)){
        if(m.angry<=0){showMsg('Эндермен заметил твой взгляд! Не смотри ему в глаза!');sfxMob('enderman',.8);}
        m.angry=Math.max(m.angry,12);
      }
    }
    if(d.hostile||d.neutral){
      const baseRng=d.flying?42:(d.boom?18:d.ranged?22:26);
      const rng=window.KubomirV9&&window.KubomirV9.modifyDetectionRange?window.KubomirV9.modifyDetectionRange(baseRng):baseRng;
      aggro=alive&&dist<rng&&(d.neutral?m.angry>0:d.enderman?m.angry>0:(!d.spider||dayF<.5||underground||m.angry>0));
    }
    if(aggro){
      face=Math.atan2(-dx,-dz);
      if(d.flying){
        sp=dist>15?d.spd*.65:0;m.shoot-=dt;
        const targetY=attackVillager?victim.y+3:P.y+7,vy=(targetY-m.y)*.8-m.vy*.45;m.vy=Math.max(-3,Math.min(3,m.vy+vy*dt));
        if(m.shoot<=0&&dist<38){shootFireball(m,attackVillager?victim:null);m.shoot=3.2+Math.random()*1.8;}
      }else if(d.ranged){
        sp=dist<6?-d.spd:dist>11?d.spd:0;m.shoot-=dt;
        if(m.shoot<=0&&dist<20){
          const eye=world.raycast(m.x,m.y+1.5,m.z,dx/dist,(ty+1.2-m.y-1.5)/dist,dz/dist,dist);
          if(!eye||eye.t>dist-1){
            if(m.type==='bog_witch'&&!attackVillager&&dist<14){hurtPlayer(diffDmg(2),m.x,m.z,'Ядовитое зелье ведьмы');P.effects.poison=Math.max(P.effects.poison||0,5.5);P.effects.weakness=Math.max(P.effects.weakness||0,2.5);spawnParts(P.x-.3,P.y+.8,P.z-.3,-2,16);m.shoot=5.2+Math.random()*1.4;}
            else {shootArrow(m,attackVillager?victim:null);m.shoot=(difficulty>=3?1.1:1.8)+Math.random()*.8;if(m.type==='crystal_guard'&&!attackVillager&&dist<12){P.effects.slow=Math.max(P.effects.slow||0,1.2);}}
          }else m.shoot=.5;
        }
      }else if(d.enderman){
        if((dist<5.5||dist>16)&&m.teleT<=0)teleportEnderman(m,dist>10);
        sp=dist>1.35?d.spd:0;
        if(dist<1.65&&Math.abs(dy)<2.6&&m.cd<=0){
          m.cd=1.05;hurtPlayer(diffDmg(d.dmg),m.x,m.z,'Удар эндермена');sfxMob('enderman',.9);
        }
      }else if(d.boom){
        sp=dist>2.2?d.spd:0;
        if(dist<3&&Math.abs(dy)<2){if(m.fuse===0)sfxMob('creeper',1);m.fuse+=dt;}
        else m.fuse=Math.max(0,m.fuse-dt*1.5);
        if(m.fuse>=(difficulty>=3?1.05:1.4)){explode(m.x,m.y+.8,m.z,difficulty>=3?3.9:3.4);removeMob(m);continue;}
      }else{
        sp=dist>(m.type==='stone_titan'?2.4:1.1)?d.spd:0;
        const titanRange=m.type==='stone_titan'&&dist<3.8&&Math.abs(dy)<2.8;
        if(m.type==='stone_titan'){
          m.specialCd=(m.specialCd||4)-dt;
          if(dist<8.5&&dist>3.2&&Math.abs(dy)<3&&m.specialCd<=0){m.specialCd=7.5;spawnParts(m.x-.5,m.y+.2,m.z-.5,-2,28);if(!attackVillager){hurtPlayer(diffDmg(3),m.x,m.z,'Ударная волна титана');P.vy=Math.max(P.vy,5.2);const nx=P.x-m.x,nz=P.z-m.z,nd=Math.hypot(nx,nz)||1;P.vx+=nx/nd*5;P.vz+=nz/nd*5;}sfxMob('stone_titan',1);}
        }
        if(m.type==='ash_beast'){
          m.specialCd=(m.specialCd||2)-dt;
          if(dist>3.5&&dist<11&&m.specialCd<=0){m.specialCd=5.2;m.vx+=dx/(dist||1)*8;m.vz+=dz/(dist||1)*8;spawnParts(m.x-.3,m.y+.2,m.z-.3,-2,12);}
        }
        if(m.type==='cave_stalker'&&dist>2&&dist<7&&m.ground){m.specialCd=(m.specialCd||0)-dt;if(m.specialCd<=0){m.specialCd=4.2;m.vy=6.8;m.vx+=dx/(dist||1)*4.5;m.vz+=dz/(dist||1)*4.5;}}
        if((titanRange||dist<1.25&&Math.abs(dy)<1.8)&&m.cd<=0){
          m.cd=m.type==='stone_titan'?2.8:d.spider?1.1:d.slime?0.8:d.pack?0.7:1;
          const dmg=diffDmg(d.dmg||3);
          if(attackVillager)damageVillager(victim,dmg,m.x,m.z);
          else {
            const why=m.type==='ice_golem'?'Удар ледяного голема':m.type==='ash_beast'?'Ожог пепельного зверя':m.type==='stone_titan'?'Удар каменного титана':d.aquatic?'Убит утопленником':d.pack?'Растерзан волком':d.slime?'Раздавлен слизнем':d.spider?'Убит пауком':'Убит зомби';
            hurtPlayer(dmg,m.x,m.z,why);
            if(m.type==='ice_golem')P.effects.slow=Math.max(P.effects.slow||0,4.5);
            if(m.type==='ash_beast')P.effects.burning=Math.max(P.effects.burning||0,4.5);
            if(m.type==='bog_witch')P.effects.poison=Math.max(P.effects.poison||0,5.5);
            if(m.type==='crystal_guard')P.effects.slow=Math.max(P.effects.slow||0,2.8);
            if(m.type==='stone_titan'){P.effects.slow=Math.max(P.effects.slow||0,1.8);P.vy=Math.max(P.vy,3.8);}
          }
          sfxMob(m.type,.8);
        }
        if(d.spider&&dist<4&&dist>1.6&&m.ground&&m.cd<=.2&&Math.random()<dt*3){m.vy=6;m.vx+=dx/dist*5;m.vz+=dz/dist*5;}
        // v5: слизень прыгает к цели
        if(d.slime&&m.ground&&dist>0.8&&Math.random()<dt*2.2){m.vy=d.slimeSmall?5:7;if(dist>0.01){m.vx+=dx/dist*(d.slimeSmall?4:5);m.vz+=dz/dist*(d.slimeSmall?4:5);}}
        // v5 C: волк ускоряется в ярости
        if(d.pack&&aggro)sp=d.spd*1.25;
      }
    }else{
      if(m.tamed){
        if(pdist>3){face=Math.atan2(dx,dz);sp=pdist>12?d.spd*1.25:d.spd*.72;}else{face=null;sp=0;}
        if(pdist>48){const q=findArrivalSpot(world,P.x+Math.cos(m.yaw)*2,P.z+Math.sin(m.yaw)*2,P.y);if(q&&!collides(q.x,q.y,q.z,m.hw,m.h)){m.x=q.x;m.y=q.y;m.z=q.z;m.vx=m.vy=m.vz=0;}}
      }else{
        m.timer-=dt;
        if(m.timer<=0){m.walk=Math.random()<.6;m.timer=1.5+Math.random()*3.5;m.ty=Math.random()*6.28;}
        if(m.panic>0&&dist<40){face=Math.atan2(dx,dz);sp=d.spd*1.9;}
        else{face=m.ty;sp=m.walk?d.spd*.6:0;}
      }
    }
    if(face!==null){let da=face-m.yaw;da=Math.atan2(Math.sin(da),Math.cos(da));m.yaw+=da*Math.min(1,dt*(aggro?9:4));}
    const k=Math.min(1,dt*(m.ground?10:2));
    m.vx+=(-Math.sin(m.yaw)*sp-m.vx)*k;m.vz+=(-Math.cos(m.yaw)*sp-m.vz)*k;
    if(!d.flying){
      if(wet){
        // v5 C: утопленник быстрее в воде
        m.vy=Math.min(m.vy+(d.aquatic?28:22)*dt,d.aquatic?3.2:2.2);
        if(d.aquatic&&aggro&&sp>0)sp=d.spd*1.35;
      }else m.vy=Math.max(m.vy-28*dt,-40);
    }
    else if(m.type==='bat'&&!aggro){
      // v5: мышь парит и слегка меняет высоту
      m.vy+=(Math.sin(m.anim*2)*.8-m.vy)*Math.min(1,dt*3);
      if(sp===0)sp=d.spd*.4;
    }
    if(inLavaAt(m.x,m.y+.2,m.z)&&m.type!=='magma_cube'){damageMob(m,4,m.x,m.z);if(!mobs.includes(m))continue;}
    moveBody(m,dt,m.hw,m.h);
    if((m.hitX||m.hitZ)&&m.ground&&sp!==0)m.vy=7.6;
    /* горение на солнце */
    if(d.burn&&dayF>.55&&WX.sky<.45&&!wet&&exposedSky(m.x,m.y+m.h,m.z)){
      m.burnT+=dt;if(Math.random()<dt*14)spawnParts(m.x-.5,m.y+m.h*.6,m.z-.5,-2,1);
      if(m.burnT>=.5){m.burnT=0;m.hp-=1;m.flash=.2;if(m.hp<=0){killMob(m);continue;}}
    }
    /* анимация */
    const mv2=Math.hypot(m.vx,m.vz);m.anim+=dt*(mv2*3.2+.001);
    for(const l of m.legs){
      if(l.userData.spider){l.rotation.y=l.userData.ry+Math.sin(m.anim*1.4+l.userData.ph*Math.PI)*Math.min(.4,mv2*.15);}
      else l.rotation.x=Math.sin(m.anim+l.userData.ph*Math.PI)*Math.min(.9,mv2*.6);
    }
    for(const a of m.arms)a.rotation.x=a.userData.rot+Math.sin(m.anim*.7+a.userData.ph*Math.PI)*.08+(aggro&&MOBS[m.type].ranged?.1:0);
    m.g.position.set(m.x,m.y,m.z);m.g.rotation.y=m.yaw+Math.PI;
    let sc=1;if(m.fuse>0)sc=1+Math.sin(m.fuse*22)*.07*m.fuse+m.fuse*.12;
    // v5.1: пульс слизня
    if(MOBS[m.type].slime){const bounce=m.ground?1:0.85+Math.abs(Math.sin(m.anim*2))*0.2;sc*=bounce;m.g.scale.set(sc,sc*(m.ground?0.9+Math.sin(m.anim)*0.08:1.15),sc);}
    else m.g.scale.setScalar(sc);
    // v5: тень моба
    if(m.shadow){if(d.flying){m.shadow.visible=false;}else updateEntityShadow(m.shadow,m.x,m.y,m.z,dt,false);}
    /* окраска: свет и вспышки */
    const lk=underground?.42+.2*(nearTorch(m.x,m.y,m.z)?1:0):.3+.7*dayF;
    const fl=m.flash>0?1:0,fz=m.fuse>0&&Math.sin(m.fuse*22)>0?1:0;
    const key=lk+fl*10+fz*20;
    if(key!==m.lastK){
      m.lastK=key;
      for(const e of m.mats){
        e.mat.color.copy(e.base).multiplyScalar(lk);
        if(fl)e.mat.color.lerp(new THREE.Color(1,.25,.2),.55);
        if(fz)e.mat.color.lerp(new THREE.Color(1,1,1),.7);
      }
    }
    m.idle-=dt;if(m.idle<=0){m.idle=6+Math.random()*12;if(dist<24)sfxMob(m.type,Math.max(.2,1-dist/24));}
  }
  updateArrows(dt);
}

const tnts=[],tntWhite=new THREE.MeshBasicMaterial({color:0xffffff});
function primeTnt(x,y,z,fuse){
  world.setBlock(x,y,z,ID.AIR);
  const m=new THREE.Mesh(cachedBlockGeo(ID.TNT),solidMat);m.position.set(x+.5,y+.5,z+.5);scene.add(m);
  tnts.push({m:m,x:x+.5,y:y+.5,z:z+.5,t:fuse==null?3:fuse,vy:0});sfx('grass',.8,.5);
}
function updateTnt(dt){
  for(let i=tnts.length-1;i>=0;i--){
    const e=tnts[i];e.t-=dt;
    e.vy-=24*dt;const ny=e.y+e.vy*dt;
    if(SOLID[blockAt(e.x,ny-.5,e.z)]){e.vy=0;}else e.y=ny;
    e.m.position.set(e.x,e.y,e.z);
    e.m.material=Math.floor(e.t*5)%2===0?tntWhite:solidMat;
    e.m.scale.setScalar(e.t<1?1+(1-e.t)*.18:1);
    if(e.t<=0){scene.remove(e.m);tnts.splice(i,1);explode(e.x,e.y,e.z,4);}
  }
}
function spawnPlayerArrow(power,bowStack,spread){
  const cp=Math.cos(P.pitch),yaw=P.yaw+(spread||0),dx=-Math.sin(yaw)*cp,dy=Math.sin(P.pitch),dz=-Math.cos(yaw)*cp,sp=12+power*22;
  const v9=window.KubomirV9,damage=v9&&v9.getArrowDamage?v9.getArrowDamage(power,bowStack):Math.round(2+power*6);
  const flame=!!(v9&&v9.isFlamingArrow&&v9.isFlamingArrow(bowStack));
  const me=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,.7),new THREE.MeshBasicMaterial({color:flame?0xff8a35:0xd8d0c0}));scene.add(me);
  arrows.push({m:me,x:P.x+dx*.6,y:P.y+1.55+dy*.6,z:P.z+dz*.6,vx:dx*sp,vy:dy*sp,vz:dz*sp,age:0,stuck:0,own:true,dmg:damage,flame:flame,pierceRemaining:pierce,hitMobs:new Set()});
  sfxTwang();
}

/* ================= ИНТЕРФЕЙС: HUD, инвентарь, ввод, цикл ================= */
pMats[-1]=new THREE.MeshBasicMaterial({color:0xf0a0a8});avgCol[-1]=0xf0a0a8;
// bugfix: цвета частиц смерти мобов
pMats[-10]=new THREE.MeshBasicMaterial({color:0x4d8a3b});avgCol[-10]=0x4d8a3b;
pMats[-11]=new THREE.MeshBasicMaterial({color:0x2c2420});avgCol[-11]=0x2c2420;
pMats[-12]=new THREE.MeshBasicMaterial({color:0xf0f0f0});avgCol[-12]=0xf0f0f0;
function show(id,on){$(id).classList.toggle('hidden',!on);}
function lockPointer(){
  if(IS_TOUCH)return;
  try{const r=canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{dragMode=true;});}catch(e){dragMode=true;}
  setTimeout(()=>{if(state==='play'&&document.pointerLockElement!==canvas){dragMode=true;}},500);
}
const infoName=id=>{const x=info(id);return x?x.name:("item"+id);};
function showName(){
  const e=$('blockName'),s=held();
  e.textContent=s?infoName(s.id):'';e.style.opacity=s?1:0;nameT=1.8;
}
const iconURLs={};
function iconURL(id){
  if(iconURLs[id])return iconURLs[id];
  try{iconURLs[id]=iconFor(id).toDataURL();}catch(e){iconURLs[id]='';}
  return iconURLs[id];
}
function mkIcon(id){const d=document.createElement('div');d.className='ico';d.style.backgroundImage='url('+iconURL(id)+')';return d;}
function vib(ms){try{if(navigator.vibrate)navigator.vibrate(ms);}catch(e){}}
document.addEventListener('pointerdown',e=>{
  audioInit();if(AC&&AC.state==='suspended')AC.resume();
  const t=e.target.closest?e.target.closest('.btn,.s,.slot,.tb'):null;
  if(t){noiseBurst('bandpass',2400,.03,.1);if(t.classList.contains('tb'))vib(10);}
},true);
function decorate(el,s){
  if(!s)return;
  el.title=infoName(s.id)+(!isBlockItem(s.id)&&items[s.id].dur?' · прочность '+Math.max(0,items[s.id].dur-(s.d||0))+'/'+items[s.id].dur:'');
  el.appendChild(mkIcon(s.id));
  if(s.n>1){const n=document.createElement('span');n.className='cnt';n.textContent=s.n;el.appendChild(n);}
  if(!isBlockItem(s.id)&&items[s.id].dur&&s.d>0){
    const r=1-s.d/items[s.id].dur,b=document.createElement('div');b.className='dur';
    const i=document.createElement('i');i.style.width=Math.max(4,r*100)+'%';i.style.background=r>.5?'#5ccf3a':r>.2?'#e8c030':'#e04030';b.appendChild(i);el.appendChild(b);
  }
}
// v5: updateSlotEl — обновляет только иконку/.cnt/.dur, DOM-слот не пересоздаёт
function updateSlotEl(el,stack){
  if(!el)return;
  // Сохраняем номер ячейки хотбара (<b>), остальное сбрасываем
  const keep=[];
  for(let i=el.childNodes.length-1;i>=0;i--){
    const c=el.childNodes[i];
    if(c.nodeName==='B')keep.push(c);else el.removeChild(c);
  }
  el.title='';
  if(stack)decorate(el,stack);
  // <b> уже на месте; для слотов инвентаря его нет
}
/* ---------- HUD ---------- */
function buildHotbar(){
  const hb=$('hotbar');
  // v5: если слоты уже есть — только обновляем содержимое и выделение
  if(hb.children.length===9){
    for(let i=0;i<9;i++){
      const el=hb.children[i];
      el.classList.toggle('sel',i===sel);
      updateSlotEl(el,inv[i]);
    }
    hotbarDirty=false;return;
  }
  hb.innerHTML='';
  for(let i=0;i<9;i++){
    const el=document.createElement('div');el.className='slot'+(i===sel?' sel':'');el.setAttribute('role','button');
    const n=document.createElement('b');n.textContent=i+1;el.appendChild(n);
    decorate(el,inv[i]);
    el.addEventListener('pointerdown',e=>{e.stopPropagation();selectSlot(i);});
    hb.appendChild(el);
  }
  hotbarDirty=false;
}
function selectSlot(i){sel=((i%9)+9)%9;hotbarDirty=true;showName();useHeld=false;eatT=0;bowT=0;}
function showMsg(t){
  const e=$('blockName');if(!e)return;
  e.textContent=t;e.classList.add('on');e.style.opacity='';nameT=2.8;
}
function hideMsg(){const e=$('blockName');if(e){e.classList.remove('on');}}
function updateFxUI(){
  const bar=$('fxBar');if(!bar||!P.effects)return;
  const labels={speed:['⚡','Скорость','speed'],str:['⚔','Сила','str'],night:['☽','Ночное зрение','night'],regen:['✚','Регенерация','regen'],fire:['♨','Огнестойкость','fire'],water:['≈','Подводное дыхание','water'],jump:['↟','Прыгучесть','jump'],slow:['⌛','Замедление','slow'],weakness:['↓','Слабость','weakness'],poison:['☠','Отравление','poison'],invis:['◌','Невидимость','invis'],turtle:['◈','Черепашья мощь','turtle'],slowfall:['↓','Медленное падение','slowfall'],haste:['⛏','Спешка','haste'],resistance:['◆','Сопротивление','resistance'],burning:['♨','Горение','burning'],clarity:['✧','Ясность','clarity'],ethereal:['◇','Эфирное зрение','ethereal'],crystal:['⬡','Кристальная защита','crystal'],portal:['⌁','Сила портала','portal'],ash:['♨','Пепельный шаг','ash']};
  const bits=[];
  Object.keys(labels).forEach(k=>{const v=Number(P.effects[k])||0;if(v>0){const q=labels[k];bits.push('<div class="fxPill '+q[2]+'">'+q[0]+' '+q[1]+' '+Math.ceil(v)+'с</div>');}});
  const key=bits.join('|');
  if(key!==bar._k){bar._k=key;bar.innerHTML=bits.join('');}
}
function updateFishUI(){
  const bar=$('fishBar');if(!bar)return;
  if(fishingState){
    bar.classList.add('on');
    const hint=$('fishHint'),fill=bar.querySelector('i');
    if(hint)hint.textContent=fishingState.phase==='flying'?'Заброс…':fishingState.phase==='bite'?'КЛЮЁТ! ПКМ — ПОДСЕЧЬ':'Ожидание поклёвки…';
    if(fill){const pct=fishingState.phase==='bite'?100:fishingState.phase==='waiting'?Math.max(4,100*(1-fishingState.wait/10)):Math.min(100,fishingState.age/2*100);fill.style.width=pct+'%';fill.style.background=fishingState.phase==='bite'?'#68e08a':'';}
  }else bar.classList.remove('on');
}

let statCache='';
function buildStats(){
  const sv=survival();$('stats').classList.toggle('hidden',!sv);if(!sv)return;
  const hp=Math.ceil(P.hp),fd=Math.ceil(P.food),ak=Math.ceil(P.air),ad=armorDef(),lv=P.level|0,key=hp+','+fd+','+ak+','+ad+','+lv+','+(P.xp|0);
  if(key===statCache)return;statCache=key;
  let h='',f='';
  for(let i=0;i<10;i++){
    const v=hp-i*2,w=fd-i*2;
    h+='<div class="ic" style="background-image:url('+(v>=2?HUD.h0:v===1?HUD.h1:HUD.h2)+')"></div>';
    f+='<div class="ic" style="background-image:url('+(w>=2?HUD.f0:w===1?HUD.f1:HUD.f2)+')"></div>';
  }
  $('hearts').innerHTML=h;$('food').innerHTML=f;$('hearts').classList.toggle('low',hp<6);$('food').classList.toggle('low',fd<4);
  let ar='';for(let i=0;i<Math.ceil(ad/2);i++){const v=ad-i*2;ar+='<div class="ic" style="background-image:url('+(v>=2?HUD.a0:HUD.a1)+')"></div>';}
  $('armorBar').innerHTML=ar;
  // v5 D: уровень и опыт
  let xpEl=$('xpBar');
  if(!xpEl){xpEl=document.createElement('div');xpEl.id='xpBar';xpEl.style.cssText='position:absolute;bottom:52px;left:50%;transform:translateX(-50%);font:12px Pixelify Sans,monospace;color:#aef;text-shadow:0 1px 2px #000;pointer-events:none;z-index:5';$('hud').appendChild(xpEl);}
  const need=xpToLevel(P.level);
  const pct=Math.min(100,need?((P.xp|0)/need*100):0);
  xpEl.innerHTML='Ур. '+P.level+' · XP '+(P.xp|0)+'/'+need+'<span class="xpFill"><i style="width:'+pct+'%"></i></span>';


  const a=$('air');a.classList.toggle('hidden',P.air>=10);
  let b='';for(let i=0;i<Math.max(0,ak);i++)b+='<div class="ic" style="background-image:url('+HUD.air+')"></div>';a.innerHTML=b;
}
/* ---------- инвентарь ---------- */
let uiMode='inv',cg=new Array(9).fill(null),halfMode=false,lastPtr={x:0,y:0},cursorPos={x:0,y:0},bookOpen=false,creativeTab='all';
const cgSize=()=>uiMode==='table'?3:2;
function openInv(mode,fk){
  if(state!=='play')return;
  state='inv';breaking=false;useEnd();eatT=0;bowT=0;for(const k in keys)keys[k]=false;mv.x=mv.y=0;
  // v6.1: ПКМ по пустой области панели — выбросить предмет с курсора
  const invPanel=$('inv');
  if(invPanel&&!invPanel._dropBound){
    invPanel._dropBound=true;
    invPanel.addEventListener('pointerdown',e=>{
      if(state!=='inv'||!cursor)return;
      if(e.target.closest&&(e.target.closest('.s')||e.target.closest('.btn')||e.target.closest('input')))return;
      if(e.button===2||e.altKey){
        e.preventDefault();
        const c=cursor;cursor=null;
        spawnItem(P.x,P.y+1.2,P.z,c.id,c.n,(Math.random()-.5)*3,(Math.random()-.5)*3,1.2,c.d);
        showMsg('Выброшено: '+infoName(c.id));
        renderInv();
      }
    });
  }
  // creative: E / рюкзак → палитра ресурсов; survival → обычный inv
  if(!survival()&&(mode==='inv'||mode==='creative'))uiMode='creative';
  else uiMode=mode||'inv';
  if(uiMode==='creative')creativeTab=creativeTab||'all';
  furnKey=fk||null;
  $('inv').classList.toggle('creativeMode',uiMode==='creative');
  if(document.pointerLockElement)document.exitPointerLock();
  show('inv',true);renderInv();
}
function closeInv(){
  if(state!=='inv')return;
  if(bookOpen){closeBook();return;}
  for(let i=0;i<9;i++){const s=cg[i];if(s){const l=addItem(s.id,s.n,s.d);if(l>0)spawnItem(P.x,P.y+1.2,P.z,s.id,l,0,0,1,s.d);cg[i]=null;}}
  if(cursor){if(survival()){const l=addItem(cursor.id,cursor.n,cursor.d);if(l>0)spawnItem(P.x,P.y+1.2,P.z,cursor.id,l,0,0,1,cursor.d);}cursor=null;}
  furnKey=null;useEnd();state='play';show('inv',false);show('cursor',false);$('inv').classList.remove('creativeMode');lockPointer();
}
function slotRef(arr,idx,o){return Object.assign({arr:arr,idx:idx,get:()=>arr[idx],set:v=>{arr[idx]=v;}},o||{});}
function mergeInto(s,lo,hi){
  const mx=stackMax(s.id);
  if(mx>1)for(let i=lo;i<hi&&s.n>0;i++){const t=inv[i];if(t&&t.id===s.id&&t.n<mx){const m=Math.min(mx-t.n,s.n);t.n+=m;s.n-=m;}}
  for(let i=lo;i<hi&&s.n>0;i++)if(!inv[i]){inv[i]={id:s.id,n:Math.min(mx,s.n),d:s.d};s.n-=inv[i].n;}
}
function mergeArr(arr,s){
  const mx=stackMax(s.id);
  if(mx>1)for(let i=0;i<arr.length&&s.n>0;i++){const t=arr[i];if(t&&t.id===s.id&&t.n<mx){const m=Math.min(mx-t.n,s.n);t.n+=m;s.n-=m;}}
  for(let i=0;i<arr.length&&s.n>0;i++)if(!arr[i]){arr[i]={id:s.id,n:Math.min(mx,s.n),d:s.d};s.n-=arr[i].n;}
}
function quickMove(ref){
  const s=ref.get();if(!s)return;if(ref.canTake&&!ref.canTake(s))return;
  if(ref.inv&&uiMode==='chest'&&furnKey){const c={id:s.id,n:s.n,d:s.d};mergeArr(getChest(furnKey).slots,c);if(c.n<=0)ref.set(null);else s.n=c.n;return;}
  if(ref.inv){const c={id:s.id,n:s.n,d:s.d};if(ref.idx<9)mergeInto(c,9,36);else mergeInto(c,0,9);if(c.n<=0)ref.set(null);else s.n=c.n;}
  else{const left=addItem(s.id,s.n,s.d);if(left>0)s.n=left;else ref.set(null);}
}
function clickSlot(ref,right,shift){
  const s=ref.get();
  if(s&&ref.canTake&&!ref.canTake(s))return;
  if(shift&&s&&!ref.noShift){quickMove(ref);return;}
  if(ref.takeOnly){
    if(!s)return;
    if(!cursor){cursor=s;ref.set(null);}
    else if(cursor.id===s.id&&cursor.n+s.n<=stackMax(s.id)){cursor.n+=s.n;ref.set(null);}
    return;
  }
  if(!cursor){
    if(!s)return;
    if(right){const half=Math.ceil(s.n/2);cursor={id:s.id,n:half,d:s.d};s.n-=half;if(s.n<=0)ref.set(null);}
    else{cursor=s;ref.set(null);}
  }else{
    if(ref.accept&&!ref.accept(cursor))return;
    if(!s){
      if(right&&cursor.n>1){ref.set({id:cursor.id,n:1,d:cursor.d});cursor.n--;}
      else{ref.set(cursor);cursor=null;}
    }else if(s.id===cursor.id&&stackMax(s.id)>1){
      const room=stackMax(s.id)-s.n,t=right?Math.min(1,room):Math.min(room,cursor.n);
      s.n+=t;cursor.n-=t;if(cursor.n<=0)cursor=null;
    }else if(!right){ref.set(cursor);cursor=s;}
  }
}
function currentRecipe(){
  const sz=cgSize(),g=[];
  for(let i=0;i<sz*sz;i++)g.push(cg[i]?cg[i].id:0);
  return matchRecipe(g,sz);
}
function hasRoom(id,n){
  const mx=stackMax(id);let room=0;
  for(let i=0;i<36;i++){const s=inv[i];if(!s)room+=mx;else if(s.id===id)room+=mx-s.n;}
  return room>=n;
}
function takeCraft(shift){
  let guard=0;
  do{
    const r=currentRecipe();if(!r)return;
    unlockAch('first_craft');
    if(shift){if(!hasRoom(r.out,r.n))return;}
    else if(cursor&&(cursor.id!==r.out||cursor.n+r.n>stackMax(r.out)))return;
    const sz=cgSize();
    for(let i=0;i<sz*sz;i++){const s=cg[i];if(s){s.n--;if(s.n<=0)cg[i]=null;}}
    if(shift)addItem(r.out,r.n);
    else{
      if(cursor)cursor.n+=r.n;else cursor={id:r.out,n:r.n,d:0};
      if(r.out===IT.NETHERITE_INGOT||r.out===IT.DIAMOND){if(r.out===IT.NETHERITE_INGOT)questProgress('legend',1);if(r.out===IT.DIAMOND)questProgress('miner',1);}
      return;
    }
  }while(shift&&++guard<64);
}
// v5: patchInventoryUI — обновляет существующие слоты без полного DOM-rebuild
function updateCursorUI(){
  const cEl=$('cursor');
  if(cursor){cEl.innerHTML='';decorate(cEl,cursor);cEl.style.left=lastPtr.x+'px';cEl.style.top=lastPtr.y+'px';cEl.classList.remove('hidden');}
  else cEl.classList.add('hidden');
}
function patchInventoryUI(forceFull){
  // bugfix: forceFull всегда полный рендер; table/furnace/creative — тоже
  if(forceFull||uiMode==='table'||uiMode==='furnace'||uiMode==='creative'){
    renderInv();return;
  }
  const panel=$('inv');
  if(!panel||panel.classList.contains('hidden')){renderInv();return;}
  let patched=0;
  panel.querySelectorAll('.s').forEach(el=>{
    if(!el._slotRef)return;
    // out-слот крафта хранит snapshot — пропускаем (обрабатываем отдельно)
    if(el._slotOut)return;
    updateSlotEl(el,el._slotRef.get());
    if(el._slotSel!==undefined)el.style.borderColor=el._slotSel===sel?'var(--amber)':'';
    patched++;
  });
  // Обновить output крафта если есть
  const outEl=panel.querySelector('.s.out');
  if(outEl&&(uiMode==='inv'||uiMode==='table')){
    const r=currentRecipe();
    updateSlotEl(outEl,r?{id:r.out,n:r.n,d:0}:null);
  }
  updateCursorUI();
  hotbarDirty=true;buildHotbar();
  // Если слотов почти не нашли — fallback
  if(patched<5)renderInv();
}
function mkSlotEl(ref,o){
  o=o||{};
  const el=document.createElement('button');el.className='s'+(o.out?' out':'');
  // v5: _slotRef для точечного обновления (без мёртвого _slotKey)
  el._slotRef=ref;
  if(o.out)el._slotOut=true;
  if(o.sel){el._slotSel=ref.idx;el.style.borderColor='var(--amber)';}
  const s=ref.get();decorate(el,s);
  el.addEventListener('mouseenter',()=>{const t=ref.get();$('invName').innerHTML=t?infoName(t.id):'&nbsp;';});
  el.addEventListener('pointerdown',e=>{
    e.preventDefault();lastPtr={x:e.clientX,y:e.clientY};
    const right=e.button===2||halfMode;
    const shift=e.shiftKey;
    if(o.onClick)o.onClick(right,shift);else clickSlot(ref,right,shift);
    const t=ref.get()||cursor;$('invName').innerHTML=t?infoName(t.id):'&nbsp;';
    // v5: точечный апдейт вместо полного renderInv (shift/quickMove → full)
    if(shift||o.onClick)renderInv();
    else patchInventoryUI(false);
  });
  return el;
}
function drawChar(cv){
  const u=5,g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,cv.width,cv.height);
  const R=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x*u,y*u,w*u,h*u);};
  const skin=P.skin||{shirt:'#2aa7a7',pants:'#3b3f96'};
  const shirt=skin.shirt||'#2aa7a7',pants=skin.pants||'#3b3f96';
  R(4,8,4,12,'#e2b48a');R(16,8,4,12,'#e2b48a');R(4,8,4,4,shirt);R(16,8,4,4,shirt);
  R(8,20,4,12,pants);R(12,20,4,12,pants);R(8,28,4,4,'#4a4a52');R(12,28,4,4,'#4a4a52');
  R(8,8,8,12,'#2aa7a7');R(8,0,8,8,'#e2b48a');R(8,0,8,2,'#4a3320');R(8,2,1,2,'#4a3320');R(15,2,1,2,'#4a3320');
  R(9,4,2,1,'#fff');R(13,4,2,1,'#fff');R(10,4,1,1,'#3a4fbf');R(13,4,1,1,'#3a4fbf');R(11,6,2,1,'#a8664a');
  const COL=[['#9a6a3a','#6b4524'],['#e4e4ea','#9a9aa6'],['#fadb52','#c49a1e'],['#5eeee6','#25a8a2'],['#4c4e58','#292b34']];
  const A=function(i,fn){const a=armor[i];if(!a)return;const c=COL[items[a.id].amat||0];fn(c[0],c[1]);};
  A(2,function(l,d){R(8,20,8,8,l);R(11,20,2,8,d);R(8,20,8,1,d);});
  A(3,function(l,d){R(8,28,4,4,l);R(12,28,4,4,l);R(8,31,8,1,d);});
  A(1,function(l,d){R(8,8,8,12,l);R(4,8,4,5,l);R(16,8,4,5,l);R(8,8,8,1,d);R(11,9,2,11,d);R(8,19,8,1,d);});
  A(0,function(l,d){R(8,0,8,3,l);R(8,3,2,4,l);R(14,3,2,4,l);R(8,2,8,1,d);});
}
function renderInv(){
  const T={inv:'Рюкзак',table:'Верстак',furnace:'Печь',chest:'Сундук',creative:'Творчество'};
  const adf=armorDef();
  $('invTitle').textContent=T[uiMode]+(uiMode==='inv'&&adf>0?' · защита '+adf:'');
  const psc=$('palette')?$('palette').scrollTop:0;
  const top=$('invTop');top.innerHTML='';
  const cre=uiMode==='creative';
  $('inv').classList.toggle('creativeMode',cre);
  $('invMain').classList.remove('hidden');$('secMain').classList.remove('hidden');
  $('secMain').textContent=cre?'ИНВЕНТАРЬ':'РЮКЗАК';
  if(uiMode==='inv'||uiMode==='table'){
    const sz=cgSize(),wrap=document.createElement('div');wrap.className='craft';
    const g=document.createElement('div');g.className='grid '+(sz===3?'g3':'g2');
    for(let i=0;i<sz*sz;i++)g.appendChild(mkSlotEl(slotRef(cg,i,{noShift:false})));
    const ar=document.createElement('div');ar.className='arrow';ar.textContent='➜';
    const r=currentRecipe(),outArr=[r?{id:r.out,n:r.n,d:0}:null];
    const out=mkSlotEl(slotRef(outArr,0),{out:true,onClick:(right,shift)=>takeCraft(shift)});
    if(uiMode==='inv'){
      const ac=document.createElement('div');ac.className='grid g1';
      for(let i=0;i<4;i++)ac.appendChild(mkSlotEl(slotRef(armor,i,{accept:s=>!isBlockItem(s.id)&&items[s.id]&&items[s.id].armor===i,canTake:s=>!survival()||!(s.ench&&s.ench.curse_binding)})));
      wrap.style.flexWrap='wrap';wrap.style.justifyContent='center';
      const mid=document.createElement('div');mid.style.cssText='display:flex;flex-direction:column;align-items:center;gap:4px';
      const cv=document.createElement('canvas');cv.width=120;cv.height=160;cv.style.cssText='width:84px;height:112px;image-rendering:pixelated;background:rgba(0,0,0,.25);border:2px solid var(--edge)';drawChar(cv);
      const lb=document.createElement('div');lb.textContent='левая рука';lb.style.cssText='font-size:11px;color:var(--muted)';
      mid.appendChild(cv);mid.appendChild(mkSlotEl(slotRef(offArr,0,{accept:s=>s&&(s.id===ID.TORCH||(items[s.id]&&items[s.id].shield)),canTake:s=>!survival()||!(s.ench&&s.ench.curse_binding)})));mid.appendChild(lb);
      wrap.appendChild(ac);wrap.appendChild(mid);
    }
    wrap.appendChild(g);wrap.appendChild(ar);wrap.appendChild(out);top.appendChild(wrap);
  }else if(uiMode==='creative'){
    $('inv').classList.add('creativeMode');
    const tabs=document.createElement('div');tabs.className='creativeTabs';
    const tabDefs=[
      ['all','Все'],['blocks','Блоки'],['items','Предметы'],['materials','Ресурсы'],
      ['stations','Станции'],['potions','Зелья'],['enchantments','Книги'],
      ['decor','Декор'],['food','Еда'],['nature','Природа'],['nether','Незер'],
      ['dimensions','Измерения'],['equipment','Снаряжение']
    ];
    tabDefs.forEach(([key,label])=>{const btn=document.createElement('button');btn.className='btn sm'+(creativeTab===key?' on':'');btn.textContent=label;btn.addEventListener('click',()=>{creativeTab=key;renderInv();});tabs.appendChild(btn);});
    top.appendChild(tabs);
    if(creativeTab==='equipment'){
      const wrap=document.createElement('div');wrap.className='creativeEquip';
      const ac=document.createElement('div');ac.className='grid g1';
      for(let i=0;i<4;i++)ac.appendChild(mkSlotEl(slotRef(armor,i,{accept:s=>!isBlockItem(s.id)&&items[s.id]&&items[s.id].armor===i,canTake:s=>!survival()||!(s.ench&&s.ench.curse_binding)})));
      const mid=document.createElement('div');mid.style.cssText='display:flex;flex-direction:column;align-items:center;gap:5px';
      const cv=document.createElement('canvas');cv.width=120;cv.height=160;cv.style.cssText='width:84px;height:112px;image-rendering:pixelated;background:rgba(0,0,0,.25);border:2px solid var(--edge)';drawChar(cv);
      const label=document.createElement('small');label.textContent='Модель игрока';label.style.color='var(--muted)';
      mid.append(cv,label,mkSlotEl(slotRef(offArr,0,{accept:s=>s&&(s.id===ID.TORCH||(items[s.id]&&items[s.id].shield)),canTake:s=>!survival()||!(s.ench&&s.ench.curse_binding)})));
      const stats=document.createElement('small');stats.textContent='Броня: '+armorDef();stats.style.cssText='color:var(--amber);font-size:12px';
      wrap.append(ac,mid,stats);top.appendChild(wrap);
    }
    {
      const captions={
        all:'ВСЕ ПРЕДМЕТЫ И БЛОКИ',blocks:'СТРОИТЕЛЬНЫЕ БЛОКИ',items:'ПРЕДМЕТЫ И МАТЕРИАЛЫ',
        materials:'МАТЕРИАЛЫ И ИНГРЕДИЕНТЫ',stations:'РАБОЧИЕ СТАНЦИИ',potions:'ЗЕЛЬЯ И ЭЛИКСИРЫ',
        enchantments:'КНИГИ ЗАЧАРОВАНИЙ',decor:'ДЕКОР И СТРОИТЕЛЬНЫЕ СЕМЕЙСТВА',food:'ЕДА И НАПИТКИ',
        nature:'РАСТЕНИЯ И ПРИРОДНЫЕ БЛОКИ',nether:'БЛОКИ И ПРЕДМЕТЫ НИЖНЕГО МИРА',dimensions:'КРАЙ И ЭФИР',
        equipment:'ОРУЖИЕ, ИНСТРУМЕНТЫ И БРОНЯ'
      };
      const sec=document.createElement('div');sec.className='creativeSec';sec.textContent=(captions[creativeTab]||'КАТАЛОГ')+' · нажмите, чтобы взять';top.appendChild(sec);
      const search=document.createElement('input');search.type='text';search.id='creSearch';search.placeholder='Поиск по названию…';search.maxLength=32;search.autocomplete='off';
      search.style.cssText='width:100%;margin:0 0 8px;font-family:var(--font);font-size:15px;color:var(--text);background:var(--ink);border:3px solid var(--edge);padding:8px 10px';
      search.addEventListener('input',()=>filterCreative(search.value));top.appendChild(search);
      const pal=document.createElement('div');pal.id='palette';
      const g=document.createElement('div');g.className='grid g9';
      const matches=(id,isBlock)=>creativeCategoryMatches(id,isBlock,creativeTab);
      const ids=[],seen=new Set();
      for(let id=1;id<NB;id++)if(defs[id]&&id!==ID.WATER&&id!==ID.LAVA&&id!==ID.BEDROCK&&id!==ID.FURNACE_ON&&!defs[id].hid&&matches(id,true)){ids.push(id);seen.add(id);}
      for(const k in items){const n=+k;if(Number.isFinite(n)&&n>0&&!seen.has(n)&&matches(n,false)){ids.push(n);seen.add(n);}}
      ids.forEach(id=>{
        try{
          const el=document.createElement('button');el.className='s';el.appendChild(mkIcon(id));el.title=infoName(id);
          el.addEventListener('pointerdown',e=>{
            e.preventDefault();e.stopPropagation();lastPtr={x:e.clientX,y:e.clientY};
            const n=(e.button===2||halfMode)?1:(stackMax(id)>1?64:1);
            if(IS_TOUCH){const left=addItem(id,n,0);if(left>0)cursor={id:id,n:left,d:0};else{cursor=null;showMsg(infoName(id));}}
            else cursor=cursor&&cursor.id===id?null:{id:id,n:n,d:0};
            $('invName').textContent=infoName(id);renderInv();
          });g.appendChild(el);
        }catch(err){console.warn('creative icon',id,err);}
      });
      pal.appendChild(g);top.appendChild(pal);pal.scrollTop=psc||0;
    }
  }else if(uiMode==='chest'){
    const t=getChest(furnKey),g=document.createElement('div');g.className='grid g9';
    for(let i=0;i<27;i++)g.appendChild(mkSlotEl(slotRef(t.slots,i)));
    top.appendChild(g);
  }else if(uiMode==='furnace'){
    const t=getTile(furnKey),wrap=document.createElement('div');wrap.className='furn';
    const c1=document.createElement('div');c1.className='col';
    c1.appendChild(mkSlotEl(slotRef(t,'in')));
    const fl=document.createElement('div');fl.className='flame';fl.innerHTML='<i id="flameI" style="height:'+(t.burnMax>0?Math.max(0,t.burn/t.burnMax*100):0)+'%"></i>';c1.appendChild(fl);
    c1.appendChild(mkSlotEl(slotRef(t,'fuel',{accept:s=>fuelValue(s.id)>0})));
    const c2=document.createElement('div');c2.className='col';
    const pr=document.createElement('div');pr.className='prog';pr.innerHTML='<i id="progI" style="width:'+Math.min(100,t.cook*10)+'%"></i>';c2.appendChild(pr);
    const c3=document.createElement('div');c3.className='col';c3.appendChild(mkSlotEl(slotRef(t,'out',{takeOnly:true}),{out:true}));
    wrap.appendChild(c1);wrap.appendChild(c2);wrap.appendChild(c3);top.appendChild(wrap);
  }else{
    const pal=document.createElement('div');pal.id='palette';
    const g=document.createElement('div');g.className='grid g9';
    const ids=[];for(let id=1;id<NB;id++)if(defs[id]&&id!==ID.WATER&&id!==ID.LAVA&&id!==ID.BEDROCK&&id!==ID.FURNACE_ON&&!defs[id].hid)ids.push(id);
    for(const k in items)ids.push(+k);
    ids.forEach(id=>{
      const el=document.createElement('button');el.className='s';el.appendChild(mkIcon(id));
      el.addEventListener('mouseenter',()=>{$('invName').textContent=infoName(id);});
      el.addEventListener('pointerdown',e=>{e.preventDefault();lastPtr={x:e.clientX,y:e.clientY};cursor=cursor?null:{id:id,n:(e.button===2||halfMode)?1:(stackMax(id)>1?64:1),d:0};$('invName').textContent=infoName(id);renderInv();});
      g.appendChild(el);
    });
    pal.appendChild(g);top.appendChild(pal);pal.scrollTop=psc;
  }
  const mainEl=$('invMain');mainEl.innerHTML='';
  for(let i=9;i<36;i++)mainEl.appendChild(mkSlotEl(slotRef(inv,i,{inv:true})));
  const hot=$('invHot');hot.innerHTML='';
  for(let i=0;i<9;i++)hot.appendChild(mkSlotEl(slotRef(inv,i,{inv:true}),{sel:i===sel}));
  buildHotbar();
  const cEl=$('cursor');
  if(cursor){cEl.innerHTML='';decorate(cEl,cursor);cEl.style.left=lastPtr.x+'px';cEl.style.top=lastPtr.y+'px';cEl.classList.remove('hidden');}
  else cEl.classList.add('hidden');
}
function updateFurnUi(){
  if(state!=='inv'||uiMode!=='furnace'||!furnKey)return;
  const t=getTile(furnKey),f=$('flameI'),p=$('progI');
  if(f)f.style.height=(t.burnMax>0?Math.max(0,t.burn/t.burnMax*100):0)+'%';
  if(p)p.style.width=Math.min(100,t.cook*10)+'%';
  if(furnUi){furnUi=false;renderInv();}
}
/* ---------- книга рецептов ---------- */
let bookBuilt=false;
function buildBook(){
  const list=$('recList');list.innerHTML='';
  const mk=(id,n)=>{const d=document.createElement('div');d.className='ms';d.appendChild(mkIcon(id));if(n>1){const c=document.createElement('span');c.className='cnt';c.style.fontSize='11px';c.textContent=n;d.appendChild(c);}return d;};
  const hdr=t=>{const h=document.createElement('div');h.className='sec';h.style.margin='8px 0 2px';h.textContent=t;list.appendChild(h);};
  hdr('КРАФТ');
  RECIPES.forEach(r=>{
    const row=document.createElement('div');row.className='rec';
    const g=document.createElement('div');g.className='mini';g.style.gridTemplateColumns='repeat('+r.w+',30px)';
    for(let y=0;y<r.h;y++)for(let x=0;x<r.w;x++){
      const sp=r.cells[y][x],d=document.createElement('div');d.className='ms';
      if(sp)d.appendChild(mkIcon(sp==='#log'?ID.LOG:sp==='#wool'?ID.WOOLW:sp));g.appendChild(d);
    }
    const ar=document.createElement('div');ar.className='arrow';ar.textContent='➜';
    const nm=document.createElement('div');nm.className='nm';nm.innerHTML=infoName(r.out)+'<small>'+((r.w>2||r.h>2)?'нужен верстак':'в рюкзаке')+(r.cells.some(c=>c.indexOf('#log')>=0)?' · любое бревно':'')+(r.cells.some(c=>c.indexOf('#wool')>=0)?' · любая шерсть':'')+'</small>';
    row.appendChild(g);row.appendChild(ar);row.appendChild(mk(r.out,r.n));row.appendChild(nm);list.appendChild(row);
  });
  hdr('НИЖНИЙ МИР');
  ['Переплавь незерак в кирпичи Нижнего мира.','Кварцевая руда добывается железной киркой.','Рамка портала: 4×5 обсидиановых блоков, отверстие 2×3. Зажги внутри огнивом.','Пиглины обменивают золото на редкие предметы.','В Нижнем мире есть пять биомов, крепости и бастионы.'].forEach(t=>{const r=document.createElement('div');r.className='rec';r.innerHTML='<div class=nm>'+t+'</div>';list.appendChild(r);});
  hdr('ПЛАВКА В ПЕЧИ (10 секунд на предмет)');
  for(const k in SMELT){
    const row=document.createElement('div');row.className='rec';
    const ar=document.createElement('div');ar.className='arrow';ar.textContent='➜';
    const nm=document.createElement('div');nm.className='nm';nm.innerHTML=infoName(+k)+' → '+infoName(SMELT[k]);
    row.appendChild(mk(+k));row.appendChild(ar);row.appendChild(mk(SMELT[k]));row.appendChild(nm);list.appendChild(row);
  }
  hdr('ТОПЛИВО');
  const fr=document.createElement('div');fr.className='rec';fr.innerHTML='<div class="nm">Уголь — 8 предметов, бревно и доски — 1,5 предмета, палка — полпредмета</div>';list.appendChild(fr);
  hdr('ДОБЫЧА');
  const tips=['Бревно рубится рукой, камень без кирки не даёт ничего. Деревянная кирка берёт камень и уголь.','Железная руда требует каменную кирку, золото и алмазы — железную. Руды ищите в пещерах: алмазы только у самого дна.','Факелы (уголь + палка) освещают пещеры и не дают монстрам появляться рядом.','Зомби и скелеты горят на солнце. Крипер взрывается рядом с вами.'];
  tips.forEach(t=>{const r=document.createElement('div');r.className='rec';r.innerHTML='<div class="nm">'+t+'</div>';list.appendChild(r);});
  bookBuilt=true;
}
function openBook(){if(!bookBuilt)buildBook();bookOpen=true;show('book',true);const si=$('recSearch');if(si){si.value='';filterRecipes('');}}
function closeBook(){bookOpen=false;show('book',false);}
function filterRecipes(q){
  q=(q||'').trim().toLowerCase();
  const list=$('recList');if(!list)return;
  list.querySelectorAll('.rec').forEach(row=>{
    const t=(row.textContent||'').toLowerCase();
    row.style.display=!q||t.includes(q)?'':'none';
  });
}
document.addEventListener('input',e=>{
  if(e.target&&e.target.id==='recSearch')filterRecipes(e.target.value);
  if(e.target&&e.target.id==='creSearch')filterCreative(e.target.value);
});
function filterCreative(q){
  q=(q||'').trim().toLowerCase();
  const pal=$('palette');if(!pal)return;
  pal.querySelectorAll('.s').forEach(el=>{
    const t=(el.title||'').toLowerCase();
    el.style.display=!q||t.includes(q)?'':'none';
  });
}

/* ---------- состояния ---------- */
function enterPlay(){
  if(!ready){showMsg('Мир ещё готовится. Подождите завершения загрузки.');return;}
  audioInit();show('menu',false);show('pause',false);show('inv',false);
  if(P.dead){state='dead';show('hud',false);show('dead',true);show('touch',false);return;}
  state='play';show('dead',false);show('hud',true);show('touch',IS_TOUCH);
  lockPointer();showName();invDirty=true;statCache='';
}
function pauseGame(){
  if(state!=='play'&&state!=='inv')return;
  if(state==='inv'){state='play';show('inv',false);show('cursor',false);}
  state='pause';breaking=false;useEnd();show('pause',true);$('pauseHint').textContent='Сложность: '+difficultyName()+' · Уровень '+(P.level|0)+(biomeNow>=0?' · '+BNAME[biomeNow]:'');
  if(document.pointerLockElement)document.exitPointerLock();
}
function resumeGame(){state='play';show('pause',false);closeBookSafe();breaking=false;lockPointer();}
function closeBookSafe(){if(bookOpen)closeBook();}
function toMenu(){
  saveGame();state='menu';breaking=false;show('hud',false);show('pause',false);show('inv',false);show('dead',false);show('menu',true);
  if(document.pointerLockElement)document.exitPointerLock();
  // bugfix: переоценивать кнопку после Save+Quit
  $('bPlay').textContent=loadSave()?'Продолжить мир':'Играть';
}

/* ---------- ввод ---------- */
addEventListener('keydown',e=>{
  if(e.target&&e.target.tagName==='INPUT')return;
  if(e.code==='F3'){e.preventDefault();debugOn=!debugOn;$('dbg').classList.toggle('hidden',!debugOn);return;}
  if(journalOpen){if(e.code==='Escape'||e.code==='KeyE'||e.code==='KeyJ'){e.preventDefault();closeJournal();}return;}
  if(bookOpen){if(e.code==='Escape'||e.code==='KeyE'){e.preventDefault();closeBook();}return;}
  if(state==='trade'&&(e.code==='Escape'||e.code==='KeyE')){e.preventDefault();closeTrade();return;}
  if(state==='inv'&&(e.code==='KeyE'||e.code==='Escape')){e.preventDefault();closeInv();return;}
  if(state==='inv'&&e.code.startsWith('Digit')){selectSlot(+e.code.slice(5)-1);renderInv();return;}
  if(state==='pause'&&e.code==='Escape'){resumeGame();return;}
  if(state==='play'&&dragMode&&e.code==='Escape'){pauseGame();return;}
  if(state!=='play')return;
  if(e.code==='Space'||e.code.startsWith('Arrow')||e.code==='Tab')e.preventDefault();
  if(e.repeat)return;
  keys[e.code]=true;
  if(e.code==='Space')jumpPress();
  if(e.code==='KeyF'&&!survival())setFly(!P.fly);
  if(e.code==='KeyE')openInv('inv');
  if(e.code==='KeyJ')openJournal();
  if(e.code==='KeyQ')dropHeld(e.shiftKey);
  if(e.code==='KeyX'&&state==='play'){
    const a=inv[sel];
    // v6.1: в левую руку только факел и щит
    if(offArr[0]&&offArr[0].ench&&offArr[0].ench.curse_binding&&survival()){showMsg('Проклятие несъёмности не позволяет убрать щит');}
    else if(a&&!(a.id===ID.TORCH||(items[a.id]&&items[a.id].shield))){showMsg('В левую руку — только факел или щит');}
    else{inv[sel]=offArr[0];offArr[0]=a;invDirty=true;handLId=-2;handId=-2;sfx('stone',.5,1.4);}
  }
  if(e.code==='KeyP')pauseGame();
  if(e.code.startsWith('Digit')){const n=+e.code.slice(5);if(n>=1&&n<=9)selectSlot(n-1);}
});
addEventListener('keyup',e=>{keys[e.code]=false;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;breaking=false;useEnd();if(state==='play')pauseGame();});
addEventListener('wheel',e=>{if(state==='play')selectSlot(sel+(e.deltaY>0?1:-1));},{passive:true});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointermove',e=>{
  lastPtr={x:e.clientX,y:e.clientY};
});
document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement===canvas){dragMode=false;}
  else if(state==='play'&&!dragMode&&!IS_TOUCH)pauseGame();
});
document.addEventListener('pointerlockerror',()=>{dragMode=true;});
let drag=null,lookId=null,lx=0,ly=0;
const SENS=.0022;
canvas.addEventListener('pointerdown',e=>{
  if(state!=='play')return;
  if(e.pointerType==='touch'){if(lookId===null){lookId=e.pointerId;lx=e.clientX;ly=e.clientY;canvas.setPointerCapture(e.pointerId);}return;}
  if(dragMode){drag={x:e.clientX,y:e.clientY,moved:false,btn:e.button};canvas.setPointerCapture(e.pointerId);return;}
  if(e.button===0)pressAttack();else if(e.button===2)useStart();
});
canvas.addEventListener('pointermove',e=>{
  if(state!=='play')return;
  if(e.pointerType==='touch'){
    if(e.pointerId!==lookId)return;
    P.yaw-=(e.clientX-lx)*.005;P.pitch=Math.max(-1.55,Math.min(1.55,P.pitch-(e.clientY-ly)*.005));lx=e.clientX;ly=e.clientY;return;
  }
  if(document.pointerLockElement===canvas){P.yaw-=e.movementX*SENS;P.pitch=Math.max(-1.55,Math.min(1.55,P.pitch-e.movementY*SENS));}
  else if(drag){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>5)drag.moved=true;
    if(drag.moved){P.yaw-=(e.movementX||0)*SENS;P.pitch=Math.max(-1.55,Math.min(1.55,P.pitch-(e.movementY||0)*SENS));}
  }
});
function endPointer(e){
  if(e.pointerType==='touch'){if(e.pointerId===lookId)lookId=null;return;}
  if(drag){if(!drag.moved){if(drag.btn===0)pressAttack();else pressUse();}drag=null;}
  breaking=false;useEnd();
}
canvas.addEventListener('pointerup',endPointer);
canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('lostpointercapture',()=>{breaking=false;useEnd();if(drag)drag=null;if(lookId!==null)lookId=null;});
function hold(id,down,up){
  const el=$(id);
  el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();el.setPointerCapture(e.pointerId);el.classList.add('down');down();});
  const end=()=>{el.classList.remove('down');up&&up();};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('lostpointercapture',()=>{el.classList.remove('down');up&&up();});
}
hold('tJump',()=>{keys.jump=true;jumpPress();},()=>{keys.jump=false;});
hold('tDown',()=>{keys.down=true;},()=>{keys.down=false;});
hold('tBreak',()=>pressAttack(),()=>{breaking=false;});
hold('tPlace',()=>useStart(),()=>useEnd());
hold('tFly',()=>{if(!survival())setFly(!P.fly);});
hold('tInv',()=>openInv('inv'));
hold('tMenu',()=>pauseGame());
(function(){
  const joy=$('joy'),knob=$('joyK');let id=null,cx=0,cy=0;
  const set=(x,y)=>{let dx=x-cx,dy=y-cy;const l=Math.hypot(dx,dy),R=48;if(l>R){dx*=R/l;dy*=R/l;}knob.style.transform='translate('+dx+'px,'+dy+'px)';mv.x=dx/R;mv.y=dy/R;};
  joy.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();id=e.pointerId;joy.setPointerCapture(id);const r=joy.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;set(e.clientX,e.clientY);});
  joy.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e.clientX,e.clientY);});
  const end=e=>{if(e.pointerId!==id)return;id=null;mv.x=mv.y=0;knob.style.transform='';};
  joy.addEventListener('pointerup',end);joy.addEventListener('pointercancel',end);
})();
function setMode(m){
  gameMode=m;$('mSurv').classList.toggle('on',m==='survival');$('mCre').classList.toggle('on',m==='creative');
  if(m==='creative'){P.hp=20;P.food=20;}else setFly(false);statDirty=true;statCache='';
}
function difficultyName(){return ['Мирная','Лёгкая','Обычная','Сложная'][difficulty]||'Обычная';}
function setDifficulty(d){
  difficulty=Math.max(0,Math.min(3,d|0));
  for(let i=0;i<=3;i++){const el=$('d'+i);if(el)el.classList.toggle('on',i===difficulty);}
  const ph=$('pauseHint');if(ph)ph.textContent='Сложность: '+difficultyName();
  if(difficulty===0)showMsg('Мирная сложность — монстры не появляются');
  else if(difficulty===3)showMsg('Сложная — больше монстров и урона');
  else showMsg('Сложность: '+difficultyName());
}
/* v5.1: скины */
const SKIN_PRESETS=[
  {shirt:'#2aa7a7',pants:'#3b3f96'},
  {shirt:'#c45c2a',pants:'#2a3a4a'},
  {shirt:'#5a8a3a',pants:'#5a3a2a'},
  {shirt:'#8a4aaa',pants:'#1a1a2a'}
];
function applySkin(preset,shirt,pants){
  if(!P.skin)P.skin={preset:0,shirt:'#2aa7a7',pants:'#3b3f96'};
  if(preset!=null){P.skin.preset=preset;P.skin.shirt=SKIN_PRESETS[preset].shirt;P.skin.pants=SKIN_PRESETS[preset].pants;}
  if(shirt)P.skin.shirt=shirt;
  if(pants)P.skin.pants=pants;
  const ss=$('skinShirt'),sp=$('skinPants');
  if(ss)ss.value=P.skin.shirt;if(sp)sp.value=P.skin.pants;
  for(let i=0;i<4;i++){const el=$('sk'+i);if(el)el.classList.toggle('on',P.skin.preset===i);}
  try{localStorage.setItem('kubomir_skin',JSON.stringify(P.skin));}catch(e){}
  if(state==='inv')renderInv();
}
function setTheme(name){
  document.body.dataset.theme=name==='dark'?'':name;
  ['thDark','thLight','thClassic'].forEach(id=>{const el=$(id);if(el)el.classList.toggle('on',(name==='dark'&&id==='thDark')||(name==='light'&&id==='thLight')||(name==='classic'&&id==='thClassic'));});
  try{localStorage.setItem('kubomir_theme',name);}catch(e){}
}
$('thDark').addEventListener('click',()=>setTheme('dark'));
$('thLight').addEventListener('click',()=>setTheme('light'));
$('thClassic').addEventListener('click',()=>setTheme('classic'));
try{const th=localStorage.getItem('kubomir_theme');if(th)setTheme(th);}catch(e){}
for(let i=0;i<4;i++){const el=$('sk'+i);if(el)el.addEventListener('click',()=>applySkin(i));}
const _ss=$('skinShirt'),_sp=$('skinPants');
if(_ss)_ss.addEventListener('input',()=>applySkin(null,_ss.value,null));
if(_sp)_sp.addEventListener('input',()=>applySkin(null,null,_sp.value));
try{const sk=JSON.parse(localStorage.getItem('kubomir_skin')||'null');if(sk){P.skin=sk;applySkin(null,sk.shirt,sk.pants);}}catch(e){}

$('d0').addEventListener('click',()=>setDifficulty(0));
$('d1').addEventListener('click',()=>setDifficulty(1));
$('d2').addEventListener('click',()=>setDifficulty(2));
$('d3').addEventListener('click',()=>setDifficulty(3));
$('mSurv').addEventListener('click',()=>setMode('survival'));
$('mCre').addEventListener('click',()=>setMode('creative'));
$('bPlay').addEventListener('click',enterPlay);
$('bNew').addEventListener('click',()=>{
  const t=$('seedIn').value.trim();
  try{localStorage.removeItem(SAVE_KEY);for(const k of BAK_KEYS)localStorage.removeItem(k);localStorage.removeItem(BAK_KEY);}catch(e){}saveRaw=null;idbDel(SAVE_KEY);idbDel(BAK_KEY);for(const k of BAK_KEYS)idbDel(k);
  ready=false;startWorld(t?strHash(t):(Math.random()*2147483647)|0,null);
});
$('bResume').addEventListener('click',resumeGame);
$('bMorning').addEventListener('click',()=>{timeOfDay=.06;});
$('bNight').addEventListener('click',()=>{timeOfDay=.75;});
$('bWx').addEventListener('click',()=>{WX.mode=(WX.mode+1)%4;$('bWx').textContent='Погода: '+WMODES[WX.mode];});
$('volume').value=Math.round(masterVolume*100);$('volVal').textContent=Math.round(masterVolume*100)+'%';$('quality').value=quality;
$('rd').max=String(MAX_RENDER_DISTANCE);
$('rd').value=String(clampRenderDistance(rd));
$('rdVal').textContent=String(clampRenderDistance(rd));
$('rd').addEventListener('input',e=>{rd=clampRenderDistance(e.target.value);e.target.value=String(rd);$('rdVal').textContent=String(rd);});

/* v5 UI: подсказки в меню */
const menuTips=['Совет: факелы отпугивают монстров','Совет: удочка ловит у воды (ПКМ)','Совет: зелья крафтятся из миски + ингредиент','Совет: волки злятся стаей','Совет: в глубоком океане есть руины','Совет: незерит сильнее алмаза'];
(function cycleMenuHint(){const el=$('menuHint');if(!el)return;let i=0;el.textContent=menuTips[0];setInterval(()=>{i=(i+1)%menuTips.length;el.textContent=menuTips[i];},5000);})();
$('volume').addEventListener('input',e=>{masterVolume=Math.max(0,Math.min(1,(+e.target.value||0)/100));$('volVal').textContent=Math.round(masterVolume*100)+'%';if(master)master.gain.setTargetAtTime(masterVolume,AC.currentTime,.04);});
$('volMusic').addEventListener('input',e=>{musicVolume=Math.max(0,Math.min(1,(+e.target.value||0)/100));$('musVal').textContent=Math.round(musicVolume*100)+'%';if(musicGain)musicGain.gain.setTargetAtTime(musicVolume,AC.currentTime,.04);});
$('volSfx').addEventListener('input',e=>{sfxVolume=Math.max(0,Math.min(1,(+e.target.value||0)/100));$('sfxVal').textContent=Math.round(sfxVolume*100)+'%';if(sfxBus)sfxBus.gain.setTargetAtTime(sfxVolume,AC.currentTime,.04);});
$('volWx').addEventListener('input',e=>{wxVolume=Math.max(0,Math.min(1,(+e.target.value||0)/100));$('wxVolVal').textContent=Math.round(wxVolume*100)+'%';if(wxBus)wxBus.gain.setTargetAtTime(wxVolume,AC.currentTime,.04);});
$('quality').addEventListener('input',e=>{quality=Math.max(1,Math.min(3,+e.target.value||2));applyQuality();});
$('bSave').addEventListener('click',()=>{$('pauseHint').textContent=saveGame()?'Сохранение отправлено в хранилище':'Не удалось сохранить: хранилище недоступно';});
$('bQuit').addEventListener('click',toMenu);
$('bInvClose').addEventListener('click',closeInv);
$('bHalf').addEventListener('click',()=>{halfMode=!halfMode;$('bHalf').classList.toggle('on',halfMode);});
$('bBookI').addEventListener('click',openBook);
$('bBookP').addEventListener('click',openBook);
$('bBookClose').addEventListener('click',closeBook);
$('bJournalI').addEventListener('click',openJournal);
$('bJournalP').addEventListener('click',()=>{show('pause',false);if(state==='pause')state='play';openJournal();});
$('bJournalClose').addEventListener('click',closeJournal);
$('bTradeClose').addEventListener('click',closeTrade);
$('bRespawn').addEventListener('click',respawn);

/* ================= ПОГОДА ================= */
/* state: 0 ясно, 1 дождь, 2 гроза. mode: 0 авто, 1 ясно, 2 дождь, 3 гроза (ручной выбор в паузе).
   kind (по биому игрока): 0 сухо (пустыня, бесплодные земли), 1 дождь, 2 снег. sky = затемнение неба, pk = сила осадков */
const WX={state:0,timer:150+Math.random()*150,sky:0,pk:0,kind:1,mode:0,flash:0,bolt:6,expo:1,bolts:[],lab:''};
const WMODES=['Авто','Ясно','Дождь','Гроза'];
const WR=16,wxTop=new THREE.Color(),wxBot=new THREE.Color(),wxFl=new THREE.Color(.86,.9,1);
sunMesh.material.transparent=true;moonMesh.material.transparent=true;
function ceilAt(x,z){
  const fx=Math.floor(x),fz=Math.floor(z),c=world.chunks.get(K(fx>>4,fz>>4));if(!c)return null;
  const i=(fx&15)+(fz&15)*16;let t=c.top[i]+1;
  if(t<=SEA){const w=c.d[i+SEA*256];if(w===ID.WATER||w===ID.ICE)t=SEA+1;}
  return t;
}
function mkPrecip(n,snow){
  const A={x:new Float32Array(n),y:new Float32Array(n),z:new Float32Array(n),c:new Float32Array(n),v:new Float32Array(n),ph:new Float32Array(n),h:new Uint8Array(n),n:n,snow:snow};
  for(let i=0;i<n;i++){A.v[i]=snow?1.4+Math.random()*1.2:20+Math.random()*9;A.ph[i]=Math.random()*6.28;A.h[i]=1;A.c[i]=-1e3;A.y[i]=-1e3;}
  const g=new THREE.BufferGeometry(),pos=new Float32Array(n*(snow?3:6));
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setDrawRange(0,0);
  const o=snow?new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:2.6,sizeAttenuation:false,transparent:true,opacity:.92,fog:false,depthWrite:false}))
    :new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xa8c0ff,transparent:true,opacity:.5,fog:false,depthWrite:false}));
  o.frustumCulled=false;o.renderOrder=4;o.visible=false;scene.add(o);
  A.g=g;A.pos=pos;A.o=o;return A;
}
const rainA=mkPrecip(1100,false),snowA=mkPrecip(900,true);
function dropSpawn(A,i,cam,fresh){
  const x=cam.x+(Math.random()*2-1)*WR,z=cam.z+(Math.random()*2-1)*WR,c=ceilAt(x,z);
  A.x[i]=x;A.z[i]=z;
  if(c===null){A.h[i]=1;A.c[i]=-1e3;A.y[i]=cam.y;return;}
  const y=fresh?cam.y-8+Math.random()*24:cam.y+10+Math.random()*6;
  A.c[i]=c;
  if(y<c||c>cam.y+18){A.h[i]=1;A.y[i]=c;return;}
  A.h[i]=0;A.y[i]=y;
}
function stepPrecip(A,dt,cam,cnt,t){
  let bud=140;const pos=A.pos,snow=A.snow;
  for(let i=0;i<cnt;i++){
    let rs=0;
    if(A.h[i])rs=2;
    else{
      const y=A.y[i]-A.v[i]*dt;
      if(snow){A.x[i]+=Math.sin(t*.9+A.ph[i])*.4*dt;A.z[i]+=Math.cos(t*.7+A.ph[i]*1.3)*.35*dt;}
      const dx=A.x[i]-cam.x,dz=A.z[i]-cam.z;
      if(dx>WR||dx<-WR||dz>WR||dz<-WR||y<cam.y-18)rs=2;
      else if(y<A.c[i])rs=1;
      else A.y[i]=y;
    }
    if(rs){
      if(bud<=0)A.h[i]=1;
      else{
        bud--;
        if(rs===1&&!snow&&parts.length<90){const dx=A.x[i]-cam.x,dz=A.z[i]-cam.z;if(dx*dx+dz*dz<100&&Math.random()<.2)spawnParts(Math.floor(A.x[i]),A.c[i]-.5,Math.floor(A.z[i]),ID.WATER,1);}
        dropSpawn(A,i,cam,rs===2);
      }
    }
    if(snow){const j=i*3;if(A.h[i]){pos[j]=pos[j+2]=0;pos[j+1]=-1e4;}else{pos[j]=A.x[i];pos[j+1]=A.y[i];pos[j+2]=A.z[i];}}
    else{const j=i*6;if(A.h[i]){pos[j]=pos[j+3]=0;pos[j+1]=pos[j+4]=-1e4;pos[j+2]=pos[j+5]=0;}else{pos[j]=A.x[i];pos[j+1]=A.y[i];pos[j+2]=A.z[i];pos[j+3]=A.x[i]+.12;pos[j+4]=A.y[i]+.9;pos[j+5]=A.z[i]+.06;}}
  }
  A.g.attributes.position.needsUpdate=true;A.g.setDrawRange(0,snow?cnt:cnt*2);
}
function precipKind(col){
  const b=col.biome;
  if(b===BIOME.DESERT||b===BIOME.BADLANDS)return 0;
  if(b===BIOME.TAIGA||b===BIOME.TUNDRA||col.temp<-.2||(b===BIOME.MOUNTAIN&&col.h>=SEA+30-col.temp*40))return 2;
  return 1;
}
/* молния */
const boltGeo=new THREE.BoxGeometry(.32,.32,1),boltMat=new THREE.MeshBasicMaterial({color:0xeef2ff,fog:false});
function strike(x,z){
  const c=ceilAt(x,z);if(c===null)return;
  const yt=H+14,n=14,g=new THREE.Group();let px=x,pz=z,py=yt;
  for(let k=0;k<n;k++){
    const ny=yt-(yt-c)*(k+1)/n,last=k===n-1,nx=last?x:x+(Math.random()-.5)*6,nz=last?z:z+(Math.random()-.5)*6;
    const len=Math.hypot(nx-px,ny-py,nz-pz),m=new THREE.Mesh(boltGeo,boltMat);
    m.position.set((px+nx)/2,(py+ny)/2,(pz+nz)/2);m.scale.set(1,1,len+.2);m.lookAt(nx,ny,nz);g.add(m);
    px=nx;py=ny;pz=nz;
  }
  scene.add(g);WX.bolts.push({g:g,t:.38});
  WX.flash=1;setTimeout(function(){WX.flash=Math.max(WX.flash,.85);},130);
  const dist=Math.hypot(x-P.x,z-P.z);
  setTimeout(function(){sfxThunder(Math.max(.25,1-dist/110));},Math.min(2500,dist/55*1000));
  spawnParts(Math.floor(x),c-.5,Math.floor(z),-2,12);
  if(survival()&&!P.dead&&dist<2.8&&Math.abs(P.y-c)<4)hurtPlayer(6,x,z,'Поражён молнией');
  for(const m of mobs.slice())if(Math.hypot(m.x-x,m.z-z)<3.5)damageMob(m,12,x,z);
}
function sfxThunder(v){
  if(!AC)return;const t=AC.currentTime,s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  s.buffer=noiseBuf;s.loop=true;f.type='lowpass';f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(70,t+2.8);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(1.3*v,t+.06);g.gain.exponentialRampToValueAtTime(.55*v,t+.5);g.gain.exponentialRampToValueAtTime(.001,t+3);
  s.connect(f);f.connect(g);g.connect(master);s.start(t);s.stop(t+3.1);
  voice('sine',70,28,1.6,.5*v,200);
}
/* фоновый шум дождя и ветра */
let rainG=null,windG=null;
/* v5: эмбиент-звук биомов — кроссфейд 0.8 с */
const AMB={
  cur:-1, // 0 forest, 1 cave, 2 swamp, 3 nether, 4 ocean, -1 none
  nodes:{}, // id -> {g, sources[]}
  targetGains:{},
  ready:false
};
function ambMakeNoiseBuf(sec){
  const n=AC.sampleRate*sec,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return b;
}
function ambEnsure(){
  if(!AC||AMB.ready)return;AMB.ready=true;
  const noise=ambMakeNoiseBuf(3);
  function chain(filterType,freq,q,baseGain){
    const s=AC.createBufferSource();s.buffer=noise;s.loop=true;
    const f=AC.createBiquadFilter();f.type=filterType;f.frequency.value=freq;f.Q.value=q||0.7;
    const g=AC.createGain();g.gain.value=0;
    s.connect(f);f.connect(g);g.connect(master);s.start(0,Math.random()*2);
    return {g:g,f:f,s:s,base:baseGain||0.08};
  }
  // 0 forest: soft noise + bird-like FM
  const forest=chain('bandpass',1800,0.6,0.04);
  const bird=AC.createOscillator();bird.type='sine';bird.frequency.value=1400;
  const birdFM=AC.createOscillator();birdFM.frequency.value=4.5;
  const birdFMg=AC.createGain();birdFMg.gain.value=180;
  birdFM.connect(birdFMg);birdFMg.connect(bird.frequency);
  const birdG=AC.createGain();birdG.gain.value=0;
  const birdFilter=AC.createBiquadFilter();birdFilter.type='bandpass';birdFilter.frequency.value=2200;birdFilter.Q.value=4;
  bird.connect(birdFilter);birdFilter.connect(birdG);birdG.connect(master);
  bird.start();birdFM.start();
  AMB.nodes[0]={g:forest.g,extraG:birdG,base:0.045,extraBase:0.025,f:forest.f};
  // 1 cave: low hum + drip bursts via gain pulses
  const cave=chain('lowpass',220,0.9,0.06);
  AMB.nodes[1]={g:cave.g,base:0.07,f:cave.f,dripT:0};
  // 2 swamp: sawtooth croak via LFO
  const swampOsc=AC.createOscillator();swampOsc.type='sawtooth';swampOsc.frequency.value=110;
  const swampLFO=AC.createOscillator();swampLFO.frequency.value=1.8;
  const swampLFOg=AC.createGain();swampLFOg.gain.value=40;
  swampLFO.connect(swampLFOg);swampLFOg.connect(swampOsc.frequency);
  const swampF=AC.createBiquadFilter();swampF.type='lowpass';swampF.frequency.value=400;
  const swampG=AC.createGain();swampG.gain.value=0;
  swampOsc.connect(swampF);swampF.connect(swampG);swampG.connect(master);
  swampOsc.start();swampLFO.start();
  const swampNoise=chain('bandpass',600,0.5,0.03);
  AMB.nodes[2]={g:swampG,extraG:swampNoise.g,base:0.035,extraBase:0.02};
  // 3 nether: rumble + wind
  const neth=chain('lowpass',140,0.8,0.08);
  const nethW=chain('bandpass',900,0.4,0.04);
  AMB.nodes[3]={g:neth.g,extraG:nethW.g,base:0.09,extraBase:0.035};
  // 4 ocean: waves — noise + LFO on filter
  const ocean=chain('bandpass',500,0.7,0.06);
  const oceanLFO=AC.createOscillator();oceanLFO.frequency.value=0.12;
  const oceanLG=AC.createGain();oceanLG.gain.value=280;
  oceanLFO.connect(oceanLG);oceanLG.connect(ocean.f.frequency);oceanLFO.start();
  AMB.nodes[4]={g:ocean.g,base:0.07,f:ocean.f};
}
function ambKindFromWorld(){
  if(!world||state==='menu')return -1;
  if(dimension==='nether')return 3;
  const col=world.column(Math.floor(P.x),Math.floor(P.z));
  const under=!exposedSky(P.x,P.y+1.2,P.z)&&P.y<col.h-3;
  if(under)return 1;
  const b=col.biome;
  if(b===BIOME.OCEAN||b===BIOME.BEACH||b===BIOME.RIVER||b===BIOME.MANGROVE)return 4;
  if(b===BIOME.SWAMP)return 2;
  if(b===BIOME.FOREST||b===BIOME.BIRCH||b===BIOME.JUNGLE||b===BIOME.PLAINS||b===BIOME.SAVANNA||b===BIOME.CHERRY)return 0;
  // ice spikes / tundra → quiet (none) or cave-like cold
  if(b===BIOME.ICE_SPIKES||b===BIOME.TUNDRA)return -1;
  return -1;
}
function updateAmbient(dt){
  if(!AC)return;ambEnsure();
  const want=ambKindFromWorld();
  const t=AC.currentTime,xf=0.8;
  // v6.1: под землёй природа/погода затихают
  let depthMul=1;
  if(world&&dimension==='overworld'){
    const col=world.column(Math.floor(P.x),Math.floor(P.z));
    const under=!exposedSky(P.x,P.y+1.2,P.z);
    if(under){
      const depth=Math.max(0,(col.h||SEA)-(P.y|0));
      depthMul=Math.max(0.05,1-depth/28);
    }
  }
  for(const id in AMB.nodes){
    const n=AMB.nodes[id],on=+id===want;
    // cave node (1) stays audible underground; surface ambients fade
    const surfaceish=(+id!==1);
    const mul=surfaceish?depthMul:1;
    const tg=on?(n.base||0.05)*mul:0;
    n.g.gain.setTargetAtTime(tg,t,xf/3);
    if(n.extraG)n.extraG.gain.setTargetAtTime(on?(n.extraBase||0.02)*mul:0,t,xf/3);
  }
  // cave drips
  if(want===1&&AMB.nodes[1]){
    AMB.nodes[1].dripT=(AMB.nodes[1].dripT||0)-dt;
    if(AMB.nodes[1].dripT<=0){
      AMB.nodes[1].dripT=1.5+Math.random()*3.5;
      try{
        const o=AC.createOscillator();o.type='sine';o.frequency.value=800+Math.random()*600;
        const g=AC.createGain();g.gain.setValueAtTime(0.001,t);g.gain.exponentialRampToValueAtTime(0.08,t+0.02);g.gain.exponentialRampToValueAtTime(0.001,t+0.18);
        o.connect(g);g.connect(master);o.start(t);o.stop(t+0.2);
      }catch(e){}
    }
  }
  AMB.cur=want;
}

function wxAudio(){
  if(!AC||rainG)return;
  const n=AC.sampleRate*3,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const mk=(type,fr,q)=>{const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fr;f.Q.value=q||.7;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(wxBus||master);s.start(0,Math.random()*2);return {g:g,f:f};};
  const r=mk('bandpass',2600,.45);rainG=r.g;
  const w=mk('lowpass',420,.8);windG=w.g;
  const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.13;lg.gain.value=.03;lfo.connect(lg);lg.connect(windG.gain);lfo.start();
}
function updateWeather(dt,sim,st){
  const cam=camera.position;
  if(sim&&(dimension==='end'||dimension==='aether')){WX.state=0;WX.sky=0;WX.pk=0;WX.flash=0;WX.kind=0;WX.T=0;}
  if(sim&&dimension!=='end'&&dimension!=='aether'){
    if(WX.mode===0){
      WX.timer-=dt;
      if(WX.timer<=0){
        if(WX.state===0){WX.state=Math.random()<.3?2:1;WX.timer=100+Math.random()*160;}
        else{WX.state=0;WX.timer=160+Math.random()*260;}
      }
    }
    const T=WX.mode>0?WX.mode-1:WX.state,lv=T===0?0:T===1?.62:1,k=Math.min(1,dt*.3);
    WX.sky+=(lv*(WX.kind?1:.4)-WX.sky)*k;
    WX.pk+=(lv*(WX.kind?1:0)-WX.pk)*k;
    WX.T=T;
    if(T===2&&WX.kind===1&&WX.pk>.55&&state==='play'){
      WX.bolt-=dt;
      if(WX.bolt<=0){WX.bolt=3+Math.random()*13;const a=Math.random()*6.283,r=14+Math.random()*70;strike(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r);}
    }
    WX.expo+=((exposedSky(P.x,P.y+1.6,P.z)?1:0)-WX.expo)*Math.min(1,dt*3);
  }
  for(let i=WX.bolts.length-1;i>=0;i--){
    const b=WX.bolts[i];b.t-=dt;b.g.visible=b.t>.28||Math.floor(b.t*30)%2===0;
    if(b.t<=0){scene.remove(b.g);WX.bolts.splice(i,1);}
  }
  WX.flash=Math.max(0,WX.flash-dt*3.5);
  $('flash').style.opacity=WX.flash*.45;
  /* осадки */
  let under=true;
  if(st!=='menu'&&world){const cv=ceilAt(P.x,P.z);under=cv!==null&&cv>cam.y+14;}
  const on=!under&&WX.pk>.03&&st!=='menu';
  rainA.o.visible=on&&WX.kind===1;snowA.o.visible=on&&WX.kind===2;
  if(on&&sim){
    const cnt=Math.floor(rainA.n*Math.min(1,WX.pk*1.1)),sc=Math.floor(snowA.n*Math.min(1,WX.pk*1.1)),t=performance.now()/1000;
    if(WX.kind===1)stepPrecip(rainA,dt,cam,cnt,t);else stepPrecip(snowA,dt,cam,sc,t);
  }
  /* звук */
  if(AC){
    wxAudio();
    if(rainG){
      const t=AC.currentTime,on2=sim&&st!=='menu';
      // v6.1: глубже под землёй — тише дождь/ветер
      let depthFade=1;
      if(world&&dimension==='overworld'){
        const col=world.column(Math.floor(P.x),Math.floor(P.z));
        if(!exposedSky(P.x,P.y+1.2,P.z)){
          const depth=Math.max(0,(col.h||SEA)-(P.y|0));
          depthFade=Math.max(0.02,1-depth/22);
        }
      }
      const rv=on2?.26*WX.pk*(WX.kind===1?1:0)*(.18+.82*WX.expo)*depthFade:0;
      const wv=on2?.03+(.16*WX.sky+(WX.kind===2?.1*WX.pk:0))*(.35+.65*WX.expo)*depthFade:0;
      rainG.gain.setTargetAtTime(rv,t,.4);windG.gain.setTargetAtTime(wv,t,.5);
    }
  }
  /* подпись рядом с часами */
  const T2=WX.T||0;
  const lab=WX.pk>.15?(WX.kind===2?'снег':(T2===2&&WX.pk>.6?'гроза':'дождь')):(WX.sky>.25?'пасмурно':'');
  if(lab!==WX.lab){WX.lab=lab;$('wxT').textContent=lab;}
}

/* ---------- небо и свет ---------- */
const cDayT=new THREE.Color(0x3f78c8),cDayB=new THREE.Color(0x9fd0f0),cNightT=new THREE.Color(0x02040a),cNightB=new THREE.Color(0x0a1226),cSet=new THREE.Color(0xf08a4b);
const tmpB=new THREE.Color(),sunV=new THREE.Vector3(),UWC=new THREE.Color(0x1d4fa8),LVC=new THREE.Color(0x8a2a08);
let dayF=1;
function updateSky(dt,uwMode){
  const ang=timeOfDay*Math.PI*2,sS=Math.sin(ang);
  dayF=Math.max(0,Math.min(1,(sS+.12)/.35));
  const w=Math.max(0,1-Math.abs(sS)/.28);
  domeMat.uniforms.uTop.value.lerpColors(cNightT,cDayT,dayF);
  tmpB.lerpColors(cNightB,cDayB,dayF).lerp(cSet,w*.7);
  domeMat.uniforms.uTop.value.lerp(cSet,w*.12);
  const ov=WX.sky;
  if(ov>.001){
    const dk=.14+.86*dayF;
    wxTop.setRGB(.34,.37,.43).multiplyScalar(dk);wxBot.setRGB(.58,.61,.66).multiplyScalar(dk);
    domeMat.uniforms.uTop.value.lerp(wxTop,ov*.9);tmpB.lerp(wxBot,ov*.85);
  }
  if(WX.flash>.01){tmpB.lerp(wxFl,Math.min(1,WX.flash*.8));domeMat.uniforms.uTop.value.lerp(wxFl,WX.flash*.6);}
  domeMat.uniforms.uBot.value.copy(tmpB);
  // v6: плавное освещение суток, читаемая ночь, тёплый рассвет/закат
  let dayVal=Math.min(1,(.12+.88*dayF)*(1-.42*ov)+WX.flash*.75);
  if(dayF<.3)dayVal=Math.max(0.16,dayVal);
  if(P.effects&&P.effects.night>0)dayVal=Math.max(dayVal,0.58);
  // Специальные измерения имеют собственную статичную атмосферу.
  if(dimension==='end'){
    dayVal=.18;U.uMoon.value=0;domeMat.uniforms.uTop.value.set(.055,.025,.11);tmpB.set(.13,.07,.21);domeMat.uniforms.uBot.value.copy(tmpB);
  }else if(dimension==='aether'){
    dayVal=.92;U.uMoon.value=0;domeMat.uniforms.uTop.value.set(.88,.78,.56);tmpB.set(.98,.92,.78);domeMat.uniforms.uBot.value.copy(tmpB);
  }
  // Нижний мир — постоянный тёплый полумрак
  else if(dimension==='nether'){
    // v6.1: отдельное тёмное небо Нижнего мира
    dayVal=0.22;U.uMoon.value=0.05;
    domeMat.uniforms.uTop.value.set(0.12,0.04,0.05);
    tmpB.set(0.18,0.06,0.05);
    domeMat.uniforms.uBot.value.copy(tmpB);
  }
  else U.uMoon.value=Math.max(0,1-dayF)*(1-ov*0.55);
  U.uDay.value=dayVal;
  const tOd=timeOfDay;
  const dawn=tOd>0.22&&tOd<0.32?1-Math.abs(tOd-0.27)/0.05:0;
  const dusk=tOd>0.68&&tOd<0.80?1-Math.abs(tOd-0.74)/0.06:0;
  const warm=Math.max(0,Math.min(1,Math.max(dawn,dusk,w*0.9)));
  if(dimension==='nether')U.uTint.value.set(1.05,0.55,0.42);
  else if(dimension==='end')U.uTint.value.set(.62,.44,.95);
  else if(dimension==='aether')U.uTint.value.set(1.12,1.02,.78);
  else if(dayF<0.18)U.uTint.value.set(0.48,0.56,0.92);
  else if(warm>0.05)U.uTint.value.set(1.12*warm+.58*(1-warm),0.72*warm+.68*(1-warm),0.48*warm+.95*(1-warm)*(1-.25*w));
  else U.uTint.value.set(.58+.42*dayF,.68+.32*dayF-.08*w,.88+.12*dayF-.25*w*dayF);
  sunMesh.material.opacity=dimension==='end'?0:dimension==='aether'?.12:Math.max(0,1-ov*.92);moonMesh.material.opacity=(dimension==='end'||dimension==='aether')?0:Math.max(0,1-ov*.92);
  skyCamera.quaternion.copy(camera.quaternion);
  skyCamera.projectionMatrix.copy(camera.projectionMatrix);
  skyCamera.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
  skyGroup.position.set(0,0,0);
  skyGroup.quaternion.identity();
  const skyRadius=360;
  sunV.set(Math.cos(ang),Math.sin(ang),.22).normalize().multiplyScalar(skyRadius);
  sunMesh.position.copy(sunV);
  moonMesh.position.copy(sunV).negate();
  sunMesh.quaternion.copy(skyCamera.quaternion);
  moonMesh.quaternion.copy(skyCamera.quaternion);
  // v5: созвездия — opacity и медленное вращение
  const starOp=Math.pow(1-dayF,2)*(1-ov);
  starMat.opacity=starOp;starLineMat.opacity=starOp*0.45;starGroup.rotation.y+=dt*0.005;
  const far=uwMode?(uwMode===2?8:26):Math.max(40,(rd*16-10)*(1-.38*ov)),near=uwMode?1:far*.5;
  U.uNear.value=near;U.uFar.value=far;
  const cameraFar=Math.max(520,rd*16+112);
  if(Math.abs(camera.far-cameraFar)>.1){camera.far=cameraFar;camera.updateProjectionMatrix();}
  if(uwMode===2)U.uFog.value.copy(LVC);else if(uwMode)U.uFog.value.copy(UWC).multiplyScalar(.4+.6*dayF);else U.uFog.value.copy(tmpB);
  cloudMat.color.setScalar((.22+.78*dayF)*(1-.5*ov));cloudMat.opacity=.88+.12*ov;
  clouds.position.set(camera.position.x,H+16,camera.position.z);
  cTex.offset.x=(camera.position.x+performance.now()*.0016)/CSIZE*.5;
  cTex.offset.y=-(camera.position.z)/CSIZE*.5;
  const hh=((timeOfDay-.25)*24+12+48)%24;
  $('clockT').textContent=String(Math.floor(hh)).padStart(2,'0')+':'+String(Math.floor((hh%1)*60)).padStart(2,'0');
  $('clock').classList.toggle('night',sS<0);
}

/* ---------- главный цикл ---------- */
function resize(){
  const w=Math.max(1,app.clientWidth),h=Math.max(1,app.clientHeight);
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();handCam.aspect=w/h;handCam.updateProjectionMatrix();
}
let appliedQuality=null;
function applyQuality(){
  const cap=Math.min(quality===1?1:quality===2?1.1:1.25,MAX_DEVICE_PIXEL_RATIO);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,cap));
  // WebGL antialias is fixed when the context is created; it is enabled there.
  resize();
  const names={1:'Низкое',2:'Среднее',3:'Высокое'};$('qualityVal').textContent=names[quality]||'Среднее';
  // Rebuild meshes only when the quality tier changes, never on a window resize.
  if(appliedQuality!==quality){
    appliedQuality=quality;
    if(world){for(const c of world.chunks.values()){if(c.meshed)world.dirty.add(K(c.cx,c.cz));}}
  }
}
addEventListener('resize',()=>{resize();});applyQuality();
let dynamicScale=1,dynamicResolutionT=0;
function updateDynamicResolution(dt){
  if(!IS_TOUCH)return;dynamicResolutionT+=dt;if(dynamicResolutionT<1.5)return;dynamicResolutionT=0;
  const next=fps<43?Math.max(.65,dynamicScale-.08):fps>57?Math.min(1,dynamicScale+.04):dynamicScale;
  if(next!==dynamicScale){dynamicScale=next;const cap=Math.min(quality===1?1:quality===2?1.1:1.25,MAX_DEVICE_PIXEL_RATIO);renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,cap)*dynamicScale);}
}
let last=performance.now(),fps=60,fpsA=0,fpsN=0,fpsT=0,menuYaw=0,autoSave=0,ready=false,biomeT=0,biomeHide=0,simAccumulator=0,frameCpuMs=0;
let frameStage='boot',frameIndex=0,frameSafeNotice=null;
const frameTaskFaults=Object.create(null);
function guardedFrameTask(name,fn,fallback){
  let f=frameTaskFaults[name];
  if(!f)f=frameTaskFaults[name]={streak:0,total:0,cooldownUntil:0,lastMessage:'',lastAt:0};
  if(frameIndex<f.cooldownUntil)return {ok:false,value:fallback,skipped:true};
  try{
    const value=fn();
    if(f.streak>0)f.streak=Math.max(0,f.streak-1);
    return {ok:true,value:value,skipped:false};
  }catch(err){
    f.streak++;f.total++;f.lastMessage=String(err&&err.message||err||'Unknown error').slice(0,220);f.lastAt=Date.now();
    try{recordLocalError(f.lastMessage,'frame-task:'+name,0,0);}catch(e){}
    console.warn('Kubomir isolated frame task:',name,err);
    // A persistently failing optional subsystem is quarantined temporarily;
    // the simulation/render loop continues instead of freezing the whole world.
    if(f.streak>=2){f.cooldownUntil=frameIndex+120;f.streak=0;showFrameNotice(name,f.lastMessage);}
    return {ok:false,value:fallback,skipped:false};
  }
}
function copyPhysicsErrorReport(button){
  const value=lastPhysicsErrorReport||'Кубомир: отчёт player-physics отсутствует';
  const ok=()=>{if(button)button.textContent='Отчёт скопирован';};
  const fail=()=>{if(button)button.textContent='Не удалось скопировать';};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(value).then(ok).catch(()=>{try{const ta=document.createElement('textarea');ta.value=value;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();ok();}catch(e){fail();}});}
  else{try{const ta=document.createElement('textarea');ta.value=value;document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();ok();}catch(e){fail();}}
}
function showFrameNotice(name,message){
  let n=document.getElementById('frameSoftNotice');
  if(!n){n=document.createElement('div');n.id='frameSoftNotice';n.style.cssText='position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:99998;max-width:min(92vw,680px);padding:9px 12px;background:rgba(60,35,8,.94);border:2px solid #e6a43b;color:#fff1d5;font:12px/1.4 monospace;text-align:center;box-shadow:0 4px 18px #0008;';document.body.appendChild(n);}
  n.dataset.module=name;n.replaceChildren();
  const label=document.createElement('span');
  if(name==='player-physics'){
    label.textContent='Ошибка шага физики перехвачена; позиция восстановлена, следующая попытка — на следующем тике. '+String(message||'').slice(0,180);
    n.title=lastPhysicsErrorReport||String(message||'');
    const copy=document.createElement('button');copy.className='btn sm';copy.textContent='Копировать отчёт';copy.style.cssText='margin-left:8px;white-space:nowrap;';
    copy.addEventListener('click',()=>copyPhysicsErrorReport(copy));n.append(label,copy);
  }else{
    label.textContent='Временно пропущен сбойный модуль: '+name+'. Игра продолжает работу. '+String(message||'').slice(0,130);
    n.appendChild(label);
  }
}
function clearFrameNotice(name){const n=document.getElementById('frameSoftNotice');if(n&&n.dataset.module===name)n.remove();}
let playerPhysicsFaultAt=0,playerPhysicsFaults=0;
function sanitizePlayerPhysicsState(){
  let repaired=false;
  const safeX=Number.isFinite(spawn&&spawn.x)?spawn.x:.5,safeY=Number.isFinite(spawn&&spawn.y)?spawn.y+2:42,safeZ=Number.isFinite(spawn&&spawn.z)?spawn.z:.5;
  if(!P||typeof P!=='object')throw new Error('player state is missing');
  const setNum=(key,value,min,max)=>{if(!Number.isFinite(P[key])||(min!==undefined&&P[key]<min)||(max!==undefined&&P[key]>max)){P[key]=value;repaired=true;}};
  setNum('x',safeX);setNum('y',safeY,-H*2,H*2);setNum('z',safeZ);
  setNum('vx',0,-100,100);setNum('vy',0,-100,100);setNum('vz',0,-100,100);
  setNum('yaw',0);setNum('pitch',0,-1.56,1.56);
  const defaults={hp:20,food:20,sat:5,exh:0,air:10,invuln:0,regen:0,starve:0,fishT:0,potT:0,bob:0,maxY:Number.isFinite(P.y)?P.y:safeY};
  for(const [key,value] of Object.entries(defaults))setNum(key,value);
  if(typeof P.ground!=='boolean'){P.ground=false;repaired=true;}
  if(typeof P.fly!=='boolean'){P.fly=false;repaired=true;}
  if(!P.effects||typeof P.effects!=='object'||Array.isArray(P.effects)){P.effects={speed:0,str:0,night:0};repaired=true;}
  for(const key of ['speed','str','night'])if(!Number.isFinite(P.effects[key])){P.effects[key]=0;repaired=true;}
  if(P.riding&&(!mobs.includes(P.riding)||!Number.isFinite(P.riding.x)||!Number.isFinite(P.riding.y)||!Number.isFinite(P.riding.z))){P.riding=null;repaired=true;}
  // mv and gamepadInput are stable const state objects; sanitize fields without rebinding them.
  for(const key of ['x','y'])if(!Number.isFinite(mv[key])){mv[key]=0;repaired=true;}
  for(const key of ['x','y'])if(!Number.isFinite(gamepadInput[key])){gamepadInput[key]=0;repaired=true;}
  return repaired;
}
let lastSafePlayerState=null,lastPhysicsErrorReport='';
function isSafePlayerState(v){
  if(!v||![v.x,v.y,v.z].every(Number.isFinite))return false;
  try{return !collides(v.x,v.y,v.z,.3,1.8);}catch(e){return false;}
}
function captureSafePlayerState(){
  const v={x:P.x,y:P.y,z:P.z,ground:!!P.ground};
  if(isSafePlayerState(v))lastSafePlayerState=v;
}
function runPlayerPhysicsStep(dt){
  const before={x:P.x,y:P.y,z:P.z,vx:P.vx,vy:P.vy,vz:P.vz,ground:P.ground};
  try{
    sanitizePlayerPhysicsState();
    updatePlayer(dt);
    if(!Number.isFinite(P.x)||!Number.isFinite(P.y)||!Number.isFinite(P.z)||!Number.isFinite(P.vx)||!Number.isFinite(P.vy)||!Number.isFinite(P.vz))throw new Error('player physics produced a non-finite position or velocity');
    captureSafePlayerState();
    playerPhysicsFaults=0;lastPhysicsErrorReport='';clearFrameNotice('player-physics');
    return true;
  }catch(err){
    playerPhysicsFaults++;
    const stack=String(err&&err.stack||err&&err.message||err||'Unknown physics error');
    const message=String(err&&err.message||err||'Unknown physics error').slice(0,220);
    lastPhysicsErrorReport='Кубомир v7.0.11 / player-physics\n'+stack;
    try{recordLocalError(lastPhysicsErrorReport,'player-physics',0,0);}catch(logErr){}
    console.error('Kubomir player physics step recovered',err);
    const candidates=[before,lastSafePlayerState];
    let restore=null;for(const candidate of candidates)if(isSafePlayerState(candidate)){restore=candidate;break;}
    if(!restore){
      const sx=safeSpawnX(),sz=safeSpawnZ();let sy=safeSpawnY();
      try{while(sy<H-3&&collides(sx,sy,sz,.3,1.8))sy+=.5;}catch(e){}
      restore={x:sx,y:Math.min(H-3,sy),z:sz,ground:false};
    }
    P.x=restore.x;P.y=restore.y;P.z=restore.z;P.ground=!!restore.ground;
    P.vx=0;P.vy=0;P.vz=0;P.riding=null;
    P.fishing=false;P.potT=0;eatT=0;bowT=0;
    simAccumulator=0;
    const now=Date.now();
    if(now-playerPhysicsFaultAt>1200){playerPhysicsFaultAt=now;showFrameNotice('player-physics','Шаг физики восстановлен, повторная попытка будет на следующем тике. Причина: '+message);}
    return false;
  }
}
function safeSpawnX(){return Number.isFinite(spawn&&spawn.x)?spawn.x:.5;}
function safeSpawnY(){return (Number.isFinite(spawn&&spawn.y)?spawn.y:40)+2;}
function safeSpawnZ(){return Number.isFinite(spawn&&spawn.z)?spawn.z:.5;}
function frameBody(now){
  const frameStart=performance.now();
  if(!world)return;
  if(document.visibilityState==='hidden'){last=now;simAccumulator=0;return;}
  const dt=Math.min(.05,(now-last)/1000);last=now;
  frameStage='gamepad';guardedFrameTask('gamepad',()=>pollGamepad(dt),null);
  fpsA+=dt;fpsN++;fpsT+=dt;if(fpsT>.5){fps=fpsN/fpsA;fpsA=fpsN=fpsT=0;}
  frameStage='dynamic-resolution';guardedFrameTask('dynamic-resolution',()=>updateDynamicResolution(dt),null);
  U.uTime.value=now/1000;
  const playing=state==='play',sim=playing||state==='inv';
  let pcx,pcz;
  if(state==='menu'){
    // v6.1: медленный кинематографичный облёт мира на фоне меню
    menuYaw+=dt*.038;
    const lookY=spawn.y+2;
    const rad=36+Math.sin(menuYaw*0.4)*6;
    // высота: над рельефом, чтобы не застревать в кронах
    let groundY=spawn.y;
    try{
      const col=world.column(Math.floor(spawn.x+Math.sin(menuYaw)*rad*0.3),Math.floor(spawn.z+Math.cos(menuYaw)*rad*0.3));
      if(col&&col.h)groundY=Math.max(groundY,col.h);
    }catch(e){}
    const camY=Math.max(groundY+18,spawn.y+16)+Math.sin(menuYaw*0.5)*3;
    const cx=spawn.x+Math.sin(menuYaw)*rad;
    const cz=spawn.z+Math.cos(menuYaw)*rad;
    camera.position.set(cx,camY,cz);
    camera.lookAt(spawn.x,lookY,spawn.z);
    camera.up.set(0,1,0);
    timeOfDay=(timeOfDay+dt/960)%1;
    // Stream from spawn, not the orbiting showcase camera: readiness is
    // measured around spawn and requires all 25 chunks in that 5x5 area.
    pcx=Math.floor(spawn.x)>>4;pcz=Math.floor(spawn.z)>>4;
  }else{
    pcx=Math.floor(P.x)>>4;pcz=Math.floor(P.z)>>4;
  }
  frameStage='chunk-stream';guardedFrameTask('chunk-stream',()=>stream(pcx,pcz,state==='menu'?10:5,state==='menu'?14:7),null);
  if(state==='menu'&&!ready){
    const n=readyCount(),sx=Math.floor(spawn.x)>>4,sz=Math.floor(spawn.z)>>4,center=world.chunks.get(K(sx,sz));
    $('loadBar').style.width=Math.round(n/9*100)+'%';
    const progress=$('loadProgressText');if(progress)progress.textContent='Подготовка мира: '+n+'/9 чанков';
    // Do not wait for the full render distance: the central chunk is safe once
    // its complete 3x3 data neighborhood exists and its own mesh is built.
    if(n>=9&&center&&center.meshed){
      ready=true;$('bPlay').disabled=false;$('bNew').disabled=false;
      $('bPlay').textContent=loadSave()?'Продолжить мир':'Играть';$('loadBar').style.width='100%';
      if(progress)progress.textContent='Мир готов. Можно играть.';
      const lcw=$('loadCubeWrap');if(lcw)lcw.classList.remove('on');
    }
  }
  if(sim){
    // Fixed 60 Hz player/physics step with a bounded accumulator.
    simAccumulator=Math.min(.12,simAccumulator+dt);
    const fixedDt=1/60;
    let physicsFault=false;
    while(simAccumulator>=fixedDt){
      const stepOk=runPlayerPhysicsStep(fixedDt);
      if(!stepOk){physicsFault=true;break;}
      simAccumulator-=fixedDt;
    }
    if(physicsFault)frameStage='physics-recovered';
    portalCooldown=Math.max(0,portalCooldown-dt);pearlCooldown=Math.max(0,pearlCooldown-dt);
    const feetBlock=world.get(Math.floor(P.x),Math.floor(P.y),Math.floor(P.z)),headBlock=world.get(Math.floor(P.x),Math.floor(P.y+1),Math.floor(P.z));
    const portalY=Math.floor(P.y),portalX=Math.floor(P.x),portalZ=Math.floor(P.z);const portalBlock=[world.get(portalX,portalY-1,portalZ),feetBlock,headBlock,world.get(portalX,portalY+2,portalZ)].find(b=>b===ID.NETHER_PORTAL||b===ID.END_PORTAL_TILE||b===ID.AETHER_PORTAL_TILE);
    const portalHere=portalBlock!==undefined;
    let portalNext=null;
    if(portalBlock===ID.NETHER_PORTAL)portalNext=dimension==='overworld'?'nether':'overworld';
    else if(portalBlock===ID.END_PORTAL_TILE)portalNext=dimension==='end'?'overworld':'end';
    else if(portalBlock===ID.AETHER_PORTAL_TILE)portalNext=dimension==='aether'?'overworld':'aether';
    if(portalAwaitExit){
      // После телепорта стояние внутри выходного портала не запускает обратный переход.
      if(!portalHere){portalAwaitExit=false;portalTimer=0;}
    }else if(portalHere&&portalCooldown<=0&&portalNext){
      portalTimer+=dt;
      if(portalTimer>=dimensionPortalEntryDelay(portalBlock))switchDimension(portalNext);
    }else portalTimer=0;
    timeOfDay=(timeOfDay+dt/480)%1;
    frameStage='simulation-systems';
    guardedFrameTask('furnaces',()=>updateFurnaces(dt),null);
    guardedFrameTask('crops',()=>updateCrops(dt),null);
    guardedFrameTask('fluids',()=>updateFluids(dt),null);
    guardedFrameTask('tnt',()=>updateTnt(dt),null);
    guardedFrameTask('dropped-items',()=>updateItems(dt),null);
    guardedFrameTask('mobs-ai',()=>updateMobs(dt,dayF),null);
    guardedFrameTask('v10-living-world',()=>{if(window.KubomirV9&&window.KubomirV9.update)window.KubomirV9.update(dt);},null);
    guardedFrameTask('fishing',()=>updateFishing(dt),null);
    guardedFrameTask('boss-ai',()=>updateBossSystem(dt),null);
    guardedFrameTask('villagers-ai',()=>updateVillagers(dt,dayF),null);
    autoSave+=dt;if(autoSave>=60){autoSave=0;guardedFrameTask('autosave',()=>saveGame(),null);}
    hurtFlash=Math.max(0,hurtFlash-dt*2.2);$('hurt').style.opacity=Math.min(1,hurtFlash);
    bobK+=((P.ground&&Math.hypot(P.vx,P.vz)>.6?1:0)-bobK)*Math.min(1,dt*9);
    if(prevPY!==null){const dy=P.y-prevPY;if(dy>.2&&dy<.7&&P.ground)camOff-=dy;}prevPY=P.y;
    camOff+=(0-camOff)*Math.min(1,dt*12);
    const bobY=Math.sin(P.bob*2)*.035*bobK;
    camera.position.set(P.x,P.y+1.62+bobY+camOff,P.z);camera.rotation.set(P.pitch,P.yaw,0);
    // v5: тень игрока
    if(state==='play'||state==='inv'){
      guardedFrameTask('player-shadow',()=>updateEntityShadow(playerShadow,P.x,P.y,P.z,dt,false),null);
      // bugfix: только тень игрока скрывается в полёте
      if(P.fly)playerShadow.visible=false;
    }else playerShadow.visible=false;
    if(state==='play'){
      const o=camera.position,cp=Math.cos(P.pitch),dx=-Math.sin(P.yaw)*cp,dy=Math.sin(P.pitch),dz=-Math.cos(P.yaw)*cp;
      target=guardedFrameTask('block-raycast',()=>world.raycast(o.x,o.y,o.z,dx,dy,dz,5.5),null).value;
      mobTarget=null;villagerTarget=null;
      guardedFrameTask('entity-targeting',()=>{
        for(const v of villagers){if(!v||!Number.isFinite(v.x)||!Number.isFinite(v.y)||!Number.isFinite(v.z))continue;if(Math.abs(v.x-o.x)>7||Math.abs(v.z-o.z)>7)continue;const t=rayBox(o.x,o.y,o.z,dx,dy,dz,[v.x-.38,v.y,v.z-.38],[v.x+.38,v.y+2.05,v.z+.38]);if(t!==null&&t<=5.2&&(!villagerTarget||t<villagerTarget.t))villagerTarget={t:t,v:v};}
        for(const m of mobs){
          if(!m||!Number.isFinite(m.x)||!Number.isFinite(m.y)||!Number.isFinite(m.z)||!Number.isFinite(m.hw)||!Number.isFinite(m.h))continue;
          if(Math.abs(m.x-o.x)>7||Math.abs(m.z-o.z)>7)continue;
          const t=rayBox(o.x,o.y,o.z,dx,dy,dz,[m.x-m.hw,m.y,m.z-m.hw],[m.x+m.hw,m.y+m.h,m.z+m.hw]);
          if(t!==null&&t<=4.5&&(!mobTarget||t<mobTarget.t))mobTarget={t:t,mob:m};
        }
      },null);
      const mobFirst=mobTarget&&(!target||mobTarget.t<target.t),villagerFirst=villagerTarget&&(!target||villagerTarget.t<target.t)&&(!mobFirst||villagerTarget.t<mobTarget.t);
      if(target&&!mobFirst&&!villagerFirst){selBox.visible=true;fitBoxToBlock(selBox,target.x,target.y,target.z,target.b,1.006);}else selBox.visible=false;
      guardedFrameTask('block-breaking',()=>updateBreak(dt),null);
      const run=(keys.ControlLeft||(!P.fly&&(keys.ShiftLeft||keys.ShiftRight)))&&Math.hypot(P.vx,P.vz)>5;
      camera.fov+=((run?82:75)-bowT*9-camera.fov)*Math.min(1,dt*8);camera.updateProjectionMatrix();
    }else{selBox.visible=false;crackMesh.visible=false;}
    biomeT-=dt;
    if(biomeT<=0){
      biomeT=.5;
      guardedFrameTask('biome-sampling',()=>{const pcol=world.column(Math.floor(P.x),Math.floor(P.z)),b=pcol.biome;WX.kind=(dimension==='nether'||dimension==='end'||dimension==='aether')?0:precipKind(pcol);if(dimension==='nether'||dimension==='end'||dimension==='aether'){WX.state=0;WX.sky=0;WX.pk=0;WX.flash=0;}if(b!==biomeNow){biomeNow=b;const e=$('biome');e.textContent=BNAME[b];e.classList.add('on');e.style.opacity='';biomeHide=3.2;}},null);
    }
    if(biomeHide>0){biomeHide-=dt;if(biomeHide<=0){const e=$('biome');e.classList.remove('on');e.style.opacity='';}}
  }else{
    simAccumulator=0;
    selBox.visible=false;crackMesh.visible=false;
    if(state==='pause'||state==='dead'){camera.position.set(P.x,P.y+1.62,P.z);camera.rotation.set(P.pitch,P.yaw,0);}
  }
  frameStage='camera-medium-check';const eyeIn=state!=='menu'?guardedFrameTask('camera-block-check',()=>blockAt(camera.position.x,camera.position.y,camera.position.z),0).value:0;
  const uwM=eyeIn===ID.WATER?1:eyeIn===ID.LAVA?2:0;
  $('uw').classList.toggle('hidden',uwM!==1);$('lavaov').classList.toggle('hidden',uwM!==2);
  frameStage='environment';guardedFrameTask('weather',()=>updateWeather(dt,sim,state),null);
  guardedFrameTask('sky-lighting',()=>updateSky(dt,uwM),null);
  guardedFrameTask('block-particles',()=>updateParts(dt),null);
  // v5: частицы биомов + эмбиент
  if(sim){guardedFrameTask('biome-particles',()=>updateBiomeParts(dt),null);guardedFrameTask('ambient-audio',()=>updateAmbient(dt),null);guardedFrameTask('effects-hud',()=>updateFxUI(),null);guardedFrameTask('fishing-hud',()=>updateFishUI(),null);}
  else{if(biomeParts&&biomeParts.mesh)biomeParts.mesh.visible=false;}
  if(achToastT>0){achToastT-=dt;if(achToastT<=0){const e=$('achToast');if(e)e.classList.remove('on');}}

  // v5.1: курсор инвентаря с lerp 0.3
  if(cursor&&state==='inv'){
    cursorPos.x+=(lastPtr.x-cursorPos.x)*Math.min(1,0.3+dt*8);
    cursorPos.y+=(lastPtr.y-cursorPos.y)*Math.min(1,0.3+dt*8);
    const bob=Math.sin(performance.now()/200)*2;
    const c=$('cursor');c.style.left=cursorPos.x+'px';c.style.top=(cursorPos.y+bob)+'px';
  }
  if(nameT>0){nameT-=dt;if(nameT<=0)hideMsg();}
  // v5: hotbarDirty отдельно от полного invDirty
  frameStage='hud-refresh';
  if(invDirty){invDirty=false;hotbarDirty=true;if(state==='inv'&&!bookOpen)guardedFrameTask('inventory-render',()=>renderInv(),null);}
  if(hotbarDirty){hotbarDirty=false;guardedFrameTask('hotbar-render',()=>buildHotbar(),null);}
  if(statDirty){statDirty=false;guardedFrameTask('stats-render',()=>buildStats(),null);}
  guardedFrameTask('furnace-hud',()=>updateFurnUi(),null);
  /* рука */
  frameStage='held-item-viewmodel';const hs=held();guardedFrameTask('held-item-model',()=>setHand(hs?hs.id:0),null);
  const ofh=offArr[0];guardedFrameTask('offhand-model',()=>setHandL(ofh?ofh.id:0),null);
  const hid=hs?hs.id:0;if(hid!==prevHeld){prevHeld=hid;swapT=1;}
  swapT=Math.max(0,swapT-dt*4.5);handLSw=Math.max(0,handLSw-dt*4.5);
  handL.position.set(-.62-Math.cos(P.bob)*.012*bobK,-.58+Math.sin(P.bob*2)*.012*bobK-handLSw*handLSw*.55,-1.02);
  const lamp=function(q){return q&&q.id===ID.TORCH;}; // bugfix: GLOW в руке не подсвечивает
  torchI+=(((lamp(hs)||lamp(ofh))?1:0)-torchI)*Math.min(1,dt*10);
  U.uHP.value.set(camera.position.x,camera.position.y-.2,camera.position.z,torchI);U.uCamera.value.copy(camera.position);
  swing=Math.max(0,swing-dt*(breaking?0:3.8));
  const eat=eatT>0?Math.sin(eatT*18)*.04:0;
  // Viewmodel адаптируется к aspect ratio: на портретном экране предмет не уходит за край.
  const handAspect=Math.max(.35,handCam.aspect||1);
  const handViewScale=Math.min(1,Math.max(.46,handAspect/1.4));
  const heldDef=hs&&!isBlockItem(hs.id)?(items[hs.id]||{}):null;
  const heldClass=heldDef?heldItemClass(hs.id,heldDef):(hs?(hs.id===ID.TORCH?'torch':'block'):'empty');
  const holdingTool=heldClass==='tool'||heldClass==='sword'||heldClass==='fishing';
  if(handMesh&&handMesh.userData.baseHandScale){
    handMesh.scale.set(handMesh.userData.baseHandScale[0]*handViewScale,handMesh.userData.baseHandScale[1]*handViewScale,1);
    const bp=handMesh.userData.baseHandPosition;handMesh.position.set(bp[0]*handViewScale,bp[1]*handViewScale,bp[2]);
  }
  if(handGripMesh){
    handGripMesh.scale.setScalar(handViewScale);
    const gp=handGripMesh.userData.baseHandPosition;handGripMesh.position.set(gp[0]*handViewScale,gp[1]*handViewScale,gp[2]*handViewScale);
  }
  const handHalfW=Math.tan(handCam.fov*Math.PI/360)*handAspect*1.02;
  const handItemHalf=holdingTool
    ? .707*(heldClass==='fishing'?.98:(heldClass==='sword'?.82:.78))*handViewScale
    : heldClass==='bow' ? .48*.9*handViewScale
    : heldClass==='shield' ? .48*.9*handViewScale
    : heldClass==='paper' ? .5*.62*handViewScale
    : heldClass==='bottle' ? .5*.55*handViewScale
    : heldClass==='food' ? .5*.62*handViewScale
    : heldClass==='torch' ? .22*.78*handViewScale
    : heldClass==='block' ? .5*.55*handViewScale
    : heldDef ? .5*.58*handViewScale : .5*.42*handViewScale;
  const handRestX=Math.max(.025,Math.min(.62,handHalfW-handItemHalf-.025));
  const handRestY=holdingTool?-.38:(heldClass==='food'||heldClass==='bottle'?-.47:heldClass==='shield'?-.53:heldClass==='torch'?-.48:heldClass==='block'?-.55:-.49);
  // Замах — рука уходит назад-вверх и вперёд при ударе; инструмент остаётся в ладони.
  const sw=swing, swA=sw*sw;
  hand.position.set(handRestX-sw*.18,handRestY-sw*.22+Math.sin(P.bob*2)*.012*bobK+eat-(eatT>0?.12:0),-1.02-sw*.22+swA*.08);
  hand.rotation.set(-sw*1.15-(eatT>0?.5:0),-sw*.45,sw*.35);
  hand.position.y-=swapT*swapT*.55;hand.position.x+=Math.cos(P.bob)*.012*bobK;hand.rotation.x-=swapT*.6;
  if(bowT>0){hand.position.x-=bowT*.12;hand.position.z+=bowT*.15;hand.rotation.y-=bowT*.5;}
  if(debugOn)$('dbg').textContent='XYZ '+P.x.toFixed(1)+' '+P.y.toFixed(1)+' '+P.z.toFixed(1)+'\nЧанк '+pcx+' '+pcz+'\nБиом '+BNAME[biomeNow]+'\nFPS '+fps.toFixed(0)+' / CPU '+frameCpuMs.toFixed(1)+' ms\nЧанки '+world.chunks.size+' · dirty '+world.dirty.size+'\nМобы '+mobs.length+' · предметы '+ents.length+'\nИзменений '+world.mods.size+' · pad '+(gamepadInput.active?'on':'off')+' · scale '+dynamicScale.toFixed(2)+'\nЗерно '+seed;
  if(!frameRecovery){
    frameStage='webgl-render';
    guardedFrameTask('webgl-render',()=>{
      renderer.clear();
      // Sky pass, затем мир; очищается только depth между проходами.
      renderer.render(skyScene,skyCamera);renderer.clearDepth();renderer.render(scene,camera);
      if(sim||state==='pause'){renderer.clearDepth();renderer.render(handScene,handCam);}
    },null);
  }
  frameCpuMs=performance.now()-frameStart;
}
let frameConsecutiveErrors=0,frameRecovery=false;
function showRuntimeRecovery(err,stage){
  let box=document.getElementById('runtimeRecovery');
  if(box)return;
  box=document.createElement('div');box.id='runtimeRecovery';
  box.style.cssText='position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:100000;background:rgba(48,28,8,.96);color:#fff1d5;display:flex;align-items:center;justify-content:center;padding:12px 14px;border:2px solid #e6a43b;max-width:min(94vw,720px);font:13px/1.45 monospace;text-align:left;box-shadow:0 4px 20px #0009;';
  const inner=document.createElement('div');
  const isContextLoss=stage==='webgl-context';
  const title=document.createElement('strong');title.textContent=isContextLoss?'Потерян графический контекст WebGL':'Ошибка кадра перехвачена — игра продолжает работу';
  const detail=document.createElement('p');detail.style.cssText='margin:5px 0;';detail.textContent=isContextLoss?'Графика временно остановлена. Браузер пытается восстановить WebGL; при успехе игра продолжится автоматически.':'Этап: '+String(stage||'unknown')+'. Ошибка сохранена локально; основной игровой цикл продолжит работу.';
  const errText=document.createElement('p');errText.style.cssText='opacity:.8;font-size:11px;word-break:break-word;margin:4px 0;';errText.textContent=String(err&&err.message||err||'Unknown error').slice(0,240);
  const actions=document.createElement('div');actions.style.cssText='display:flex;gap:6px;flex-wrap:wrap;';
  const btn=document.createElement('button');btn.className='btn sm';btn.textContent=stage==='webgl-context'?'Перезагрузить вкладку':'Скрыть';
  btn.addEventListener('click',()=>{if(stage==='webgl-context')location.reload();else box.remove();});
  actions.appendChild(btn);
  if(stage==='player-physics'||lastPhysicsErrorReport){const copy=document.createElement('button');copy.className='btn sm';copy.textContent='Копировать отчёт';copy.addEventListener('click',()=>{const value=lastPhysicsErrorReport||String(err&&err.stack||err);if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(value).then(()=>copy.textContent='Скопировано').catch(()=>{copy.textContent='Не удалось скопировать';});else{const ta=document.createElement('textarea');ta.value=value;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');copy.textContent='Скопировано';}catch(e){copy.textContent='Не удалось скопировать';}ta.remove();}});actions.appendChild(copy);}
  inner.append(title,detail,errText,actions);box.appendChild(inner);document.body.appendChild(box);
  if(stage!=='webgl-context')setTimeout(()=>{if(box.isConnected)box.remove();},12000);
}
function frame(now){
  requestAnimationFrame(frame);
  // Keep CPU-side world streaming and loading progress alive while WebGL is lost.
  // Rendering is gated separately below; the context-restored handler resumes it.
  frameIndex++;
  try{
    frameStage='frame-body';frameBody(now);frameConsecutiveErrors=0;
  }catch(err){
    frameConsecutiveErrors++;simAccumulator=0;
    const stage=frameStage;
    try{recordLocalError(String(err&&err.stack||err&&err.message||err)+' [stage:'+stage+']','frame-loop',0,0);}catch(e){}
    console.error('Kubomir frame error isolated at '+stage,err);
    // Do not permanently stop requestAnimationFrame after repeated exceptions.
    // Save the last stable world snapshot and continue trying subsequent frames.
    if(frameConsecutiveErrors>=3){
      frameConsecutiveErrors=0;
      try{if(world&&ready&&state!=='menu')saveGame(true);}catch(saveErr){console.warn('Emergency save failed',saveErr);}
      showRuntimeRecovery(err,stage);
    }
  }
}
function refreshTexturesAfterContextRestore(){
  const refreshed=new Set();
  const markTexture=value=>{
    if(Array.isArray(value)){for(const entry of value)markTexture(entry);return;}
    if(value&&value.isTexture&&!refreshed.has(value)){refreshed.add(value);value.needsUpdate=true;}
  };
  [scene,skyScene,handScene].forEach(root=>root.traverse(object=>{
    const materials=Array.isArray(object.material)?object.material:[object.material];
    materials.forEach(material=>{
      if(!material)return;
      Object.keys(material).forEach(key=>markTexture(material[key]));
      if(material.uniforms)Object.keys(material.uniforms).forEach(key=>markTexture(material.uniforms[key]&&material.uniforms[key].value));
    });
  }));
  Object.keys(itemTexCache).forEach(key=>markTexture(itemTexCache[key]));
}
canvas.addEventListener('webglcontextlost',function(e){
  e.preventDefault();frameRecovery=true;simAccumulator=0;
  recordLocalError('WebGL context lost — ожидание автоматического восстановления','webgl-context',0,0);
  showRuntimeRecovery(new Error('WebGL context lost — ожидание автоматического восстановления'),'webgl-context');
});
canvas.addEventListener('webglcontextrestored',function(){
  try{
    const gl=renderer.getContext();
    if(!gl||(typeof gl.isContextLost==='function'&&gl.isContextLost()))throw new Error('WebGL context is still unavailable after restore');
    refreshTexturesAfterContextRestore();
    resize();
    simAccumulator=0;frameConsecutiveErrors=0;last=performance.now();
    frameRecovery=false;
    const box=document.getElementById('runtimeRecovery');if(box)box.remove();
  }catch(err){
    frameRecovery=true;
    showRuntimeRecovery(err,'webgl-context');
  }
});
/* v5: removed cursorBusy */

/* ---------- локальная диагностика ошибок (без отправки данных в сеть) ---------- */
function recordLocalError(message,source,line,col){
  try{const key='kubomir-errors';const old=JSON.parse(localStorage.getItem(key)||'[]');old.push({at:Date.now(),message:String(message||'Unknown error').slice(0,240),source:String(source||'').slice(0,180),line:line|0,col:col|0});localStorage.setItem(key,JSON.stringify(old.slice(-20)));}catch(e){}
}
addEventListener('error',function(e){recordLocalError(e.message,e.filename,e.lineno,e.colno);});
addEventListener('unhandledrejection',function(e){recordLocalError(e.reason&&e.reason.message||e.reason,'promise',0,0);});

/* ---------- старт ---------- */
addEventListener('pagehide',function(){try{if(world&&ready&&state!=='menu')saveGame(true);}catch(e){}});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'&&world&&ready&&state!=='menu'){try{saveGame(true);}catch(e){}}});
function boot(){
  const s=loadSave();
  if(s&&typeof s.seed==='number'&&Array.isArray(s.mods)){
    startWorld(s.seed,s);setMode(gameMode);
    $('menuHint').textContent='Найдено сохранение. «Новый мир» начнёт заново.';
  }else startWorld((Math.random()*2147483647)|0,null);
  requestAnimationFrame(frame);
}

// Kubomir v8.2 expansion module: registered after the v7 core is fully defined.
if(window.KubomirV8&&typeof window.KubomirV8.install==='function'){
  try{extensionApi.installContent(window.KubomirV8,{
    ID:ID,IT:IT,T:T,defs:defs,items:items,RECIPES:RECIPES,BIOME:BIOME,BNAME:BNAME,
    SOLID:SOLID,OPAQUE:OPAQUE,LIQ:LIQ,PART:PART,WOOLS:WOOLS,
    def:def,item:item,shaped:shaped,atlasCv:atlasCv,atlasTex:atlasTex,avgCol:avgCol,
    infoName:infoName,buildBook:buildBook,setBuildBook:fn=>{buildBook=fn;},saveKey:SAVE_KEY,saveSchema:SAVE_SCHEMA,SMELT:SMELT,World:World,BIOME:BIOME,BNAME:BNAME,TREE:TREE,PLANTS:PLANTS,H:H,CS:CS,SEA:SEA,hash2:hash2,
    initStorage:initStorage,getSaveRaw:()=>saveRaw,getIdb:()=>idb,idbPut:idbPut,
    openBook:openBook,showMsg:showMsg
  });}catch(v8err){console.error('Kubomir v8 expansion failed',v8err);}
}

// Kubomir v10 living-world systems connect to the stable v7/v8 engine through this adapter.
if(window.KubomirV9&&typeof window.KubomirV9.install==='function'){
  try{extensionApi.installAdventure(window.KubomirV9,{
    ID:ID,IT:IT,T:T,defs:defs,items:items,RECIPES:RECIPES,item:item,shaped:shaped,
    MOBS:MOBS,MODEL:MODEL,mobs:mobs,villagers:villagers,inventory:inv,armor:armor,
    content:window.KubomirV8&&window.KubomirV8.content,
    QUEST_DEF:QUEST_DEF,QUEST_STORY:QUEST_STORY,getQuestState:()=>questState,
    THREE:THREE,scene:scene,SEA:SEA,H:H,chunkKey:K,
    getPlayer:()=>P,getWorld:()=>world,getDimension:()=>dimension,getSeed:()=>seed,getSpawn:()=>spawn,getMobTarget:()=>mobTarget&&mobTarget.mob,canSpawnHostiles:()=>difficulty>0,
    getHeldStack:()=>held(),getOffhandStack:()=>offArr[0],isSurvival:()=>survival(),isGameActive:()=>state==='play'||state==='pause'||state==='inv',
    countItem:hasItemCount,consumeItem:(id,n)=>consumeItem(id,n||1),addItem:(id,n)=>addItem(id,n||1),canAddItem:(id,n)=>canAddItem(id,n||1),consumeHeld:consumeHeld,
    isBlockItem:isBlockItem,damageMob:damageMob,SOLID:SOLID,
    addXP:addXP,showMsg:showMsg,spawnMob:spawnMob,spawnItem:spawnItem,hurtPlayer:hurtPlayer,
    questProgress:questProgress,questSetProgress:questSetProgress,unlockAchievement:unlockAch,
    setInventoryDirty:()=>{invDirty=true;hotbarDirty=true;},setStatsDirty:()=>{statDirty=true;},
    saveGame:saveGame,biomeName:id=>BNAME[id]||'',inWater:(x,y,z)=>inWaterAt(x,y+.25,z),
    openJournal:openJournal,closeAddonPanel:()=>{if(window.KubomirV9&&window.KubomirV9.closePanel)window.KubomirV9.closePanel();},
    enterAddonPanel:()=>{
      if(!['play','pause','inv'].includes(state))return false;
      window.__kubomirV9PrevState=state;
      if(document.pointerLockElement)document.exitPointerLock();
      show('pause',false);show('inv',false);show('journal',false);state='v9panel';return true;
    },
    exitAddonPanel:()=>{
      const old=window.__kubomirV9PrevState||'play';state=old;
      if(old==='play'){show('hud',true);show('touch',IS_TOUCH);lockPointer();}
      else if(old==='pause'){show('pause',true);}
      else if(old==='inv'){show('inv',true);renderInv();}
      window.__kubomirV9PrevState=null;
    }
  });}catch(v9err){window.__kubomirV9InstallError=String(v9err&&v9err.stack||v9err&&v9err.message||v9err);console.error('Kubomir v9 adventure module failed',v9err);}
}

/* ---------- P1: per-block material detail pass for the complete atlas ---------- */
function enrichRegisteredBlockTextures(){
  const ctx=atlasCv.getContext('2d');
  const used=new Map();
  for(let id=1;id<NB;id++){
    const d=defs[id];if(!d)continue;
    const name=String(d.name||'').toLowerCase();
    for(const t of [d.top,d.bot,d.side]){
      if(!Number.isInteger(t)||t<0||t>=1024)continue;
      if(!used.has(t))used.set(t,[]);
      used.get(t).push(name);
    }
  }
  const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
  const categories={
    liquid:/вода|океан|водопад|ручей|поток|лава|жидкост|фонтан/i,
    textile:/шерст|ков[её]р|ткан|баннер|знамя|гобелен|парус|штор|флаг/i,
    food:/тыкв|арбуз|торт|сахар|сено|пирог|хлеб|ягод|пищ|медов|печень/i,
    wood:/бревн|бревно|доск|дерев|ствол|бамбук|бочка|дуб|ель|бер[её]з|древес|корень|корнев|лоз|стол|полк|ящик|сундук|кровать|табур|верстак|станок|таблич|книжн|лук|древк/i,
    foliage:/лист|листв|трава|цвет|куст|мох|хвоя|папорот|водорос|коралл|пальм|азал|клевер|лепест|сахарн.*трост|ламинар|водян|гриб|побег|плющ/i,
    ore:/руда|самоцвет|алмаз|уголь|желез|золот|медн|серебр|мифрил|никел|олов|лазур|рубин|сапфир|изумруд|кристалл|осколок|обломок|слиток/i,
    metal:/металл|наковал|желез|медн|золот|серебр|мифрил|слиток|цеп|громоотвод|механизм|поршн|воронк|рельс|реш[её]тк|кузнеч|кот[её]л/i,
    emissive:/факел|свеч|кост[её]р|огонь|плам|светокам|грибосвет|фонарь|ламп|светящ|жаровн|маяк/i,
    crystal:/кристалл|аметист|эфир|эндер|пустот|руничес|зв[её]зд|лунн|солнеч|портал|магичес/i,
    glass:/стекл|л[её]д|ледян|инеист|витраж|линз/i,
    sand:/песок|песчан|гравий|земля|почва|пепел|снег|глина|пыль|грязь/i,
    nether:/незер|нижн|адск|душ|магм|пепел|багров|искаж|пиглин|блейз|лав/i,
    masonry:/кирпич|плит|мозаик|резн|колон|брусчат|камень|сланец|базальт|чернит|туф|кальцит|обсидиан|кварц|незерняк|адский|крепост|стена/i
  };
  function category(name){
    if(categories.liquid.test(name))return 'liquid';
    if(categories.textile.test(name))return 'textile';
    if(categories.food.test(name))return 'food';
    if(categories.wood.test(name))return 'wood';
    if(categories.foliage.test(name))return 'foliage';
    if(categories.ore.test(name))return 'ore';
    if(categories.metal.test(name))return 'metal';
    if(categories.emissive.test(name))return 'emissive';
    if(categories.crystal.test(name))return 'crystal';
    if(categories.glass.test(name))return 'glass';
    if(categories.sand.test(name))return 'sand';
    if(categories.nether.test(name))return 'nether';
    if(categories.masonry.test(name))return 'masonry';
    return 'stone';
  }
  let enhanced=0,transparentPreserved=0,processedPixels=0;
  for(const [tile,names] of used){
    const x0=(tile%32)*TS,y0=((tile/32)|0)*TS;
    const img=ctx.getImageData(x0,y0,TS,TS),p=img.data;
    const name=names.join(' '),kind=category(name),seed=(tile+1)*37+11;
    const accent=/золото|золот|солнеч|янтар|медн|бронз/i.test(name)?[245,188,76]:
      /эфир|кристалл|аметист|пурпур|эндер|пустот/i.test(name)?[190,155,244]:
      /душ|снеж|л[её]д|мороз|серебр/i.test(name)?[173,221,237]:
      /рубин|красн|багров|магм|огнен/i.test(name)?[238,133,83]:[215,220,226];
    const blend=(x,y,c,a)=>{
      if(x<0||y<0||x>=TS||y>=TS)return;
      const i=(y*TS+x)*4;if(p[i+3]<64){transparentPreserved++;return;}
      p[i]=clamp(p[i]*(1-a)+c[0]*a);p[i+1]=clamp(p[i+1]*(1-a)+c[1]*a);p[i+2]=clamp(p[i+2]*(1-a)+c[2]*a);processedPixels++;
    };
    const line=(x0,y0,x1,y1,c,a)=>{
      let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,err=dx+dy;
      for(let guard=0;guard<96;guard++){
        blend(x0,y0,c,a);if(x0===x1&&y0===y1)break;
        const e2=2*err;if(e2>=dy){err+=dy;x0+=sx;}if(e2<=dx){err+=dx;y0+=sy;}
      }
    };
    // Fine grain across every material, deterministic per tile, never changing alpha.
    for(let i=0;i<78;i++){
      const x=(hash2(i,seed,seed+17)*TS)|0,y=(hash2(seed,i,seed+31)*TS)|0;
      const c=(i&1)?[22,22,24]:[255,255,255];blend(x,y,c,.10+(i%4)*.025);
    }
    if(kind==='liquid'){
      for(let y=4;y<32;y+=7){
        const x=2+((hash2(y,seed,80)*9)|0),len=8+((hash2(seed,y,81)*16)|0);
        line(x,y,Math.min(31,x+len),y,[150,225,244],.34);
        if(y+1<32)line(x+2,y+1,Math.min(31,x+len-2),y+1,[24,80,126],.18);
      }
      for(let k=0;k<12;k++){const x=(hash2(k,seed,82)*32)|0,y=(hash2(seed,k,83)*32)|0;blend(x,y,[226,249,255],.24);}
    }else if(kind==='textile'){
      for(let y=2;y<32;y+=3)line(1,y,30,y,[245,238,230],.14);
      for(let x=2;x<32;x+=4)line(x,1,x,30,[44,42,48],.10);
      for(let k=0;k<8;k++){const x=(hash2(k,seed,84)*32)|0,y=(hash2(seed,k,85)*32)|0;blend(x,y,accent,.27);}
    }else if(kind==='food'){
      for(let k=0;k<30;k++){const x=(hash2(k,seed,86)*32)|0,y=(hash2(seed,k,87)*32)|0;blend(x,y,k%2?[244,220,159]:[83,55,34],.22);}
      line(5,7,11,5,[250,228,185],.22);line(20,24,25,21,[90,60,40],.18);
    }else if(kind==='wood'){
      for(let k=0;k<5;k++){
        const x=2+((hash2(k,seed,9)*28)|0),bend=((hash2(k,seed,13)*4)|0)-2;
        line(x,1,x+bend,30,k%2?[72,48,29]:[244,202,133],k%2?.22:.18);
      }
      for(let k=0;k<2;k++){
        const x=6+((hash2(k,seed,20)*20)|0),y=7+((hash2(k,seed,21)*18)|0);
        blend(x,y,[74,48,26],.5);blend(x+1,y,[78,52,29],.35);blend(x,y+1,[239,197,130],.25);
      }
    }else if(kind==='foliage'){
      for(let k=0;k<18;k++){
        const x=(hash2(k,seed,3)*30)|0,y=(hash2(seed,k,6)*30)|0;
        blend(x,y,accent,.34);blend(x+1,y,[34,76,44],.22);blend(x,y+1,[235,245,184],.20);
      }
      for(let k=0;k<3;k++){
        const x=4+((hash2(k,seed,30)*22)|0),y=4+((hash2(seed,k,32)*22)|0);
        line(x,y,x+2,y+4,[35,88,54],.24);
      }
    }else if(kind==='ore'||kind==='crystal'){
      for(let k=0;k<4;k++){
        const x=2+((hash2(k,seed,40)*24)|0),y=2+((hash2(seed,k,41)*24)|0),len=3+((hash2(k,seed,42)*5)|0);
        line(x,y,x+len,y-len,accent,.48);line(x+2,y-2,x+4,y-4,[245,245,255],.30);
      }
      for(let k=0;k<5;k++){
        const x=(hash2(seed,k,43)*32)|0,y=(hash2(k,seed,44)*32)|0;
        blend(x,y,[250,250,255],.35);
      }
    }else if(kind==='metal'){
      for(let y=4;y<30;y+=7){line(2,y,29,y,[245,247,250],.12);line(2,y+1,29,y+1,[28,31,37],.09);}
      for(const [x,y] of [[4,4],[27,4],[4,27],[27,27]]){blend(x,y,[248,226,168],.55);blend(x+1,y,[35,38,43],.25);}
    }else if(kind==='emissive'){
      for(let k=0;k<8;k++){
        const x=4+((hash2(k,seed,88)*24)|0),y=4+((hash2(seed,k,89)*24)|0);
        blend(x,y,accent,.55);blend(x+1,y,[255,250,215],.32);blend(x,y+1,[48,45,60],.18);
      }
      line(7,5,24,5,[255,247,204],.32);line(5,26,26,26,[55,44,38],.18);
    }else if(kind==='glass'){
      line(3,25,15,4,[242,252,255],.45);line(5,26,17,7,[255,255,255],.22);
      line(21,2,29,2,[255,255,255],.45);blend(25,11,[236,251,255],.36);
    }else if(kind==='sand'){
      for(let k=0;k<18;k++){
        const x=(hash2(k,seed,52)*32)|0,y=(hash2(seed,k,53)*32)|0;
        blend(x,y,k%3?[72,58,45]:[246,223,172],.28);
      }
      line(3,22,11,20,[72,65,57],.13);
    }else if(kind==='nether'){
      for(let k=0;k<3;k++){
        const x=3+((hash2(k,seed,60)*22)|0),y=3+((hash2(seed,k,61)*22)|0);
        line(x,y,x+3,y+2,accent,.42);line(x+3,y+2,x+6,y+1,accent,.32);
      }
    }else{
      // Stone, brick and remaining construction blocks receive seams, chips and fine cracks.
      const mortar=[52,53,58];
      for(let y=7;y<32;y+=8){const off=(y/8|0)%2?3:0;line(off,y,31,y,mortar,.20);}
      for(let k=0;k<4;k++){
        const x=2+((hash2(k,seed,70)*26)|0),y=2+((hash2(seed,k,71)*26)|0);
        line(x,y,x+2,y+1,[47,48,53],.26);blend(x+3,y+1,[222,222,220],.18);
      }
    }
    ctx.putImageData(img,x0,y0);enhanced++;
  }
  // Recompute representative colors after the detail pass so entity shading stays in sync.
  for(let id=0;id<NB;id++){
    const d=defs[id];if(!d)continue;
    const t=d.side;if(!Number.isInteger(t)||t<0||t>=1024)continue;
    const pixels=ctx.getImageData((t%32)*TS,((t/32)|0)*TS,TS,TS).data;
    let r=0,g=0,b=0,n=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i+3]>128){r+=pixels[i];g+=pixels[i+1];b+=pixels[i+2];n++;}
    avgCol[id]=n?((r/n)<<16|(g/n)<<8|(b/n)):0x888888;
  }
  atlasTex.needsUpdate=true;
  return {blocks:Object.keys(defs).filter(k=>defs[k]).length,uniqueTiles:used.size,enhancedTiles:enhanced,processedPixels,transparentPixelsPreserved:transparentPreserved};
}
const kubomirVisualReport=enrichRegisteredBlockTextures();
window.KubomirVisualAudit=Object.freeze({report:Object.freeze(kubomirVisualReport),runIcons:auditIconRegistry});
window.KubomirStartupAudit=Object.freeze({snapshot:function(){
  const sx=world?Math.floor(spawn.x)>>4:0,sz=world?Math.floor(spawn.z)>>4:0,center=world&&world.chunks.get(K(sx,sz));
  let spawnMeshes=0;if(world)for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){const c=world.chunks.get(K(sx+dx,sz+dz));if(c&&c.meshed)spawnMeshes++;}
  let contextLost=false;try{const gl=renderer.getContext();contextLost=!!(gl&&gl.isContextLost&&gl.isContextLost());}catch(e){contextLost=true;}
  return {ready:ready,state:state,dimension:dimension,seed:seed,chunks:world?world.chunks.size:0,spawnChunks:world?readyCount():0,spawnMeshes:spawnMeshes,centerMeshed:!!(center&&center.meshed),webglContextLost:contextLost,rendererSize:{width:renderer.domElement.width,height:renderer.domElement.height}};
}});
if (typeof window !== 'undefined' && window.KubomirTestAPI &&
    new URLSearchParams(window.location.search).get('test-api') === '1') {
  const jsonCopy = value => JSON.parse(JSON.stringify(value));
  const mapFromPairs = pairs => new Map(Array.isArray(pairs) ? pairs : []);
  const key3 = (x,y,z) => x+','+y+','+z;
  const registrySnapshot = () => ({
    version: window.KubomirV8 && window.KubomirV8.version || '12.5.0',
    saveSchema: SAVE_SCHEMA,
    ids: jsonCopy(ID),
    items: jsonCopy(IT),
    textures: jsonCopy(T),
    biomes: jsonCopy(BIOME),
    biomeNames: jsonCopy(BNAME),
    blocks: defs.map((d,id)=>d?Object.assign({id:id},d):null).filter(Boolean).map(d=>({
      id:d.id,name:d.name,top:d.top,bot:d.bot,side:d.side,solid:!!d.solid,
      opaque:!!d.opaque,liquid:!!d.liquid,part:!!d.part,cross:!!d.cross,
      shape:d.shape||null,dropItemId:d.dropItemId||null,hard:d.hard
    })),
    itemDefs: Object.keys(items).map(rawId=>{const id=Number(rawId),item=items[rawId];return Object.assign({id:id},item);}).filter(Boolean).map(v=>({
      id:v.id,name:v.name,stack:v.stack||64,placeBlock:Number.isInteger(v.placeBlock)?v.placeBlock:null,
      category:v.category||null,tool:v.tool||null,armor:v.armor===undefined?null:v.armor,
      potion:!!v.potion,enchantment:!!v.enchantment,enchantKey:v.enchantKey||null,
      food:Number.isFinite(v.food)?v.food:null,dur:Number.isFinite(v.dur)?v.dur:null
    })),
    recipes:RECIPES.map(r=>({out:r.out,n:r.n||1,w:r.w,h:r.h,rows:r.rows||null})),
    saveSchemaConstant:SAVE_SCHEMA,
    mobTypes:Object.keys(MOBS),
    bossTypes:Object.keys(MOBS).filter(k=>MOBS[k]&&MOBS[k].boss),
    modelTypes:Object.keys(MODEL),
    content: window.KubomirV8 && window.KubomirV8.content ? {
      blockCount:(window.KubomirV8.content.blocks||[]).length,
      itemCount:(window.KubomirV8.content.items||[]).length,
      stationCount:(window.KubomirV8.content.stations||[]).length,
      decorCount:(window.KubomirV8.content.decor||[]).length,
      activeBiomes:(window.KubomirV8.content.activeBiomes||[]).length,
      structures:(window.KubomirV8.content.structures||[]).slice(),
      dungeonBlueprints:window.KubomirV9&&Array.isArray(window.KubomirV9.dungeonArchetypes)
        ?window.KubomirV9.dungeonArchetypes.map(d=>({key:d.key,name:d.name,dimension:d.dimension})):[],
      blockIds:jsonCopy(window.KubomirV8.content.blockIds||{}),
      stations:(window.KubomirV8.content.stations||[]).slice(),
      decor:(window.KubomirV8.content.decor||[]).slice(),
      families:jsonCopy(window.KubomirV8.content.families||{}),
      enchantments:window.KubomirV8.content.enchantments?window.KubomirV8.content.enchantments.map(v=>jsonCopy(v)):[],
      potionCatalog:window.KubomirV8.content.potionCatalog?window.KubomirV8.content.potionCatalog.map(v=>jsonCopy(v)):[]
    } : null
  });

  const fakeWorld = spec => {
    const blocks = new Map((spec && spec.blocks || []).map(([x,y,z,id])=>[key3(x,y,z),id]));
    const flows = mapFromPairs(spec && spec.flows);
    const chunks = new Map();
    return {
      blocks,flows,chunks,tiles:new Map(),crops:new Map(),mods:new Map(),dirty:new Set(),
      get(x,y,z){return blocks.has(key3(x,y,z))?blocks.get(key3(x,y,z)):ID.AIR;},
      setBlock(x,y,z,id){blocks.set(key3(x,y,z),id);return true;},
      loaded(){return true;},
      genChunk(cx,cz){chunks.set(K(cx,cz),{cx,cz,d:new Uint16Array(CH),top:new Int16Array(CS*CS),lights:[],mesh:null,wmesh:null,meshed:false});return chunks.get(K(cx,cz));},
      column(){return {h:64,biome:BIOME.PLAINS||0};},
      raycast(){return spec && spec.raycastResult || null;}
    };
  };

  const testApi = window.KubomirTestAPI;
  Object.assign(testApi, {
    registries: { snapshot: registrySnapshot },
    portals: {
      candidateCenters(x,y,z){return dimensionPortalCandidateCenters(x,y,z).map(c=>({cx:c.cx,cy:c.cy,cz:c.cz,u:c.u.slice(),v:c.v.slice()}));},
      entryDelay(blockId){return dimensionPortalEntryDelay(blockId);},
      activateFrame(input){
        const type=input.type==='end'?'end':'aether';
        const ring=(input.ring||[]).map(p=>p.slice());
        const frameId=type==='end'?ID.END_PORTAL_FRAME_BLOCK:ID.AETHER_PORTAL_STONE;
        const point=input.activate||ring[0];
        const filledId=type==='end'?ID.END_FRAME_FILLED:ID.AETHER_FRAME_FILLED;
        const fixture=fakeWorld({blocks:ring.map(p=>[
          p[0],p[1],p[2],
          p[0]===point[0]&&p[1]===point[1]&&p[2]===point[2]?frameId:filledId
        ]).concat(input.blocks||[])});
        const previous={world,held:inv[sel],mode:gameMode,awaitExit:portalAwaitExit,timer:portalTimer,saveGame,questProgress,sfx,showMsg};
        let result=false;
        try{
          world=fixture;inv[sel]={id:type==='end'?IT.ENDER_EYE:IT.AETHER_EYE,n:1,d:0};
          gameMode='creative';portalAwaitExit=true;portalTimer=3;
          saveGame=function(){return true;};questProgress=function(){};sfx=function(){};showMsg=function(){};
          result=activateDimensionFrame(type,point[0],point[1],point[2]);
          const portalId=type==='end'?ID.END_PORTAL_TILE:ID.AETHER_PORTAL_TILE;
          return {result,portalCount:Array.from(fixture.blocks.values()).filter(id=>id===portalId).length,portalAwaitExit,portalTimer,blocks:Array.from(fixture.blocks.entries())};
        } finally {
          world=previous.world;inv[sel]=previous.held;gameMode=previous.mode;
          portalAwaitExit=previous.awaitExit;portalTimer=previous.timer;
          saveGame=previous.saveGame;questProgress=previous.questProgress;sfx=previous.sfx;showMsg=previous.showMsg;
        }
      }
    },
    geometry: {
      partBoxes(id,mesh){return partBoxes(id,0,0,0,()=>ID.AIR,mesh!==false).map(q=>q.slice());}
    },
    icons: {
      blockIcon(id){return blockIcon(id);},
      iconFor(id){return iconFor(id);},
      audit(){return auditIconRegistry();},
      categoryMatches(id,isBlock,tab){return creativeCategoryMatches(id,isBlock,tab);}
    },
    fluids: {
      collectPool(input){
        const fixture=fakeWorld({blocks:input.blocks||[],flows:input.flows||[]});
        return collectFluidPool(fixture,input.x,input.y,input.z,input.liquid,input.maxCells||12000);
      }
    },
    beds: {
      place(input){
        const origin={x:input.x===undefined?20:input.x,y:input.y===undefined?6:input.y,z:input.z===undefined?20:input.z};
        const dir=Number.isInteger(input.direction)?input.direction&3:0;
        const floorId=Number.isInteger(input.floorId)?input.floorId:Array.from(SOLID).findIndex(Boolean);
        const dx=FD[dir][0],dz=FD[dir][1],fixture=fakeWorld({blocks:[
          [origin.x,origin.y-1,origin.z,floorId],
          [origin.x+dx,origin.y-1,origin.z+dz,floorId]
        ].concat(input.extraBlocks||[])});
        const old={world,yaw:P.yaw,x:P.x,y:P.y,z:P.z,spawnPoint};
        let placed=false,foot=ID.AIR,head=ID.AIR,spawnCleared=false;
        try{
          world=fixture;P.yaw=[0,Math.PI*1.5,Math.PI,Math.PI*.5][dir];
          P.x=origin.x+8;P.y=origin.y;P.z=origin.z+8;spawnPoint={x:1,y:1,z:1,bed:{x:origin.x,y:origin.y,z:origin.z,dir}};
          placed=placeBedCells(origin.x,origin.y,origin.z);
          foot=fixture.get(origin.x,origin.y,origin.z);
          head=fixture.get(origin.x+dx,origin.y,origin.z+dz);
          if(placed){removeBedPair(origin.x,origin.y,origin.z,foot);spawnCleared=spawnPoint===null;}
          return {placed,direction:dir,foot,head,spawnCleared,blocks:Array.from(fixture.blocks.entries())};
        } finally {
          world=old.world;P.yaw=old.yaw;P.x=old.x;P.y=old.y;P.z=old.z;spawnPoint=old.spawnPoint;
        }
      },
      partInfo(x,y,z,id){return bedPartInfo(x,y,z,id);}
    },
    persistence: {
      configureAdapters(adapters){
        testPersistenceAdapters=adapters||{};
        idb=testPersistenceAdapters.idb||null;
        saveRaw=testPersistenceAdapters.saveRaw||null;
        lastBak=Number(testPersistenceAdapters.lastBak)||0;
        saveWriteQueue=Promise.resolve();saveRevision=0;
      },
      encode(payload){return encodeSave(payload);},
      valid(value){return saveOk(value);},
      persist(value,urgent){return persistSave(value,!!urgent);},
      initialize(){return initStorage();},
      flush(){return saveWriteQueue;},
      snapshot(){return {saveRaw,saveRevision,lastBak,hasIdb:!!idb};}
    },
    performance: {
      snapshot(){
        const gl=renderer.getContext();
        return {
          deviceMemory:DEVICE_MEMORY_GB,maxRenderDistance:MAX_RENDER_DISTANCE,
          maxDevicePixelRatio:MAX_DEVICE_PIXEL_RATIO,renderDistance:rd,
          contextAttributes:gl.getContextAttributes?gl.getContextAttributes():null,
          startupReady:ready,spawnChunks:world?readyCount():0,centerMeshed:window.KubomirStartupAudit.snapshot().centerMeshed
        };
      }
    },
    startup: { snapshot(){return window.KubomirStartupAudit.snapshot();} },
    entities: {
      snapshot(){return {mobs:Object.keys(MOBS),bosses:Object.keys(MOBS).filter(k=>MOBS[k]&&MOBS[k].boss),models:Object.keys(MODEL)};},
      endermanSeesPlayer(input){
        const old={world,yaw:P.yaw,pitch:P.pitch,camera:camera.position.clone()};
        try{
          world={raycast(){return input.blocked?{t:Math.max(0,input.distance-1)}:null;}};
          camera.position.set(input.origin.x,input.origin.y,input.origin.z);
          P.yaw=input.yaw||0;P.pitch=input.pitch||0;
          return endermanSeesPlayer({x:input.target.x,y:input.target.y,z:input.target.z},input.distance||Math.hypot(input.target.x-input.origin.x,input.target.y-input.origin.y,input.target.z-input.origin.z));
        } finally {world=old.world;P.yaw=old.yaw;P.pitch=old.pitch;camera.position.copy(old.camera);}
      }
    },
    fishing: {
      exerciseWaterCast(){
        const previous={world,held:inv[sel],mode:gameMode,yaw:P.yaw,pitch:P.pitch,camera:camera.position.clone(),
          state:fishingState,showMsg,sfx,sfxTwang};
        let casted=false,phaseAfterCast=null,phaseAfterLanding=null;
        try{
          world=fakeWorld({blocks:[
            [0,10,-2,ID.WATER],[0,10,-3,ID.WATER],[0,10,-4,ID.WATER],
            [0,9,-2,ID.WATER],[0,9,-3,ID.WATER],[0,9,-4,ID.WATER]
          ]});
          gameMode='creative';inv[sel]={id:IT.FISHING_ROD,n:1,d:0};P.yaw=0;P.pitch=0;
          camera.position.set(0,10,0);fishingState=null;
          showMsg=function(){};sfx=function(){};sfxTwang=function(){};
          casted=castFishingRod();phaseAfterCast=fishingState&&fishingState.phase;
          if(casted)updateFishing(.5);
          phaseAfterLanding=fishingState&&fishingState.phase;
          if(fishingState)stopFishing();
          return {casted,phaseAfterCast,phaseAfterLanding};
        } finally{
          if(fishingState)stopFishing();
          world=previous.world;inv[sel]=previous.held;gameMode=previous.mode;P.yaw=previous.yaw;P.pitch=previous.pitch;
          camera.position.copy(previous.camera);fishingState=previous.state;
          showMsg=previous.showMsg;sfx=previous.sfx;sfxTwang=previous.sfxTwang;
        }
      },
      loot(){return fishingLoot().slice();}
    },
    pearls: {
      exerciseThrow(){
        const previous={held:inv[sel],mode:gameMode,cooldown:pearlCooldown,arrows:arrows.length};
        try{
          inv[sel]={id:IT.ENDER_PEARL,n:1,d:0};gameMode='creative';pearlCooldown=0;
          const ok=throwEnderPearl(),made=arrows.slice(previous.arrows);
          const result={ok,cooldown:pearlCooldown,projectiles:made.length};
          for(const a of made){if(a.m){scene.remove(a.m);if(a.m.geometry)a.m.geometry.dispose();if(a.m.material)a.m.material.dispose();}}
          arrows.splice(previous.arrows);
          pearlCooldown=previous.cooldown;
          return result;
        } finally{
          for(const a of arrows.slice(previous.arrows))if(a.m)scene.remove(a.m);
          arrows.splice(previous.arrows);
          inv[sel]=previous.held;gameMode=previous.mode;pearlCooldown=previous.cooldown;
        }
      }
    },
    adventure: {
      snapshot(){
        const v=window.KubomirV9||{};
        const methods=['applyPotion','modifyAttackDamage','modifyBlockDrops','modifyIncomingDamage','noteDimensionVisit','snapshot','load','update','tameTarget'];
        return {version:v.version||null,methods:Object.fromEntries(methods.map(k=>[k,typeof v[k]==='function'])),
          functions:Object.keys(v).filter(k=>typeof v[k]==='function'),
          installError:window.__kubomirV9InstallError||null,
          dungeonArchetypes:Array.isArray(v.dungeonArchetypes)?v.dungeonArchetypes.map(d=>({key:d.key,name:d.name,dimension:d.dimension})):[],
          snapshotData:typeof v.snapshot==='function'?v.snapshot():null};
      }
    },
    extensions: {
      migrateLegacySave(value){return window.KubomirV8.migrateLegacySave(jsonCopy(value));},
      version8(){return {version:window.KubomirV8&&window.KubomirV8.version||null,hasContent:!!(window.KubomirV8&&window.KubomirV8.content),hasMigrator:!!(window.KubomirV8&&typeof window.KubomirV8.migrateLegacySave==='function')};}
    }
  });
  Object.freeze(testApi);
}


window.KubomirRuntime = Object.freeze({
  async start() {
    if (coreState.bootstrap.started) return coreState;
    coreState.app.phase = 'loading-storage';
    await initStorage().catch(function(e){console.warn('storage',e);});
    if (window.KubomirV8 && window.KubomirV8.backupLegacySave) {
      await window.KubomirV8.backupLegacySave();
    }
    boot();
    extensionApi.markRuntimeStarted();
    coreState.app.phase = 'world-loading';
    return coreState;
  }
});
}
}

export async function startGame() {
  if (!window.KubomirRuntime || typeof window.KubomirRuntime.start !== 'function') {
    throw new Error('Kubomir runtime has not been initialized (Three.js may be unavailable)');
  }
  return window.KubomirRuntime.start();
}

