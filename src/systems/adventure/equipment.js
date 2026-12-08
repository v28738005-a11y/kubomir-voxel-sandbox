export const ENCHANTS = [
    { key: 'sharpness', name: 'Острота', group: 'weapon', max: 5, desc: 'Увеличивает урон оружия.' },
    { key: 'sweeping', name: 'Разящий клинок', group: 'weapon', max: 3, desc: 'Усиливает широкий удар по соседним противникам.' },
    { key: 'smite', name: 'Небесная кара', group: 'weapon', max: 5, desc: 'Наносит дополнительный урон нежити.' },
    { key: 'knockback', name: 'Отдача', group: 'weapon', max: 2, desc: 'Усиливает отбрасывание противников.' },
    { key: 'looting', name: 'Добыча', group: 'weapon', max: 3, desc: 'Увеличивает количество трофеев с мобов.' },
    { key: 'piercing', name: 'Пронзание', group: 'bow', max: 4, desc: 'Позволяет стреле поражать нескольких противников подряд.' },
    { key: 'quick_charge', name: 'Быстрая перезарядка', group: 'bow', max: 3, desc: 'Ускоряет натяжение лука.' },
    { key: 'multishot', name: 'Многострельность', group: 'bow', max: 1, desc: 'Выпускает три стрелы веером за один выстрел.' },
    { key: 'infinity', name: 'Бесконечность', group: 'bow', max: 1, desc: 'Не расходует стрелы, но требует хотя бы одну в инвентаре.' },
    { key: 'unbreaking', name: 'Прочность', group: 'any', max: 3, desc: 'Снижает износ предмета.' },
    { key: 'mending', name: 'Починка', group: 'any', max: 1, desc: 'Опыт восстанавливает прочность предмета в руке.' },
    { key: 'curse_vanish', name: 'Проклятие утраты', group: 'any', max: 1, desc: 'Проклятая вещь исчезает после смерти.' },
    { key: 'protection', name: 'Защита', group: 'armor', max: 4, desc: 'Уменьшает получаемый урон.' },
    { key: 'projectile', name: 'Защита от снарядов', group: 'armor', max: 4, desc: 'Снижает урон от стрел и снарядов.' },
    { key: 'blast', name: 'Защита от взрывов', group: 'armor', max: 4, desc: 'Снижает урон от взрывов.' },
    { key: 'fire', name: 'Защита от огня', group: 'armor', max: 4, desc: 'Уменьшает урон от огня и лавы.' },
    { key: 'feather', name: 'Защита от падения', group: 'armor', max: 4, desc: 'Снижает урон при падении.' },
    { key: 'water', name: 'Дыхание под водой', group: 'armor', max: 3, desc: 'Позволяет дольше оставаться под водой.' },
    { key: 'aqua', name: 'Родство с водой', group: 'armor', max: 1, desc: 'Ускоряет добычу под водой.' },
    { key: 'soul_speed', name: 'Скорость души', group: 'armor', max: 3, desc: 'Ускоряет движение по песку и почве душ.' },
    { key: 'swift_sneak', name: 'Лёгкость', group: 'armor', max: 4, desc: 'Снижает штраф скорости при приседании.' },
    { key: 'thorns', name: 'Шипы', group: 'armor', max: 3, desc: 'Отражает часть полученного урона.' },
    { key: 'curse_binding', name: 'Проклятие несъёмности', group: 'armor', max: 1, desc: 'Закрепляет предмет в слоте брони.' },
    { key: 'efficiency', name: 'Эффективность', group: 'tool', max: 5, desc: 'Ускоряет добычу блоков.' },
    { key: 'fortune', name: 'Удача', group: 'tool', max: 3, desc: 'Повышает шанс дополнительной добычи руды.' },
    { key: 'silk_touch', name: 'Шёлковое касание', group: 'tool', max: 1, desc: 'Сохраняет целостные блоки при добыче.' },
    { key: 'flame', name: 'Пламенные стрелы', group: 'bow', max: 1, desc: 'Поджигает цель при попадании стрелы.' },
    { key: 'underwater', name: 'Подводная хватка', group: 'tool', max: 2, desc: 'Сохраняет скорость работы под водой.' },
    { key: 'depth_stride', name: 'Шагомер', group: 'armor', max: 3, desc: 'Ускоряет перемещение в воде.' },
    { key: 'echo', name: 'Эхо', group: 'tool', max: 2, desc: 'Повышает шанс найти редкую добычу в глубинах.' },
    { key: 'vitality', name: 'Живучесть', group: 'armor', max: 3, desc: 'Повышает эффективность восстановления здоровья.' },
    { key: 'crystal', name: 'Кристальный резонанс', group: 'any', max: 2, desc: 'Усиливает артефакты и защиту в измерениях.' }
  ];

