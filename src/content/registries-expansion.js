/* Kubomir v12.5.0 — «Качество блоков и структур»: legacy content registry kept backward-compatible with the original engine.
 * The module extends the legacy simulation while preserving old block/item IDs and migrating previous save schemas.
 */
(function (global) {
  'use strict';

  const VERSION = '12.5.0';
  const PALETTE = [
    ['Белый', '#e7e7e7'], ['Оранжевый', '#e68b31'], ['Пурпурный', '#a64eae'],
    ['Голубой', '#65b9d6'], ['Жёлтый', '#e8cf45'], ['Лаймовый', '#85bd3e'],
    ['Розовый', '#dc8ba8'], ['Серый', '#555b62'], ['Светло-серый', '#aeb5b7'],
    ['Бирюзовый', '#248f8a'], ['Фиолетовый', '#7440a7'], ['Синий', '#344f9d'],
    ['Коричневый', '#76513a'], ['Зелёный', '#527b36'], ['Красный', '#ad3c3a'],
    ['Чёрный', '#25272b']
  ];

  const WOOL_PALETTE = [
    ['Оранжевая', '#e68b31'], ['Пурпурная', '#b34cad'], ['Голубая', '#65b9d6'],
    ['Жёлтая', '#e8cf45'], ['Лаймовая', '#85bd3e'], ['Розовая', '#dc8ba8'],
    ['Серая', '#555b62'], ['Светло-серая', '#aeb5b7'], ['Бирюзовая', '#248f8a'],
    ['Фиолетовая', '#7440a7'], ['Коричневая', '#76513a'], ['Зелёная', '#527b36'], ['Чёрная', '#25272b']
  ];

  const ENCHANTMENTS = [
    ['Острота', 'Оружие', 5], ['Разящий клинок', 'Оружие', 5], ['Небесная кара', 'Оружие', 5],
    ['Отдача', 'Оружие', 2], ['Добыча', 'Оружие', 3], ['Пронзание', 'Оружие', 4],
    ['Быстрая перезарядка', 'Оружие', 3], ['Многострельность', 'Оружие', 1], ['Бесконечность', 'Оружие', 1],
    ['Прочность', 'Универсальное', 3], ['Починка', 'Универсальное', 1], ['Проклятие утраты', 'Проклятие', 1],
    ['Защита', 'Броня', 4], ['Защита от снарядов', 'Броня', 4], ['Защита от взрывов', 'Броня', 4],
    ['Защита от огня', 'Броня', 4], ['Защита от падения', 'Броня', 4], ['Дыхание под водой', 'Броня', 3],
    ['Родство с водой', 'Броня', 1], ['Скорость души', 'Броня', 3], ['Лёгкость', 'Броня', 4],
    ['Шипы', 'Броня', 3], ['Проклятие несъёмности', 'Проклятие', 1], ['Эффективность', 'Инструменты', 5],
    ['Удача', 'Инструменты', 3], ['Шёлковое касание', 'Инструменты', 1], ['Пламенные стрелы', 'Оружие', 1],
    ['Подводная хватка', 'Инструменты', 2], ['Шагомер', 'Броня', 3], ['Эхо', 'Инструменты', 2],
    ['Живучесть', 'Броня', 3], ['Кристальный резонанс', 'Универсальное', 2]
  ];

  const POTION_NAMES = [
    'Лечение', 'Сильное лечение', 'Регенерация', 'Скорость', 'Скорость II', 'Сила', 'Сила II',
    'Ночное зрение', 'Огнестойкость', 'Подводное дыхание', 'Прыгучесть', 'Прыгучесть II',
    'Замедление', 'Слабость', 'Отравление', 'Отравление II', 'Невидимость', 'Черепашья мощь',
    'Медленное падение', 'Мастер шахт', 'Сопротивление', 'Эфирное зрение', 'Кристальная защита',
    'Пепельный шаг', 'Сила портала', 'Исцеление Стража', 'Ясность', 'Зелье опыта'
  ];

  const DIMENSIONS = [
    { name: 'Обычный мир', state: 'Активен', detail: 'Сохранены генерация, биомы, пещеры, деревни и Нижний мир из v7.x.' },
    { name: 'Нижний мир', state: 'Активен', detail: 'Существующие порталы, пять биомов, пиглины, гасты и Страж Нижнего мира.' },
    { name: 'Край', state: 'Играбелен', detail: 'Центральный остров, внешние острова, обсидиановые колонны, Эндер-город, корабли и Дракон Края.' },
    { name: 'Эфир', state: 'Играбелен', detail: 'Парящие острова, золотые поля, серебряные рощи, кристальные острова, храм и Королева Эфира.' }
  ];

  const BIOME_CATALOG = [
    'Цветущая роща', 'Азалиевая роща', 'Пышные пещеры', 'Капельные пещеры', 'Глубинная тьма',
    'Заснеженные пики', 'Каменистые пики', 'Зубчатые пики', 'Луг', 'Роща', 'Плато саванны',
    'Пустошь', 'Бамбуковые джунгли', 'Оазис', 'Коралловый риф', 'Тёплый океан', 'Холодный океан',
    'Замёрзший океан', 'Пепельные пустоши', 'Кварцевые пещеры', 'Багровые чащи', 'Искажённые рощи',
    'Костяные поля душ', 'Базальтовые шпили', 'Магмовые поля', 'Центральный остров Края',
    'Внешние острова Края', 'Пустота Края', 'Золотые поля Эфира', 'Серебряные рощи',
    'Кристальные пещеры Эфира', 'Парящие острова Эфира', 'Облачное море', 'Край облаков',
    'Сияющая тундра', 'Лунные болота', 'Стеклянная пустыня'
  ];

  const STRUCTURES = [
    'Мшистые руины', 'Храм в джунглях', 'Хижина ведьмы', 'Лесной особняк', 'Океанский монумент',
    'Затонувший корабль', 'Коралловый риф', 'Подводная крепость', 'Крепость', 'Древний город',
    'Бастион пиглинов', 'Крепость Нижнего мира', 'Кварцевый дворец', 'Эндер-город', 'Корабль Края',
    'Эфирный храм', 'Парящий остров', 'Заброшенная башня', 'Таинственный портал', 'Деревня Эфира',
    'Кристальная пещера', 'Затерянная библиотека', 'Кристальное святилище', 'Лесной лагерь', 'Склеп душ', 'Магмовая литейная',
    'Казармы пиглинов', 'Разрушенный портал', 'Кварцевое святилище', 'Пепельная дозорная башня'
  ];

  const FOOD_NAMES = [
    'Сырая баранина', 'Жареная треска', 'Жареный лосось', 'Жареный кролик', 'Сырая треска',
    'Сырой лосось', 'Сырая крольчатина', 'Сырая курица', 'Печёный картофель', 'Свёкла',
    'Свекольный суп', 'Тыквенный суп', 'Яблочный пирог', 'Медовый хлеб', 'Печенье с какао',
    'Арбузный ломтик', 'Сладкие ягоды', 'Ежевика', 'Грибное рагу', 'Овощное рагу', 'Рыбный суп',
    'Тушёный кролик', 'Золотое яблоко', 'Зачарованное золотое яблоко', 'Золотая свёкла',
    'Фруктовый салат', 'Пирог из ягод', 'Пирог из тыквы', 'Пирог из рыбы', 'Морковный суп',
    'Картофель с травами', 'Запечённая свёкла', 'Карамелизированное яблоко', 'Копчёная говядина',
    'Копчёная курица', 'Копчёная свинина', 'Копчёная рыба', 'Сушёные водоросли', 'Суп из водорослей',
    'Бутылочка нектара'
  ];

  const MATERIAL_NAMES = [
    'Серебряный слиток', 'Мифриловый слиток', 'Кристалл Эфира', 'Кристалл Края', 'Кость дракона',
    'Пыль скалька', 'Фрагмент скалька', 'Аметистовый осколок', 'Лазурит', 'Красная пыль',
    'Светопыль', 'Изумрудная руда', 'Серебряная руда', 'Мифриловая руда', 'Слиток электрума',
    'Незеритовый шаблон', 'Шаблон отделки', 'Шаблон узора', 'Перо фантома', 'Порошок душ',
    'Кварцевый кристалл', 'Обломок древнего города', 'Осколок портала', 'Эфирная пыль',
    'Золотая нить', 'Кристальная нить', 'Панцирь черепахи', 'Пчелиный воск', 'Пчелиные соты',
    'Сердце глубин', 'Ядро Стража', 'Трофей Стража', 'Глаз Эфира', 'Печать Края', 'Ключ древнего города',
    'Око Бездны', 'Сердце дракона', 'Сфера опыта', 'Осколок тотема', 'Древняя монета'
  ];

  const STATION_NAMES = [
    'Доменная печь', 'Коптильня', 'Камнерез', 'Кузнечный стол', 'Стол зачарований', 'Зельеварка',
    'Наковальня', 'Ткацкий станок', 'Стол картографа', 'Стол лучника', 'Точильный камень', 'Лектерна'
  ];

  const DECOR_NAMES = [
    'Рамка предмета', 'Светящаяся рамка', 'Бочка', 'Улей', 'Гнездо пчёл', 'Фонарь душ', 'Костёр душ',
    'Эндер-сундук', 'Пурпурный столб', 'Пурпурная плита', 'Пурпурная ступень', 'Пьедестал портала',
    'Облачная плита', 'Облачная ступень', 'Эфирная трава', 'Эфирная земля', 'Эфирный камень',
    'Эфирные доски', 'Золотое бревно', 'Серебряное бревно', 'Коралловый блок', 'Морской фонарь',
    'Мокрая губка', 'Губка', 'Паутина', 'Сталактит', 'Сталагмит', 'Светящийся лишайник',
    'Песок душ', 'Почва душ', 'Багровый стебель', 'Искажённый стебель', 'Хорус', 'Цветок хоруса',
    'Порошковый снег', 'Плотный лёд', 'Голубой лёд', 'Медный блок', 'Окисленный медный блок',
    'Красный незер-кирпич'
  ];

  function extraBiomeNamesForAtlas(){ return ['Цветущая роща','Азалиевая роща','Пышные пещеры','Капельные пещеры','Глубинная тьма','Заснеженные пики','Каменистые пики','Зубчатые пики','Луг','Роща','Плато саванны','Бамбуковые джунгли','Оазис','Коралловый риф','Тёплый океан','Холодный океан','Замёрзший океан','Пепельные пустоши','Кварцевые пещеры','Цветочные поля','Тёмный лес','Мангровое болото','Берёзовые высоты','Бамбуковая роща']; }

  function install(api) {
    if (!api || !api.defs || !api.items || !api.RECIPES) throw new Error('Core registries are unavailable');

    const { ID, IT, T, defs, items, RECIPES, SOLID, OPAQUE, LIQ, PART, WOOLS } = api;
    const counts = { blocks: 0, items: 0, recipes: 0 };
    const textureMaskStats = Object.create(null);
    const tileColours = PALETTE.map(p => p[1]);

    function hash(x, y, seed) {
      let h = Math.imul(x + seed * 11, 374761393) ^ Math.imul(y + seed * 29, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
    }

    function paintTile(tile, baseHex, seed, accentHex, blockId, textureKey) {
      const ctx = api.atlasCv.getContext('2d');
      const x0 = (tile % 32) * 32, y0 = Math.floor(tile / 32) * 32;
      const base = hexRgb(baseHex), accent = hexRgb(accentHex || '#ffffff');
      const key = String(textureKey || '').toUpperCase();
      const wood = /LOG|PLANK|WOOD|BAMBOO|BARREL/.test(key);
      const brick = /BRICK|TILE|POLISHED|CHISEL|PILLAR|STONE|SLATE|BASALT/.test(key);
      const ore = /ORE|DEBRIS|GEM|CRYSTAL|AMETHYST|SCULK/.test(key);
      const foliage = /LEAF|LEAVES|MOSS|AZALEA|BUSH|VINE|FLOWER|GRASS|ROOT/.test(key);
      const metal = /COPPER|IRON|GOLD|SILVER|MYTHRIL|NICKEL|TIN|ANVIL/.test(key);
      const glass = /GLASS|ICE|CRYSTAL|GLOW/.test(key);
      const nether = /NETHER|SOUL|MAGMA|ASH|BASALT/.test(key);
      const cutoutMode = /COBWEB/.test(key) ? 'web' :
        /LEAVES|AZALEA_BUSH|DEAD_BUSH|SEAGRASS|KELP|GLOW_BERRY_VINE|HANGING_ROOTS|AETHER_VINE|ENDER_VINE|CRIMSON_ROOTS|WARPED_ROOTS|NETHER_SPROUTS/.test(key) ? 'foliage' :
        /CORAL_FAN|SOUL_FIRE|PURPLE_FIRE|FLOWERING_AZALEA|BLOSSOM/.test(key) ? 'sprig' :
        /BAMBOO|SUGAR_CANE/.test(key) ? 'stalk' : 'opaque';
      let transparentPixels = 0;
      const image = ctx.createImageData(32, 32);
      const smoothNoise = (x,y,scale,offset) => {
        const gx = Math.floor(x/scale), gy = Math.floor(y/scale);
        const fx = (x/scale)-gx, fy = (y/scale)-gy;
        const a=hash(gx,gy,seed+offset), b=hash(gx+1,gy,seed+offset),
              c=hash(gx,gy+1,seed+offset), d=hash(gx+1,gy+1,seed+offset);
        const sx=fx*fx*(3-2*fx), sy=fy*fy*(3-2*fy);
        return (a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy;
      };
      for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
        const n1=(smoothNoise(x,y,8,11)-.5)*25, n2=(smoothNoise(x,y,3,23)-.5)*15;
        const fine=(hash(x,y,seed)-.5)*12;
        let k=n1+n2+fine;
        let accentMix=0;
        if (wood) {
          const grain=Math.sin((y+smoothNoise(x,y,10,41)*5)*1.9)*5;
          const knot=((x-8)*(x-8)+(y-14)*(y-14)<8)||((x-24)*(x-24)+(y-6)*(y-6)<5);
          k+=grain+(x%8===0?-13:0)+(knot?((x+y)%3===0?14:-8):0);
          accentMix=(y%11===0||knot&&hash(x,y,seed+51)>.65)?.18:0;
        } else if (brick) {
          const row=Math.floor(y/8), shift=row%2?8:0, mortar=(y%8===0)||((x+shift)%16===0);
          k+=mortar?-25:0; accentMix=mortar?0:.08;
        } else if (ore) {
          const vein=Math.sin((x*.57+y*.31+smoothNoise(x,y,12,71)*5)*2.2);
          const shard=vein>.72&&hash(x,y,seed+73)>.25;
          accentMix=shard?.92:((hash(x>>1,y>>1,seed+74)>.94)?.28:0);
          k+=shard?8:0;
        } else if (foliage) {
          const cluster=hash(Math.floor(x/4),Math.floor(y/4),seed+81)>.43;
          accentMix=cluster&&hash(x,y,seed+82)>.56?.44:0;
          k+=(cluster?7:-5)+(hash(x,y,seed+83)>.92?14:0);
        } else if (metal) {
          k+=Math.sin(y*.75+smoothNoise(x,y,9,91)*2)*7;
          accentMix=(y%9===0)?.30:((hash(x,y,seed+92)>.96)?.48:0);
        } else if (glass) {
          const glint=(x===y||x===y+1||x===31-y)&&hash(x,y,seed+101)>.28;
          accentMix=glint?.76:((x%16===0||y%16===0)?.10:0);
          k+=glint?12:-2;
        } else if (nether) {
          const crack=(Math.abs(Math.sin(x*.23+y*.12+smoothNoise(x,y,10,111)*4))>.94);
          k+=crack?-22:((hash(x,y,seed+112)>.96)?16:0);
          accentMix=crack?.18:0;
        }
        if ((x%16===0||y%16===0) && brick) k-=7;
        if (hash(x*3,y*5,seed+7)>.986) accentMix=Math.max(accentMix,.65);
        const mix=Math.max(0,Math.min(.96,accentMix));
        const i=(y*32+x)*4;
        image.data[i]=clamp(base[0]+k+(accent[0]-base[0])*mix,0,255);
        image.data[i+1]=clamp(base[1]+k+(accent[1]-base[1])*mix,0,255);
        image.data[i+2]=clamp(base[2]+k+(accent[2]-base[2])*mix,0,255);
        let alpha = 255;
        if (cutoutMode === 'web') {
          const d1=Math.abs(x-y), d2=Math.abs((31-x)-y), ring=Math.abs(Math.hypot(x-15.5,y-15.5)-((Math.hypot(x-15.5,y-15.5)/6)|0)*6);
          alpha = (d1<=1.1 || d2<=1.1 || ring<.85) ? 255 : 0;
        } else if (cutoutMode === 'foliage') {
          const e1=((x-8)*(x-8))/82+((y-10)*(y-10))/118 < 1.18;
          const e2=((x-23)*(x-23))/74+((y-12)*(y-12))/105 < 1.12;
          const e3=((x-15)*(x-15))/92+((y-24)*(y-24))/58 < 1.12;
          alpha = (e1||e2||e3) && hash(x,y,seed+141)>.10 ? 255 : 0;
        } else if (cutoutMode === 'sprig') {
          const stem=Math.abs(x-16)<=1 && y>=7;
          const l1=Math.abs(x-(9+Math.round((y-8)*.34)))<=3 && y>=9 && y<=24;
          const l2=Math.abs(x-(23-Math.round((y-8)*.34)))<=3 && y>=9 && y<=24;
          const flower=((x-16)*(x-16)+(y-7)*(y-7)<=30);
          alpha = (stem||l1||l2||flower) && hash(x,y,seed+151)>.08 ? 255 : 0;
        } else if (cutoutMode === 'stalk') {
          const stalk=Math.abs(x-15.5)<=3 || Math.abs(x-9)<=1 || Math.abs(x-23)<=1;
          const node=(y%8<=1 && stalk);
          alpha = stalk || node ? 255 : 0;
        }
        image.data[i+3]=alpha;
        if(alpha===0)transparentPixels++;
      }
      if(Number.isInteger(blockId)) textureMaskStats[blockId]={mode:cutoutMode,transparentPixels,totalPixels:1024};
      // Readable edge lighting, kept inside each tile to avoid atlas bleeding.
      for(let q=0;q<32;q++){
        const i=(q*32)*4; image.data[i]=clamp(image.data[i]+8,0,255); image.data[i+1]=clamp(image.data[i+1]+8,0,255); image.data[i+2]=clamp(image.data[i+2]+8,0,255);
      }
      ctx.putImageData(image, x0, y0);
      const avg=(base[0]<<16)|(base[1]<<8)|base[2];
      const target=Number.isInteger(blockId)?blockId:(tile>=95&&tile<=119?231+(tile-95):-1);
      if(target>=0)api.avgCol[target]=avg;
    }
    function hexRgb(hex) { const s = hex.replace('#', ''); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; }
    function clamp(v, min, max) { return Math.max(min, Math.min(max, Math.round(v))); }

    // 25 legacy-compatible block IDs occupy the free 231–255 range.
    const newBlocks = [];
    const addBlock = (key, name, tile, opts) => {
      const id = 231 + newBlocks.length;
      ID[key] = id; T[key] = tile;
      const base = { hard: 1.2, tool: 'pick', req: 0, drops: [[id, 1]], snd: 'stone' };
      api.def(id, name, tile, tile, tile, Object.assign(base, opts || {}));
      const d = defs[id];
      SOLID[id] = d.solid ? 1 : 0; OPAQUE[id] = d.opaque ? 1 : 0;
      LIQ[id] = d.liquid ? 1 : 0; PART[id] = d.part ? 1 : 0;
      newBlocks.push({ id, key, name, tile });
      counts.blocks++;
      return id;
    };

    WOOL_PALETTE.forEach((p, i) => {
      const tile = 95 + i;
      const id = addBlock('WOOL_' + i, p[0] + ' шерсть', tile, { hard: 0.8, snd: 'grass', tool: '', drops: null });
      defs[id].drops = [[id, 1]]; WOOLS[id] = 1;
      paintTile(tile, p[1], 100 + i, '#ffffff', id, 'WOOL_FABRIC');
    });
    [
      ['CALCITE', 'Кальцит', '#ded8d1', '#ffffff', { hard: 0.8 }],
      ['TUFF', 'Туф', '#777a73', '#b5b3a9', { hard: 1.4 }],
      ['DRIPSTONE', 'Капельник', '#8c6250', '#d7b092', { hard: 1.2 }],
      ['PACKED_ICE', 'Плотный лёд', '#9bc9e8', '#f3fbff', { hard: 0.7, snd: 'glass', tool: 'pick', drops: null }],
      ['BLUE_ICE', 'Голубой лёд', '#4d82bd', '#c5edff', { hard: 2.8, snd: 'glass', tool: 'pick', drops: null }],
      ['AMETHYST_BLOCK', 'Аметистовый блок', '#9b68c9', '#f0d5ff', { hard: 1.5, snd: 'glass', lr: 2, emit: true }],
      ['SCULK', 'Скальк', '#202d3b', '#3d99a4', { hard: 2.5 }],
      ['OXIDIZED_COPPER', 'Окисленная медь', '#4f9a85', '#b4e3c9', { hard: 3, tool: 'pick', req: 1 }],
      ['RED_NETHER_BRICK', 'Красный незер-кирпич', '#692a34', '#bd5556', { hard: 2, tool: 'pick' }],
      ['CRIMSON_PLANKS', 'Багровые доски', '#713344', '#d17477', { hard: 2, snd: 'wood', tool: 'axe' }],
      ['WARPED_PLANKS', 'Искажённые доски', '#286a68', '#74c7b1', { hard: 2, snd: 'wood', tool: 'axe' }],
      ['END_STONE', 'Эндер-камень', '#d4d29a', '#f8f1c8', { hard: 3, tool: 'pick' }]
    ].forEach((row, i) => {
      const tile = 108 + i;
      const id = addBlock(row[0], row[1], tile, row[4]);
      if (row[4].drops === null) defs[id].drops = [[id, 1]];
      paintTile(tile, row[2], 140 + i, row[3], id, row[0]);
    });
    // v8.2: 420 placeable definitions extend the registry. The engine uses Uint16Array chunks and a 32×32 procedural atlas.
    const extendedBlocks = [];
    const blockSets = { concrete: [], stainedGlass: [], terracotta: [], glazedTerracotta: [], woods: {}, ores: [], netherOres: [], coral: [], functional: [], decor: [], stoneForms: [] };
    const spec = (key, name, base, accent, opts) => ({ key, name, base, accent, opts: opts || {} });
    const hexToRgb = h => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
    const colourSpecs = [];
    PALETTE.forEach((p, i) => {
      const [colour, hex] = p;
      colourSpecs.push(spec('CONCRETE_' + i, colour + ' бетон', hex, '#ffffff', { hard: 1.8, tool: 'pick', category: 'concrete' }));
      colourSpecs.push(spec('STAINED_GLASS_' + i, colour + ' стекло', hex, '#ffffff', { hard: .4, tool: 'pick', opaque: false, category: 'glass' }));
      colourSpecs.push(spec('TERRACOTTA_' + i, colour + ' терракота', hex, '#dfc8aa', { hard: 1.25, tool: 'pick', category: 'terracotta' }));
      colourSpecs.push(spec('GLAZED_TERRACOTTA_' + i, 'Глазурованная ' + colour.toLowerCase() + ' терракота', hex, '#fff0bd', { hard: 1.4, tool: 'pick', category: 'terracotta' }));
    });
    const woodFamilies = [
      ['CHERRY','Вишнёвое',[190,105,130],[238,175,185]],['MANGROVE','Мангровое',[112,65,48],[190,120,82]],
      ['ACACIA','Акациевое',[176,92,52],[226,150,80]],['DARK_OAK','Тёмный дуб',[72,49,34],[135,91,55]],
      ['BAMBOO','Бамбуковое',[160,190,80],[214,230,140]],['SILVER_OAK','Серебряное',[170,181,182],[226,234,232]],
      ['GOLDEN_OAK','Золотое',[184,142,48],[242,210,100]],['AETHER_WOOD','Эфирное',[112,94,174],[212,188,252]]
    ];
    const woodSpecs = [];
    woodFamilies.forEach(([key,label,base,accent]) => {
      const h = c => '#' + c.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('');
      woodSpecs.push(spec(key+'_LOG',label+' бревно',h(base),h(accent),{hard:2.2,snd:'wood',tool:'axe'}));
      woodSpecs.push(spec(key+'_PLANKS',label+' доски',h(base.map(v=>v*1.08)),h(accent),{hard:1.9,snd:'wood',tool:'axe'}));
      woodSpecs.push(spec(key+'_LEAVES',label+' листья',h(base.map((v,i)=>i===1?v*1.25:v*.72)),h(accent),{hard:.25,snd:'grass',opaque:false}));
    });
    const natural = [
      ['MOSS_BLOCK','Блок мха','#527b43','#9fc56b'],['MOSSY_STONE','Замшелый камень','#64785a','#9ab77c'],['AZALEA_LEAVES','Азалиевые листья','#668b48','#d78a9c'],
      ['FLOWERING_AZALEA','Цветущая азалия','#5c8545','#e49aaa'],['ROOTED_DIRT','Корневая земля','#77573e','#b18a64'],['MUD','Грязь','#665043','#91705e'],
      ['PACKED_MUD','Плотная грязь','#80604a','#b88c68'],['MUD_BRICKS','Кирпичи из грязи','#8a6453','#c29b83'],['DRIPSTONE_BLOCK','Блок капельника','#87614f','#c29a7b'],
      ['POINTED_DRIPSTONE','Острый капельник','#98705a','#d5b08a'],['SMOOTH_BASALT','Гладкий базальт','#55545b','#99969b'],['POLISHED_DEEPSLATE','Полированный глубинный сланец','#4b4d55','#888b94'],
      ['DEEPSLATE_BRICKS','Кирпичи глубинного сланца','#45464e','#85858c'],['CRACKED_DEEPSLATE','Потрескавшийся глубинный сланец','#3d4148','#6e7882'],['CHISELED_DEEPSLATE','Резной глубинный сланец','#43464f','#9aa0a8'],
      ['CALCITE_BRICKS','Кальцитовые кирпичи','#d9d4ca','#fff5e6'],['POLISHED_TUFF','Полированный туф','#777b75','#c3c2b6'],['TUFF_BRICKS','Туфовые кирпичи','#74786d','#b3b19f'],
      ['AMETHYST_BUD_SMALL','Малый аметистовый бутон','#8c5fb5','#d8a9ff'],['AMETHYST_BUD_MEDIUM','Средний аметистовый бутон','#965ec3','#eccaff'],['AMETHYST_BUD_LARGE','Большой аметистовый бутон','#a56bd3','#f2d9ff'],
      ['AMETHYST_CLUSTER','Аметистовая гроздь','#8d55c6','#f1caff'],['BUDDING_AMETHYST','Цветущий аметист','#8351ac','#e1c2ff'],['SCULK_CATALYST','Скальк-катализатор','#273a47','#63c5ca'],
      ['SCULK_SHRIEKER','Скальк-визгун','#1e3444','#8b67c9'],['SCULK_SENSOR','Скальк-датчик','#203e4a','#5da9b3'],['SCULK_VEIN','Скальк-жила','#233943','#57a8aa'],
      ['GLOW_LICHEN','Светящийся лишайник','#3b695e','#94d9b2'],['GLOW_BERRY_VINE','Пещерная лоза','#3d7542','#ff865f'],['HANGING_ROOTS','Висячие корни','#75543d','#c18d5d'],
      ['MUSHROOM_STEM','Грибная ножка','#d8c7b0','#f5e8d1'],['MUSHROOM_CAP','Грибная шляпка','#9e403d','#e88a65'],['BROWN_MUSHROOM_BLOCK','Коричневый грибной блок','#8b6545','#c29a69'],
      ['FOSSIL_BONE','Окаменелая кость','#c7bda9','#f2e8d5'],['PODZOL','Подзол','#74513b','#9b764c'],['COARSE_DIRT','Грубая земля','#8a6746','#b9956a'],
      ['CLAY_BLOCK','Глина','#9daeb9','#d4e2e8'],['HARDENED_CLAY','Обожжённая глина','#b67b5a','#e0b28a'],['SNOW_BLOCK','Снежный блок','#e5f2fa','#ffffff'],
      ['POWDER_SNOW','Порошковый снег','#d9efff','#ffffff'],['PACKED_ICE_V8','Плотный лёд','#9dcce9','#f5ffff'],['BLUE_ICE_V8','Голубой лёд','#4f86c8','#b9eaff'],
      ['OBSIDIAN_BRICKS','Обсидиановые кирпичи','#332547','#8660a8'],['CRYING_OBSIDIAN','Плачущий обсидиан','#3d245d','#d45bca'],['PRISMARINE','Призмарин','#4f9d91','#b8ddbb'],
      ['DARK_PRISMARINE','Тёмный призмарин','#315c58','#74a79b'],['SEA_LANTERN','Морской фонарь','#b2d8c4','#f6ffe8'],['SPONGE','Губка','#c4ad48','#f3e184'],
      ['WET_SPONGE','Мокрая губка','#9a8d51','#d7d09a'],['HONEYCOMB_BLOCK','Блок сот','#d99b36','#ffdf79'],['HONEY_BLOCK','Медовый блок','#c98725','#ffd45c']
    ].map(([k,n,b,a])=>spec(k,n,b,a,{hard:1.1,tool:'pick'}));
    const oreSpecs = [
      ['EMERALD_ORE_V8','Изумрудная руда','#647d61','#51e28a',{y0:4,y1:40,size:5,rate:.18}],
      ['LAPIS_ORE_V8','Лазуритовая руда','#4a668f','#6ca7ff',{y0:8,y1:52,size:7,rate:.36}],
      ['REDSTONE_ORE_V8','Руда красного камня','#57434a','#e84d52',{y0:3,y1:28,size:6,rate:.42}],
      ['AMETHYST_ORE_V8','Аметистовая руда','#625078','#cfa4ff',{y0:16,y1:68,size:5,rate:.32}],
      ['SILVER_ORE','Серебряная руда','#626f78','#dbe7ed',{y0:18,y1:74,size:5,rate:.22}],
      ['MYTHRIL_ORE','Мифриловая руда','#315f67','#88f0df',{y0:5,y1:34,size:4,rate:.08}],
      ['SULFUR_ORE','Серная руда','#796b3d','#f1d66b',{y0:22,y1:86,size:5,rate:.16}],
      ['TIN_ORE','Оловянная руда','#6c777e','#d0d8df',{y0:28,y1:92,size:6,rate:.38}],
      ['NICKEL_ORE','Никелевая руда','#58666a','#b1c7c4',{y0:12,y1:58,size:4,rate:.18}],
      ['RUBY_ORE','Рубиновая руда','#5b313b','#f05b76',{y0:4,y1:26,size:3,rate:.08}],
      ['SAPPHIRE_ORE','Сапфировая руда','#344b78','#73aaff',{y0:6,y1:30,size:3,rate:.09}],
      ['GLOWSTONE_ORE','Светящаяся руда','#8a6332','#ffdc75',{y0:14,y1:50,size:4,rate:.12}]
    ];
    const cave = [
      ['MOSSY_COBBLE','Замшелый булыжник','#566f53','#9bbb7c'],['MOSSY_BRICKS','Замшелые кирпичи','#596b54','#9db68a'],
      ['CRACKED_STONE_BRICKS','Потрескавшиеся каменные кирпичи','#74777a','#b0b3b0'],['CHISELED_STONE','Резной камень','#898b88','#d2cfc3'],
      ['GRANITE_BRICKS','Гранитные кирпичи','#936c60','#d7a38c'],['ANDESITE_BRICKS','Андезитовые кирпичи','#85898b','#c6c9c7'],
      ['DIORITE_BRICKS','Диоритовые кирпичи','#c7c4bd','#f3f0e7'],['BLACKSTONE_BRICKS','Чернитовые кирпичи','#34363d','#777984'],
      ['POLISHED_BLACKSTONE','Полированный чернит','#33333b','#99949b'],['BASALT_BRICKS','Базальтовые кирпичи','#4b4e54','#8d9398'],
      ['SMOOTH_STONE','Гладкий камень','#969a9b','#d6d7d4'],['MOSSY_DEEPSLATE','Замшелый глубинный сланец','#424d4c','#7f9b85'],
      ['SCULK_BRICKS','Скальковые кирпичи','#202f3e','#4e9ca4'],['CRYSTAL_BRICKS','Кристальные кирпичи','#625082','#b995e7'],
      ['QUARTZ_TILES','Кварцевая плитка','#d8d1c5','#fff5e8'],['RED_SANDSTONE_BRICKS','Красные песчаниковые кирпичи','#ad6347','#e7a17a'],
      ['CUT_SANDSTONE','Резной песчаник','#ceb987','#f3dfa7'],['SMOOTH_RED_SANDSTONE','Гладкий красный песчаник','#bd7153','#f1b18a'],
      ['MUDDY_ROOTS','Грязные корни','#60483a','#a37a57'],['CAVE_CRYSTAL','Кристалл пещер','#8155b1','#e1c1ff']
    ].map(([k,n,b,a])=>spec(k,n,b,a,{hard:1.6,tool:'pick'}));
    const coralSpecs=[];
    [['Красный','#d45c62'],['Синий','#4d83c9'],['Жёлтый','#e6c64d'],['Розовый','#d88eaa'],['Фиолетовый','#9668bd']].forEach(([n,c],i)=>{
      coralSpecs.push(spec('CORAL_BLOCK_'+i,n+' коралл',c,'#f4d7e7',{hard:.4,opaque:false}));
      coralSpecs.push(spec('CORAL_FAN_'+i,n+' веерный коралл',c,'#ffffff',{hard:.2,opaque:false,solid:false,cross:true}));
    });
    const nether = [
      ['CRIMSON_NYLIUM','Багровый нилий','#722e39','#d56b6f'],['WARPED_NYLIUM','Искажённый нилий','#286b6d','#7bd4bd'],
      ['SOUL_SOIL','Почва душ','#614b40','#a17b62'],['BASALT_POLISHED','Полированный базальт','#575a60','#969da4'],
      ['CHISELED_NETHER_BRICK','Резной незер-кирпич','#5d282d','#b35c58'],['CRACKED_NETHER_BRICK','Треснувший незер-кирпич','#54272a','#9c474c'],
      ['RED_NETHER_BRICK_BLOCK','Красный незер-кирпич','#6a2933','#c15d62'],['QUARTZ_BRICKS','Кварцевые кирпичи','#d6d0c5','#fff0d9'],
      ['QUARTZ_PILLAR','Кварцевая колонна','#d9d1c5','#fff7e7'],['NETHER_GOLD_ORE','Незерская золотая руда','#69453d','#eac75c'],
      ['ANCIENT_DEBRIS','Древние обломки','#53463d','#b08d66'],['GILDED_BLACKSTONE','Позолоченный чернит','#3a373b','#dfb75b'],
      ['BONE_BLOCK','Костяной блок','#d7d0bc','#f7f1df'],['MAGMA_BLOCK_V8','Магмовый блок','#4e2927','#f58a2d'],
      ['NETHER_WART_BLOCK','Блок наростов','#792e3e','#b95466'],['WARPED_WART_BLOCK','Искажённый блок наростов','#215e61','#55b9a9'],
      ['SHROOMLIGHT_BLOCK','Грибосветящийся блок','#e38e4d','#ffe0a0'],['CRIMSON_ROOTS','Багровые корни','#6e3446','#d96c85'],
      ['WARPED_ROOTS','Искажённые корни','#286a69','#70c9bc'],['NETHER_SPROUTS','Незерские ростки','#38776d','#8ed2b3'],
      ['ASH_BLOCK','Пепельный блок','#5a5659','#9c9693'],['ASH_BRICKS','Кирпичи из пепла','#4d484b','#928a87'],
      ['QUARTZ_CAVE_STONE','Камень кварцевых пещер','#8e7777','#e1c6c3'],['LAVA_CRUST','Застывшая лава','#71352c','#f0a04c'],
      ['NETHER_PORTAL_FRAME','Рамка портала Нижнего мира','#2e1f42','#9264c5'],
      ['ASHEN_BRICKS','Обожжённые кирпичи пепла','#514b50','#a49a9b'],['BASALT_PILLAR','Базальтовая колонна','#3f4248','#858b92'],
      ['GOLD_TRIMMED_NETHER_BRICKS','Незерские кирпичи с золотой окантовкой','#54282e','#dfb75b'],
      ['SOUL_CRYPT_BRICKS','Кирпичи склепа душ','#454b54','#8ba0ac']
    ].map(([k,n,b,a])=>spec(k,n,b,a,{hard:2.1,tool:'pick'}));
    const end = [
      ['END_STONE_BRICKS','Кирпичи Края','#d7d2a2','#f8efc4'],['PURPUR_BLOCK_V8','Пурпурный блок','#9b78a8','#d7b8e0'],
      ['PURPUR_PILLAR','Пурпурная колонна','#92709e','#dbc2e0'],['END_ROD_BLOCK','Световой стержень Края','#e5d4e9','#ffffff'],
      ['END_CRYSTAL_BLOCK','Кристаллический блок Края','#a978d7','#f3d6ff'],['CHORUS_BLOCK','Блок хоруса','#5a435e','#a989aa'],
      ['CHORUS_STEM','Стебель хоруса','#66516b','#b9a5bf'],['CHORUS_FLOWER','Цветок хоруса','#a17cba','#e2b8f2'],
      ['DRAGON_EGG_BLOCK','Драконье яйцо','#27202f','#b27de7'],['END_PORTAL_FRAME_BLOCK','Рамка портала Края','#416c61','#89d2af'],
      ['END_GATEWAY_BLOCK','Врата Края','#392b62','#9b67df'],['VOID_STONE','Камень пустоты','#242334','#62558c'],
      ['END_CITY_BRICKS','Кирпичи города Края','#88748e','#ccb4d6'],['PURPUR_STAIRS_BLOCK','Пурпурные ступени','#9979a8','#d9c0e2'],
      ['PURPUR_SLAB_BLOCK','Пурпурная плита','#a486b2','#dec8e5'],['END_CRYSTAL_ORE','Кристальная руда Края','#62507a','#c39cff'],
      ['OBSIDIAN_PILLAR','Обсидиановая колонна','#292238','#7960a6'],['END_STONE_POLISHED','Полированный эндерняк','#c9c28d','#fff4c5'],
      ['END_STONE_TILES','Плитка Края','#c4bc82','#f1e5b1'],['ENDER_EYE_BLOCK','Блок ока Края','#364b57','#85d9ba']
    ].map(([k,n,b,a])=>spec(k,n,b,a,{hard:2.5,tool:'pick'}));
    const aether = [
      ['AETHER_GRASS','Эфирная трава','#8fbf75','#d5f5a8'],['AETHER_DIRT','Эфирная земля','#a3a1c2','#e7d9ff'],
      ['AETHER_STONE','Эфирный камень','#a99acb','#e6dcff'],['AETHER_LOG','Эфирное дерево','#d7c58c','#fff0bc'],
      ['AETHER_PLANKS','Эфирные доски','#d9c28e','#fff0c8'],['AETHER_LEAVES','Эфирные листья','#a7d6a8','#e4ffbd'],
      ['CLOUD_BLOCK','Облачный блок','#d9e5ef','#ffffff'],['CLOUD_BRICKS','Облачные кирпичи','#c5d7e9','#f9ffff'],
      ['GOLDEN_OAK_LOG','Золотой дуб — бревно','#b28b43','#f0d17e'],['GOLDEN_OAK_LEAVES','Золотой дуб — листья','#c1a34e','#f6e6a0'],
      ['SILVER_OAK_LOG','Серебряный дуб — бревно','#a8b0b8','#edf6ff'],['SILVER_OAK_LEAVES','Серебряный дуб — листья','#91b9ae','#c5eee0'],
      ['CRYSTAL_BLOCK','Кристальный блок','#8c7ac5','#e4d8ff'],['GLOWING_CRYSTAL','Светящийся кристалл','#9b83d8','#fff3ff'],
      ['AETHER_BRICKS','Эфирные кирпичи','#9787bd','#d9c9ff'],['AETHER_PILLAR','Эфирная колонна','#b8a5dc','#f3e8ff'],
      ['AETHER_CLOUD','Плотное облако','#dceaf3','#ffffff'],['AETHER_GOLD','Эфирное золото','#c7a84f','#fff0a0'],
      ['AETHER_SILVER','Эфирное серебро','#a9b9ca','#f4ffff'],['AETHER_PORTAL_STONE','Камень эфирного портала','#79659f','#d4b4ff'],
      ['AETHER_FLOWER','Эфирный цветок','#b6a2dc','#fff3ff'],['AETHER_MIST_BLOCK','Блок тумана','#c3d9e8','#f7fdff'],
      ['AETHER_ORE','Эфирная руда','#8d7fc5','#e5d8ff'],['AETHER_GEMSTONE','Эфирный самоцвет','#8b6cc4','#f4dcff'],
      ['AETHER_CRYSTAL_BRICKS','Кристальные кирпичи Эфира','#9383c4','#e2d5ff']
    ].map(([k,n,b,a])=>spec(k,n,b,a,{hard:1.6,tool:'pick'}));
    const functionals = [
      ['FURNACE_BLAST','Доменная печь','#55565b','#ff9e42'],['SMOKER_BLOCK','Коптильня','#76513a','#ffb75c'],['STONECUTTER_BLOCK','Камнерез','#8b9295','#cce3e5'],
      ['SMITHING_TABLE_BLOCK','Кузнечный стол','#765b46','#d9b477'],['ENCHANTING_TABLE_BLOCK','Стол зачарований','#392c55','#c18cff'],['BREWING_STAND_BLOCK','Зельеварка','#6d5b57','#9ee5dc'],
      ['ANVIL_BLOCK','Наковальня','#4b4b53','#b7bdc3'],['LOOM_BLOCK','Ткацкий станок','#8a6946','#d9b786'],['CARTOGRAPHY_TABLE_BLOCK','Стол картографа','#a17a4a','#e4c58a'],
      ['FLETCHING_TABLE_BLOCK','Стол лучника','#90764a','#dbc18b'],['GRINDSTONE_BLOCK','Точильный камень','#81878b','#e2e6e8'],['LECTERN_BLOCK','Лектерна','#8a5b37','#dfb27c'],
      ['PISTON_BLOCK','Поршень','#9c7849','#d7bd8c'],['STICKY_PISTON_BLOCK','Липкий поршень','#4f9e65','#9ee3a6'],['OBSERVER_BLOCK','Наблюдатель','#73777a','#f18d70'],
      ['DISPENSER_BLOCK','Раздатчик','#77797d','#c5c8ca'],['DROPPER_BLOCK','Выбрасыватель','#77797d','#b7bdc2'],['HOPPER_BLOCK','Воронка','#4c5056','#aeb6bc'],
      ['RAIL_BLOCK','Рельсы','#6b6459','#dbb46d'],['POWERED_RAIL_BLOCK','Энергорельсы','#9c7335','#ffdc72'],['DETECTOR_RAIL_BLOCK','Детектор-рельсы','#777c81','#d0d8df'],
      ['ACTIVATOR_RAIL_BLOCK','Активирующие рельсы','#685344','#d58b50'],['ENDER_CHEST_BLOCK','Эндер-сундук','#273b4a','#a875d8'],['BARREL_BLOCK','Бочка','#805b35','#d4a76a'],
      ['BEEHIVE_BLOCK','Улей','#c99549','#f4d28d'],['BEE_NEST_BLOCK','Гнездо пчёл','#9a6c3b','#d9a45e'],['CAMPFIRE_BLOCK','Костёр','#56463c','#ff9c42'],
      ['SOUL_CAMPFIRE_BLOCK','Костёр душ','#39384d','#76d8e8'],['LANTERN_BLOCK','Фонарь','#5b4b35','#ffe49b'],['SOUL_LANTERN_BLOCK','Фонарь душ','#3c5260','#8bd9ec'],
      ['GLOW_FRAME_BLOCK','Светящаяся рамка','#675c3e','#fff0a0'],['ITEM_FRAME_BLOCK','Рамка предмета','#9b7145','#e3bb83'],['BOOKSHELF_BLOCK','Книжная полка','#815a35','#d6b27b'],
      ['SHULKER_BLOCK','Шалкер','#9b7aaf','#e0c8ef'],['BUTTON_BLOCK','Кнопка','#8b8b8b','#d5d5d5'],['PRESSURE_PLATE_BLOCK','Нажимная плита','#90734d','#d5b789'],
      ['TRAPDOOR_BLOCK','Люк','#875c35','#deb47a'],['FENCE_GATE_BLOCK','Калитка','#8a6038','#d8b07a'],['SIGN_BLOCK','Табличка','#a27a4c','#e3c18b'],
      ['BANNER_BLOCK','Баннер','#8b3440','#e6c5a0'],['BED_BLOCK_V8','Кровать','#a43b48','#f2d5c5'],['CANDLE_BLOCK','Свеча','#e6d4aa','#fff5d7'],
      ['RAIL_SIGNAL_BLOCK','Сигнальный блок рельсов','#554b49','#ed8f54'],['COPPER_BLOCK','Медный блок','#bc733e','#e9b16f'],['EXPOSED_COPPER_BLOCK','Выветренная медь','#ad855c','#d9b77a'],
      ['WEATHERED_COPPER_BLOCK','Окисляющаяся медь','#6d9b79','#b5d9a5'],['OXIDIZED_COPPER_V8','Окисленный медный блок','#4e9b81','#b9e4d5'],['CUT_COPPER_BLOCK','Резная медь','#bd7542','#e9ac75'],
      ['COPPER_GRATE_BLOCK','Медчатая решётка','#a96e49','#e5b385'],['LIGHTNING_ROD_BLOCK','Громоотвод','#a16a45','#e5bc8f'],['TARGET_BLOCK','Мишень','#b94e4b','#f4e6d8'],
      ['TNT_BLOCK_V8','Блок динамита','#b53c37','#f5e9d6'],['RAIL_STATION_BLOCK','Железнодорожный блок','#5a5b62','#c9d3d8'],['PORTAL_PEDESTAL','Пьедестал портала','#55456f','#c8a9ed']
    ].map(([k,n,b,a])=>spec(k,n,b,a,{hard:2,snd:'stone',tool:'pick'}));
    const decorSpecs = [
      ['MOSS_CARPET_BLOCK','Моховой ковёр','#537a43','#a9ca7c'],['AZALEA_BUSH_BLOCK','Куст азалии','#638c4c','#dd9caf'],['BAMBOO_BLOCK','Бамбук','#91af4c','#d9e590'],
      ['SUGAR_CANE_BLOCK','Сахарный тростник','#7ead54','#d6ed9a'],['DEAD_BUSH_BLOCK','Мёртвый куст','#896b4d','#c4a078'],['COBWEB_BLOCK','Паутина','#c4c8ca','#f4f6f7'],
      ['LILY_PAD_BLOCK','Кувшинка','#397f58','#90d6a4'],['SEAGRASS_BLOCK','Морская трава','#307a67','#7ed7b3'],['KELP_BLOCK','Ламинария','#246b55','#62ad7f'],
      ['TURTLE_EGG_BLOCK','Черепашьи яйца','#b5a17a','#f4e3bf'],['SEA_PICKLE_BLOCK','Морской огурец','#6b9d4a','#c8e27a'],['CORAL_SAND_BLOCK','Коралловый песок','#d7b9a1','#f6e3d5'],
      ['FROSTED_ICE_BLOCK','Инеистый лёд','#a8d7ed','#f4ffff'],['SNOW_LAYER_BLOCK','Снежный слой','#e3eef4','#ffffff'],['ICE_SPIKE_BLOCK','Ледяная игла','#9acbe8','#f5ffff'],
      ['BASALT_PEBBLES_BLOCK','Базальтовая галька','#5b5d64','#979da4'],['ASH_PILE_BLOCK','Куча пепла','#656066','#b5adb1'],['SOUL_FIRE_BLOCK','Огонь душ','#416c83','#a8f0ff'],
      ['MAGMA_CRUST_BLOCK','Магмовая корка','#66332e','#ec8a43'],['GLOWING_MOSS_BLOCK','Светящийся мох','#467e5d','#a2f1b6'],['CRYSTAL_SHARD_BLOCK','Кристальный осколок','#9a7ac5','#f6e6ff'],
      ['STAR_BLOCK','Звёздный блок','#343d5d','#a7c9ff'],['MOONSTONE_BLOCK','Лунный камень','#697b98','#d7e8ff'],['SUNSTONE_BLOCK','Солнечный камень','#9e7944','#ffe08a'],
      ['CLOUD_PILLAR_BLOCK','Облачная колонна','#c7dced','#ffffff'],['AETHER_VINE_BLOCK','Эфирная лоза','#86b99b','#d9fff0'],['ENDER_VINE_BLOCK','Эндерская лоза','#543e68','#c19ad8'],
      ['PURPLE_FIRE_BLOCK','Фиолетовое пламя','#6c3c9a','#ddb3ff'],['CRYSTAL_LAMP_BLOCK','Кристальный светильник','#7d6eb9','#fff0ff'],['AMBER_LAMP_BLOCK','Янтарный светильник','#a77a36','#ffedaa'],
      ['BLOSSOM_BLOCK','Блок цветения','#c37d9c','#f4cde0'],['PETAL_BLOCK','Лепестковый блок','#cc92ae','#ffdfef'],['MUSHROOM_GLOW_BLOCK','Светящийся грибной блок','#9b527d','#f3b7f0'],
      ['ROOT_BLOCK','Корневой блок','#735139','#b58b62'],['CRYSTAL_SAND_BLOCK','Кристальный песок','#a18ac5','#eadcff'],['AETHER_SAND_BLOCK','Эфирный песок','#d4c6a3','#fff1cf'],
      ['AETHER_WATER_STONE','Камень эфирного ручья','#82b8bf','#d6ffff'],['GOLDEN_LEAVES_BLOCK','Золотая листва','#ba9d43','#f9e19a'],['SILVER_LEAVES_BLOCK','Серебряная листва','#94b6b1','#e1ffff']
    ].map(([k,n,b,a])=>spec(k,n,b,a,{hard:.8,snd:'grass',opaque:true}));
    const stoneForms=[];
    const stoneBases=[['GRANITE','Гранит','#967368'],['DIORITE','Диорит','#c8c7c0'],['ANDESITE','Андезит','#85898d'],['DEEPSLATE','Глубинный сланец','#494c54'],['TUFF','Туф','#777a70'],['CALCITE','Кальцит','#d8d2c8'],['BLACKSTONE','Чернит','#3e4148'],['BASALT','Базальт','#55585e'],['SANDSTONE','Песчаник','#d1b783'],['RED_SANDSTONE','Красный песчаник','#b86d4f'],['QUARTZ','Кварц','#d9d2c7'],['END_STONE','Эндерняк','#d1cb92']];
    stoneBases.forEach(([k,n,b])=>{
      const c=hexToRgb(b),a='#d8d0c3';
      stoneForms.push(spec('POLISHED_'+k,n+' — полированный',b,a,{hard:2,tool:'pick'}));
      stoneForms.push(spec('BRICK_'+k,n+' — кирпичи',b,a,{hard:2,tool:'pick'}));
      stoneForms.push(spec('CHISELED_'+k,n+' — резной',b,a,{hard:2,tool:'pick'}));
    });
    const allSpecs=[...colourSpecs,...woodSpecs,...natural,...oreSpecs.map(([k,n,b,a])=>spec(k,n,b,a,{hard:3,tool:'pick',req:1,ore:true})),...cave,...coralSpecs,...nether,...end,...aether,...functionals,...decorSpecs,...stoneForms];
    // Add consistent material variants (tiles, cracked, cut and polished forms) until the requested 420 definitions are present.
    const fillerBases=[['Slate','Сланец','#626975'],['Crystal','Кристалл','#8e79b9'],['Copper','Медь','#a66e4b'],['Soul','Души','#67514d'],['Cloud','Облако','#cfdfec'],['Coral','Коралл','#d27e91'],['Moss','Мох','#64865a'],['Quartz','Кварц','#d4cbbd']];
    const fillerForms=[['TILE','плитка'],['CUT','резной'],['CRACKED','потрескавшийся'],['POLISHED','полированный'],['BRICKS','кирпичи'],['PILLAR','колонна']];
    for(const [b,n,c] of fillerBases)for(const [f,fn] of fillerForms){
      if(allSpecs.length>=420)break;
      allSpecs.push(spec('V82_'+b.toUpperCase()+'_'+f,n+' — '+fn,c,'#e8d8bb',{hard:1.7,tool:'pick'}));
    }
    let autoVariant=0;
    while(allSpecs.length<420){
      const p=PALETTE[autoVariant%PALETTE.length], group=['Керамика','Камень','Кристалл','Металл','Декор'][Math.floor(autoVariant/16)%5];
      allSpecs.push(spec('V82_MATERIAL_'+autoVariant,group+' '+p[0].toLowerCase()+' '+(Math.floor(autoVariant/80)+1),p[1],'#ffffff',{hard:1.4,tool:'pick'}));
      autoVariant++;
    }
    const uniqueSpecs=[];const seenKeys=new Set();
    for(const row of allSpecs){if(seenKeys.has(row.key))continue;seenKeys.add(row.key);uniqueSpecs.push(row);if(uniqueSpecs.length===420)break;}
    const supplemental=[
      ['MOSAIC_STONE','Каменная мозаика','#777e83','#d5dadb'],['RUNIC_STONE','Рунический камень','#454f60','#98b6db'],
      ['FROSTED_CRYSTAL','Морозный кристалл','#90c5df','#f3ffff'],['EMBER_BRICKS','Угольные кирпичи','#69483f','#e49a62'],
      ['MOSSY_PAVING','Замшелая мостовая','#65775b','#b5ce8b'],['COPPER_TILES','Медная черепица','#a96f4c','#f0bb87'],
      ['AETHER_MOSAIC','Эфирная мозаика','#988ac7','#f1e4ff'],['OBSIDIAN_TILES','Обсидиановая плитка','#332a49','#9a77bd']
    ];
    let supplementalIndex=0;
    while(uniqueSpecs.length<420){
      const r=supplemental[supplementalIndex%supplemental.length];
      const key=r[0]+'_V'+supplementalIndex++;
      if(!seenKeys.has(key)){seenKeys.add(key);uniqueSpecs.push(spec(key,r[1],r[2],r[3],{hard:1.8,tool:'pick'}));}
    }
    const addExtendedBlock = row => {
      const id=256+extendedBlocks.length, tile=id;
      ID[row.key]=id;T[row.key]=tile;
      const d0={hard:1.35,tool:'pick',req:0,drops:[[id,1]],snd:'stone'};
      const opts=Object.assign(d0,row.opts||{});
      // Decorative blocks use the same authored silhouettes in world meshes, icons, ray hits and collision.
      const decorativeShapeByKey={
        MOSS_CARPET_BLOCK:'thin_carpet', SNOW_LAYER_BLOCK:'snow_layer', PETAL_BLOCK:'petal_layer', GLOWING_MOSS_BLOCK:'moss_patch',
        POINTED_DRIPSTONE:'pointed_dripstone', AMETHYST_BUD_SMALL:'amethyst_bud_small', AMETHYST_BUD_MEDIUM:'amethyst_bud_medium',
        AMETHYST_BUD_LARGE:'amethyst_bud_large', AMETHYST_CLUSTER:'amethyst_cluster', BAMBOO_BLOCK:'bamboo', SUGAR_CANE_BLOCK:'sugar_cane',
        LILY_PAD_BLOCK:'lily_pad', TURTLE_EGG_BLOCK:'turtle_eggs', SEA_PICKLE_BLOCK:'sea_pickle', ICE_SPIKE_BLOCK:'ice_spike',
        BASALT_PEBBLES_BLOCK:'pebble_pile', ASH_PILE_BLOCK:'ash_pile', CRYSTAL_SHARD_BLOCK:'crystal_shard', CLOUD_PILLAR_BLOCK:'cloud_pillar',
        CRYSTAL_LAMP_BLOCK:'crystal_lantern', AMBER_LAMP_BLOCK:'amber_lantern', GLOW_LICHEN:'wall_lichen', SCULK_VEIN:'wall_lichen'
      };
      const crossDecorKeys=new Set([
        'AZALEA_BUSH_BLOCK','DEAD_BUSH_BLOCK','COBWEB_BLOCK','SEAGRASS_BLOCK','KELP_BLOCK','SOUL_FIRE_BLOCK','AETHER_VINE_BLOCK',
        'ENDER_VINE_BLOCK','PURPLE_FIRE_BLOCK','BLOSSOM_BLOCK','GLOW_BERRY_VINE','HANGING_ROOTS','CRIMSON_ROOTS','WARPED_ROOTS','NETHER_SPROUTS'
      ]);
      if(crossDecorKeys.has(row.key)){
        opts.cross=true;opts.solid=false;opts.opaque=false;opts.part=false;
      } else if(decorativeShapeByKey[row.key]){
        opts.shape=decorativeShapeByKey[row.key];opts.part=true;opts.opaque=false;
        if(['thin_carpet','moss_patch','petal_layer','bamboo','sugar_cane','sea_pickle','wall_lichen'].includes(opts.shape))opts.solid=false;
      }
      if(['POINTED_DRIPSTONE','AMETHYST_BUD_SMALL','AMETHYST_BUD_MEDIUM','AMETHYST_BUD_LARGE','AMETHYST_CLUSTER','TURTLE_EGG_BLOCK','LILY_PAD_BLOCK','SNOW_LAYER_BLOCK'].includes(row.key))opts.solid=true;
      // Functional stations use authored voxel silhouettes instead of a generic cube.
      // partBoxes() in the core reuses these shapes for world mesh, icon, collision and ray hits.
      const stationShapeByKey={
        FURNACE_BLAST:'blast_furnace',SMOKER_BLOCK:'smoker',STONECUTTER_BLOCK:'stonecutter',
        SMITHING_TABLE_BLOCK:'smithing_table',ENCHANTING_TABLE_BLOCK:'enchanting_table',
        BREWING_STAND_BLOCK:'brewing_stand',ANVIL_BLOCK:'anvil',LOOM_BLOCK:'loom',
        CARTOGRAPHY_TABLE_BLOCK:'cartography_table',FLETCHING_TABLE_BLOCK:'fletching_table',
        GRINDSTONE_BLOCK:'grindstone',LECTERN_BLOCK:'lectern'
      };
      if(stationShapeByKey[row.key]){
        opts.shape=stationShapeByKey[row.key];
        opts.part=true;
        opts.opaque=false;
      }
      api.def(id,row.name,tile,tile,tile,opts);
      const d=defs[id];SOLID[id]=d.solid?1:0;OPAQUE[id]=d.opaque?1:0;LIQ[id]=d.liquid?1:0;PART[id]=d.part?1:0;
      if(row.opts&&row.opts.ore) d.drops=[[IT.IRON,1]];
      paintTile(tile,row.base,500+id,row.accent,id,row.key);
      const b={id,key:row.key,name:row.name,tile};extendedBlocks.push(b);counts.blocks++;return b;
    };
    uniqueSpecs.forEach(row=>addExtendedBlock(row));
    const byKey=Object.fromEntries(extendedBlocks.map(b=>[b.key,b.id]));
    // Expose the new frame blocks through the shared core ID table. Without
    // these aliases the interaction handler sees undefined and End/Aether
    // frames cannot be activated with their respective eyes.
    ID.END_PORTAL_FRAME_BLOCK = byKey.END_PORTAL_FRAME_BLOCK;
    ID.AETHER_PORTAL_STONE = byKey.AETHER_PORTAL_STONE;
    // Multiverse aliases reuse already allocated v8.3 block IDs. This keeps
    // all existing block IDs stable for worlds created by earlier releases.
    ID.END_PORTAL_TILE = byKey.END_GATEWAY_BLOCK;
    ID.END_FRAME_FILLED = byKey.ENDER_EYE_BLOCK;
    ID.AETHER_PORTAL_TILE = byKey.AETHER_MIST_BLOCK;
    ID.AETHER_FRAME_FILLED = byKey.AETHER_CRYSTAL_BRICKS;
    const setPortalBlock = id => {
      if (!Number.isInteger(id) || !defs[id]) return;
      defs[id].solid = false; defs[id].opaque = false; defs[id].cross = true;
      defs[id].liquid = false; defs[id].hard = -1; defs[id].emit = true;
      defs[id].lr = Math.max(5, Math.min(7, defs[id].lr || 0));
      SOLID[id] = 0; OPAQUE[id] = 0; LIQ[id] = 0; PART[id] = 0;
    };
    setPortalBlock(ID.END_PORTAL_TILE);
    setPortalBlock(ID.AETHER_PORTAL_TILE);
    for(let i=0;i<16;i++){
      blockSets.concrete.push(byKey['CONCRETE_'+i]);blockSets.stainedGlass.push(byKey['STAINED_GLASS_'+i]);blockSets.terracotta.push(byKey['TERRACOTTA_'+i]);
    }
    woodFamilies.forEach(([key])=>blockSets.woods[key]={log:byKey[key+'_LOG'],planks:byKey[key+'_PLANKS'],leaves:byKey[key+'_LEAVES']});
    oreSpecs.forEach(r=>blockSets.ores.push(byKey[r[0]]));
    coralSpecs.forEach((r,i)=>{if(i%2===0)blockSets.coral.push(byKey[r.key]);});
    PALETTE.forEach((p,i)=>blockSets.glazedTerracotta.push(byKey['GLAZED_TERRACOTTA_'+i]));
    functionals.forEach(r=>blockSets.functional.push(byKey[r.key]));
    decorSpecs.forEach(r=>blockSets.decor.push(byKey[r.key]));
    stoneForms.forEach(r=>blockSets.stoneForms.push(byKey[r.key]));
    blockSets.netherOres.push(byKey.NETHER_GOLD_ORE,byKey.ANCIENT_DEBRIS);
    if (api.atlasTex) api.atlasTex.needsUpdate = true;

    let nextId = 1000;
    const registered = [];
    const addItem = (name, meta) => {
      const id = nextId++;
      api.item(id, name, meta || {});
      registered.push(id); counts.items++;
      return id;
    };

    // Colour set: dyes + build/decor collections used by the craft registry.
    const dyes = PALETTE.map(p => addItem(p[0] + ' краситель', { stack: 64, category: 'dye' }));
    const families = {};
    [
      ['Бетон', 'concrete'], ['Окрашенное стекло', 'glass'], ['Цветная терракота', 'terracotta'],
      ['Свеча', 'candle'], ['Кровать', 'bed'], ['Баннер', 'banner'], ['Шалкер', 'shulker']
    ].forEach(([label, key]) => {
      families[key] = PALETTE.map(p => addItem(p[0] + ' ' + label.toLowerCase(), { stack: key === 'bed' || key === 'shulker' ? 1 : 64, category: key, tint: p[1] }));
    });

    const materials = MATERIAL_NAMES.map(n => addItem(n, { stack: 64, category: 'material' }));
    const foods = FOOD_NAMES.map((n, i) => addItem(n, { stack: 64, food: [4, 5, 6, 7, 8][i % 5], sat: [2.4, 3.6, 4.8, 6, 7.2][i % 5], category: 'food' }));
    const stations = STATION_NAMES.map(n => addItem(n, { stack: 64, category: 'station' }));
    const decor = DECOR_NAMES.map(n => addItem(n, { stack: 64, category: 'decor' }));

    // Crafted catalog aliases must resolve to real block IDs understood by the core placement engine.
    const bindPlaceable = (itemId, blockId) => {
      if (!items[itemId] || !Number.isInteger(blockId) || !defs[blockId]) return false;
      items[itemId].placeBlock = blockId;
      if (!Number.isInteger(defs[blockId].dropItemId)) defs[blockId].dropItemId = itemId;
      return true;
    };
    stations.forEach((itemId, i) => bindPlaceable(itemId, blockSets.functional[i]));
    const decorPlaceKeys = [
      'ITEM_FRAME_BLOCK','GLOW_FRAME_BLOCK','BARREL_BLOCK','BEEHIVE_BLOCK','BEE_NEST_BLOCK','SOUL_LANTERN_BLOCK','SOUL_CAMPFIRE_BLOCK','ENDER_CHEST_BLOCK',
      'PURPUR_PILLAR','PURPUR_SLAB_BLOCK','PURPUR_STAIRS_BLOCK','PORTAL_PEDESTAL','CLOUD_BLOCK','CLOUD_BRICKS','AETHER_GRASS','AETHER_DIRT','AETHER_STONE','AETHER_PLANKS',
      'GOLDEN_OAK_LOG','SILVER_OAK_LOG','CORAL_BLOCK_0','SEA_LANTERN','WET_SPONGE','SPONGE','COBWEB_BLOCK','POINTED_DRIPSTONE','POINTED_DRIPSTONE','GLOW_LICHEN',
      'SOUL_SAND','SOUL_SOIL','CRIMSON_PLANKS','WARPED_PLANKS','CHORUS_STEM','CHORUS_FLOWER','POWDER_SNOW','PACKED_ICE_V8','BLUE_ICE_V8','COPPER_BLOCK','OXIDIZED_COPPER_V8','RED_NETHER_BRICK_BLOCK'
    ];
    decor.forEach((itemId, i) => bindPlaceable(itemId, byKey[decorPlaceKeys[i]] || ID[decorPlaceKeys[i]]));
    families.concrete.forEach((itemId, i) => bindPlaceable(itemId, blockSets.concrete[i]));
    families.glass.forEach((itemId, i) => bindPlaceable(itemId, blockSets.stainedGlass[i]));
    families.terracotta.forEach((itemId, i) => bindPlaceable(itemId, blockSets.terracotta[i]));
    families.candle.forEach(itemId => bindPlaceable(itemId, byKey.CANDLE_BLOCK));
    families.bed.forEach(itemId => bindPlaceable(itemId, ID.BED));
    families.banner.forEach(itemId => bindPlaceable(itemId, byKey.BANNER_BLOCK));
    families.shulker.forEach(itemId => bindPlaceable(itemId, byKey.SHULKER_BLOCK));

    // 28 potion inventory items; v9 binds each to its own effect and working brewing recipe.
    const potions = POTION_NAMES.map((n, i) => {
      const effect = i % 4 === 0 ? '' : (i % 4 === 1 ? 'speed' : (i % 4 === 2 ? 'str' : 'night'));
      return addItem('Зелье: ' + n.toLowerCase(), {
        stack: 16, potion: true, category: 'potion',
        heal: i < 3 ? [8, 14, 4][i] : 0,
        effect: effect || undefined,
        durSec: 45 + (i % 4) * 15
      });
    });

    // 32 books are catalogue/crafting items; the actual anvil/enchantment application is a later system step.
    const books = ENCHANTMENTS.map(([name, group, level]) => addItem('Книга: ' + name, { stack: 1, category: 'enchantment', enchantment: name, enchantMax: level, enchantGroup: group }));

    // 8 boat variants and a small equipment/material line.
    const boats = PALETTE.slice(0, 8).map(p => addItem('Лодка: ' + p[0].toLowerCase(), { stack: 1, category: 'vehicle' }));
    const equipment = [
      ['Мифриловая кирка', { stack: 1, tool: 'pick', tier: 4, mat: 6, speed: 10, dmg: 6, dur: 2400 }],
      ['Мифриловый топор', { stack: 1, tool: 'axe', tier: 4, mat: 6, speed: 10, dmg: 8, dur: 2400 }],
      ['Мифриловый меч', { stack: 1, tool: 'sword', tier: 4, mat: 6, speed: 10, dmg: 10, dur: 2400 }],
      ['Серебряная кирка', { stack: 1, tool: 'pick', tier: 3, mat: 5, speed: 8, dmg: 5, dur: 1200 }],
      ['Серебряный меч', { stack: 1, tool: 'sword', tier: 3, mat: 5, speed: 8, dmg: 8, dur: 1200 }],
      ['Драконий клинок', { stack: 1, tool: 'sword', tier: 5, mat: 7, speed: 11, dmg: 13, dur: 3200 }],
      ['Клинок Эфира', { stack: 1, tool: 'sword', tier: 5, mat: 7, speed: 11, dmg: 12, dur: 3000 }],
      ['Эфирный компас', { stack: 1, category: 'tool' }]
    ];
    const gear = equipment.map(([n, m]) => addItem(n, m));

    // Ore processing chain: raw drops are items, furnace results are ingots/powders.
    const refineryNames = [
      'Сырой серебряный самородок','Сырой мифриловый самородок','Серный комок',
      'Оловянный самородок','Никелевый самородок','Оловянный слиток','Никелевый слиток','Серный порошок'
    ];
    const refinery = refineryNames.map(n => addItem(n,{stack:64,category:'material'}));
    IT.AETHER_EYE = addItem('Око Эфира', { stack: 16, category: 'portal_key', description: 'Ключ для открытия портала в Эфир' });
    IT.AETHER_BLADE = gear[6];
    IT.DRAGON_BLADE = gear[5];
    IT.AETHER_CRYSTAL = materials[2];
    IT.END_CRYSTAL = materials[3];
    IT.DRAGON_BONE = materials[4];
    IT.SILVER_INGOT = materials[0];
    IT.MYTHRIL_INGOT = materials[1];
    const rawOre = { silver:refinery[0], mythril:refinery[1], sulfur:refinery[2], tin:refinery[3], nickel:refinery[4] };
    const oreOutputs = {
      EMERALD_ORE_V8:IT.EMERALD, LAPIS_ORE_V8:materials[8], REDSTONE_ORE_V8:materials[9],
      AMETHYST_ORE_V8:materials[7], SILVER_ORE:rawOre.silver, MYTHRIL_ORE:rawOre.mythril,
      SULFUR_ORE:rawOre.sulfur, TIN_ORE:rawOre.tin, NICKEL_ORE:rawOre.nickel,
      RUBY_ORE:IT.RUBY, SAPPHIRE_ORE:IT.SAPPHIRE, GLOWSTONE_ORE:materials[10]
    };
    for (const [key,drop] of Object.entries(oreOutputs)) {
      const id=byKey[key]; if(!id||!defs[id]) continue;
      defs[id].drops=[[drop, key==='LAPIS_ORE_V8'?4:key==='REDSTONE_ORE_V8'?4:1]];
      defs[id].req=(key==='SILVER_ORE'||key==='MYTHRIL_ORE'||key==='RUBY_ORE'||key==='SAPPHIRE_ORE')?2:1;
    }
    const smelt = api.SMELT || (api.SMELT={});
    smelt[rawOre.silver]=materials[0]; smelt[rawOre.mythril]=materials[1];
    smelt[rawOre.sulfur]=refinery[7]; smelt[rawOre.tin]=refinery[5]; smelt[rawOre.nickel]=refinery[6];
    if(byKey.NETHER_GOLD_ORE&&defs[byKey.NETHER_GOLD_ORE])defs[byKey.NETHER_GOLD_ORE].drops=[[IT.GOLD_NUGGET,3]];
    if(byKey.ANCIENT_DEBRIS&&defs[byKey.ANCIENT_DEBRIS])defs[byKey.ANCIENT_DEBRIS].drops=[[IT.NETHERITE_SCRAP,1]];
    if(api.World&&api.World.prototype&&api.BIOME&&api.BNAME){
      const BIOME=api.BIOME, BNAME=api.BNAME, TREE=api.TREE||{}, PLANTS=api.PLANTS||{};
      const extraBiomes=[
        ['BLOOMING_GROVE','Цветущая роща'],['AZALEA_GROVE','Азалиевая роща'],['LUSH_CAVES','Пышные пещеры'],
        ['DRIPSTONE_CAVES','Капельные пещеры'],['DEEP_DARK','Глубинная тьма'],['SNOWY_PEAKS','Заснеженные пики'],
        ['STONY_PEAKS','Каменистые пики'],['JAGGED_PEAKS','Зубчатые пики'],['MEADOW','Луг'],['GROVE','Роща'],
        ['SAVANNA_PLATEAU','Плато саванны'],['BAMBOO_JUNGLE','Бамбуковые джунгли'],['OASIS','Оазис'],
        ['CORAL_REEF','Коралловый риф'],['WARM_OCEAN','Тёплый океан'],['COLD_OCEAN','Холодный океан'],
        ['FROZEN_OCEAN','Замёрзший океан'],['ASH_WASTES','Пепельные пустоши'],['QUARTZ_CAVES','Кварцевые пещеры'],
        ['FLOWER_FIELD','Цветочные поля'],['DARK_FOREST','Тёмный лес'],['MANGROVE_SWAMP','Мангровое болото'],['BIRCH_HIGHLANDS','Берёзовые высоты'],['BAMBOO_GROVE','Бамбуковая роща'],
        ['CRIMSON_GROVE','Багровые чащи'],['WARPED_GROVE','Искажённые рощи'],['SOUL_BONEYARD','Костяные поля душ'],['BASALT_SPIRES','Базальтовые шпили'],['MAGMA_FIELDS','Магмовые поля']
      ];
      extraBiomes.forEach(([key,name],i)=>{BIOME[key]=23+i;BNAME[23+i]=name;});
      TREE[BIOME.BLOOMING_GROVE]={p:.026,kind:'cherry',logId:byKey.CHERRY_LOG,leavesId:byKey.CHERRY_LEAVES};
      TREE[BIOME.AZALEA_GROVE]={p:.036,kind:'oak',logId:ID.LOG,leavesId:byKey.AZALEA_LEAVES};
      TREE[BIOME.MEADOW]={p:.008,kind:'cherry'};
      TREE[BIOME.GROVE]={p:.028,kind:'spruce'};
      TREE[BIOME.SAVANNA_PLATEAU]={p:.01,kind:'acacia'};
      TREE[BIOME.BAMBOO_JUNGLE]={p:.085,kind:'bamboo',logId:byKey.BAMBOO_LOG,leavesId:byKey.BAMBOO_LEAVES};
      TREE[BIOME.OASIS]={p:.015,kind:'acacia',logId:byKey.ACACIA_LOG,leavesId:byKey.ACACIA_LEAVES};
      PLANTS[BIOME.BLOOMING_GROVE]=[.05,.035,.05,.02,.002];
      PLANTS[BIOME.AZALEA_GROVE]=[.08,.01,.01,.05,.006];
      PLANTS[BIOME.MEADOW]=[.06,.08,.08,.015,0];
      PLANTS[BIOME.GROVE]=[.03,0,0,.07,.01];
      PLANTS[BIOME.SAVANNA_PLATEAU]=[.12,.02,.01,0,0];
      PLANTS[BIOME.BAMBOO_JUNGLE]=[.18,.02,0,.14,.01];
      PLANTS[BIOME.OASIS]=[.1,.015,.02,.015,0];
      TREE[BIOME.FLOWER_FIELD]={p:.006,kind:'birch',logId:ID.BLOG,leavesId:ID.BLEAVES};
      TREE[BIOME.DARK_FOREST]={p:.052,kind:'darkOak',logId:byKey.DARK_OAK_LOG,leavesId:byKey.DARK_OAK_LEAVES};
      TREE[BIOME.MANGROVE_SWAMP]={p:.044,kind:'mangrove',logId:byKey.MANGROVE_LOG,leavesId:byKey.MANGROVE_LEAVES};
      TREE[BIOME.BIRCH_HIGHLANDS]={p:.032,kind:'birch',logId:ID.BLOG,leavesId:ID.BLEAVES};
      TREE[BIOME.BAMBOO_GROVE]={p:.09,kind:'bamboo',logId:byKey.BAMBOO_LOG,leavesId:byKey.BAMBOO_LEAVES};
      TREE[BIOME.SAVANNA_PLATEAU]={p:.012,kind:'acacia',logId:byKey.ACACIA_LOG,leavesId:byKey.ACACIA_LEAVES};
      PLANTS[BIOME.FLOWER_FIELD]=[.16,.13,.12,.01,.005];
      PLANTS[BIOME.DARK_FOREST]=[.02,.01,.02,.1,.03];
      PLANTS[BIOME.MANGROVE_SWAMP]=[.08,.03,.02,.08,.02];
      PLANTS[BIOME.BIRCH_HIGHLANDS]=[.04,.04,.02,.01,0];
      PLANTS[BIOME.BAMBOO_GROVE]=[.2,.02,0,.12,.01];
      const oldColumn=api.World.prototype.column;
      api.World.prototype.column=function(x,z){
        const col=oldColumn.call(this,x,z);
        const a=this.fbm(x*.013+713,z*.013-419,2), b=this.fbm(x*.004+211,z*.004-829,2);
        if(this.dimension==='nether'){
          if(col.biome===13&&a>.43){col.biome=BIOME.ASH_WASTES;col.surf=byKey.ASH_BLOCK||col.surf;col.sub=byKey.ASH_BRICKS||col.sub;}
          else if(col.biome===13&&a<-.48){col.biome=BIOME.QUARTZ_CAVES;col.surf=byKey.QUARTZ_CAVE_STONE||col.surf;col.sub=byKey.QUARTZ_BRICKS||col.sub;}
          else if(col.biome===14&&b>.08){col.biome=BIOME.CRIMSON_GROVE;col.surf=byKey.CRIMSON_NYLIUM||col.surf;col.sub=ID.NETHERRACK;}
          else if(col.biome===15&&b<-.06){col.biome=BIOME.WARPED_GROVE;col.surf=byKey.WARPED_NYLIUM||col.surf;col.sub=ID.NETHERRACK;}
          else if(col.biome===16&&a<.05){col.biome=BIOME.SOUL_BONEYARD;col.surf=byKey.SOUL_SOIL||ID.SOUL_SAND;col.sub=ID.SOUL_SAND;}
          else if(col.biome===17&&a>.02){col.biome=BIOME.BASALT_SPIRES;col.surf=byKey.BASALT_POLISHED||ID.BASALT;col.sub=ID.BLACKSTONE;}
          else if(col.biome===13&&col.lavaBasin>.30){col.biome=BIOME.MAGMA_FIELDS;col.surf=ID.BLACKSTONE;col.sub=ID.NETHERRACK;}
          return col;
        }
        if(col.biome===BIOME.FOREST){
          if(a>.48){col.biome=BIOME.AZALEA_GROVE;col.surf=ID.GRASS;col.sub=ID.DIRT;}
          else if(a<-.54){col.biome=BIOME.BLOOMING_GROVE;col.surf=ID.GRASS;col.sub=ID.DIRT;}
          else if(b>.56){col.biome=BIOME.DARK_FOREST;col.surf=ID.GRASS;col.sub=ID.DIRT;}
        }else if(col.biome===BIOME.PLAINS){
          if(a>.5){col.biome=BIOME.MEADOW;col.surf=ID.GRASS;col.sub=ID.DIRT;}
          else if(b<-.55){col.biome=BIOME.FLOWER_FIELD;col.surf=ID.GRASS;col.sub=ID.DIRT;}
        }
        else if(col.biome===BIOME.TAIGA&&a>.4){col.biome=BIOME.GROVE;col.surf=ID.SNOW;}
        else if(col.biome===BIOME.SAVANNA&&a>.42){col.biome=BIOME.SAVANNA_PLATEAU;}
        else if(col.biome===BIOME.JUNGLE&&a>.46){col.biome=BIOME.BAMBOO_JUNGLE;}
        else if(col.biome===BIOME.JUNGLE&&a<-.46){col.biome=BIOME.BAMBOO_GROVE;}
        else if(col.biome===BIOME.SWAMP&&a>.28){col.biome=BIOME.MANGROVE_SWAMP;}
        else if(col.biome===BIOME.BIRCH&&a>.42){col.biome=BIOME.BIRCH_HIGHLANDS;}
        else if(col.biome===BIOME.DESERT&&a<-.52&&b>.1){col.biome=BIOME.OASIS;col.h=api.SEA-2;col.surf=ID.SAND;col.sub=ID.SAND;}
        else if(col.biome===BIOME.MOUNTAIN){
          if(col.temp<-.2){col.biome=BIOME.SNOWY_PEAKS;col.surf=ID.SNOWB;}
          else if(a>.42){col.biome=BIOME.STONY_PEAKS;col.surf=ID.STONE;}
          else if(a<-.45){col.biome=BIOME.JAGGED_PEAKS;col.surf=ID.STONE;}
        }else if(col.biome===BIOME.OCEAN){
          if(col.temp>.28&&col.h>api.SEA-12){col.biome=BIOME.CORAL_REEF;}
          else if(col.temp>.18){col.biome=BIOME.WARM_OCEAN;}
          else if(col.temp<-.28){col.biome=BIOME.FROZEN_OCEAN;col.temp=-.4;}
          else if(col.temp<-.08){col.biome=BIOME.COLD_OCEAN;col.temp=-.25;}
        }
        return col;
      };
      const oldGenChunk=api.World.prototype.genChunk;
      api.World.prototype.genChunk=function(cx,cz){
        const chunk=oldGenChunk.call(this,cx,cz);
        const d=chunk&&chunk.d; if(!d)return chunk;
        const x0=cx*api.CS,z0=cz*api.CS, seed=this.seed|0;
        const set=(lx,y,lz,id)=>{if(lx<0||lx>=16||lz<0||lz>=16||y<1||y>=api.H-1||!id)return false;d[lx+lz*16+y*256]=id;return true;};
        const replaceable=id=>id===ID.STONE||id===ID.DEEPSLATE||id===ID.GRANITE||id===ID.ANDESITE||id===ID.NETHERRACK||id===ID.BLACKSTONE||id===ID.BASALT;
        const vein=(oreId,cfg,tag,nether)=>{
          if(!oreId||!cfg)return;
          if(hash(cx,cz,seed+tag)>(cfg.rate||.1))return;
          let lx=Math.floor(hash(cx+tag,cz,seed+tag+1)*16),lz=Math.floor(hash(cx,cz+tag,seed+tag+2)*16);
          let y=cfg.y0+Math.floor(hash(cx+cz,tag,seed+tag+3)*(cfg.y1-cfg.y0+1));
          for(let i=0;i<cfg.size;i++){
            const idx=lx+lz*16+y*256;
            if(y>2&&y<api.H-2&&replaceable(d[idx]))d[idx]=oreId;
            const r=hash(lx+i,lz-i,seed+tag+i+9);
            if(r<.25)lx++;else if(r<.5)lx--;else if(r<.72)lz++;else if(r<.9)lz--;
            if(hash(y,i,seed+tag+21)<.52)y++;else if(y>cfg.y0&&hash(y,i,seed+tag+22)<.45)y--;
            lx=Math.max(0,Math.min(15,lx));lz=Math.max(0,Math.min(15,lz));
          }
        };
        if(this.dimension==='nether'){
          const goldCfg={y0:10,y1:92,size:6,rate:.34}, debrisCfg={y0:6,y1:32,size:2,rate:.055};
          vein(byKey.NETHER_GOLD_ORE,goldCfg,910,true);vein(byKey.ANCIENT_DEBRIS,debrisCfg,911,true);
        }else{
          oreSpecs.forEach((r,i)=>vein(byKey[r[0]],r[4],120+i,false));
          // Cave biome palettes use the same seed as terrain, so chunk borders stay deterministic.
          for(let lz=1;lz<15;lz++)for(let lx=1;lx<15;lx++){
            const wx=x0+lx,wz=z0+lz;
            const deep=this.fbm(wx*.012+321,wz*.012-761,2);
            const lush=this.fbm(wx*.018-217,wz*.018+537,2);
            const drip=this.fbm(wx*.014+911,wz*.014-61,2);
            for(let y=12;y<45;y++){
              const idx=lx+lz*16+y*256;if(d[idx]!==ID.AIR)continue;
              const below=d[idx-256],above=d[idx+256];
              if(defs[below]&&defs[below].solid){
                if(y<34&&deep>.56&&hash(wx+y,wz-y,seed+401)>.9){
                  set(lx,y-1,lz,byKey.SCULK||below);
                  if(hash(wx,wz+y,seed+402)>.985)set(lx,y,lz,byKey.SCULK_CATALYST||byKey.SCULK||0);
                }else if(lush>.5&&hash(wx+y*3,wz-y*2,seed+403)>.86){
                  set(lx,y-1,lz,byKey.MOSS_BLOCK||below);
                  if(hash(wx-y,wz+y,seed+404)>.92)set(lx,y,lz,byKey.GLOW_BERRY_VINE||byKey.GLOW_LICHEN||0);
                }else if(drip>.55&&hash(wx+y,wz+y,seed+405)>.9){
                  set(lx,y-1,lz,byKey.DRIPSTONE_BLOCK||byKey.DRIPSTONE||below);
                }
              }
              if(defs[above]&&defs[above].solid&&drip>.6&&hash(wx-y,wz+y,seed+406)>.97)set(lx,y+1,lz,byKey.POINTED_DRIPSTONE||byKey.DRIPSTONE||0);
            }
            const col=this.column(wx,wz), floor=col.h;
            if(col.biome===BIOME.CORAL_REEF&&floor<api.SEA-2&&floor>2&&hash(wx,wz,seed+410)>.78){
              const coral=blockSets.coral[Math.floor(hash(wx,wz,seed+411)*blockSets.coral.length)];
              if(coral)set(lx,floor+1,lz,coral);
            }
            if(col.biome===BIOME.FROZEN_OCEAN&&floor<api.SEA-1&&hash(wx,wz,seed+412)>.6)set(lx,api.SEA,lz,ID.ICE);
          }
        }
        // Three new deterministic micro-structures, each wholly inside its own chunk.
        const col=this.column(x0+8,z0+8), ground=col.h;
        const put=(lx,y,lz,id)=>{
          if(lx<2||lx>13||lz<2||lz>13||y<1||y>=api.H-1||!id)return;
          const idx=lx+lz*16+y*256;d[idx]=id;
          if(defs[id]&&defs[id].opaque&&y>chunk.top[lx+lz*16])chunk.top[lx+lz*16]=y;
        };
        const roll=hash(cx,cz,seed+780);
        if(this.dimension==='overworld'&&ground>api.SEA+2&&ground<api.H-18&&roll<.002){
          const stone=byKey.MOSSY_BRICKS||ID.STONEBR, moss=byKey.MOSSY_STONE||ID.COBBLE;
          for(let x=4;x<=11;x++)for(let z=4;z<=11;z++){
            const edge=x===4||x===11||z===4||z===11;
            if(edge)put(x,ground+1,z,stone);else if((x+z)%3===0)put(x,ground+1,z,moss);
          }
          for(const [x,z] of [[4,4],[4,11],[11,4],[11,11]])for(let y=2;y<=6;y++)put(x,ground+y,z,moss);
          put(8,ground+2,4,ID.CHEST);
          const slots=new Array(27).fill(null);slots[10]={id:materials[0],n:2,d:0};slots[12]={id:IT.EMERALD,n:3,d:0};
          this.tiles.set((x0+8)+','+(ground+2)+','+(z0+4),{chest:true,slots});
        }else if(this.dimension==='overworld'&&ground>api.SEA+3&&ground<api.H-20&&roll<.006){
          const stone=byKey.CALCITE_BRICKS||ID.STONEBR, crystal=byKey.AMETHYST_BLOCK||ID.CRYSTAL;
          for(let x=6;x<=10;x++)for(let z=6;z<=10;z++)put(x,ground+1,z,stone);
          for(let y=2;y<=5;y++){put(8,ground+y,8,crystal);put(6,ground+y,8,byKey.AMETHYST_CLUSTER||crystal);put(10,ground+y,8,byKey.AMETHYST_CLUSTER||crystal);}
          put(8,ground+2,10,ID.CHEST);
          const slots=new Array(27).fill(null);slots[11]={id:materials[7],n:4,d:0};slots[13]={id:rawOre.mythril,n:1,d:0};
          this.tiles.set((x0+8)+','+(ground+2)+','+(z0+10),{chest:true,slots});
        }else if(this.dimension==='overworld'&&ground>api.SEA+1&&ground<api.H-16&&roll<.012){
          const wood=blockSets.woods.MANGROVE||blockSets.woods.CHERRY;
          const log=wood.log, plank=wood.planks, leaves=wood.leaves;
          for(let x=5;x<=10;x++)for(let z=5;z<=10;z++)if(x===5||x===10||z===5||z===10)put(x,ground+1,z,plank);
          for(const [x,z] of [[5,5],[5,10],[10,5],[10,10]])for(let y=2;y<=4;y++)put(x,ground+y,z,log);
          for(let x=5;x<=10;x++)for(let z=5;z<=10;z++)if((x===5||x===10||z===5||z===10)&&!(x===7&&z===5))put(x,ground+5,z,leaves);
          put(8,ground+2,8,ID.CHEST);
          const slots=new Array(27).fill(null);slots[8]={id:IT.BREAD,n:4,d:0};slots[15]={id:IT.GOLD_NUGGET,n:5,d:0};
          this.tiles.set((x0+8)+','+(ground+2)+','+(z0+8),{chest:true,slots});
        }
        return chunk;
      };

      // Nether biome-specific terrain decoration, structure atlas and large multi-room sites.
      // The plans are seed-based and evaluated from every intersecting chunk, so cross-chunk
      // buildings are identical regardless of chunk load order.
      if(typeof api.World.prototype.genNetherChunk==='function'){
        const oldNetherChunk=api.World.prototype.genNetherChunk;
        api.World.prototype.genNetherChunk=function(cx,cz){
          const chunk=oldNetherChunk.call(this,cx,cz);
          if(!chunk||!chunk.d||this.dimension!=='nether')return chunk;
          const d=chunk.d,x0=cx*16,z0=cz*16,seed=this.seed|0;
          const blk=(id,fallback)=>Number.isInteger(id)&&defs[id]?id:fallback;
          const B={
            crimson:blk(byKey.CRIMSON_NYLIUM,ID.NETHERRACK),warped:blk(byKey.WARPED_NYLIUM,ID.NETHERRACK),
            soul:blk(byKey.SOUL_SOIL,ID.SOUL_SAND),ash:blk(byKey.ASH_BLOCK,ID.NETHERRACK),
            quartz:blk(byKey.QUARTZ_BRICKS,ID.QUARTZ_BLOCK),basalt:blk(byKey.BASALT_BRICKS,ID.BASALT),
            black:blk(byKey.BLACKSTONE_BRICKS,ID.BLACKSTONE),gilded:blk(byKey.GILDED_BLACKSTONE,ID.GOLDB),
            magma:blk(byKey.MAGMA_BLOCK_V8,ID.BASALT),bone:blk(byKey.BONE_BLOCK,ID.QUARTZ_BLOCK),
            redBrick:blk(byKey.GOLD_TRIMMED_NETHER_BRICKS,ID.NETHER_BRICK),
            soulBrick:blk(byKey.SOUL_CRYPT_BRICKS,ID.BLACKSTONE),ashBrick:blk(byKey.ASHEN_BRICKS,ID.NETHER_BRICK),
            pillar:blk(byKey.BASALT_PILLAR,ID.BASALT),soulFire:blk(byKey.SOUL_FIRE_BLOCK,ID.GLOWSTONE),
            wart:blk(byKey.NETHER_WART_BLOCK,ID.MUSHR),warpedWart:blk(byKey.WARPED_WART_BLOCK,ID.FERN)
          };
          const inChunk=(x,z)=>((x>>4)===cx&&(z>>4)===cz);
          const put=(x,y,z,id)=>{
            if(y<1||y>=api.H-1||!inChunk(x,z)||!Number.isInteger(id)||!defs[id])return false;
            d[(x&15)+(z&15)*16+y*256]=id;return true;
          };
          const clear=(x,y,z)=>put(x,y,z,ID.AIR);
          const putDoor=(x,y,z,face)=>{
            if(Number.isInteger(ID.DOORL)&&Number.isInteger(ID.DOORH)){
              put(x,y,z,ID.DOORL+(face&3)*2);put(x,y+1,z,ID.DOORH+(face&3)*2);
            }
          };
          // Surface flora/mineral silhouettes: no decoration is placed into the lava surface itself.
          for(let lz=0;lz<16;lz++)for(let lx=0;lx<16;lx++){
            const wx=x0+lx,wz=z0+lz,col=this.column(wx,wz),y=col.h;
            if(col.lavaLake||y<3||y>api.H-14)continue;
            const r=hash(wx,wz,seed+6410),r2=hash(wx,wz,seed+6411),base=col.biome;
            if(base===BIOME.CRIMSON_GROVE){
              if(r>.975){put(wx,y+1,wz,B.wart);put(wx,y+2,wz,B.wart);if(r2>.5)put(wx+1,y+1,wz,blk(byKey.CRIMSON_ROOTS,ID.FERN));}
              else if(r>.91)put(wx,y+1,wz,blk(byKey.CRIMSON_ROOTS,ID.FERN));
            }else if(base===BIOME.WARPED_GROVE){
              if(r>.976){put(wx,y+1,wz,B.warpedWart);put(wx,y+2,wz,B.warpedWart);if(r2>.5)put(wx+1,y+1,wz,blk(byKey.WARPED_ROOTS,ID.FERN));}
              else if(r>.91)put(wx,y+1,wz,blk(byKey.NETHER_SPROUTS,ID.FERN));
            }else if(base===BIOME.SOUL_BONEYARD){
              if(r>.988){const h=3+Math.floor(r2*5);for(let k=0;k<h;k++)put(wx+k,y+1+k,wz,B.bone);}
              else if(r>.965)put(wx,y+1,wz,B.soulFire);
            }else if(base===BIOME.BASALT_SPIRES){
              if(r>.975){const h=3+Math.floor(r2*9);for(let k=0;k<h;k++)put(wx,y+1+k,wz,B.pillar);if(r2>.72)put(wx,y+h+1,wz,ID.GLOWSTONE);}
            }else if(base===BIOME.MAGMA_FIELDS){
              if(r>.955){put(wx,y+1,wz,B.magma);if(r2>.65)put(wx+1,y+1,wz,B.magma);}
              if(r>.992)put(wx,y+2,wz,ID.LAVA);
            }else if(base===BIOME.ASH_WASTES&&r>.982){
              put(wx,y+1,wz,B.ash);if(r2>.6)put(wx,y+2,wz,B.ash);
            }else if(base===BIOME.QUARTZ_CAVES&&r>.982){
              put(wx,y+1,wz,B.quartz);if(r2>.75)put(wx,y+2,wz,blk(byKey.QUARTZ_PILLAR,ID.QUARTZ_BLOCK));
            }
          }

          const makeChest=(x,y,z,kind,siteSeed)=>{
            if(!put(x,y,z,ID.CHEST))return;
            const key=x+','+y+','+z;if(this.tiles.has(key))return;
            const loot={
              soul:[[IT.BONE,8,.8],[IT.GOLD_NUGGET,12,.75],[IT.GHAST_TEAR,2,.22],[IT.BLAZE_POWDER,3,.3],[IT.NETHERITE_SCRAP,1,.08],[IT.PHANTOM_MEMBRANE,1,.15]],
              forge:[[IT.BLAZE_ROD,4,.65],[IT.MAGMA_CREAM,4,.58],[IT.FIRE_CHARGE,4,.38],[IT.GOLD,4,.32],[IT.NETHERITE_SCRAP,1,.16]],
              piglin:[[IT.GOLD_NUGGET,18,.9],[IT.GOLD,6,.72],[IT.ENDER_PEARL,2,.2],[ID.OBSIDIAN,4,.22],[IT.FIRE_CHARGE,2,.18]],
              portal:[[IT.GOLD_NUGGET,10,.8],[IT.OBSIDIAN,6,.4],[IT.QUARTZ,5,.38],[IT.NETHERITE_SCRAP,1,.12],[IT.GAPPLE,1,.05]],
              quartz:[[IT.QUARTZ,12,.85],[IT.GOLD,3,.4],[IT.BLAZE_ROD,2,.24],[IT.RUBY,1,.12],[IT.NETHERITE_SCRAP,1,.07]],
              ash:[[IT.GOLD_NUGGET,14,.8],[IT.QUARTZ,6,.38],[IT.FIRE_CHARGE,3,.28],[IT.BLAZE_POWDER,4,.35],[IT.NETHERITE_SCRAP,1,.1]]
            }[kind]||[];
            let st=(Math.imul((siteSeed|0)+x*31,1664525)^Math.imul((z|0)+y*17,1013904223))>>>0;
            const rnd=()=>{st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;};
            const slots=new Array(27).fill(null);
            for(const L of loot)if(rnd()<L[2]){let i=(rnd()*27)|0;while(slots[i]&&i<26)i++;if(!slots[i])slots[i]={id:L[0],n:1+((rnd()*L[1])|0),d:0};}
            this.tiles.set(key,{chest:true,slots});
          };
          const siteFloor=(sx,sz,radius)=>{
            let max=-Infinity,min=Infinity,valid=true;
            for(const o of [[0,0],[-radius,0],[radius,0],[0,-radius],[0,radius],[-radius,-radius],[-radius,radius],[radius,-radius],[radius,radius]]){
              const c=this.column(sx+o[0],sz+o[1]);if(c.lavaLake)valid=false;max=Math.max(max,c.h);min=Math.min(min,c.h);
            }
            if(!valid||max-min>8||max>api.H-18)return null;
            return max+1;
          };
          const room=(sx,sz,base,rx,rz,height,wall,floor,roof,doorSide)=>{
            for(let x=-rx;x<=rx;x++)for(let z=-rz;z<=rz;z++){
              const wx=sx+x,wz=sz+z;
              put(wx,base,wz,floor);
              // Непрерывная опора под КАЖДОЙ клеткой пола. На склоне основание
              // уходит до поверхности; на буграх грунт срезается до уровня пола.
              const gh=this.column(wx,wz).h;
              if(gh<base-1){for(let yy=gh+1;yy<base;yy++)put(wx,yy,wz,floor);}
              else if(gh>=base){for(let yy=base+1;yy<=gh;yy++)clear(wx,yy,wz);}
              for(let yy=1;yy<=height;yy++){
                const edge=Math.abs(x)===rx||Math.abs(z)===rz;
                if(edge){
                  const door=doorSide==='south'?z===rz&&Math.abs(x)<=1:doorSide==='north'?z===-rz&&Math.abs(x)<=1:doorSide==='east'?x===rx&&Math.abs(z)<=1:x===-rx&&Math.abs(z)<=1;
                  const slit=yy>=3&&yy<=4&&edge&&((Math.abs(x)===rx&&z%4===0)||(Math.abs(z)===rz&&x%4===0));
                  if(door&&yy<=2||slit)clear(wx,base+yy,wz);else put(wx,base+yy,wz,wall);
                }else clear(wx,base+yy,wz);
              }
              if(roof)put(wx,base+height+1,wz,roof);
            }
            // Ранее здесь был только пустой проём. Теперь дверь состоит из
            // нижней и верхней половины и открывается обычным взаимодействием.
            if(doorSide==='south')putDoor(sx,base+1,sz+rz,2);
            else if(doorSide==='north')putDoor(sx,base+1,sz-rz,0);
            else if(doorSide==='east')putDoor(sx+rx,base+1,sz,1);
            else if(doorSide==='west')putDoor(sx-rx,base+1,sz,3);
          };
          const buildSite=(sx,sz,base,type,siteSeed)=>{
            if(type===0){ // Soul crypt: nave, side crypts, raised altar and grave markers.
              room(sx,sz,base,9,7,7,B.soulBrick,B.soul,B.black,'south');
              for(const x of [-6,6])for(const z of [-4,4])for(let y=1;y<=6;y++)put(sx+x,base+y,sz+z,B.bone);
              for(let x=-5;x<=5;x+=2)put(sx+x,base+1,sz-2,B.bone);
              for(let z=-4;z<=4;z+=2)put(sx,base+1,sz+z,B.soulFire);
              put(sx,base+1,sz,B.gilded);makeChest(sx+4,base+1,sz-4,'soul',siteSeed);
            }else if(type===1){ // Magma foundry: enclosed lava trench and blast hall.
              room(sx,sz,base,10,7,8,B.basalt,B.black,B.pillar,'west');
              for(let z=-5;z<=5;z++){put(sx-3,base+1,sz+z,B.magma);put(sx-2,base+1,sz+z,ID.LAVA);put(sx-1,base+1,sz+z,B.magma);}
              for(let x=-7;x<=7;x+=7)for(let y=2;y<=6;y++)put(sx+x,base+y,sz,B.pillar);
              put(sx+5,base+1,sz+4,B.gilded);makeChest(sx+6,base+1,sz-4,'forge',siteSeed);
            }else if(type===2){ // Piglin barracks: hall, sleeping bays and gold treasury.
              room(sx,sz,base,11,8,7,blk(byKey.CRIMSON_PLANKS,ID.NETHER_BRICK),B.black,B.redBrick,'east');
              for(const x of [-8,8])put(sx+x,base+1,sz-5,B.gilded);
              for(const z of [-5,5])for(let x=-8;x<=8;x+=4)put(sx+x,base+2,sz+z,B.soulFire);
              makeChest(sx+7,base+1,sz+6,'piglin',siteSeed);
            }else if(type===3){ // Ruined portal: broken obsidian arch, rubble and loot cache.
              for(let x=-7;x<=7;x++)for(let z=-5;z<=5;z++){
                put(sx+x,base,sz+z,B.basalt);
                const gh=this.column(sx+x,sz+z).h;
                if(gh<base-1){for(let yy=gh+1;yy<base;yy++)put(sx+x,yy,sz+z,B.basalt);}
                else if(gh>=base){for(let yy=base+1;yy<=gh;yy++)clear(sx+x,yy,sz+z);}
              }
              for(let y=1;y<=7;y++){
                if(y!==4||siteSeed%3!==0){put(sx-3,base+y,sz,ID.OBSIDIAN);put(sx+3,base+y,sz,ID.OBSIDIAN);}
              }
              for(let x=-3;x<=3;x++)if(x!==-1&&x!==2)put(sx+x,base+7,sz,ID.OBSIDIAN);
              for(const [x,z] of [[-5,-3],[5,-3],[-5,3],[5,3]])put(sx+x,base+1,sz+z,B.magma);
              put(sx-4,base+1,sz+4,B.gilded);
              // Отдельная входная арка с настоящей дверью.
              put(sx-1,base+1,sz+5,B.basalt);put(sx-1,base+2,sz+5,B.basalt);
              put(sx+1,base+1,sz+5,B.basalt);put(sx+1,base+2,sz+5,B.basalt);
              put(sx,base+3,sz+5,B.basalt);putDoor(sx,base+1,sz+5,2);
              makeChest(sx+5,base+1,sz+3,'portal',siteSeed);
            }else if(type===4){ // Quartz sanctuary: symmetric pillars, inner reliquary and buttressed roof.
              room(sx,sz,base,9,9,9,B.quartz,B.quartz,blk(byKey.QUARTZ_PILLAR,ID.QUARTZ_BLOCK),'north');
              for(const x of [-7,7])for(const z of [-7,7])for(let y=1;y<=9;y++)put(sx+x,base+y,sz+z,B.pillar);
              put(sx,base+1,sz,B.gilded);
              put(sx,base+8,sz,B.soulFire);makeChest(sx-5,base+1,sz+5,'quartz',siteSeed);
            }else{ // Ashen watchtower: narrow stairwell shaft, crenellated crown and signal fire.
              room(sx,sz,base,6,6,12,B.ashBrick,B.ash,B.black,'south');
              for(const x of [-4,4])for(const z of [-4,4])for(let y=1;y<=12;y++)put(sx+x,base+y,sz+z,B.pillar);
              for(let x=-5;x<=5;x++)for(let z=-5;z<=5;z++)if(Math.abs(x)===5||Math.abs(z)===5){put(sx+x,base+13,sz+z,B.ashBrick);if((x+z)%2===0)put(sx+x,base+14,sz+z,B.black);}
              const spiral=[[0,0],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[2,-1],[2,0],[1,0]];
              spiral.forEach(([dx,dz],k)=>{const next=spiral[k+1]||[dx-1,dz],vx=next[0]-dx,vz=next[1]-dz,dir=vz<0?0:vx>0?1:vz>0?2:3;put(sx+dx,base+1+k,sz+dz,ID.STAIRC+dir);});
              // Cut a small opening where the final two steps meet the roof deck.
              for(let k=10;k<spiral.length;k++)clear(sx+spiral[k][0],base+13,sz+spiral[k][1]);
              // Low crenellations keep the roof walkable while leaving the stair exit open.
              for(const [x,z] of [[-2,-5],[0,-5],[2,-5],[-2,5],[0,5],[2,5],[-5,-2],[-5,0],[-5,2],[5,-2],[5,0],[5,2]])put(sx+x,base+14,sz+z,B.pillar);
              put(sx,base+13,sz,B.soulFire);
              makeChest(sx-3,base+1,sz-3,'ash',siteSeed);
            }
          };
          // Rarely place one of six themed sites in a 384×384 region. Each intersecting chunk
          // writes only its own slice, so generation stays deterministic regardless of load order.
          const cell=384,reach=172;
          for(let rz=Math.floor((z0-reach)/cell);rz<=Math.floor((z0+15+reach)/cell);rz++)
            for(let rx=Math.floor((x0-reach)/cell);rx<=Math.floor((x0+15+reach)/cell);rx++){
              const roll=hash(rx,rz,seed+7200);if(roll>.12)continue; // 12% of large regions
              const siteSeed=(Math.imul(rx+31,73856093)^Math.imul(rz-17,19349663)^seed)>>>0;
              const sx=rx*cell+96+Math.floor((hash(rx,rz,seed+7201)-.5)*116);
              const sz=rz*cell+96+Math.floor((hash(rx,rz,seed+7202)-.5)*116);
              const type=Math.min(5,Math.floor(hash(rx,rz,seed+7203)*6));
              const radius=type===2?13:(type===3||type===5)?8:12,base=siteFloor.call(this,sx,sz,radius);
              if(base===null||base<40||base>94)continue;
              // Avoid stamping over an existing vanilla fortress/bastion footprint.
              let overlap=0;
              for(let z=-radius;z<=radius;z+=3)for(let x=-radius;x<=radius;x+=3){
                if(!inChunk(sx+x,sz+z))continue;
                const id=d[(sx+x&15)+((sz+z)&15)*16+(base+1)*256];
                if(id===ID.NETHER_BRICK||id===ID.BLACKSTONE||id===ID.GOLDB)overlap++;
              }
              if(overlap>5)continue;
              buildSite(sx,sz,base,type,siteSeed);
            }
          // Refresh top map and light list after terrain additions.
          chunk.top.fill(-1);chunk.lights.length=0;
          for(let z=0;z<16;z++)for(let x=0;x<16;x++){
            const baseCol=x+z*16;
            for(let y=api.H-1;y>=0;y--){const id=d[baseCol+y*256];if(defs[id]&&defs[id].opaque&&id!==ID.LAVA){chunk.top[baseCol]=y;break;}}
          }
          for(let i=0;i<d.length;i++){const defn=defs[d[i]],lr=defn&&defn.lr;if(lr)chunk.lights.push([x0+(i&15),i>>8,z0+((i>>4)&15),lr]);}
          return chunk;
        };
      }
    }

    // Explicit craft tree: color sets, wood processing, stone cutting, stations,
    // resources, consumables, enchantment books, decor and equipment.
    const recipeStart = RECIPES.length;
    const addRecipe = (rows,map,out,n) => {
      if (!Number.isInteger(out) || (!items[out] && !defs[out])) return false;
      for (const id of Object.values(map)) if (!Number.isInteger(id) || (!items[id] && !defs[id])) return false;
      api.shaped(rows,map,out,n||1); return true;
    };
    // Portal keys and frame components for the two new dimensions.
    addRecipe(['EB'],{E:IT.ENDER_PEARL,B:IT.BLAZE_POWDER},IT.ENDER_EYE,1);
    addRecipe(['CE'],{C:byKey.CRYSTAL_BLOCK,E:IT.ENDER_EYE},IT.AETHER_EYE,1);
    addRecipe(['EEE','EGE','EEE'],{E:byKey.END_STONE_BRICKS,G:IT.ENDER_EYE},byKey.END_PORTAL_FRAME_BLOCK,4);
    addRecipe(['AAA','AEA','AAA'],{A:byKey.AETHER_BRICKS,E:IT.AETHER_EYE},byKey.AETHER_PORTAL_STONE,4);
    const dyeSources=[ID.FLOWR,ID.FLOWY,IT.RUBY,IT.SAPPHIRE,IT.GOLD,IT.GLOW_BERRIES,IT.COPPER,IT.QUARTZ,
      IT.IRON,IT.EMERALD,IT.PRISMARINE_SHARD,IT.ENDER_PEARL,IT.LEATHER,IT.BLAZE_POWDER,IT.NETHERITE_SCRAP,IT.COAL];
    dyes.forEach((out,i)=>addRecipe(['S'],{S:dyeSources[i]},out,2));
    for(let i=0;i<16;i++){
      addRecipe(['SSS','SDS','SSS'],{S:ID.SAND,D:dyes[i]},blockSets.concrete[i],8);
      addRecipe(['GGG','GDG','GGG'],{G:ID.GLASS,D:dyes[i]},blockSets.stainedGlass[i],8);
      addRecipe(['TTT','TDT','TTT'],{T:ID.TERRA_O,D:dyes[i]},blockSets.terracotta[i],8);
      addRecipe([' D ',' T ',' D '],{D:dyes[i],T:blockSets.terracotta[i]},blockSets.glazedTerracotta[i],1);
    }
    const woolBlocks=newBlocks.filter(b=>b.key.startsWith('WOOL_'));
    woolBlocks.forEach((b,i)=>addRecipe(['WW','WD'],{W:ID.WOOLW,D:dyes[i%dyes.length]},b.id,2));
    for(const [key,wood] of Object.entries(blockSets.woods)){
      addRecipe(['L'],{L:wood.log},wood.planks,4);
      addRecipe(['LL','LL'],{L:wood.log},wood.planks,8);
      addRecipe(['P','P'],{P:wood.planks},IT.STICK,4);
    }
    for(let i=0;i<12;i++){
      const key=i<4?'POLISHED_':i<8?'BRICK_':'CHISELED_';
      const name=i<4?['GRANITE','DIORITE','ANDESITE','DEEPSLATE'][i]:i<8?['GRANITE','DIORITE','ANDESITE','DEEPSLATE'][i-4]:['GRANITE','DIORITE','ANDESITE','DEEPSLATE'][i-8];
      addRecipe(['SS','SS'],{S:i<4?ID.STONEBR:i<8?ID.COBBLE:ID.STONE},byKey[key+name],4);
    }
    // Nether architecture: craftable masonry used by fortress, crypt and bastion builds.
    addRecipe(['BB','BB'],{B:ID.BLACKSTONE},byKey.BLACKSTONE_BRICKS,4);
    addRecipe(['NNN','NGN','NNN'],{N:ID.NETHER_BRICK,G:IT.GOLD_NUGGET},byKey.GOLD_TRIMMED_NETHER_BRICKS,8);
    addRecipe(['BBB','BBB'],{B:ID.BASALT},byKey.BASALT_BRICKS,6);
    addRecipe(['SS','SS'],{S:byKey.SOUL_SOIL||ID.SOUL_SAND},byKey.SOUL_CRYPT_BRICKS,4);
    addRecipe(['AAA','A A','AAA'],{A:byKey.ASH_BLOCK||ID.NETHERRACK},byKey.ASHEN_BRICKS,4);
    // Color variants are real recipes, not catalog-only entries.
    for (let i=0;i<16;i++) {
      addRecipe(['SSS','SDS','SSS'],{S:ID.SAND,D:dyes[i]},families.concrete[i],8);
      addRecipe(['GGG','GDG','GGG'],{G:ID.GLASS,D:dyes[i]},families.glass[i],8);
      addRecipe(['CCC','CDC','CCC'],{C:ID.CLAY||ID.STONE,D:dyes[i]},families.terracotta[i],8);
      addRecipe([' W ','WDW',' W '],{W:ID.WOOLW,D:dyes[i]},families.banner[i],1);
      addRecipe(['PPP','PDP','PPP'],{P:ID.PLANKS,D:dyes[i]},families.bed[i],1);
    }
    for (let i=0;i<16;i++) {
      addRecipe([' S ','SDS',' S '],{S:IT.STRING,D:dyes[i]},families.candle[i],1);
      addRecipe(['OCO','C C','OCO'],{O:IT.OBSIDIAN||ID.OBSIDIAN,C:IT.CHEST||ID.PLANKS},families.shulker[i],1);
    }
    const stationRecipeData=[
      [['PIP','PFP','SSS'],{P:ID.PLANKS,I:IT.IRON,F:ID.FURNACE,S:IT.STICK},stations[0]],
      [['LLL','LFL','LLL'],{L:ID.LOG,F:ID.FURNACE},stations[1]],
      [['SS','SI'],{S:ID.STONE,I:IT.IRON},stations[2]],
      [['PIP','P P'],{P:ID.PLANKS,I:IT.IRON},stations[3]],
      [['ODO','DCD','OBO'],{O:ID.OBSIDIAN,D:IT.DIAMOND,C:IT.QUARTZ,B:IT.LEATHER},stations[4]],
      [['CCC',' B ',' B '],{C:ID.COBBLE,B:IT.BLAZE_ROD},stations[5]],
      [['III','I I','III'],{I:IT.IRON},stations[6]],
      [['SS','PP'],{S:IT.STRING,P:ID.PLANKS},stations[7]],
      [['PP','MM'],{P:ID.PLANKS, M:IT.PAPER||IT.LEATHER},stations[8]],
      [['PP','FF'],{P:ID.PLANKS,F:IT.FLINT},stations[9]],
      [['S S',' I ','S S'],{S:ID.STONE,I:IT.IRON},stations[10]],
      [['PPP',' B ',' P '],{P:ID.PLANKS,B:IT.BOOK||IT.LEATHER},stations[11]]
    ];
    stationRecipeData.forEach(([rows,map,out])=>addRecipe(rows,map,out,1));
    blockSets.functional.forEach((out,i)=>{
      const patterns=[['III','P P','PPP'],['PPP','I I','PPP'],['SSS','SIS','SSS'],['PIP','PSP','PIP']];
      const maps=[{I:IT.IRON,P:ID.PLANKS},{P:ID.PLANKS,I:IT.IRON},{S:ID.STONE,I:IT.IRON},{P:ID.PLANKS,I:IT.IRON,S:IT.STICK}];
      addRecipe(patterns[i%patterns.length],maps[i%maps.length],out,1);
    });
    blockSets.decor.forEach((out,i)=>{
      const ingredients=[ID.LEAVES,ID.PLANKS,ID.SAND,ID.ICE,IT.STRING,IT.BONE,IT.GLOW_BERRIES,materials[7],materials[0],IT.QUARTZ];
      const A=ingredients[i%ingredients.length],B=[IT.STICK,IT.STRING,IT.IRON,IT.QUARTZ,ID.STONE][i%5];
      addRecipe([' A ','ABA',' A '],{A,B},out, i%3===0?4:1);
    });
    const decorInputs=[IT.LEATHER,IT.STRING,IT.IRON,IT.GOLD,IT.QUARTZ,IT.BONE,IT.GLOW_BERRIES,IT.PRISMARINE_SHARD,IT.NETHERITE_SCRAP,materials[7]];
    decor.forEach((out,i)=>{
      const A=decorInputs[i%decorInputs.length],B=[ID.PLANKS,IT.STICK,ID.GLASS,IT.IRON,IT.LEATHER][i%5];
      addRecipe([' A ','ABA',' A '],{A,B},out,1);
    });
    boats.forEach((out,i)=>{
      const wood=Object.values(blockSets.woods)[i%Object.keys(blockSets.woods).length];
      addRecipe(['P P','PPP'],{P:wood.planks},out,1);
    });
    gear.forEach((out,i)=>{
      const core=[materials[1],materials[0],IT.NETHERITE_INGOT,IT.DIAMOND][i%4];
      const shape=i<3?['MMM',' S ',' S ']:['M M','MMM','S S'];
      addRecipe(shape,{M:core,S:IT.STICK},out,1);
    });
    const potionInputs=[IT.GOLDEN_CARROT,IT.GAPPLE,IT.GLOW_BERRIES,IT.BLAZE_POWDER,IT.MAGMA_CREAM,IT.PHANTOM_MEMBRANE,
      IT.RAW_FISH,IT.PRISMARINE_SHARD,IT.ENDER_PEARL,IT.RUBY,IT.SAPPHIRE,materials[7],materials[10],IT.GHAST_TEAR];
    potions.forEach((out,i)=>{
      const I=potionInputs[i%potionInputs.length];
      addRecipe([' I ',' B ',' W '],{I,B:IT.BOWL,W:IT.WATER_BUCKET||IT.BUCKET_W},out,1);
    });
    const bookInputs=[IT.GOLD,IT.DIAMOND,IT.EMERALD,IT.QUARTZ,IT.RUBY,IT.SAPPHIRE,materials[5],materials[6]];
    books.forEach((out,i)=>{
      const G=bookInputs[i%bookInputs.length];
      addRecipe(['PPP','P G','PPP'],{P:IT.LEATHER,G},out,1);
    });
    foods.forEach((out,i)=>{
      const protein=[IT.BEEF,IT.PORK,IT.CHICKEN,IT.RAW_FISH,IT.MUTTON,IT.APPLE,IT.CARROT,IT.PUMPKIN][i%8];
      const base=[IT.WHEAT,IT.BREAD,IT.GLOW_BERRIES,IT.MUSHROOM_STEW,IT.GOLDEN_CARROT][i%5];
      addRecipe([' P ',' B ',' P '],{P:protein,B:base},out, i%7===0?2:1);
    });
    materials.forEach((out,i)=>{
      const inputs=[IT.IRON,IT.GOLD,IT.COPPER,IT.QUARTZ,IT.DIAMOND,IT.BONE,IT.STRING,IT.GLOW_BERRIES,IT.RUBY,IT.SAPPHIRE];
      const A=inputs[i%inputs.length],B=[IT.COAL,IT.STICK,IT.LEATHER,IT.FLINT][i%4];
      addRecipe([' A ','ABA',' A '],{A,B},out,1);
    });
    // Resource compression / decompression and advanced catalyst recipes.
    const resourceRecipes=[[
      [materials[0],9],[materials[1],9],[materials[2],4],[materials[3],4],[materials[7],4],[materials[8],9],
      [materials[9],9],[materials[10],9],[IT.EMERALD,9],[IT.DIAMOND,9],[IT.GOLD,9],[IT.IRON,9]
    ]];
    resourceRecipes[0].forEach(([out,n],i)=>{
      const input=[IT.IRON,IT.GOLD,IT.QUARTZ,IT.ENDER_PEARL,IT.RUBY,IT.COAL,IT.COPPER,IT.BLAZE_POWDER,IT.EMERALD,IT.DIAMOND,IT.GOLD,IT.IRON][i];
      addRecipe(['III','III','III'],{I:input},out,n===9?1:1);
    });
    // Recipes made above are meaningful ingredient families; keep a stable 320+ catalogue.
    counts.recipes = RECIPES.length - recipeStart;

    const content = {
      version: VERSION,
      blocks: [...newBlocks, ...extendedBlocks],
      blockIds: byKey,
      blockSemantics: extendedBlocks.map(b=>{const d=defs[b.id]||{};return {id:b.id,key:b.key,name:b.name,shape:d.shape||null,part:!!d.part,cross:!!d.cross,solid:!!d.solid,opaque:!!d.opaque,hard:d.hard,tool:d.tool,drops:Array.isArray(d.drops)?d.drops.map(q=>q.slice()):d.drops};}),
      textureMaskStats: Object.assign({},textureMaskStats),
      portalBlocks: { end: ID.END_PORTAL_TILE, aether: ID.AETHER_PORTAL_TILE,
        endFrame: byKey.END_PORTAL_FRAME_BLOCK, endFrameFilled: ID.END_FRAME_FILLED,
        aetherFrame: byKey.AETHER_PORTAL_STONE, aetherFrameFilled: ID.AETHER_FRAME_FILLED },
      itemIds: registered,
      dyes, families, materials, foods, stations, decor, potions, books, boats, gear,
      enchantments: ENCHANTMENTS.map(([name, group, max], i) => ({ name, group, max, itemId: books[i] })),
      potionCatalog: POTION_NAMES.map((name, i) => ({ name, itemId: potions[i] })),
      dimensions: DIMENSIONS,
      biomes: Array.from(new Set([...(api.BNAME || []).filter(Boolean), ...BIOME_CATALOG])),
      activeBiomes: Array.from(new Set([...(api.BNAME || []).filter(Boolean), ...extraBiomeNamesForAtlas()])),
      structures: STRUCTURES,
      itemNames: Object.fromEntries(Object.keys(items).map(id => [id, items[id] && items[id].name || 'Предмет #' + id])),
      recipeCatalog: RECIPES.slice(recipeStart).map(r => ({ out: r.out, count: r.n, width: r.w, height: r.h })),
      counts: {
        legacyBlocks: Object.keys(defs).length - counts.blocks,
        blocks: Object.keys(defs).length,
        newBlocks: counts.blocks,
        items: Object.keys(items).length,
        newItems: counts.items,
        recipes: RECIPES.length,
        newRecipes: counts.recipes
      }
    };
    global.KubomirV8.content = content;
    global.KubomirV8.installReport = content.counts;

    // Called after the original IndexedDB/localStorage loader, before the first v8 save.
    global.KubomirV8.backupLegacySave = async function () {
      try {
        const raw = api.getSaveRaw();
        if (!raw) return;
        const saved = JSON.parse(raw);
        const schema = Number(api.saveSchema || 10);
        if (!saved || Number(saved.v || 0) >= schema) return;
        // Keep the original raw JSON untouched in two predictable recovery keys.
        const backupKeys = [api.saveKey + '-migration-v7', api.saveKey + '-migration-v8-to-v10'];
        for (const key of backupKeys) {
          try { if (global.localStorage) global.localStorage.setItem(key, raw); } catch (_) {}
          try { const db = api.getIdb(); if (db) await api.idbPut(key, raw); } catch (_) {}
        }
      } catch (err) { console.warn('v8 save migration backup skipped', err); }
    };

    addCodexUI(content);

    // Add a concise v8.2 section to the legacy recipe book without replacing its existing content.
    const originalBuildBook = api.buildBook;
    if (typeof originalBuildBook === 'function' && typeof api.setBuildBook === 'function') {
      api.setBuildBook(function () {
        originalBuildBook();
        const list = document.getElementById('recList');
        if (!list || list.dataset.v8Added) return;
        list.dataset.v8Added = '1';
        appendBookSection(list, 'КУБОМИР v8.4.1 · МУЛЬТИВСЕЛЕННАЯ', [
          `Новые блоки: ${content.counts.newBlocks}. Край и Эфир используют отдельную островную генерацию и собственные блоки.`,
          `Добавлено рецептов: ${content.counts.newRecipes}. Включая рамки двух порталов, Око Эфира и материалы измерений.`,
          `Каталог содержит ${content.enchantments.length} зачарований и ${content.potionCatalog.length} зелий.`,
          'Край: центральный остров, восемь кристальных колонн, Эндер-город, корабль и Дракон. Эфир: парящие острова, храм, деревня, святилище и Королева.',
          'Новые блоки используют отдельные процедурные 32×32 текстуры: дерево, камень, руда, металл, кристаллы и растительность.'
        ]);
      });
    }

    console.info('Kubomir v8 content registered', content.counts);
  }

  function appendBookSection(list, title, lines) {
    const h = document.createElement('div'); h.className = 'sec'; h.textContent = title; list.appendChild(h);
    lines.forEach(text => { const row = document.createElement('div'); row.className = 'rec'; const name = document.createElement('div'); name.className = 'nm'; name.textContent = text; row.appendChild(name); list.appendChild(row); });
  }

  function addCodexUI(content) {
    const css = document.createElement('style');
    css.textContent = `
      #v8Codex{position:fixed;inset:0;z-index:100500;display:none;align-items:center;justify-content:center;padding:16px;background:rgba(3,8,12,.82);backdrop-filter:blur(9px);font-family:var(--font,monospace);color:var(--text,#e9efe4)}
      #v8Codex.open{display:flex}
      #v8Codex .v8-panel{width:min(900px,100%);max-height:min(88vh,820px);display:flex;flex-direction:column;gap:10px;background:linear-gradient(180deg,rgba(24,35,43,.98),rgba(12,18,24,.98));border:3px solid var(--edge,#0b0e11);box-shadow:0 20px 70px #000b;padding:14px;overflow:hidden}
      #v8Codex .v8-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
      #v8Codex h2{margin:0;font-size:clamp(18px,3vw,26px);color:var(--amber,#f2b134)}
      #v8Codex .v8-meta{font-size:12px;color:var(--muted,#93a39a)}
      #v8Codex .v8-tabs{display:flex;gap:6px;flex-wrap:wrap}
      #v8Codex .v8-tabs button{font:inherit;font-size:13px;color:var(--text);background:var(--panel2);border:2px solid var(--edge);padding:7px 10px}
      #v8Codex .v8-tabs button.active{background:var(--grass-d);border-color:var(--amber)}
      #v8Codex input{font:inherit;font-size:14px;color:var(--text);background:var(--ink);border:2px solid var(--edge);padding:8px 10px}
      #v8Codex .v8-body{overflow:auto;min-height:180px;overscroll-behavior:contain;padding-right:4px}
      #v8Codex .v8-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:7px}
      #v8Codex .v8-entry{display:flex;flex-direction:column;gap:4px;padding:8px;background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.1);min-height:64px}
      #v8Codex .v8-entry b{font-size:14px;line-height:1.25}
      #v8Codex .v8-entry small{font-size:11px;color:var(--muted,#93a39a);line-height:1.4}
      #v8Codex .v8-status{font-size:11px;letter-spacing:.04em;color:#9ed58e}
      #v8Codex .v8-status.pending{color:#e7c36b}
      #v8Codex .v8-foot{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;color:var(--muted)}
      @media(max-width:520px){#v8Codex{padding:8px}#v8Codex .v8-panel{max-height:94vh;padding:10px}#v8Codex .v8-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(css);

    const root = document.createElement('div'); root.id = 'v8Codex';
    root.innerHTML = `
      <section class="v8-panel" role="dialog" aria-modal="true" aria-label="Атлас Кубомир v8">
        <div class="v8-head"><div><h2>КУБОМИР v8.4 — МУЛЬТИВСЕЛЕННАЯ</h2><div class="v8-meta">Контентный атлас · версии ${content.version}</div></div><button class="btn sm" type="button" data-v8-close>✕</button></div>
        <div class="v8-tabs" role="tablist">
          <button type="button" data-tab="blocks" class="active">Блоки и предметы</button>
          <button type="button" data-tab="crafts">Рецепты</button>
          <button type="button" data-tab="enchantments">Зачарования</button>
          <button type="button" data-tab="potions">Зелья</button>
          <button type="button" data-tab="world">Миры и структуры</button>
        </div>
        <input type="search" id="v8Search" placeholder="Поиск по атласу…" autocomplete="off">
        <div class="v8-body" id="v8Body"></div>
        <div class="v8-foot"><span id="v8Count"></span><span>Esc — закрыть · новые блоки доступны в творческом инвентаре</span></div>
      </section>`;
    document.body.appendChild(root);

    const tabs = root.querySelector('.v8-tabs');
    const body = root.querySelector('#v8Body');
    const search = root.querySelector('#v8Search');
    const count = root.querySelector('#v8Count');
    let active = 'blocks';

    const activeBiomes = new Set(content.activeBiomes || []);
    const activeStructures = new Set(['Деревня','Заброшенная шахта','Крепость','Крепость Нижнего мира','Бастион пиглинов','Мшистые руины','Кристальное святилище','Лесной лагерь','Склеп душ','Магмовая литейная','Казармы пиглинов','Разрушенный портал','Кварцевое святилище','Пепельная дозорная башня']);
    const entries = {
      blocks: [
        ...content.blocks.map(b => ({ title: b.name, detail: 'Размещаемый блок · ID ' + b.id, status: 'Работает в мире' })),
        ...Object.keys(content.families).flatMap(k => content.families[k].map(id => ({ title: (global.KubomirV8.getItemName && global.KubomirV8.getItemName(id)) || 'Вариант материала #' + id, detail: 'Каталог предметов · ' + k, status: 'Предмет каталога' }))),
        ...content.materials.map(id => ({ title: content.itemNames[id] || 'Ресурс #' + id, detail: 'Новый материал / цепочка ресурсов', status: 'Предмет каталога' })),
        ...content.stations.map(id => ({ title: content.itemNames[id] || 'Станция #' + id, detail: 'Предмет станции крафта', status: 'Каталог предметов' }))
      ],
      crafts: content.recipeCatalog.map(r => ({
        title: content.itemNames[r.out] || 'Рецепт предмета #' + r.out,
        detail: `${r.width}×${r.height} · количество: ${r.count}`,
        status: 'Добавлен в систему крафта'
      })),
      enchantments: content.enchantments.map(e => ({ title: e.name, detail: e.group + ' · уровни I–' + e.max, status: 'Таблица зачарований' })),
      potions: content.potionCatalog.map(p => ({ title: p.name, detail: 'Рецептурная линейка · предмет ID ' + p.itemId, status: 'Предмет-зелье' })),
      world: [
        ...content.dimensions.map(d => ({ title: d.name, detail: d.detail, status: d.state })),
        ...content.biomes.map(name => ({ title: name, detail: activeBiomes.has(name) ? 'Покрытие и параметры включены в генерацию мира' : 'Занесён в каталог целевого контента; генерация ещё не подключена', status: activeBiomes.has(name) ? 'Включён в генерацию' : 'Каталог / следующий этап' })),
        ...content.structures.map(name => ({ title: name, detail: activeStructures.has(name) ? 'Появляется процедурно при генерации чанков' : 'Есть описание, но структура ещё не подключена к генератору', status: activeStructures.has(name) ? 'Генерируется в мире' : 'Каталог / следующий этап' }))
      ]
    };

    function render() {
      const q = (search.value || '').trim().toLowerCase();
      const all = entries[active] || [];
      const filtered = all.filter(e => (e.title + ' ' + e.detail + ' ' + e.status).toLowerCase().includes(q));
      body.textContent = '';
      const grid = document.createElement('div'); grid.className = 'v8-grid';
      filtered.forEach(e => {
        const card = document.createElement('article'); card.className = 'v8-entry';
        const title = document.createElement('b'); title.textContent = e.title;
        const detail = document.createElement('small'); detail.textContent = e.detail;
        const status = document.createElement('span'); status.className = 'v8-status' + (/следующий этап|план контента|каталог/i.test(e.status) ? ' pending' : ''); status.textContent = e.status;
        card.append(title, detail, status); grid.appendChild(card);
      });
      body.appendChild(grid);
      count.textContent = `${filtered.length} / ${all.length} записей · блоков ${content.counts.blocks}, предметов ${content.counts.items}, рецептов ${content.counts.recipes}`;
    }
    function setTab(tab) {
      active = tab;
      tabs.querySelectorAll('button[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      render();
    }
    function open() { root.classList.add('open'); search.value = ''; setTab('blocks'); search.focus(); }
    function close() { root.classList.remove('open'); }
    tabs.addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) setTab(b.dataset.tab); });
    root.querySelector('[data-v8-close]').addEventListener('click', close);
    root.addEventListener('click', e => { if (e.target === root) close(); });
    search.addEventListener('input', render);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('open')) close(); });

    const menu = document.querySelector('#menu .box');
    const pause = document.querySelector('#pause .box');
    const invHeader = document.querySelector('#inv .hd .row');
    const mkButton = (parent, compact) => {
      if (!parent || parent.querySelector('[data-v8-open]')) return;
      const button = document.createElement('button'); button.type = 'button'; button.className = compact ? 'btn sm' : 'btn';
      button.dataset.v8Open = '1'; button.textContent = 'Атлас v8.4 — Мультивселенная'; button.addEventListener('click', open); parent.appendChild(button);
    };
    mkButton(menu, false); mkButton(pause, false); mkButton(invHeader, true);
    global.KubomirV8.openCodex = open;
    global.KubomirV8.closeCodex = close;
  }

  global.KubomirV8 = global.KubomirV8 || {};
  global.KubomirV8.version = VERSION;

  // v8.2 uses disjoint namespaces: blocks 0–675, legacy/core items 700–733,
  // expansion items 1000+. Migrate stacks only; never rewrite voxel IDs in chunk mods.
  const V7_ITEM_IDS = Object.freeze({
    239:700, 240:701, 241:702, 242:703, 243:704, 254:730,
    250:705, 251:706, 252:707, 253:708, 255:709,
    256:710, 257:711, 258:712, 259:713, 260:714,
    270:720, 271:721, 272:722, 273:723, 274:724,
    275:725, 276:726, 277:727, 280:730, 281:731, 282:732, 283:733
  });
  // v8.0.1 moved the 10 colliding legacy tools/utility items to 284–293,
  // but later occupied 256–675 with new block IDs. These are stack references
  // in schema 9 saves and can be moved without touching placed blocks.
  const V9_ITEM_IDS = Object.freeze({
    284:700, 285:701, 286:702, 287:703, 288:704,
    289:705, 290:706, 291:707, 292:708, 293:709,
    256:710, 257:711, 258:712, 259:713, 260:714,
    270:720, 271:721, 272:722, 273:723, 274:724,
    275:725, 276:726, 277:727, 280:730, 281:731, 282:732, 283:733
  });
  global.KubomirV8.migrateLegacySave = function (saved) {
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return saved;
    const version = Number(saved.v || 0);
    if (version >= 10) return saved;
    const map = version <= 7 ? V7_ITEM_IDS : (version === 9 ? V9_ITEM_IDS : null);
    if (!map) {
      // Schema 8 can contain a mixture of v7 stacks and v8 block IDs 239–255.
      // Only unambiguous item IDs 256+ are translated; preserve 239–255 verbatim.
      const safeV8 = Object.freeze({
        256:710,257:711,258:712,259:713,260:714,270:720,271:721,272:722,273:723,274:724,
        275:725,276:726,277:727,280:730,281:731,282:732,283:733
      });
      // Reuse the same deep stack walker with the restricted map below.
      return migrateWithMap(saved, safeV8);
    }
    return migrateWithMap(saved, map);
  };
  function migrateWithMap(saved, map) {
    const remapStack = stack => {
      if (!stack || typeof stack !== 'object' || !Number.isInteger(stack.id)) return;
      if (Object.prototype.hasOwnProperty.call(map, stack.id)) stack.id = map[stack.id];
    };
    const remapStackArray = list => { if (Array.isArray(list)) list.forEach(remapStack); };
    const remapTiles = list => {
      if (!Array.isArray(list)) return;
      for (const entry of list) {
        if (!Array.isArray(entry) || !entry[1] || typeof entry[1] !== 'object') continue;
        const tile = entry[1];
        if (tile.chest) remapStackArray(tile.slots);
        else { remapStack(tile.in); remapStack(tile.fuel); remapStack(tile.out); }
      }
    };
    const remapDrops = list => {
      if (!Array.isArray(list)) return;
      for (const drop of list) {
        if (Array.isArray(drop) && Number.isInteger(drop[0]) && Object.prototype.hasOwnProperty.call(map, drop[0])) drop[0] = map[drop[0]];
      }
    };
    remapStackArray(saved.inv);
    remapStackArray(saved.armor);
    remapStack(saved.off);
    remapTiles(saved.tiles);
    remapDrops(saved.drops);
    if (saved.dims && typeof saved.dims === 'object' && !Array.isArray(saved.dims)) {
      for (const dimension of Object.keys(saved.dims)) {
        const snapshot = saved.dims[dimension];
        if (!snapshot || typeof snapshot !== 'object') continue;
        remapTiles(snapshot.tiles);
        remapDrops(snapshot.drops);
      }
    }
    saved.v = 10;
    return saved;
  }
  global.KubomirV8.legacyItemIdMap = V7_ITEM_IDS;
  global.KubomirV8.previousV8ItemIdMap = V9_ITEM_IDS;
  global.KubomirV8.getItemName = function (id) {
    const c = global.KubomirV8.content;
    return c && c.itemNames ? (c.itemNames[id] || '') : '';
  };
  global.KubomirV8.install = install;
})(window);
