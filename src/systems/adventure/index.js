import { ENCHANTS, POTIONS, createAdventureEquipment } from './equipment.js';
import { DUNGEON_ARCHETYPES, createAdventureDungeons } from './dungeons.js';
import { createAdventureEvents } from './events.js';
import { createAdventureExploration } from './exploration.js';
import { createAdventurePersistence } from './persistence.js';

const global = window;

const VERSION = '12.5.0';

const MOB_DEFS = {
    ice_golem: { name: 'Ледяной голем', hp: 52, hw: .48, h: 2.1, spd: 1.5, hostile: true, dmg: 6, drops: [] },
    bog_witch: { name: 'Ведьма болот', hp: 32, hw: .3, h: 1.8, spd: 1.8, hostile: true, ranged: true, dmg: 4, drops: [] },
    cave_stalker: { name: 'Пещерный охотник', hp: 28, hw: .34, h: 1.2, spd: 3.5, hostile: true, dmg: 5, spider: true, drops: [] },
    ash_beast: { name: 'Пепельный зверь', hp: 36, hw: .42, h: 1.35, spd: 3.6, hostile: true, dmg: 6, drops: [] },
    crystal_guard: { name: 'Страж кристаллов', hp: 46, hw: .38, h: 2.0, spd: 1.9, hostile: true, ranged: true, dmg: 6, drops: [] },
    cloud_ray: { name: 'Небесный скат', hp: 24, hw: .7, h: .65, spd: 2.8, hostile: false, flying: true, drops: [] },
    stone_titan: { name: 'Каменный титан', hp: 110, hw: .72, h: 2.7, spd: 1.35, hostile: true, dmg: 9, noflee: true, drops: [] },
    forest_deer: { name: 'Лесной олень', hp: 16, hw: .36, h: 1.35, spd: 2.5, hostile: false, drops: [] },
    red_fox: { name: 'Рыжая лиса', hp: 12, hw: .27, h: .85, spd: 3.4, hostile: false, drops: [] },
    snow_owl: { name: 'Снежная сова', hp: 10, hw: .32, h: .55, spd: 2.8, hostile: false, flying: true, drops: [] }
  };

const MOB_MODELS = {
    ice_golem: { parts: [[.8,1.0,.6,0,1.0,0,0x9eddeb],[.62,.6,.62,0,1.78,0,0xd9f7ff],[.18,.14,.04,-.16,1.82,.32,0x225d76],[.18,.14,.04,.16,1.82,.32,0x225d76],[.24,.09,.04,0,1.62,.34,0x4c9bb0]], legs: [[.25,.65,.25,-.22,.65,0,0x6daec7,0],[.25,.65,.25,.22,.65,0,0x6daec7,1]], arms: [[.22,.8,.22,-.58,1.45,0,0x9eddeb,0,-.25],[.22,.8,.22,.58,1.45,0,0x9eddeb,1,.25]] },
    bog_witch: { parts: [[.48,.8,.3,0,1.12,0,0x52643a],[.48,.48,.48,0,1.78,0,0x6d8150],[.3,.12,.28,0,2.05,0,0x3b4b2f],[.09,.08,.03,-.12,1.8,.25,0x1c2516],[.09,.08,.03,.12,1.8,.25,0x1c2516]], legs: [[.18,.7,.18,-.13,.7,0,0x40372c,0],[.18,.7,.18,.13,.7,0,0x40372c,1]], arms: [[.14,.6,.14,-.36,1.42,0,0x52643a,0,-.7],[.14,.6,.14,.36,1.42,0,0x52643a,1,-.7]] },
    cave_stalker: { parts: [[.56,.42,.82,0,.62,0,0x29333a],[.42,.38,.42,0,.9,.52,0x3b4851],[.12,.08,.03,-.13,.98,.72,0xb8e7ed],[.12,.08,.03,.13,.98,.72,0xb8e7ed]], legs: [[.13,.42,.13,-.2,.35,.24,0x172027,0],[.13,.42,.13,.2,.35,.24,0x172027,1],[.13,.42,.13,-.2,.35,-.24,0x172027,1],[.13,.42,.13,.2,.35,-.24,0x172027,0]] },
    ash_beast: { parts: [[.8,.58,1.0,0,.7,0,0x593b31],[.52,.45,.54,0,1.0,.62,0x824b34],[.16,.24,.16,-.18,1.25,.64,0xff9a43],[.16,.24,.16,.18,1.25,.64,0xff9a43],[.26,.12,.3,0,.52,-.58,0x2e2525]], legs: [[.2,.55,.2,-.25,.5,.34,0x3a2a27,0],[.2,.55,.2,.25,.5,.34,0x3a2a27,1],[.2,.55,.2,-.25,.5,-.34,0x3a2a27,1],[.2,.55,.2,.25,.5,-.34,0x3a2a27,0]] },
    crystal_guard: { parts: [[.55,.8,.42,0,1.0,0,0x587f9a],[.55,.55,.55,0,1.72,0,0x76c8db],[.18,.18,.18,-.19,1.78,.29,0xc4f7ff],[.18,.18,.18,.19,1.78,.29,0xc4f7ff],[.12,.4,.12,0,2.15,0,0x9ae7ff]], legs: [[.2,.6,.2,-.16,.6,0,0x405c70,0],[.2,.6,.2,.16,.6,0,0x405c70,1]], arms: [[.15,.65,.15,-.38,1.45,0,0x587f9a,0,-.3],[.15,.65,.15,.38,1.45,0,0x587f9a,1,.3]] },
    cloud_ray: { parts: [[1.35,.28,.75,0,.45,0,0xd7efff],[.42,.22,.42,0,.48,.55,0xb9d6f1],[.9,.08,.65,-.92,.4,0,0x9ec5e8],[.9,.08,.65,.92,.4,0,0x9ec5e8],[.12,.12,.12,-.1,.55,.75,0x4d6f93],[.12,.12,.12,.1,.55,.75,0x4d6f93]] },
    stone_titan: { parts: [[1.0,1.15,.72,0,1.15,0,0x666a70],[.82,.78,.82,0,2.05,0,0x85898e],[.2,.13,.04,-.2,2.13,.43,0xffbd4a],[.2,.13,.04,.2,2.13,.43,0xffbd4a],[.42,.22,.4,0,.38,-.1,0x4b4f55]], legs: [[.3,.75,.3,-.27,.75,0,0x55595f,0],[.3,.75,.3,.27,.75,0,0x55595f,1]], arms: [[.3,.9,.3,-.72,1.55,0,0x777b80,0,-.15],[.3,.9,.3,.72,1.55,0,0x777b80,1,.15]] },
    forest_deer: { parts: [[.62,.48,1.0,0,.78,0,0x986b42],[.34,.38,.42,0,1.02,.56,0xb18156],[.12,.16,.12,-.12,1.12,.78,0x211a15],[.12,.16,.12,.12,1.12,.78,0x211a15],[.08,.42,.08,-.2,1.48,.58,0x9b8765],[.08,.42,.08,.2,1.48,.58,0x9b8765]], legs: [[.12,.48,.12,-.2,.28,.31,0x4b382a,0],[.12,.48,.12,.2,.28,.31,0x4b382a,1],[.12,.48,.12,-.2,.28,-.31,0x4b382a,1],[.12,.48,.12,.2,.28,-.31,0x4b382a,0]] },
    red_fox: { parts: [[.48,.36,.72,0,.45,0,0xc56d32],[.34,.3,.34,0,.68,.42,0xe18a47],[.09,.1,.08,-.12,.7,.59,0x201915],[.09,.1,.08,.12,.7,.59,0x201915],[.18,.18,.4,0,.43,-.49,0xeee3d2]], legs: [[.1,.32,.1,-.15,.16,.22,0x713d27,0],[.1,.32,.1,.15,.16,.22,0x713d27,1],[.1,.32,.1,-.15,.16,-.22,0x713d27,1],[.1,.32,.1,.15,.16,-.22,0x713d27,0]] },
    snow_owl: { parts: [[.52,.44,.42,0,.42,0,0xe7edf1],[.32,.3,.3,0,.72,.05,0xffffff],[.1,.09,.04,-.1,.72,.22,0x1d2630],[.1,.09,.04,.1,.72,.22,0x1d2630],[.1,.13,.12,0,.58,.24,0xd89a39],[.7,.09,.36,-.43,.43,0,0xbacbd7],[.7,.09,.36,.43,.43,0,0xbacbd7]] }
  };

  // Twelve authored dungeon blueprints from the v11 concept sheet. Three are
  // available in each dimension; every new world can discover all twelve.