export const POTIONS = [
    ['Лечение', 'heal', 0, 0], ['Сильное лечение', 'heal', 0, 0], ['Регенерация', 'regen', 75, 0],
    ['Скорость', 'speed', 60, 0], ['Скорость II', 'speed', 35, 0], ['Сила', 'str', 60, 0],
    ['Сила II', 'str', 35, 0], ['Ночное зрение', 'night', 120, 0], ['Огнестойкость', 'fire', 75, 0],
    ['Подводное дыхание', 'water', 75, 0], ['Прыгучесть', 'jump', 60, 0], ['Прыгучесть II', 'jump', 35, 0],
    ['Замедление', 'slow', 30, 0], ['Слабость', 'weakness', 45, 0], ['Отравление', 'poison', 24, 0],
    ['Отравление II', 'poison', 14, 0], ['Невидимость', 'invis', 55, 0], ['Черепашья мощь', 'turtle', 35, 0],
    ['Медленное падение', 'slowfall', 75, 0], ['Мастер шахт', 'haste', 60, 0], ['Сопротивление', 'resistance', 45, 0],
    ['Эфирное зрение', 'ethereal', 90, 0], ['Кристальная защита', 'crystal', 60, 0], ['Пепельный шаг', 'ash', 60, 0],
    ['Сила портала', 'portal', 50, 0], ['Исцеление Стража', 'heal', 0, 0], ['Ясность', 'clarity', 75, 0], ['Зелье опыта', 'xp', 0, 0]
  ];

