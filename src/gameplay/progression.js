/* Player progression: experience, level-ups, potion effects and local achievements. */

export const ACHIEVEMENT_DEFINITIONS = Object.freeze({
  first_block: { title: 'Первый блок', desc: 'Сломайте любой блок' },
  first_craft: { title: 'Крафт', desc: 'Скрафтите предмет' },
  first_kill: { title: 'Охотник', desc: 'Убейте моба' },
  fish: { title: 'Рыбак', desc: 'Поймайте что-нибудь на удочку' },
  potion: { title: 'Алхимик', desc: 'Выпейте зелье' },
  nether: { title: 'В ад', desc: 'Откройте портал в Нижний мир' },
  level5: { title: 'Опытный', desc: 'Достигните 5 уровня' }
});

export function createProgressionSystem(context = {}) {
  const {
    player,
    isSurvival = () => true,
    getExtension = () => null,
    showMessage = () => {},
    playSound = () => {},
    markStatsDirty = () => {},
    onLevelUp = () => {},
    onAchievementUnlocked = () => {},
    getStorage = () => globalThis.localStorage,
    storageKey = 'kubomir_ach'
  } = context;

  if (!player || typeof player !== 'object') {
    throw new TypeError('Progression system requires a player state object');
  }

  let achievements = {};
  try {
    const storage = getStorage();
    achievements = JSON.parse(storage.getItem(storageKey) || '{}') || {};
  } catch {
    achievements = {};
  }

  function experienceForNextLevel(level) {
    return 7 + level * 3;
  }

  function unlockAchievement(id) {
    const definition = ACHIEVEMENT_DEFINITIONS[id];
    if (!definition || achievements[id]) return false;
    achievements[id] = 1;
    try {
      const storage = getStorage();
      storage.setItem(storageKey, JSON.stringify(achievements));
    } catch {
      // Private browsing and storage quotas must not block gameplay.
    }
    onAchievementUnlocked(definition, id);
    playSound('pop', 0.9, 1.5);
    return true;
  }

  function addExperience(amount) {
    if (!isSurvival() || !amount) return false;
    const extension = getExtension();
    if (extension && extension.onXpGained) extension.onXpGained(amount);

    player.xp += amount;
    let levelsGained = 0;
    while (player.xp >= experienceForNextLevel(player.level)) {
      player.xp -= experienceForNextLevel(player.level);
      player.level++;
      levelsGained++;
    }
    if (levelsGained) {
      showMessage('Уровень ' + player.level + '!');
      playSound('pop', 0.9, 1.4);
      markStatsDirty();
      if (player.level >= 5) unlockAchievement('level5');
      onLevelUp(player.level);
    }
    return true;
  }

  function drinkPotion(item) {
    const extension = getExtension();
    if (extension && typeof extension.applyPotion === 'function' && extension.applyPotion(item)) {
      playSound('water', 0.6, 1.2);
      return true;
    }
    if (item.heal) {
      player.hp = Math.min(20, player.hp + item.heal);
      markStatsDirty();
    }
    if (item.effect === 'speed') player.effects.speed = item.durSec || 45;
    if (item.effect === 'str') player.effects.str = item.durSec || 45;
    if (item.effect === 'night') player.effects.night = item.durSec || 90;
    playSound('water', 0.6, 1.2);
    showMessage(item.name);
    unlockAchievement('potion');
    return true;
  }

  return {
    experienceForNextLevel,
    addExperience,
    drinkPotion,
    unlockAchievement,
    getAchievements: () => ({ ...achievements })
  };
}