export function installAdventure(api) {
    if (!api || !api.items || !api.MOBS || !api.MODEL || !api.getPlayer) throw new Error('Kubomir v9 core adapter missing');
    const content = api.content || (global.KubomirV8 && global.KubomirV8.content) || {};
    const state = {
      discovered: {}, discoveredBiomes: {}, kills: {}, events: { next: 150, active: null, left: 0 },
      dungeons: {}, dungeonCandidates: {}, relics: 0, currentMerchant: false, lastBiome: '', gliding: false,
      boat: null, boatMesh: null, panel: null, panelMode: '', prevState: 'play', panelStation: '',
      eventCount: 0, lastEventAt: 0, poisonTimer: 0, regenTimer: 0, burnTimer: 0, specialSpawnTimer: 38, wildlifeSpawnTimer: 24,
      villageReputation: 0, villageReputationById: {}, mapExplored: {}, waypoints: [], research: {}, caravanMesh: null
    };
    const IDs = { relic: 1800, meteor: 1801, key: 1802, elytra: 1803, lapis: 1804, relicBlade: 1805, core: 1806, spiderEye: 1807, fermentedEye: 1808, sugar: 1809, paper: 1810, compass: 1811 };
    Object.assign(api.IT, { V9_RELIC: IDs.relic, V9_METEOR: IDs.meteor, V9_KEY: IDs.key, V9_ELYTRA: IDs.elytra, V9_LAPIS: IDs.lapis, V9_RELIC_BLADE: IDs.relicBlade, V9_CORE: IDs.core, SPIDER_EYE: IDs.spiderEye, FERMENTED_SPIDER_EYE: IDs.fermentedEye, SUGAR: IDs.sugar, PAPER: IDs.paper, COMPASS: IDs.compass });
    api.item(IDs.relic, 'Фрагмент древней реликвии', { stack: 16, category: 'relic' });
    api.item(IDs.meteor, 'Метеоритный осколок', { stack: 64, category: 'material' });
    api.item(IDs.key, 'Ключ древнего хранилища', { stack: 16, category: 'key' });
    api.item(IDs.elytra, 'Элитры', { stack: 1, armor: 1, dur: 720, def: 1, category: 'equipment', elytra: true });
    api.item(IDs.lapis, 'Лазуритовая пыль', { stack: 64, category: 'material' });
    api.item(IDs.relicBlade, 'Клинок четырёх миров', { stack: 1, tool: 'sword', tier: 5, mat: 7, speed: 12, dmg: 15, dur: 4200, category: 'legendary', relic: true });
    api.item(IDs.core, 'Сердце четырёх измерений', { stack: 1, category: 'artifact', relic: true });
    api.item(IDs.spiderEye, 'Паучий глаз', { stack: 64, category: 'ingredient' });
    api.item(IDs.fermentedEye, 'Ферментированный паучий глаз', { stack: 64, category: 'ingredient' });
    api.item(IDs.sugar, 'Сахар', { stack: 64, category: 'ingredient' });
    api.item(IDs.paper, 'Бумага для карт', { stack: 64, category: 'material' });
    api.item(IDs.compass, 'Компас', { stack: 1, category: 'tool' });
    if (api.MOBS.spider && Array.isArray(api.MOBS.spider.drops) && !api.MOBS.spider.drops.some(d => d && d[0] === IDs.spiderEye)) api.MOBS.spider.drops.push([IDs.spiderEye, 0, 1]);

    const itemName = id => (api.items[id] && api.items[id].name) || 'Предмет #' + id;
    const has = (id, count) => api.countItem(id) >= (count || 1);
    const consume = (id, count) => api.consumeItem(id, count || 1);
    const add = (id, count) => api.addItem(id, count || 1);
    const canReceive = (id, count) => Number.isInteger(id) && id >= 0 && (!api.canAddItem || api.canAddItem(id, count || 1));
    const give = (id, count) => {
      const left = add(id, count || 1);
      if (left > 0 && api.spawnItem) {
        const p = player();
        // Core spawnItem signature: (x, y, z, itemId, count, vx, vz, delay, durability).
        api.spawnItem(p.x, p.y + .6, p.z, id, left, (Math.random() - .5) * .8, (Math.random() - .5) * .8, .15);
      }
      return left === 0;
    };
    const safeNum = (n, fallback) => Number.isFinite(n) ? n : fallback;
    const dimension = () => api.getDimension();
    const player = () => api.getPlayer();
    const world = () => api.getWorld();
    const inv = () => api.inventory;
    const mobs = () => api.mobs;

    // Give every catalog potion its own actual effect instead of cycling through three legacy effects.
    (content.potionCatalog || []).forEach((p, i) => {
      const meta = api.items[p.itemId];
      const spec = POTIONS[i];
      if (!meta || !spec) return;
      meta.name = 'Зелье: ' + spec[0].toLowerCase();
      meta.potion = true;
      meta.effect = spec[1];
      meta.durSec = spec[2] || undefined;
      meta.heal = spec[1] === 'heal' ? (i === 1 ? 14 : i === 25 ? 12 : 8) : 0;
      meta.effectPower = i === 4 || i === 6 || i === 11 || i === 15 ? 2 : 1;
    });
    // Register a small set of core recipes with explicit, useful input/output loops.
    if (Array.isArray(api.RECIPES) && api.shaped) {
      api.shaped(['FFF','M M','M M'], { F: api.IT.FEATHER, M: api.IT.STRING }, IDs.elytra, 1);
      api.shaped([' M ','MKM',' M '], { M: IDs.meteor, K: api.IT.NETHERITE_INGOT }, IDs.relic, 2);
      api.shaped(['S'], { S: api.IT.SAPPHIRE }, IDs.lapis, 4);
      api.shaped(['C'], { C: content.blockIds && content.blockIds.SUGAR_CANE_BLOCK }, IDs.sugar, 2);
      api.shaped(['SM'], { S: IDs.spiderEye, M: api.IT.MUSHROOM_STEW }, IDs.fermentedEye, 1);
      api.shaped([' L ','LGL',' L '], { L: IDs.lapis, G: api.IT.GOLD }, IDs.key, 1);
      api.shaped(['SSS'], { S: IDs.sugar }, IDs.paper, 3);
      api.shaped([' I ','ILI',' I '], { I: api.IT.IRON, L: IDs.lapis }, IDs.compass, 1);
      api.shaped(['PPP','PCP','PPP'], { P: IDs.paper, C: IDs.compass }, api.IT.EXPLORER_MAP, 1);
    }

    ENCHANTS.forEach(en => {
      const book = (content.enchantments || []).find(e => e.name === en.name);
      if (book && api.items[book.itemId]) {
        api.items[book.itemId].enchantment = en.name;
        api.items[book.itemId].enchantKey = en.key;
        api.items[book.itemId].enchantGroup = en.group;
        api.items[book.itemId].enchantMax = en.max;
      }
    });

    const dropMaterial = (name, fallback) => {
      const match = (content.materials || []).find(id => itemName(id).toLowerCase() === name.toLowerCase());
      return match || fallback;
    };
    const crystalId = dropMaterial('Кристалл Эфира', IDs.relic);
    const silverId = dropMaterial('Серебряный слиток', api.IT.IRON);
    const ashId = dropMaterial('Порошок душ', api.IT.BLAZE_POWDER);
    const dungeonSystem = createAdventureDungeons({ api, state, dimension, player, world, content, IDs, crystalId });
    const { noteDimensionVisit, dungeonKey, dungeonsInDimension, chooseDungeonSite, buildDungeon, spawnDungeonGuardians, ensureDungeon } = dungeonSystem;
    if (Array.isArray(api.RECIPES) && api.shaped) {
      api.shaped(['MCM','RNR','MCM'], { M: IDs.meteor, C: crystalId, R: IDs.relic, N: api.IT.NETHERITE_INGOT }, IDs.relicBlade, 1);
      api.shaped([' M ','MCM',' M '], { M: IDs.meteor, C: crystalId }, IDs.core, 1);
    }
    MOB_DEFS.ice_golem.drops = [[crystalId, 1, 2], [api.IT.SNOWBALL || api.IT.BONE, 1, 2]];
    MOB_DEFS.bog_witch.drops = [[ashId, 1, 2], [api.IT.GHAST_TEAR, 0, 1]];
    MOB_DEFS.cave_stalker.drops = [[api.IT.STRING, 1, 3], [IDs.relic, 0, 1]];
    MOB_DEFS.ash_beast.drops = [[ashId, 1, 3], [api.IT.MAGMA_CREAM, 1, 2]];
    MOB_DEFS.crystal_guard.drops = [[crystalId, 1, 3], [silverId, 0, 1]];
    MOB_DEFS.cloud_ray.drops = [[crystalId, 1, 2]];
    MOB_DEFS.stone_titan.drops = [[IDs.key, 1, 1], [api.IT.DIAMOND, 1, 3]];
    MOB_DEFS.ash_beast.fireImmune = true;
    Object.assign(api.MOBS, MOB_DEFS);
    Object.assign(api.MODEL, MOB_MODELS);
    MOB_DEFS.forest_deer.drops = [[api.IT.LEATHER,1,2]];
    MOB_DEFS.red_fox.drops = [[api.IT.STRING,1,2],[api.IT.LEATHER,0,1]];
    MOB_DEFS.snow_owl.drops = [[api.IT.FEATHER,1,3]];

    const questDefs = api.QUEST_DEF;
    const questStory = api.QUEST_STORY;
    if (questDefs && questStory) {
      if (questDefs.aether_queen) questDefs.aether_queen.unlockNext = 'relic_hunt';
      questDefs.relic_hunt = { title: 'Осколки прошлого', cat: 'story', order: 15, desc: 'Собери 6 фрагментов реликвии и найди древнее хранилище.', target: 6, reward: [[IDs.key, 2], [api.IT.DIAMOND, 8], [IDs.elytra, 1]], xp: 160, unlockNext: 'dungeon_trial' };
      questDefs.dungeon_trial = { title: 'Испытание хранителей', cat: 'story', order: 16, desc: 'Победи каменного титана в древнем подземелье.', target: 1, reward: [[IDs.relic, 4], [api.IT.NETHERITE_INGOT, 3], [api.IT.TOTEM, 1]], xp: 220, unlockNext: 'master_explorer' };
      questDefs.master_explorer = { title: 'Мастер миров', cat: 'story', order: 17, desc: 'Посети все четыре измерения и собери реликвии древнего механизма.', target: 4, reward: [[IDs.relic, 6], [IDs.core, 1], [IDs.relicBlade, 1]], xp: 250, unlockNext: null };
      if (!questStory.includes('relic_hunt')) questStory.push('relic_hunt', 'dungeon_trial', 'master_explorer');
    }

    function setInvDirty() { api.setInventoryDirty(); }
    function selectedSlotFrom(select) { if (!select || select.value === '' || select.value == null) return -1; const n = Number(select.value); return Number.isInteger(n) && n >= 0 && n < 36 ? n : -1; }
    function optionsForInventory(filter) {
      const result = [];
      inv().forEach((s, i) => {
        if (!s) return;
        const meta = api.items[s.id] || {};
        if (!filter || filter(s, meta)) result.push({ index: i, label: (i + 1) + '. ' + itemName(s.id) + (s.n > 1 ? ' ×' + s.n : '') });
      });
      return result;
    }
    function addOptions(select, opts, placeholder) {
      const first = document.createElement('option'); first.value = ''; first.textContent = placeholder || 'Выбери предмет'; select.appendChild(first);
      opts.forEach(o => { const el = document.createElement('option'); el.value = String(o.index); el.textContent = o.label; select.appendChild(el); });
    }
    function makeButton(text, fn, cls) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn sm' + (cls ? ' ' + cls : ''); b.textContent = text; b.addEventListener('click', fn); return b;
    }
    function makeSelect(opts, placeholder) { const s = document.createElement('select'); s.className = 'v9Select'; addOptions(s, opts, placeholder); return s; }
    function panelSection(parent, title, note) {
      const box = document.createElement('section'); box.className = 'v9Section';
      const h = document.createElement('h3'); h.textContent = title; box.appendChild(h);
      if (note) { const p = document.createElement('p'); p.className = 'v9Note'; p.textContent = note; box.appendChild(p); }
      parent.appendChild(box); return box;
    }
    function createPanel() {
      if (state.panel && state.panel.isConnected) return state.panel;
      const root = document.createElement('div'); root.id = 'v9Panel'; root.className = 'v9Panel';
      root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true');
      root.innerHTML = '<div class="v9Card"><header class="v9Head"><div><div class="v9Eyebrow">КУБОМИР 12.3 · ПРОВЕРЕННЫЕ МЕХАНИКИ</div><h2 id="v9Title">Атлас приключений</h2></div><button class="btn sm" id="v9Close" type="button">Закрыть ✕</button></header><nav id="v9Tabs" class="v9Tabs"></nav><div id="v9Body" class="v9Body"></div></div>';
      document.body.appendChild(root); root.querySelector('#v9Close').addEventListener('click', closePanel);
      root.addEventListener('pointerdown', e => { if (e.target === root) closePanel(); });
      state.panel = root; return root;
    }
    function openPanel(mode, station) {
      if (!api.enterAddonPanel()) { api.showMsg('Открой панель во время игры или паузы'); return false; }
      state.panelMode = mode || 'atlas'; state.panelStation = station || '';
      const root = createPanel(); root.classList.add('on');
      renderPanel(); return true;
    }
    function closePanel() {
      if (state.panel) state.panel.classList.remove('on');
      api.exitAddonPanel();
    }
    function buildTabs(root) {
      const tabs = [['station','Станция'],['map','Карта'],['bestiary','Бестиарий'],['atlas','Атлас'],['collections','Коллекции']];
      const nav = root.querySelector('#v9Tabs'); nav.innerHTML = '';
      tabs.forEach(([k, label]) => {
        if (state.panelMode === 'station' && k !== 'station') return;
        const b = makeButton(label, () => { state.panelMode = k; state.panelStation = ''; renderPanel(); }, state.panelMode === k ? 'go' : '');
        nav.appendChild(b);
      });
    }
    function renderPanel() {
      const root = createPanel(), title = root.querySelector('#v9Title'), body = root.querySelector('#v9Body');
      body.innerHTML = ''; buildTabs(root);
      if (state.panelMode === 'station') { title.textContent = stationTitle(state.panelStation); renderStation(body, state.panelStation); }
      else if (state.panelMode === 'map') { title.textContent = 'Карта исследователя'; renderMap(body); }
      else if (state.panelMode === 'bestiary') { title.textContent = 'Бестиарий'; renderBestiary(body); }
      else if (state.panelMode === 'collections') { title.textContent = 'Коллекции и достижения'; renderCollections(body); }
      else if (state.panelMode === 'merchant') { title.textContent = 'Караван торговцев'; renderMerchant(body); }
      else { title.textContent = 'Атлас миров'; renderAtlas(body); }
    }
    function stationTitle(k) {
      const map = { enchanting: 'Стол зачарований', anvil: 'Наковальня', brewing: 'Зельеварка', stonecutter: 'Камнерез', smithing: 'Кузнечный стол', grindstone: 'Точильный камень', cartography: 'Стол картографа', fletching: 'Стол лучника', loom: 'Ткацкий станок', lectern: 'Лектерна', blast: 'Доменная печь', smoker: 'Коптильня' };
      return map[k] || 'Мастерская';
    }
    function renderStation(body, kind) {
      const note = document.createElement('p'); note.className = 'v9Note'; note.textContent = 'Выбери предмет в инвентаре. Все изменения расходуют материалы и сохраняются вместе с миром.'; body.appendChild(note);
      if (kind === 'enchanting' || kind === 'anvil') renderEnchantStation(body, kind);
      else if (kind === 'brewing') renderBrewing(body);
      else if (kind === 'stonecutter') renderStonecutter(body);
      else if (kind === 'smithing') renderSmithing(body);
      else if (kind === 'grindstone') renderGrindstone(body);
      else if (kind === 'cartography') renderCartography(body);
      else if (kind === 'fletching') renderFletching(body);
      else if (kind === 'loom') renderLoom(body);
      else if (kind === 'lectern') renderResearch(body);
      else if (kind === 'blast' || kind === 'smoker') renderRefinery(body, kind);
      else renderLore(body);
    }
    function enchantMap() { return ENCHANTS; }
    function enchantConflict(existing, key) {
      const pairs = [['sharpness','smite'],['fortune','silk_touch'],['infinity','mending']];
      return pairs.some(([a,b]) => (key === a && existing[b]) || (key === b && existing[a]));
    }
    function defensiveStacks() {
      const out=(api.armor||[]).filter(Boolean).slice();
      const off=api.getOffhandStack&&api.getOffhandStack(),offMeta=off&&api.items[off.id];
      if(off&&offMeta&&offMeta.shield)out.push(off);
      return out;
    }
    const equipmentSystem = createAdventureEquipment({ api, state, IDs, content, player, defensiveStacks, give });
    const { modifyAttackDamage, modifyBlockDrops, getKnockbackMultiplier, applySweeping, canConsumeArrow, getArrowCount, getArrowDamage, isFlamingArrow, modifyMoveSpeed, modifyBreakTime, durabilityChance, armorReduction, modifyIncomingDamage, onMobKilled } = equipmentSystem;

    function canEnchant(meta, en) {
      if (!meta || !en) return false;
      if (en.group === 'any') return !!(meta.tool || meta.armor !== undefined || meta.shield || meta.bow);
      if (en.group === 'weapon') return meta.tool === 'sword';
      if (en.group === 'bow') return !!meta.bow;
      if (en.group === 'tool') return !!meta.tool && meta.tool !== 'sword';
      if (en.group === 'armor') {
        if(meta.shield)return ['protection','projectile','blast','fire','thorns','vitality'].includes(en.key);
        return meta.armor !== undefined;
      }
      return false;
    }
    function repairMaterial(meta) {
      if (meta && Number.isInteger(meta.armor)) {
        const tier = Number(meta.amat) || 0;
        return tier >= 4 ? api.IT.NETHERITE_INGOT : tier === 3 ? api.IT.DIAMOND : tier === 2 ? api.IT.GOLD : tier === 1 ? api.IT.IRON : api.IT.LEATHER;
      }
      const tier = Number(meta && meta.tier) || 0;
      return tier >= 4 ? api.IT.NETHERITE_INGOT : tier >= 3 ? api.IT.DIAMOND : tier >= 2 ? api.IT.IRON : tier === 1 ? api.ID.COBBLE : api.ID.PLANKS;
    }
    function renderEnchantStation(body, kind) {
      if (kind !== 'anvil') {
        const sec = panelSection(body, 'Зачарование снаряжения', 'Выбери отдельный предмет и книгу. Стоимость — 2–5 уровней опыта и одна лазуритовая пыль.');
        const gear = makeSelect(optionsForInventory((s, m) => !!(m.tool || m.armor !== undefined || m.shield || m.bow)), 'Предмет для улучшения');
        const books = makeSelect(optionsForInventory((s, m) => m.category === 'enchantment' || !!m.enchantKey), 'Книга зачарования');
        const apply = makeButton('Применить зачарование', () => {
          const gi = selectedSlotFrom(gear), bi = selectedSlotFrom(books), gs = inv()[gi], bs = inv()[bi];
          if (!gs || !bs) return api.showMsg('Выбери предмет и книгу');
          const meta = api.items[gs.id] || {}, book = api.items[bs.id] || {};
          const en = ENCHANTS.find(e => e.key === book.enchantKey || e.name === book.enchantment);
          if (!en || !canEnchant(meta, en)) return api.showMsg('Это зачарование несовместимо с предметом');
          if (enchantConflict(gs.ench || {}, en.key)) return api.showMsg('Эти зачарования несовместимы');
          const level = gs.ench && gs.ench[en.key] || 0;
          if (level >= en.max) return api.showMsg('Достигнут максимальный уровень');
          const cost = 2 + level;
          if (player().level < cost) return api.showMsg('Нужно уровней опыта: ' + cost);
          if (!has(IDs.lapis, 1)) return api.showMsg('Нужна лазуритовая пыль');
          if (gs.n !== 1 || bs.n < 1) return api.showMsg('Раздели стак: улучшать можно предметы по одному');
          player().level -= cost; api.setStatsDirty(); consume(IDs.lapis, 1);
          gs.ench = Object.assign({}, gs.ench || {}); gs.ench[en.key] = level + 1;
          bs.n--; if (bs.n <= 0) inv()[bi] = null;
          setInvDirty(); api.saveGame(); api.showMsg(en.name + ' ' + (level + 1) + ' применено'); renderPanel();
        }, 'go');
        sec.append(gear, books, apply);
        const preview = panelSection(body, 'Доступные зачарования', 'Всего 32 зачарования с ограничениями по типу снаряжения.');
        ENCHANTS.forEach(en => { const p = document.createElement('p'); p.className = 'v9Line'; p.textContent = en.name + ' I–' + en.max + ' · ' + en.desc; preview.appendChild(p); });
        return;
      }

      const repair = panelSection(body, 'Ремонт снаряжения', 'Наковальня восстанавливает до 25% максимальной прочности за материал и 2 уровня опыта. Зачарования сохраняются.');
      const damaged = makeSelect(optionsForInventory((s, m) => Number(m.dur) > 0 && Number(s.d) > 0 && s.n === 1), 'Повреждённый предмет');
      repair.appendChild(damaged);
      repair.appendChild(makeButton('Починить выбранный предмет', () => {
        const slot = selectedSlotFrom(damaged), stack = inv()[slot];
        if (!stack || stack.n !== 1) return api.showMsg('Выбери один повреждённый предмет');
        const meta = api.items[stack.id] || {}, maxDur = Number(meta.dur) || 0;
        if (!maxDur || !(stack.d > 0)) return api.showMsg('Этот предмет не нуждается в ремонте');
        const material = repairMaterial(meta);
        if (!Number.isInteger(material) || !(api.items[material] || api.defs[material])) return api.showMsg('Для этого предмета нет подходящего ремонтного материала');
        if (!has(material, 1)) return api.showMsg('Нужен материал: ' + itemName(material));
        if (player().level < 2) return api.showMsg('Нужно 2 уровня опыта');
        const repairAmount = Math.max(1, Math.ceil(maxDur * .25));
        consume(material, 1); stack.d = Math.max(0, Number(stack.d) - repairAmount);
        player().level -= 2; api.setStatsDirty(); setInvDirty(); api.saveGame();
        api.showMsg('Прочность восстановлена: ' + Math.min(repairAmount, Number(stack.d) + repairAmount) + ' · осталось повреждений ' + stack.d); renderPanel();
      }, 'go'));

      const merge = panelSection(body, 'Объединить два одинаковых предмета', 'Зачарования объединятся по правилам уровней. Прочность двух предметов складывается с бонусом 12%. Требуется 3 уровня опыта.');
      const first = makeSelect(optionsForInventory((s,m) => !!(m.tool || m.armor !== undefined || m.shield || m.bow)), 'Первый предмет');
      const second = makeSelect(optionsForInventory((s,m) => !!(m.tool || m.armor !== undefined || m.shield || m.bow)), 'Второй предмет');
      merge.append(first, second, makeButton('Объединить предметы', () => {
        const a = selectedSlotFrom(first), b = selectedSlotFrom(second), x = inv()[a], y = inv()[b];
        if (!x || !y || a === b || x.id !== y.id || x.n !== 1 || y.n !== 1) return api.showMsg('Выбери два отдельных предмета одного типа');
        if (player().level < 3) return api.showMsg('Нужно 3 уровня опыта');
        const meta = api.items[x.id] || {}, merged = Object.assign({}, x.ench || {}), incoming = y.ench || {};
        for (const key of Object.keys(incoming)) {
          if (enchantConflict(merged,key)) return api.showMsg('Нельзя объединить несовместимые зачарования');
          const rule = ENCHANTS.find(e => e.key === key), old = merged[key] || 0;
          merged[key] = Math.min(rule ? rule.max : 5, incoming[key] === old ? old + 1 : Math.max(old,incoming[key]));
        }
        const maxDur = Number(meta.dur) || 0;
        if (maxDur > 0) {
          const d1 = Math.max(0, Math.min(maxDur, Number(x.d) || 0));
          const d2 = Math.max(0, Math.min(maxDur, Number(y.d) || 0));
          const remaining = Math.min(maxDur, (maxDur - d1) + (maxDur - d2) + Math.floor(maxDur * .12));
          x.d = Math.max(0, maxDur - remaining);
        }
        x.ench = merged; inv()[b] = null; player().level -= 3; api.setStatsDirty(); setInvDirty(); api.saveGame(); api.showMsg('Предметы объединены'); renderPanel();
      }, 'go'));
    }
    function renderGrindstone(body) {
      const sec = panelSection(body, 'Снять зачарования', 'Снимает обычные улучшения и возвращает 1 уровень опыта за каждый уровень. Проклятия утраты и несъёмности удалить нельзя.');
      const sel = makeSelect(optionsForInventory((s, m) => !!(s.ench && Object.keys(s.ench).length)), 'Предмет с зачарованиями');
      sec.appendChild(sel);
      sec.appendChild(makeButton('Очистить предмет', () => {
        const i = selectedSlotFrom(sel), s = inv()[i]; if (!s || !s.ench) return api.showMsg('Выбери зачарованный предмет');
        const curses = ['curse_binding','curse_vanish'];
        const retained = {}, removable = Object.entries(s.ench).filter(([key]) => !curses.includes(key));
        for (const key of curses) if (s.ench[key]) retained[key] = s.ench[key];
        if (!removable.length) return api.showMsg('Проклятия нельзя снять на точильном камне');
        const refund = removable.reduce((a, pair) => a + (pair[1] | 0), 0);
        s.ench = Object.keys(retained).length ? retained : undefined;
        player().level += refund; setInvDirty(); api.saveGame(); api.showMsg('Обычные зачарования сняты · +' + refund + ' уровней'); renderPanel();
      }, 'go'));
    }
    function potionIngredient(choice) {
      const ingredients = [
        api.IT.APPLE, api.IT.GAPPLE, api.IT.GHAST_TEAR, api.IT.GLOW_BERRIES,
        api.IT.GOLDEN_CARROT, api.IT.BLAZE_POWDER, api.IT.NETHERITE_SCRAP, api.IT.GOLDEN_CARROT,
        api.IT.MAGMA_CREAM, api.IT.PRISMARINE_SHARD, api.IT.BONE, api.IT.FEATHER,
        IDs.fermentedEye, IDs.fermentedEye, IDs.spiderEye, IDs.spiderEye,
        api.IT.PHANTOM_MEMBRANE, api.IT.NAUTILUS_SHELL, api.IT.FEATHER, api.IT.GLOW_BERRIES,
        api.IT.DIAMOND, crystalId, crystalId, ashId, api.IT.ENDER_PEARL,
        api.IT.WARDEN_CORE || api.IT.WARDEN_TROPHY, api.IT.EMERALD, api.IT.GHAST_TEAR
      ];
      const id = ingredients[choice && Number.isInteger(choice.index) ? choice.index : -1];
      return Number.isInteger(id) ? id : api.IT.QUARTZ;
    }
    function renderBrewing(body) {
      const sec = panelSection(body, 'Алхимия', 'Выбери зелье и принеси тематический ингредиент. Рецепт расходует ингредиент и 1 уровень опыта. Сапфир можно переработать в лазуритовую пыль для зачарований.');
      const choices = (content.potionCatalog || []).map((p, i) => ({ id: p.itemId, label: POTIONS[i] ? POTIONS[i][0] : itemName(p.itemId), effect: POTIONS[i] && POTIONS[i][1], index: i }));
      const select = document.createElement('select'); select.className = 'v9Select';
      choices.forEach(p => { const o = document.createElement('option'); o.value = p.id; o.textContent = p.label; select.appendChild(o); });
      const ingredient = document.createElement('p'); ingredient.className = 'v9Note';
      const showIngredient = () => { const p = choices.find(q => q.id === Number(select.value)); ingredient.textContent = p ? 'Ингредиент: ' + itemName(potionIngredient(p)) + ' · 1 уровень опыта' : ''; };
      select.addEventListener('change', showIngredient); showIngredient();
      sec.append(select, ingredient, makeButton('Сварить зелье', () => {
        const p = choices.find(q => q.id === Number(select.value)); if (!p) return;
        const source = potionIngredient(p);
        if (!has(source, 1)) return api.showMsg('Не хватает ингредиента: ' + itemName(source));
        if (player().level < 1) return api.showMsg('Нужен 1 уровень опыта');
        if (!canReceive(p.id, 1)) return api.showMsg('Нет места в инвентаре для зелья');
        consume(source, 1); player().level--; give(p.id, 1); api.setStatsDirty(); setInvDirty(); api.saveGame(); api.showMsg('Сварено: ' + itemName(p.id));
      }, 'go'));
    }
    function renderStonecutter(body) {
      const sec = panelSection(body, 'Точная обработка камня', 'Преобразование блоков без случайных рецептов.');
      const blocks = content.blockIds || {};
      const recipes = [
        ['Камень → гладкий камень', api.ID.STONE, blocks.SMOOTH_STONE, 1],
        ['Гранит → кирпичи гранита', api.ID.GRANITE, blocks.GRANITE_BRICKS, 1],
        ['Глубинный сланец → кирпичи', api.ID.DEEPSLATE, blocks.DEEPSLATE_BRICKS, 1],
        ['Глубинные кирпичи → резной сланец', blocks.DEEPSLATE_BRICKS, blocks.CHISELED_DEEPSLATE, 1],
        ['Базальт → полированный базальт', api.ID.BASALT, blocks.POLISHED_BASALT, 1],
        ['Эндер-камень → плитка Края', api.ID.END_STONE || blocks.END_STONE, blocks.END_STONE_TILES, 1],
        ['Пурпур → ступени', blocks.PURPUR_BLOCK_V8, blocks.PURPUR_STAIRS_BLOCK, 1],
        ['Пурпур → плиты', blocks.PURPUR_BLOCK_V8, blocks.PURPUR_SLAB_BLOCK, 2]
      ].filter(r => Number.isInteger(r[1]) && Number.isInteger(r[2]) && api.defs[r[1]] && api.defs[r[2]]);
      recipes.forEach(r => sec.appendChild(makeButton(r[0] + ' · 1 шт.', () => {
        if (!has(r[1], 1)) return api.showMsg('Не хватает исходного блока');
        if (!canReceive(r[2], r[3])) return api.showMsg('Нет места в инвентаре для результата');
        consume(r[1], 1); give(r[2], r[3]); setInvDirty(); api.saveGame(); api.showMsg('Материал обработан');
      })));
      if (!recipes.length) { const p = document.createElement('p'); p.textContent = 'В этом мире нет доступных рецептов камнереза.'; sec.appendChild(p); }
    }
    function renderSmithing(body) {
      const sec = panelSection(body, 'Кузнечное улучшение', 'Улучшай алмазное снаряжение незеритом и метеоритными осколками.');
      const map = [[api.IT.PICK + 3, api.IT.NPICK], [api.IT.AXE + 3, api.IT.NAXE], [api.IT.SHOVEL + 3, api.IT.NSHOVEL], [api.IT.SWORD + 3, api.IT.NSWORD]];
      map.forEach(([from, to]) => sec.appendChild(makeButton(itemName(from) + ' → ' + itemName(to), () => {
        const slot=inv().findIndex(s=>s&&s.id===from&&s.n===1),old=slot>=0?inv()[slot]:null;
        if (!old || !has(api.IT.NETHERITE_INGOT, 1)) return api.showMsg('Нужны алмазный предмет и незеритовый слиток');
        const oldMeta=api.items[from]||{},newMeta=api.items[to]||{};
        if (!newMeta || !Number.isFinite(Number(newMeta.dur)) || Number(newMeta.dur)<=0) return api.showMsg('Для этого улучшения нет зарегистрированного результата');
        const wearRatio=oldMeta.dur>0?Math.max(0,Math.min(1,(Number(old.d)||0)/oldMeta.dur)):0,ench=Object.assign({},old.ench||{});
        consume(from, 1); consume(api.IT.NETHERITE_INGOT, 1);
        // The consumed diamond tool's slot is now free: place the upgraded instance there.
        inv()[slot]={id:to,n:1,d:Math.round(newMeta.dur*wearRatio),ench};
        setInvDirty(); api.saveGame(); api.showMsg('Снаряжение улучшено; зачарования и относительная прочность сохранены');
      }, 'go')));
      sec.appendChild(makeButton('Создать ключ древнего хранилища', () => {
        if (!has(IDs.meteor, 2) || !has(IDs.lapis, 4) || !has(api.IT.ENDER_PEARL, 1)) return api.showMsg('Нужно 2 метеоритных осколка, 4 лазуритовой пыли и жемчуг Эндера');
        if (!canReceive(IDs.key, 1)) return api.showMsg('Нет места для ключа');
        consume(IDs.meteor, 2); consume(IDs.lapis, 4); consume(api.IT.ENDER_PEARL, 1); give(IDs.key, 1); setInvDirty(); api.saveGame(); api.showMsg('Ключ создан');
      }));
    }
    function renderFletching(body) {
      const sec = panelSection(body, 'Стрелы и снаряжение', 'Переработка пера, кремня и палок в боеприпасы.');
      sec.appendChild(makeButton('Сделать 8 стрел', () => {
        if (!has(api.IT.FLINT, 1) || !has(api.IT.STICK, 1) || !has(api.IT.FEATHER, 1)) return api.showMsg('Нужны кремень, палка и перо');
        if (!canReceive(api.IT.ARROW, 8)) return api.showMsg('Нет места для стрел');
        consume(api.IT.FLINT, 1); consume(api.IT.STICK, 1); consume(api.IT.FEATHER, 1); give(api.IT.ARROW, 8); setInvDirty(); api.saveGame(); api.showMsg('Получено 8 стрел');
      }, 'go'));
    }
    function renderLoom(body) {
      const sec = panelSection(body, 'Ткацкий станок', 'Создавай цветные знамёна из шерсти и красителей.');
      const bannerIds = content.families && content.families.banner || [];
      bannerIds.slice(0, 16).forEach((id, i) => sec.appendChild(makeButton(itemName(id), () => {
        const dye = content.dyes && content.dyes[i]; if (!has(api.ID.WOOLW, 1) || !has(dye, 1)) return api.showMsg('Нужны белая шерсть и соответствующий краситель');
        if (!canReceive(id, 1)) return api.showMsg('Нет места для знамени');
        consume(api.ID.WOOLW, 1); consume(dye, 1); give(id, 1); setInvDirty(); api.saveGame(); api.showMsg('Знамя создано');
      })));
    }
    function renderRefinery(body, kind) {
      const sec = panelSection(body, kind === 'blast' ? 'Быстрая плавка' : 'Копчение еды', 'Рецепты станции проверяют доступность материалов и не подменяют обычную печь.');
      const recipes = kind === 'blast' ? [
        { inputs: [[api.ID.IRON,1]], out: api.IT.IRON, count: 1, label: 'Железная руда → железный слиток' },
        { inputs: [[api.ID.GOLD,1]], out: api.IT.GOLD, count: 1, label: 'Золотая руда → золотой слиток' },
        { inputs: [[api.ID.COPPER,1]], out: api.IT.COPPER, count: 1, label: 'Медная руда → медный слиток' },
        { inputs: [[api.IT.GOLD_NUGGET,9]], out: api.IT.GOLD, count: 1, label: 'Переплавить 9 золотых самородков' }
      ] : [
        { inputs: [[api.IT.BEEF,1]], out: api.IT.STEAK, count: 1, label: 'Приготовить говядину' },
        { inputs: [[api.IT.PORK,1]], out: api.IT.PORK_C, count: 1, label: 'Приготовить свинину' },
        { inputs: [[api.IT.RAW_FISH,1]], out: api.IT.COOKED_FISH, count: 1, label: 'Приготовить рыбу' },
        { inputs: [[api.IT.CHICKEN,1]], out: api.IT.CHICKEN_C, count: 1, label: 'Приготовить курицу' },
        { inputs: [[api.IT.MUTTON,1]], out: api.IT.MUTTON_C, count: 1, label: 'Приготовить баранину' }
      ];
      recipes.forEach(r => sec.appendChild(makeButton(r.label, () => {
        if (!Number.isInteger(r.out) || r.inputs.some(([id,n]) => !Number.isInteger(id) || !has(id,n))) return api.showMsg('Не хватает подходящего сырья');
        if (!canReceive(r.out,r.count)) return api.showMsg('Нет места для результата');
        r.inputs.forEach(([id,n]) => consume(id,n)); give(r.out,r.count); setInvDirty(); api.saveGame(); api.showMsg('Обработка завершена: ' + itemName(r.out));
      })));
    }
    function renderCartography(body) {
      const create = panelSection(body, 'Создание карты', 'Бумагу делай из сахара, компас — из железа и лазуритовой пыли. Карта создаётся из 8 листов бумаги и компаса.');
      create.appendChild(makeButton('Создать карту исследователя', () => {
        if (!has(IDs.paper, 8) || !has(IDs.compass, 1)) return api.showMsg('Нужно 8 листов бумаги и компас');
        if (!canReceive(api.IT.EXPLORER_MAP, 1)) return api.showMsg('Нет места для карты');
        consume(IDs.paper, 8); consume(IDs.compass, 1); give(api.IT.EXPLORER_MAP, 1);
        setInvDirty(); api.saveGame(); api.showMsg('Карта исследователя создана'); renderPanel();
      }, 'go'));

      const survey = panelSection(body, 'Съёмка местности', 'Расходует одну карту и 2 изумруда, открывая область 35×35 клеток вокруг текущего положения в этом измерении.');
      survey.appendChild(makeButton('Снять карту окрестностей', () => {
        if (!has(api.IT.EXPLORER_MAP, 1) || !has(api.IT.EMERALD, 2)) return api.showMsg('Нужны карта исследователя и 2 изумруда');
        consume(api.IT.EXPLORER_MAP, 1); consume(api.IT.EMERALD, 2);
        const p = player(), gx = Math.floor(p.x / 4), gz = Math.floor(p.z / 4), dim = dimension();
        for (let dz=-17; dz<=17; dz++) for (let dx=-17; dx<=17; dx++) state.mapExplored[dim + ':' + (gx+dx) + ',' + (gz+dz)] = 1;
        setInvDirty(); api.saveGame(); api.showMsg('Область нанесена на карту'); renderPanel();
      }, 'go'));

      const markerSec = panelSection(body, 'Метки на карте', 'Ставь до 20 персональных меток. Они сохраняются в мире и видны на карте соответствующего измерения.');
      const input = document.createElement('input'); input.type='text'; input.className='v9Select'; input.placeholder='Название метки'; input.maxLength=24; input.value=''; markerSec.appendChild(input);
      markerSec.appendChild(makeButton('Отметить текущие координаты', () => {
        if (state.waypoints.length >= 20) return api.showMsg('Достигнут лимит: 20 меток');
        const p=player(), name=String(input.value||'').trim().slice(0,24) || ('Метка ' + (state.waypoints.length+1));
        state.waypoints.push({name,dim:dimension(),x:Math.round(p.x),z:Math.round(p.z)});
        api.saveGame(); api.showMsg('Метка добавлена: ' + name); renderPanel();
      }));
      state.waypoints.forEach((wp,i)=>{
        const row=document.createElement('p');row.className='v9Line';row.textContent=wp.name+' · '+wp.dim+' · '+wp.x+', '+wp.z;markerSec.appendChild(row);
        markerSec.appendChild(makeButton('Удалить метку «'+wp.name+'»',()=>{state.waypoints.splice(i,1);api.saveGame();renderPanel();}));
      });
    }
    function renderResearch(body) {
      const sec = panelSection(body, 'Исследования древних знаний', 'Каждое исследование покупается один раз, расходует материалы и уровни опыта, а его бонус сохраняется в мире.');
      const studies = [
        {key:'alchemist',name:'Алхимик',desc:'+25% к длительности зелий.',cost:[[api.IT.GHAST_TEAR,3]],xp:3},
        {key:'cartographer',name:'Картограф',desc:'Автоматически открывает большую область карты при исследовании.',cost:[[api.IT.EMERALD,4]],xp:3},
        {key:'hunter',name:'Охотник',desc:'+35% к количеству трофеев с существ.',cost:[[IDs.relic,3]],xp:5},
        {key:'diplomat',name:'Дипломат',desc:'Репутация поселений растёт втрое быстрее.',cost:[[api.IT.EMERALD,6]],xp:4}
      ];
      studies.forEach(st=>{
        const owned=!!state.research[st.key], note=document.createElement('p');note.className='v9Line';
        note.textContent=(owned?'◆ ':'◇ ')+st.name+' — '+st.desc+' Стоимость: '+st.cost.map(([id,n])=>n+' × '+itemName(id)).join(', ')+' и '+st.xp+' ур. опыта.';sec.appendChild(note);
        if(!owned)sec.appendChild(makeButton('Начать исследование: '+st.name,()=>{
          if(st.cost.some(([id,n])=>!has(id,n)))return api.showMsg('Не хватает материалов для исследования: '+st.name);
          if(player().level<st.xp)return api.showMsg('Нужно уровней опыта: '+st.xp);
          st.cost.forEach(([id,n])=>consume(id,n));player().level-=st.xp;state.research[st.key]=true;
          setInvDirty();api.setStatsDirty();api.saveGame();api.showMsg('Исследование завершено: '+st.name);renderPanel();
        },'go'));
      });
      renderLore(body);
    }
    function renderLore(body) {
      const sec = panelSection(body, 'Летопись Кубомира', 'Записи открываются по мере исследования мира.');
      const entries = [
        ['Обычный мир', 'Старые дороги и древние шахты указывают на то, что мир уже пережил несколько эпох.'],
        ['Нижний мир', 'Крепости построены вокруг потоков лавы. Их хранители стерегут порошок душ и забытые клятвы.'],
        ['Край', 'Кристаллы на обсидиановых колоннах питают дракона. Пока они целы, победить его намного сложнее.'],
        ['Эфир', 'Острова держатся на эфирных потоках. Их кристаллы реагируют на присутствие Королевы.'],
        ['Реликвии', 'Фрагменты реликвий — части механизма, который связывает четыре измерения.']
      ];
      const gates=[true,!!state.discovered.dimension_nether,!!state.discovered.dimension_end,!!state.discovered.dimension_aether,state.relics>0||api.countItem(IDs.relic)>0];
      entries.forEach(([name, desc],i) => { const h = document.createElement('h4'); h.textContent = gates[i] ? name : '??? · Неизвестная глава'; const p = document.createElement('p'); p.className = 'v9Line'; p.textContent = gates[i] ? desc : 'Исследуй новые измерения и находи древние реликвии, чтобы раскрыть эту запись.'; sec.append(h, p); });
    }
    function renderMap(body) {
      const sec = panelSection(body, 'Окрестности', 'Неисследованные клетки скрыты туманом. Значок ◆ отмечает древнее подземелье.');
      const canvas = document.createElement('canvas'); canvas.width = 420; canvas.height = 420; canvas.className = 'v9Map'; sec.appendChild(canvas);
      const ctx = canvas.getContext('2d'), w = world(), p = player(); if (!ctx || !w || !p) return;
      const size = 35, scale = 4, cell = canvas.width / size, baseX = Math.floor(p.x), baseZ = Math.floor(p.z);
      const palette = ['#477b48','#4c82a0','#c6ae6c','#6d8e62','#b4b9bc','#8a6252','#5a766f','#d3c58e','#6a59a1','#9a79a8'];
      for (let z = 0; z < size; z++) for (let x = 0; x < size; x++) {
        const wx = baseX + (x - size / 2) * scale, wz = baseZ + (z - size / 2) * scale;
        const mapKey=dimension()+':'+Math.floor(wx/4)+','+Math.floor(wz/4);
        if(!state.mapExplored[mapKey]){ctx.fillStyle='#111720';ctx.fillRect(x*cell,z*cell,cell+1,cell+1);continue;}
        let col; try { col = w.column(wx, wz); } catch (e) { col = null; }
        const b = col ? col.biome : 0, color = dimension() === 'nether' ? (b === 17 ? '#51484a' : '#9a5541') : dimension() === 'end' ? (col && col.island ? '#aaa785' : '#171321') : dimension() === 'aether' ? (col && col.island ? '#b9c9d7' : '#8ba9c7') : palette[Math.abs(b || 0) % palette.length];
        ctx.fillStyle = color; ctx.fillRect(x * cell, z * cell, cell + 1, cell + 1);
      }
      dungeonsInDimension(dimension()).forEach(({data:site})=>{if(!site.site)return;const mx=canvas.width/2+(site.site.x-p.x)/scale*cell,mz=canvas.height/2+(site.site.z-p.z)/scale*cell;if(mx<0||mz<0||mx>canvas.width||mz>canvas.height)return;ctx.fillStyle=site.cleared?'#78df9c':site.locked?'#f4d36a':'#ef9b70';ctx.font='bold 18px sans-serif';ctx.fillText('◆',mx-7,mz+6);});
      (state.waypoints||[]).filter(wp=>wp.dim===dimension()).forEach(wp=>{const mx=canvas.width/2+(wp.x-p.x)/scale*cell,mz=canvas.height/2+(wp.z-p.z)/scale*cell;if(mx<0||mz<0||mx>canvas.width||mz>canvas.height)return;ctx.fillStyle='#ffdf65';ctx.beginPath();ctx.arc(mx,mz,4,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#322b18';ctx.lineWidth=1;ctx.stroke();ctx.font='11px sans-serif';ctx.fillText(String(wp.name||'Метка').slice(0,12),mx+6,mz-5);});
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(canvas.width / 2, canvas.height / 2, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#19212b'; ctx.font = '12px monospace'; ctx.fillText(dimension().toUpperCase() + ' · ' + baseX + ', ' + baseZ, 10, 18);
      const hint = document.createElement('p'); hint.className = 'v9Note'; hint.textContent = 'Туман скрывает неисследованные места. Масштаб: 1 клетка = ' + scale + ' блока.'; sec.appendChild(hint);
    }
    function renderBestiary(body) {
      const sec = panelSection(body, 'Встреченные существа', 'Запись открывается при первой встрече. Убийства сохраняются в журнале мира.');
      const list = Object.keys(api.MOBS).map(k => ({ key: k, def: api.MOBS[k] })).filter(m => !m.def.boss || m.key === 'end_dragon' || m.key === 'aether_queen');
      list.forEach(m => {
        const known = !!state.discovered[m.key], row = document.createElement('div'); row.className = 'v9MobRow';
        const h = document.createElement('strong'); h.textContent = known ? m.def.name : '??? — неизвестное существо';
        const p = document.createElement('p'); p.className = 'v9Note'; p.textContent = known ? ('Здоровье: ' + m.def.hp + ' · Убийств: ' + (state.kills[m.key] || 0) + ' · ' + (m.def.hostile ? 'Враждебное' : m.def.neutral ? 'Нейтральное' : 'Мирное')) : 'Найди это существо в одном из измерений.';
        row.append(h, p); sec.appendChild(row);
      });
    }
    function renderAtlas(body) {
      const active = new Set(Object.keys(state.discoveredBiomes || {})), groups = [
        ['Обычный мир', (content.activeBiomes || content.biomes || []).filter((name)=>!(name||'').includes('Эфир')&&!(name||'').includes('Край')).slice(0, 40)], ['Нижний мир', ['Багровые чащи','Искажённые рощи','Костяные поля душ','Базальтовые шпили','Магмовые поля','Пепельные пустоши','Кварцевые пещеры']],
        ['Край', ['Центральный остров Края','Внешние острова Края','Пустота Края']], ['Эфир', ['Золотые поля Эфира','Серебряные рощи','Кристальные пещеры Эфира','Парящие острова Эфира','Облачное море','Край облаков']]
      ];
      groups.forEach(([name, items]) => { const sec = panelSection(body, name, '◆ — посещённый регион · ◇ — ещё не исследован.'); items.forEach(b => { const p = document.createElement('p'); p.className = 'v9Line'; p.textContent = (active.has(b) ? '◆ ' : '◇ ') + b; sec.appendChild(p); }); });
      const currentDim=dimension(), current=DUNGEON_ARCHETYPES.filter(a=>a.dimension===currentDim), live=dungeonsInDimension(currentDim);
      const dungeonSec=panelSection(body,'Древние комплексы','В каждом измерении можно найти три самостоятельных комплекса; отмеченные ◆ уже обнаружены.');
      current.forEach(a=>{const found=live.some(x=>x.data.archetype===a.key);const row=document.createElement('p');row.className='v9Line';row.textContent=(found?'◆ ':'◇ ')+a.name+' — '+a.summary;dungeonSec.appendChild(row);});
      const dim = document.createElement('p'); dim.className = 'v9Note'; dim.textContent = 'Четыре измерения: Обычный мир, Нижний мир, Край и Эфир. Всего в мире размещаются 12 самостоятельных комплексов — по три на измерение; каждый имеет собственную архитектуру, маршрут, опасности и набор хранителей.'; body.appendChild(dim);
    }
    function renderCollections(body) {
      const s = panelSection(body, 'Исследование', 'Трофеи, открытия и долгосрочные цели.');
      const mobCount = Object.keys(state.discovered).filter(k => !k.startsWith('dimension_')).length, killCount = Object.values(state.kills).reduce((a, n) => a + (n || 0), 0);
      const dungeonCount = Object.values(state.dungeons).filter(d => d && d.cleared).length;
      [['Открыто существ', mobCount], ['Побеждено существ', killCount], ['Очищено подземелий', dungeonCount], ['Добыто фрагментов реликвии', state.relics], ['Фрагменты в инвентаре', api.countItem(IDs.relic)], ['Репутация поселений', state.villageReputation + '/100']].forEach(([n, v]) => { const p = document.createElement('p'); p.className = 'v9Line'; p.textContent = n + ': ' + v; s.appendChild(p); });
      const q = panelSection(body, 'Реликвии и артефакты', 'Собирай осколки с редких существ, метеоритов и древних хранителей.');
      q.appendChild(makeButton('Проверить прогресс задания', () => { api.closeAddonPanel(); api.openJournal(); }));
      dungeonsInDimension(dimension()).filter(x=>x.data.cleared&&x.data.site).forEach(({data:dungeon})=>{
        q.appendChild(makeButton('Повторить: '+(dungeon.name||'древнее подземелье')+' · 2 реликвии',()=>{
          if(api.canSpawnHostiles&&!api.canSpawnHostiles())return api.showMsg('В мирном режиме испытания отключены');
          if(!has(IDs.relic,2))return api.showMsg('Нужно 2 фрагмента древней реликвии');
          consume(IDs.relic,2);dungeon.cleared=false;dungeon.guardsSpawned=true;
          const x=dungeon.site.x,y=dungeon.site.y,z=dungeon.site.z,guards=(dungeon.guardians||['cave_stalker','ice_golem','stone_titan']).filter(t=>t!=='stone_titan'),dungeonId=dungeon.dungeonKey||null;
          guards.forEach((type,i)=>{const mob=api.spawnMob(type,x+(i-1)*3,y,z-3);if(mob&&dungeonId)mob.dungeonKey=dungeonId;});
          const titan=api.spawnMob('stone_titan',x,y,z);if(titan&&dungeonId)titan.dungeonKey=dungeonId;
          setInvDirty();api.saveGame();api.showMsg('Испытание возобновлено: '+(dungeon.name||'древнее подземелье'));closePanel();
        },'go'));
      });
    }
    function nearestVillageRep(){
      const p=player(),vs=api.villagers||[];let best=null,dist=Infinity;
      for(const v of vs){const d=Math.hypot(v.x-p.x,v.z-p.z);if(d<dist&&d<90){dist=d;best=v;}}
      if(!best)return {key:'far',value:0};const key=String(best.key||'unknown').split(':')[0];
      return {key,value:Math.max(0,Math.min(100,state.villageReputationById[key]||0))};
    }
    function renderMerchant(body) {
      const s = panelSection(body, 'Обмен каравана', 'Караван появляется случайно. Предложения доступны только во время события.');
      const localRep=nearestVillageRep(),rep=localRep.value;
      const discount = rep >= 60 ? .25 : rep >= 25 ? .1 : 0;
      const trades = [[api.IT.EMERALD, 3, IDs.meteor, 2, 'изумруда → 2 метеоритных осколка'], [api.IT.GOLD, 5, IDs.key, 1, 'золота → ключ хранилища'], [crystalId, 2, api.IT.GAPPLE, 1, 'кристалла Эфира → золотое яблоко']];
      const note = document.createElement('p'); note.className='v9Note'; note.textContent='Репутация ближайшего поселения: '+rep+'/100 · скидка каравана: '+Math.round(discount*100)+'%'; s.appendChild(note);
      trades.forEach(([from, base, to, out, suffix]) => {
        const cost = Math.max(1,Math.ceil(base*(1-discount))), label = cost+' '+suffix;
        s.appendChild(makeButton(label, () => {
          if (!state.currentMerchant) return api.showMsg('Караван уже ушёл');
          if (!has(from, cost)) return api.showMsg('Не хватает: ' + itemName(from));
          if (!canReceive(to,out)) return api.showMsg('Нет места для товара');
          consume(from, cost); give(to, out); setInvDirty(); api.saveGame(); api.showMsg('Обмен завершён');
        }, 'go'));
      });
    }

    function useStationBlock(blockId) {
      const b = content.blockIds || {};
      const table = {
        [b.ENCHANTING_TABLE_BLOCK]: 'enchanting', [b.ANVIL_BLOCK]: 'anvil', [b.BREWING_STAND_BLOCK]: 'brewing',
        [b.STONECUTTER_BLOCK]: 'stonecutter', [b.SMITHING_TABLE_BLOCK]: 'smithing', [b.GRINDSTONE_BLOCK]: 'grindstone',
        [b.CARTOGRAPHY_TABLE_BLOCK]: 'cartography', [b.FLETCHING_TABLE_BLOCK]: 'fletching', [b.LOOM_BLOCK]: 'loom',
        [b.LECTERN_BLOCK]: 'lectern', [b.FURNACE_BLAST]: 'blast', [b.SMOKER_BLOCK]: 'smoker'
      };
      const kind = table[blockId]; if (!kind) return false;
      return openPanel('station', kind);
    }

    function applyPotion(it) {
      if (!it || !it.potion) return false;
      const p = player(), fx = it.effect || '';
      if (it.heal) {
        const vitality = defensiveStacks().reduce((n, a) => n + (a && a.ench && a.ench.vitality || 0), 0);
        p.hp = Math.min(20, p.hp + Math.round(it.heal * (1 + vitality * .04))); api.setStatsDirty();
      }
      const duration = Math.max(1, it.durSec || 30) * (it.effectPower === 2 ? .72 : 1) * (state.research.alchemist ? 1.25 : 1);
      if (fx === 'heal' || fx === 'xp') { if (fx === 'xp') api.addXP(18); }
      else if (fx) p.effects[fx] = Math.max(p.effects[fx] || 0, duration);
      if (fx === 'fire') p.effects.burning = 0;
      if (fx === 'speed' || fx === 'str' || fx === 'jump') p.effects[fx + 'Power'] = Math.max(p.effects[fx + 'Power'] || 1, it.effectPower || 1);
      if (fx === 'poison') p.effects.poisonPower = Math.max(p.effects.poisonPower || 1, it.effectPower || 1);
      if (fx === 'clarity') p.effects.night = Math.max(p.effects.night || 0, duration * .55);
      if (fx === 'ethereal') { p.effects.night = Math.max(p.effects.night || 0, duration); p.effects.water = Math.max(p.effects.water || 0, duration); }
      if (fx === 'crystal') p.effects.resistance = Math.max(p.effects.resistance || 0, duration * .7);
      if (fx === 'portal') { p.effects.speed = Math.max(p.effects.speed || 0, duration * .6); p.effects.jump = Math.max(p.effects.jump || 0, duration * .5); }
      if (fx === 'ash') { p.effects.fire = Math.max(p.effects.fire || 0, duration); p.effects.speed = Math.max(p.effects.speed || 0, duration * .35); }
      api.showMsg('Эффект: ' + it.name + (fx === 'heal' || fx === 'xp' ? ' · мгновенно' : ' · ' + (duration | 0) + 'с')); api.unlockAchievement('potion');
      return true;
    }
    function useItem(id, target) {
      const boats = content.boats || [];
      if (boats.includes(id)) {
        const p = player();
        if (!api.inWater(p.x,p.y,p.z)) { api.showMsg('Лодку можно поставить только на воду'); return true; }
        if (state.boat) { api.showMsg('Ты уже в лодке'); return true; }
        const consumeBoat = !api.isSurvival || api.isSurvival();
        state.boat = { id, health: 80, consumed: consumeBoat };
        if (consumeBoat) api.consumeHeld(1);
        api.showMsg('Лодка спущена на воду'); return true;
      }
      if (id === api.IT.EXPLORER_MAP || id === api.IT.MAP) { openPanel('map'); return true; }
      if (id === IDs.key) {
        const near=dungeonsInDimension(dimension()).map(x=>x.data).filter(d=>d.site).sort((a,b)=>Math.hypot(player().x-a.site.x,player().z-a.site.z)-Math.hypot(player().x-b.site.x,player().z-b.site.z))[0];
        const d=near;
        if (!d || Math.hypot(player().x-d.site.x,player().z-d.site.z)>22) { api.showMsg('Ключ теплеет в направлении ближайшего древнего хранилища'); return true; }
        if (d.cleared) { api.showMsg('Это подземелье уже очищено'); return true; }
        if (!d.locked) { api.showMsg('Печать уже открыта'); return true; }
        if (!has(IDs.key, 1)) { api.showMsg('Нужен ключ древнего хранилища'); return true; }
        consume(IDs.key, 1);
        const w=world(),x=d.site.x,y=d.site.y,z=Number.isFinite(d.gateZ)?d.gateZ:d.site.z+9;
        for(let dy=0;dy<3;dy++)for(let dx=-1;dx<=1;dx++)w.setBlock(x+dx,y+dy,z,api.ID.AIR);
        d.locked=false;d.guardsSpawned=false;d.announced=true;
        setInvDirty();api.saveGame();api.showMsg('Печать открыта: '+(d.name||'древнее подземелье')+'.');return true;
      }
      if (id === IDs.elytra) { api.showMsg('Надень элитры в слот нагрудника'); return true; }
      return false;
    }
    function isGliding(up) {
      const chest = api.armor[1], meta = chest && api.items[chest.id];
      return !!(meta && meta.elytra && !player().ground && !api.inWater(player().x,player().y,player().z) && (up || state.gliding));
    }
    function updateGlide(dt, up) {
      const p = player(), active = isGliding(up);
      if (active) {
        state.gliding = true;
        state.glideWearTimer = (state.glideWearTimer || 0) + dt;
        if (state.glideWearTimer >= 4) {
          state.glideWearTimer = 0;
          const chest = api.armor && api.armor[1], meta = chest && api.items[chest.id];
          const unbreaking = chest && chest.ench && chest.ench.unbreaking || 0;
          if (chest && meta && meta.elytra && Math.random() < 1 / (unbreaking + 1)) {
            chest.d = (chest.d || 0) + 1;
            if (meta.dur && chest.d >= meta.dur) { api.armor[1] = null; state.gliding = false; api.showMsg('Элитры сломались'); }
            setInvDirty();
          }
        }
        const cp = Math.cos(p.pitch), dx = -Math.sin(p.yaw)*cp, dz = -Math.cos(p.yaw)*cp;
        const boost = up ? 7.5 : 4.0;
        p.vx += dx * boost * dt; p.vz += dz * boost * dt;
        p.vy = Math.max(-2.8, Math.min(3.2, p.vy + (p.pitch < 0 ? .7 : -.15) * dt));
        const speed = Math.hypot(p.vx,p.vz), cap = up ? 18 : 13;
        if (speed > cap) { p.vx *= cap/speed; p.vz *= cap/speed; }
      } else state.gliding = false;
      return active;
    }
    function isInBoat() { return !!state.boat; }
    function updateBoat(dt) {
      if (!state.boat) return;
      const p = player();
      if (!api.inWater(p.x,p.y,p.z) && !api.inWater(p.x,p.y+.25,p.z)) {
        const boat=state.boat; state.boat = null;
        if (state.boatMesh && api.scene) { api.scene.remove(state.boatMesh); state.boatMesh.traverse(o=>{ if(o.geometry)o.geometry.dispose(); if(o.material)o.material.dispose(); }); state.boatMesh=null; }
        // A creative-mode boat was never consumed, so returning it would duplicate the item.
        // Older saves have no `consumed` flag and are treated as survival boats.
        if (boat && boat.consumed !== false) give(boat.id,1);
        api.showMsg('Ты вышел из лодки — лодка возвращена'); return;
      }
      p.vy = Math.max(-.4, Math.min(.4, p.vy));
      if (!state.boatMesh && api.THREE && api.scene) {
        const T = api.THREE, group = new T.Group(), mat = new T.MeshLambertMaterial({ color: 0x8b5a2b });
        const hull = new T.Mesh(new T.BoxGeometry(1.3,.22,1.8),mat); hull.position.y=-.24; group.add(hull);
        for (const x of [-.56,.56]) { const side = new T.Mesh(new T.BoxGeometry(.12,.34,1.8),mat); side.position.set(x,-.08,0); group.add(side); }
        state.boatMesh = group; api.scene.add(group);
      }
      if (state.boatMesh) { state.boatMesh.position.set(p.x,p.y-.42,p.z); state.boatMesh.rotation.y = p.yaw; }
    }
    function updateEffects(dt) {
      const p = player(), keys = Object.keys(p.effects || {});
      keys.forEach(k => { if (!k.endsWith('Power') && p.effects[k] > 0) p.effects[k] = Math.max(0, p.effects[k] - dt); });
      ['speedPower','strPower','jumpPower','poisonPower'].forEach(k=>{ if((p.effects[k.replace('Power','')]||0)<=0) p.effects[k]=1; });
      if (p.effects.poison > 0 && api.isSurvival()) {
        state.poisonTimer = (state.poisonTimer || 0) - dt;
        if (state.poisonTimer <= 0) { const power = p.effects.poisonPower || 1; state.poisonTimer = power > 1 ? 1.65 : 2.7; api.hurtPlayer(power > 1 ? 2 : 1, undefined, undefined, 'Отравление'); }
      } else state.poisonTimer = 0;
      if (p.effects.regen > 0 && api.isSurvival()) {
        state.regenTimer = (state.regenTimer || 0) - dt;
        if (state.regenTimer <= 0) {
          state.regenTimer = 2.8;
          const vitality = defensiveStacks().reduce((n, a) => n + (a && a.ench && a.ench.vitality || 0), 0);
          p.hp = Math.min(20,p.hp+1+Math.floor(vitality/2)); api.setStatsDirty();
        }
      } else state.regenTimer = 0;
      if (p.effects.burning > 0 && api.isSurvival()) {
        state.burnTimer = (state.burnTimer || 0) - dt;
        if (state.burnTimer <= 0) { state.burnTimer = 1; api.hurtPlayer(p.effects.fire > 0 ? 1 : 2, undefined, undefined, 'Горение'); }
      } else state.burnTimer = 0;
      if (p.effects.invis > 0) { state.invisPulse = (state.invisPulse || 0) + dt; }
    }
    const eventSystem = createAdventureEvents({ api, state, dimension, player, world, IDs });
    const { randomAround, clearCaravanVisual, spawnCaravanVisual, spawnEventMob, startEvent, updateEvents } = eventSystem;
    const explorationSystem = createAdventureExploration({ api, state, dimension, player, world, randomAround, noteDimensionVisit, IDs });
    const { tameTarget, caveSpawnSpot, spawnSpecialMob, spawnWildlife, updateDiscovery } = explorationSystem;

    function update(dt) {
      if (!api.isGameActive()) return;
      updateEffects(dt); updateBoat(dt); ensureDungeon(dt); updateEvents(dt); spawnSpecialMob(dt); spawnWildlife(dt);
      updateDiscovery(dt);

    }

    // Compact in-game menu entry points.
    function addMenuButton(parent, text, mode) {
      if (!parent || parent.querySelector('[data-v9-action="'+mode+'"]')) return;
      const b = document.createElement('button'); b.type='button'; b.className='btn sm'; b.dataset.v9Action=mode; b.textContent=text; b.addEventListener('click', () => openPanel(mode)); parent.appendChild(b);
    }
    function attachMenus() {
      addMenuButton(document.querySelector('#pause .box'), 'Атлас приключений', 'atlas');
      addMenuButton(document.querySelector('#pause .box'), 'Карта мира', 'map');
      addMenuButton(document.querySelector('#pause .box'), 'Бестиарий', 'bestiary');
      const head = document.querySelector('#inv .hd .row'); addMenuButton(head, 'Атлас', 'atlas');
    }
    document.addEventListener('keydown', e => {
      if (e.repeat) return;
      if (e.key === 'Escape' && state.panel && state.panel.classList.contains('on')) { e.preventDefault(); closePanel(); return; }
      if (state.panel && state.panel.classList.contains('on')) return;
      if ((e.code === 'KeyM' || e.key.toLowerCase() === 'ь') && api.isGameActive()) { e.preventDefault(); openPanel('map'); }
      if ((e.code === 'KeyB' || e.key.toLowerCase() === 'и') && api.isGameActive()) { e.preventDefault(); openPanel('bestiary'); }
      if ((e.code === 'KeyN' || e.key.toLowerCase() === 'т') && state.currentMerchant && api.isGameActive()) { e.preventDefault(); openPanel('merchant'); }
      if ((e.code === 'KeyJ' || e.key.toLowerCase() === 'о') && state.panel && state.panel.classList.contains('on')) closePanel();
    });
    attachMenus();

    // Compact in-game menu entry points.
    const persistence = createAdventurePersistence({ api, state, version: VERSION, content, world, clearCaravanVisual, spawnCaravanVisual });
    const { snapshot, load } = persistence;

    const publicApi = {
      version: VERSION, ids: IDs, enchantments: ENCHANTS, potionEffects: POTIONS, dungeonArchetypes:DUNGEON_ARCHETYPES.map(a=>({key:a.key,name:a.name,dimension:a.dimension,summary:a.summary})), debugBuildDungeon:buildDungeon, debugChooseDungeonSite:chooseDungeonSite,
      openPanel, closePanel, openStation: useStationBlock, applyPotion, potionIngredient, canEnchant, updateEffects,
      modifyAttackDamage, modifyBreakTime, durabilityChance, modifyIncomingDamage, modifyBlockDrops,
      getKnockbackMultiplier, applySweeping, canConsumeArrow, getArrowCount, getArrowDamage, isFlamingArrow, modifyMoveSpeed,
      modifyDetectionRange(range) { return player().effects.invis > 0 ? range * .5 : range; },
      onXpGained(amount) {
        if (!(amount > 0)) return;
        const held = api.getHeldStack && api.getHeldStack();
        let target = held && held.ench && held.ench.mending && held.d > 0 ? held : null;
        if (!target) target = defensiveStacks().filter(a => a && a.ench && a.ench.mending && a.d > 0).sort((a,b) => b.d-a.d)[0] || null;
        if (target) { target.d = Math.max(0, target.d - Math.max(1, Math.floor(amount / 2))); setInvDirty(); }
      },
      getLootMultiplier() { const held = api.getHeldStack && api.getHeldStack(); return 1 + Math.min(2, (held && held.ench && held.ench.looting || 0) * .35 + (state.research.hunter ? .35 : 0)); },
      onMobSpawn(m) { if (m && m.type) state.discovered[m.type] = true; },
      onMobKilled, update, updateBoat, useItem, tameTarget, isInBoat, isGliding, updateGlide,
      boatControl(dt, wx, wz) {
        if (!state.boat) return false;
        const p=player(), target=7.2;
        p.vx += (wx*target-p.vx)*Math.min(1,dt*4.5); p.vz += (wz*target-p.vz)*Math.min(1,dt*4.5);
        p.vy = Math.max(-.25,Math.min(.25,p.vy));
        return true;
      },
      noteDimensionVisit, snapshot, load, getState: () => state,
      getEffectSummary() {
        const p=player(), names={speed:'Скорость',str:'Сила',night:'Ночное зрение',fire:'Огнестойкость',water:'Подводное дыхание',jump:'Прыгучесть',slow:'Замедление',weakness:'Слабость',poison:'Отравление',invis:'Невидимость',turtle:'Черепашья мощь',slowfall:'Медленное падение',haste:'Спешка',resistance:'Сопротивление',ethereal:'Эфирное зрение',crystal:'Кристальная защита',ash:'Пепельный шаг',portal:'Сила портала',clarity:'Ясность',regen:'Регенерация',burning:'Горение'};
        return Object.keys(p.effects||{}).filter(k=>p.effects[k]>0&&names[k]).map(k=>names[k]+': '+Math.ceil(p.effects[k])+'с');
      }
    };
    global.KubomirV9 = publicApi;
    return publicApi;
  }

global.KubomirV9 = global.KubomirV9 || {};
global.KubomirV9.version = VERSION;
global.KubomirV9.install = installAdventure;