export function createAdventureEquipment(context) {
  const { api, state, IDs, content, player, defensiveStacks, give } = context;
  if (!api || !state || !IDs || typeof player !== 'function' || typeof defensiveStacks !== 'function') {
    throw new TypeError('Adventure equipment system requires api, state, IDs and player services');
  }
    function modifyAttackDamage(damage, stack, targetType) {
      const e = stack && stack.ench || {}, p = player();
      let d = damage;
      if (e.sharpness) d *= 1 + .08 * e.sharpness;
      if (e.smite && ['zombie','skeleton','wither_skeleton','drowned','nether_warden','bog_witch'].includes(targetType)) d *= 1 + .12 * e.smite;
      if (e.crystal) d *= 1 + .05 * e.crystal;
      if (p.effects.weakness > 0) d *= .65;
      return Math.max(1, Math.round(d));
    }
    function modifyBlockDrops(blockId, drops, stack) {
      const e = stack && stack.ench || {}, out = Array.isArray(drops) ? drops.map(d => d.slice()) : [];
      if (e.silk_touch && api.isBlockItem && api.isBlockItem(blockId)) return [[blockId, 1]];
      const name = String((api.defs[blockId] && api.defs[blockId].name) || '').toLowerCase();
      const ore = /уголь|желез|золот|медн|алмаз|лазур|редстоун|изумруд|кварц|мифрил|серебр|руд/.test(name);
      if (ore && e.fortune) out.forEach(d => { if (Number.isFinite(d[1])) d[1] = Math.max(1, d[1] + Math.floor(Math.random() * (e.fortune + 1))); });
      if (e.echo && player().y < 28 && Math.random() < .035 * e.echo) out.push([IDs.relic, 1]);
      return out;
    }
    function getKnockbackMultiplier(stack) { return 1 + .45 * (stack && stack.ench && stack.ench.knockback || 0); }
    function applySweeping(primary, baseDamage) {
      const stack = api.getHeldStack && api.getHeldStack(), level = stack && stack.ench && stack.ench.sweeping || 0;
      if (!level) return;
      const p = player(), radius = 2.25 + .25 * level, damage = Math.max(1, Math.round(baseDamage * (.22 + .12 * level)));
      (api.mobs || []).slice().forEach(m => { if (m !== primary && m.hp > 0 && Math.hypot(m.x-primary.x,m.z-primary.z) <= radius && api.damageMob) api.damageMob(m,damage,p.x,p.z); });
    }
    function canConsumeArrow(stack) { return !(stack && stack.ench && stack.ench.infinity); }
    function getArrowCount(stack) { return stack && stack.ench && stack.ench.multishot ? 3 : 1; }
    function getArrowDamage(power, stack) { return Math.round(2 + power * 6); }
    function isFlamingArrow(stack) { return !!(stack && stack.ench && stack.ench.flame); }
    function modifyMoveSpeed(speed, shift, wet, groundBlock) {
      let mult = 1;
      defensiveStacks().forEach(a => {
        const e = a && a.ench || {};
        if (wet && e.depth_stride) mult *= 1 + .08 * e.depth_stride;
        if (shift && e.swift_sneak) mult *= 1 + .06 * e.swift_sneak;
        if ((groundBlock === api.ID.SOUL_SAND || groundBlock === (content.blockIds && content.blockIds.SOUL_SOIL)) && e.soul_speed) mult *= 1 + .14 * e.soul_speed;
      });
      return speed * Math.min(1.85, mult);
    }
    function modifyBreakTime(seconds, stack) {
      const e = stack && stack.ench || {}, p = player();
      let k = 1 + (e.efficiency || 0) * .22 + (e.haste > 0 ? .25 * e.haste : 0);
      if (e.underwater && api.inWater(p.x,p.y+.4,p.z)) k *= 1 + .14 * e.underwater;
      if (e.aqua && api.inWater(player().x,player().y+.4,player().z)) k *= 1.6;
      if (p.effects.haste > 0) k *= 1.35;
      if (p.effects.slow > 0) k *= .72;
      return seconds / Math.max(.2, k);
    }
    function durabilityChance(stack) {
      const level = stack && stack.ench && stack.ench.unbreaking || 0;
      return Math.random() < 1 / (level + 1);
    }
    function armorReduction(stack) {
      const e = stack && stack.ench || {};
      // General protection and crystal resonance only. Fire/thorns are contextual effects.
      return (e.protection || 0) * .035 + (e.crystal || 0) * .025;
    }
    function modifyIncomingDamage(dmg, why, fx, fz) {
      const p = player(), arm = defensiveStacks(), reason = String(why || '');
      const isFall = /паден|разбил/i.test(reason);
      const isFire = /лав|огнен|сожж|сгор|плам|горени/i.test(reason);
      if (isFall && p.effects.slowfall > 0) return 0;
      if (isFire && p.effects.fire > 0) return 0;
      let reduction = p.effects.resistance > 0 ? .25 : 0;
      if (p.effects.turtle > 0) reduction += .3;
      if (p.effects.crystal > 0) reduction += .2;
      arm.forEach(s => { if (s) reduction += armorReduction(s); });
      if (isFall) arm.forEach(s => { const e = s && s.ench || {}; if (e.feather) reduction += .06 * e.feather; });
      if (/стрел|снаряд/i.test(reason)) arm.forEach(s => { const e=s&&s.ench||{}; if(e.projectile) reduction += .055*e.projectile; });
      if (/взрыв|крипер|тнт/i.test(reason)) arm.forEach(s => { const e=s&&s.ench||{}; if(e.blast) reduction += .055*e.blast; });
      if (isFire) arm.forEach(s => { const e=s&&s.ench||{}; if(e.fire) reduction += .045*e.fire; });
      // Thorns reflects damage to a nearby attacker; it never reduces incoming damage.
      const thorns = arm.reduce((n, a) => n + (a && a.ench && a.ench.thorns || 0), 0);
      if (thorns > 0 && Number.isFinite(fx) && Number.isFinite(fz) && api.damageMob) {
        const attacker = (api.mobs || []).filter(m => m && m.hp > 0 && Math.hypot(m.x-fx,m.z-fz) < 3.4).sort((a,b)=>Math.hypot(a.x-fx,a.z-fz)-Math.hypot(b.x-fx,b.z-fz))[0];
        if (attacker) api.damageMob(attacker, Math.max(1, Math.floor(thorns * 1.5)), p.x, p.z);
      }
      return Math.max(0, dmg * (1 - Math.min(.82, reduction)));
    }
    function onMobKilled(m) {
      if (!m || !m.type) return;
      state.kills[m.type] = (state.kills[m.type] || 0) + 1; state.discovered[m.type] = true;
      const mobDef = api.MOBS[m.type];
      const survival = !api.isSurvival || api.isSurvival();
      if (survival && mobDef && mobDef.hostile && Array.isArray(api.villagers)) {
        const nearby=api.villagers.filter(v=>v&&Math.hypot(v.x-m.x,v.z-m.z)<42).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z))[0];
        if(nearby){const key=String(nearby.key||'unknown').split(':')[0],before=state.villageReputationById[key]||0;const repGain=state.research.diplomat?3:1;state.villageReputationById[key]=Math.min(100,before+repGain);state.villageReputation=Math.min(100,state.villageReputation+repGain);if(state.villageReputationById[key]>before&&state.villageReputationById[key]%5===0)api.showMsg('Репутация поселения: '+state.villageReputationById[key]+'/100');}
      }
      if (m.type === 'stone_titan') {
        if (survival) { state.relics += 3; give(IDs.relic, 3); }
        const candidate=m.dungeonKey&&state.dungeons[m.dungeonKey];
        if(survival&&candidate&&!candidate.cleared&&candidate.guardsSpawned&&candidate.site){
          candidate.cleared=true;candidate.clearedAt=Date.now();
          api.showMsg('Подземелье очищено: '+(candidate.name||'Древнее хранилище'));
          api.questProgress('dungeon_trial', 1);
        }
      }
      if (survival && (m.type === 'cave_stalker' || m.type === 'ice_golem' || m.type === 'ash_beast' || m.type === 'crystal_guard')) {
        if (Math.random() < .42) { give(IDs.relic, 1); state.relics++; api.questProgress('relic_hunt', 1); }
      }
      if (state.kills[m.type] === 1) api.showMsg('Новая запись в бестиарии: ' + ((mobDef && mobDef.name) || m.type));
      if (api.getQuestState().master_explorer && api.getQuestState().master_explorer.s === 'active') {
        const count = ['overworld','nether','end','aether'].filter(k => state.discovered['dimension_' + k]).length;
        api.questSetProgress('master_explorer', count);
      }
    }

  return {
    modifyAttackDamage, modifyBlockDrops, getKnockbackMultiplier, applySweeping,
    canConsumeArrow, getArrowCount, getArrowDamage, isFlamingArrow, modifyMoveSpeed,
    modifyBreakTime, durabilityChance, armorReduction, modifyIncomingDamage, onMobKilled
  };
}
