/* Story and village quest progression. Runtime/DOM effects are injected by core. */

export const QUEST_STORY = Object.freeze([
  'shelter', 'explorer', 'miner', 'traveler', 'warrior', 'hero', 'warden', 'legend'
]);

export function createQuestSystem(context = {}) {
  const {
    ID = {},
    IT = {},
    getInventory = () => [],
    isSurvival = () => true,
    addItem = (id, amount) => amount,
    addExperience = () => {},
    spawnItem = () => {},
    getPlayerPosition = () => ({ x: 0, y: 0, z: 0 }),
    showMessage = () => {},
    onCompletionToast = () => {},
    playSound = () => {},
    consumeItem = () => false,
    markInventoryDirty = () => {},
    schedule = (callback, delay) => setTimeout(callback, delay)
  } = context;

  const QUEST_DEF = {
    shelter: {
      title: 'Убежище', cat: 'story', order: 1,
      desc: 'Построй укрытие: поставь 25 блоков или переночуй на кровати.',
      target: 25, reward: [[IT.QUEST_MEDAL, 1], [IT.BREAD, 8], [ID.TORCH, 16]], xp: 15,
      unlockNext: 'explorer'
    },
    explorer: {
      title: 'Исследователь', cat: 'story', order: 2,
      desc: 'Найди деревню и поговори с жителем (открой торговлю).',
      target: 1, reward: [[IT.EXPLORER_MAP, 1], [IT.EMERALD, 3], [IT.APPLE, 6]], xp: 20,
      unlockNext: 'miner'
    },
    miner: {
      title: 'Шахтёр', cat: 'story', order: 3,
      desc: 'Добудь алмаз (сломай алмазную руду или получи алмаз).',
      target: 1, reward: [[IT.IRON, 12], [IT.PICK + 2, 1], [ID.TORCH, 24]], xp: 30,
      unlockNext: 'traveler'
    },
    traveler: {
      title: 'Путешественник', cat: 'story', order: 4,
      desc: 'Открой портал в Нижний мир огнивом.',
      target: 1, reward: [[IT.ANCIENT_RELIC, 1], [IT.GAPPLE, 2], [IT.OBSIDIAN, 8]], xp: 40,
      unlockNext: 'warrior'
    },
    warrior: {
      title: 'Воин', cat: 'story', order: 5,
      desc: 'Убей 20 враждебных мобов.',
      target: 20, reward: [[IT.HERO_BLADE, 1], [IT.ARM_D + 1, 1], [IT.ARROW, 32]], xp: 50,
      unlockNext: 'hero'
    },
    hero: {
      title: 'Герой', cat: 'story', order: 6,
      desc: 'Достигни 8 уровня и побывай в Нижнем мире.',
      target: 2, reward: [[IT.ARM_D, 1], [IT.ARM_D + 3, 1], [IT.GAPPLE, 3], [IT.DIAMOND, 5]], xp: 60,
      unlockNext: 'warden'
    },
    warden: {
      title: 'Страж Нижнего мира', cat: 'story', order: 7,
      desc: 'Найди крепость в Нижнем мире и победи Стража на арене.',
      target: 1, reward: [[IT.WARDEN_TROPHY, 1], [IT.WARDEN_BLADE, 1], [IT.WARDEN_CORE, 4], [IT.NETHERITE_SCRAP, 3]], xp: 120,
      unlockNext: 'legend'
    },
    legend: {
      title: 'Легенда', cat: 'story', order: 8,
      desc: 'Скрафти незеритовый слиток или добудь незеритовый лом.',
      target: 1, reward: [[IT.NETHERITE_INGOT, 2], [IT.TOTEM, 1], [IT.DIAMONDB, 1]], xp: 100,
      unlockNext: 'end_portal'
    },
    end_portal: {
      title: 'Путь в Край', cat: 'story', order: 9,
      desc: 'Собери рамку из 12 блоков, вставь Очи Эндера и активируй портал.',
      target: 1, reward: [[IT.END_CRYSTAL || IT.ENDER_EYE, 2], [IT.DIAMOND, 4]], xp: 70,
      unlockNext: 'end_visit'
    },
    end_visit: {
      title: 'За гранью мира', cat: 'story', order: 10,
      desc: 'Войди в измерение Край и исследуй центральный остров.',
      target: 1, reward: [[IT.DRAGON_BONE || IT.BONE, 3], [IT.ENDER_PEARL, 8]], xp: 60,
      unlockNext: 'end_dragon'
    },
    end_dragon: {
      title: 'Последний полёт', cat: 'story', order: 11,
      desc: 'Разрушь кристаллы на обсидиановых колоннах и победи Дракона Края.',
      target: 1, reward: [[IT.DRAGON_BONE || IT.BONE, 8], [IT.ELYTRA || IT.PHANTOM_MEMBRANE, 1]], xp: 180,
      unlockNext: 'aether_portal'
    },
    aether_portal: {
      title: 'Врата в Эфир', cat: 'story', order: 12,
      desc: 'Создай Око Эфира и активируй портал из эфирного камня.',
      target: 1, reward: [[IT.AETHER_EYE, 1], [IT.AETHER_CRYSTAL || IT.END_CRYSTAL || IT.ENDER_EYE, 3]], xp: 80,
      unlockNext: 'aether_visit'
    },
    aether_visit: {
      title: 'Небесные острова', cat: 'story', order: 13,
      desc: 'Доберись до парящих островов Эфира и найди храм.',
      target: 1, reward: [[IT.AETHER_CRYSTAL || IT.END_CRYSTAL || IT.ENDER_EYE, 5], [IT.SILVER_INGOT || IT.IRON, 4]], xp: 75,
      unlockNext: 'aether_queen'
    },
    aether_queen: {
      title: 'Королева облаков', cat: 'story', order: 14,
      desc: 'Победи Королеву Эфира в небесном храме.',
      target: 1, reward: [[IT.AETHER_EYE, 2], [IT.MYTHRIL_INGOT || IT.DIAMOND, 4], [IT.AETHER_BLADE || IT.DIAMOND_SWORD, 1]], xp: 200,
      unlockNext: null
    },
    v_bread: {
      title: 'Хлеб для деревни', cat: 'village', order: 10,
      desc: 'Принеси жителю 12 хлеба (сдай через торговлю задания).',
      target: 12, reward: [[IT.EMERALD, 4], [IT.VILLAGE_CREST, 1], [IT.SEEDS, 16]], xp: 12,
      unlockNext: 'v_guard'
    },
    v_guard: {
      title: 'Защитник поселения', cat: 'village', order: 11,
      desc: 'Убей 8 зомби или скелетов недалеко от деревни.',
      target: 8, reward: [[IT.IRON, 8], [IT.SWORD + 2, 1], [IT.BREAD, 10]], xp: 18,
      unlockNext: 'v_wool'
    },
    v_wool: {
      title: 'Тёплые дома', cat: 'village', order: 12,
      desc: 'Принеси 16 блоков любой шерсти.',
      target: 16, reward: [[IT.EMERALD, 6], [IT.BED, 2], [IT.GLOW, 4]], xp: 15,
      unlockNext: 'v_rare'
    },
    v_rare: {
      title: 'Редкий обмен', cat: 'village', order: 13,
      desc: 'Доставь 3 изумруда и 1 алмаз (сдай через торговлю задания).',
      target: 1, reward: [[IT.GAPPLE, 2], [IT.DIAMOND, 2], [IT.XP_BOTTLE, 4]], xp: 25,
      unlockNext: null
    }
  };

  let questState = {};

  function defaultQuestState() {
    const state = {};
    for (const id in QUEST_DEF) {
      state[id] = { s: id === 'shelter' || id === 'v_bread' ? 'active' : 'locked', p: 0 };
    }
    return state;
  }

  function init(saved) {
    questState = defaultQuestState();
    if (saved && saved.quests) {
      for (const id in saved.quests) {
        if (QUEST_DEF[id] && saved.quests[id]) {
          questState[id] = { s: saved.quests[id].s || 'locked', p: saved.quests[id].p | 0 };
        }
      }
    }
    if (!Object.keys(questState).some(id =>
      questState[id].s === 'done' || (questState[id].s === 'active' && questState[id].p > 0)
    )) {
      questState.shelter.s = 'active';
      questState.v_bread.s = 'active';
    }
    // Preserve the v11 continuation after the original story chain is complete.
    if (questState.legend && questState.legend.s === 'done' &&
        questState.end_portal && questState.end_portal.s === 'locked') {
      questState.end_portal.s = 'active';
    }
    return questState;
  }

  function snapshot() {
    const result = {};
    for (const id in questState) result[id] = { s: questState[id].s, p: questState[id].p | 0 };
    return result;
  }

  function hasItemCount(id) {
    const slots = getInventory();
    if (!Array.isArray(slots)) return 0;
    let count = 0;
    for (let index = 0; index < 36; index++) {
      const stack = slots[index];
      if (stack && stack.id === id) count += stack.n;
    }
    return count;
  }

  function giveReward(quest) {
    if (!quest.reward) return;
    for (const reward of quest.reward) {
      const remainder = addItem(reward[0], reward[1], 0);
      if (remainder > 0) {
        const player = getPlayerPosition() || { x: 0, y: 0, z: 0 };
        spawnItem(player.x, player.y + 1.2, player.z, reward[0], remainder, 0, 0, 1, 0);
      }
    }
    if (quest.xp) addExperience(quest.xp);
  }

  function complete(id) {
    const state = questState[id];
    const quest = QUEST_DEF[id];
    if (!state || !quest || state.s === 'done') return false;
    state.s = 'done';
    state.p = quest.target;
    giveReward(quest);
    showMessage('Задание выполнено: ' + quest.title);
    onCompletionToast(quest);
    playSound('pop', 1, 1.2);
    if (quest.unlockNext && questState[quest.unlockNext] && questState[quest.unlockNext].s === 'locked') {
      questState[quest.unlockNext].s = 'active';
      schedule(() => showMessage('Новое задание: ' + QUEST_DEF[quest.unlockNext].title), 900);
    }
    return true;
  }

  function progress(id, amount) {
    if (!isSurvival()) return false;
    const state = questState[id];
    const quest = QUEST_DEF[id];
    if (!state || !quest || state.s !== 'active') return false;
    const increment = amount == null ? 1 : amount;
    state.p = Math.min(quest.target, (state.p | 0) + increment);
    if (state.p >= quest.target) return complete(id);
    if (quest.target > 1 &&
        (state.p === 1 || state.p === Math.floor(quest.target / 2) || state.p === quest.target - 1)) {
      showMessage(quest.title + ': ' + state.p + '/' + quest.target);
    }
    return true;
  }

  function setProgress(id, value) {
    if (!isSurvival()) return false;
    const state = questState[id];
    const quest = QUEST_DEF[id];
    if (!state || !quest || state.s !== 'active') return false;
    state.p = Math.min(quest.target, Math.max(state.p | 0, value | 0));
    if (state.p >= quest.target) return complete(id);
    return true;
  }

  function tryTurnInVillageQuest() {
    const slots = getInventory();
    if (!Array.isArray(slots)) return false;

    if (questState.v_bread && questState.v_bread.s === 'active' && hasItemCount(IT.BREAD) >= 12) {
      if (!consumeItem(IT.BREAD, 12)) return false;
      setProgress('v_bread', 12);
      return true;
    }

    if (questState.v_wool && questState.v_wool.s === 'active') {
      let wool = 0;
      for (let index = 0; index < 36; index++) {
        const stack = slots[index];
        if (stack && (stack.id === ID.WOOLW || stack.id === ID.WOOLR || stack.id === ID.WOOLB)) {
          wool += stack.n;
        }
      }
      if (wool >= 16) {
        let needed = 16;
        for (let index = 0; index < 36 && needed > 0; index++) {
          const stack = slots[index];
          if (!stack || !(stack.id === ID.WOOLW || stack.id === ID.WOOLR || stack.id === ID.WOOLB)) continue;
          const used = Math.min(stack.n, needed);
          stack.n -= used;
          needed -= used;
          if (stack.n <= 0) slots[index] = null;
        }
        markInventoryDirty();
        setProgress('v_wool', 16);
        return true;
      }
    }

    if (questState.v_rare && questState.v_rare.s === 'active' &&
        hasItemCount(IT.EMERALD) >= 3 && hasItemCount(IT.DIAMOND) >= 1) {
      if (!consumeItem(IT.EMERALD, 3) || !consumeItem(IT.DIAMOND, 1)) return false;
      setProgress('v_rare', 1);
      return true;
    }
    return false;
  }

  function hasActiveVillageQuest() {
    return ['v_bread', 'v_guard', 'v_wool', 'v_rare'].some(id =>
      questState[id] && questState[id].s === 'active'
    );
  }

  function noteLevelUp(level, dimension) {
    const hero = questState.hero;
    if ((level | 0) < 8 || !hero || hero.s !== 'active') return false;
    hero._level8 = true;
    return setProgress('hero', hero._nether || dimension === 'nether' ? 2 : 1);
  }

  function noteDimensionVisit(dimension, level) {
    if (dimension === 'nether' && questState.hero && questState.hero.s === 'active') {
      const hero = questState.hero;
      hero._nether = true;
      return setProgress('hero', hero._level8 || (level | 0) >= 8 ? 2 : 1);
    }
    if (dimension === 'end') {
      progress('end_portal', 1);
      progress('end_visit', 1);
    }
    if (dimension === 'aether') {
      progress('aether_portal', 1);
      progress('aether_visit', 1);
    }
  }

  return {
    definitions: QUEST_DEF,
    story: QUEST_STORY,
    defaultState: defaultQuestState,
    init,
    getState: () => questState,
    snapshot,
    complete,
    progress,
    setProgress,
    hasItemCount,
    hasActiveVillageQuest,
    tryTurnInVillageQuest,
    noteLevelUp,
    noteDimensionVisit
  };
}
