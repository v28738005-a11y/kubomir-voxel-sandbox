const global = window;

export function appendBookSection(list, title, lines) {
    const h = document.createElement('div'); h.className = 'sec'; h.textContent = title; list.appendChild(h);
    lines.forEach(text => { const row = document.createElement('div'); row.className = 'rec'; const name = document.createElement('div'); name.className = 'nm'; name.textContent = text; row.appendChild(name); list.appendChild(row); });
  }

export function addCodexUI(content) {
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
