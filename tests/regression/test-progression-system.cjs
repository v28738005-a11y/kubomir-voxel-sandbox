'use strict';

const assert = require('node:assert/strict');

async function main() {
  const {
    ACHIEVEMENT_DEFINITIONS,
    createProgressionSystem
  } = await import('../../src/gameplay/progression.js');

  const player = { xp: 0, level: 1, hp: 12, effects: {} };
  const stored = new Map();
  const messages = [];
  const sounds = [];
  const unlocked = [];
  const levelUps = [];
  let dirty = 0;
  let survival = true;
  let extensionXp = 0;
  let extensionPotionCalls = 0;

  const progression = createProgressionSystem({
    player,
    isSurvival: () => survival,
    getStorage: () => ({
      getItem: key => stored.get(key) || null,
      setItem: (key, value) => stored.set(key, value)
    }),
    getExtension: () => ({
      onXpGained: amount => { extensionXp += amount; },
      applyPotion: item => {
        extensionPotionCalls++;
        return item.extensionHandled === true;
      }
    }),
    showMessage: message => messages.push(message),
    playSound: (...args) => sounds.push(args),
    markStatsDirty: () => { dirty++; },
    onLevelUp: level => levelUps.push(level),
    onAchievementUnlocked: (definition, id) => unlocked.push({ ...definition, id })
  });

  assert.ok(ACHIEVEMENT_DEFINITIONS.level5);
  assert.strictEqual(progression.experienceForNextLevel(1), 10);
  assert.strictEqual(progression.experienceForNextLevel(5), 22);

  progression.addExperience(9);
  assert.deepStrictEqual([player.xp, player.level], [9, 1]);
  progression.addExperience(1);
  assert.deepStrictEqual([player.xp, player.level], [0, 2]);
  assert.deepStrictEqual(levelUps, [2]);
  assert.strictEqual(extensionXp, 10);
  assert.ok(messages.includes('Уровень 2!'));
  assert.strictEqual(dirty, 1);

  progression.addExperience(48);
  assert.deepStrictEqual([player.xp, player.level], [0, 5]);
  assert.deepStrictEqual(levelUps, [2, 5]);
  assert.strictEqual(progression.getAchievements().level5, 1);
  assert.ok(unlocked.some(entry => entry.id === 'level5'));
  assert.strictEqual(progression.unlockAchievement('level5'), false);

  assert.strictEqual(progression.unlockAchievement('first_block'), true);
  assert.strictEqual(progression.unlockAchievement('first_block'), false);
  assert.strictEqual(progression.unlockAchievement('unknown'), false);
  const saved = JSON.parse(stored.get('kubomir_ach'));
  assert.deepStrictEqual(saved, { level5: 1, first_block: 1 });

  progression.drinkPotion({
    name: 'Зелье скорости',
    heal: 5,
    effect: 'speed',
    durSec: 30
  });
  assert.strictEqual(player.hp, 17);
  assert.strictEqual(player.effects.speed, 30);
  assert.strictEqual(dirty, 2);
  assert.ok(unlocked.some(entry => entry.id === 'potion'));
  assert.deepStrictEqual(sounds.at(-2), ['water', 0.6, 1.2]);

  const hpBeforeExtensionPotion = player.hp;
  progression.drinkPotion({ name: 'Handled by V9', heal: 8, extensionHandled: true });
  assert.strictEqual(extensionPotionCalls, 2);
  assert.strictEqual(player.hp, hpBeforeExtensionPotion);
  assert.deepStrictEqual(sounds.at(-1), ['water', 0.6, 1.2]);

  survival = false;
  progression.addExperience(100);
  assert.deepStrictEqual([player.xp, player.level], [0, 5]);
  assert.strictEqual(extensionXp, 58);

  const loadedStorage = new Map([['kubomir_ach', JSON.stringify({ fish: 1 })]]);
  const loadedPlayer = { xp: 0, level: 1, hp: 20, effects: {} };
  const loaded = createProgressionSystem({
    player: loadedPlayer,
    getStorage: () => ({
      getItem: key => loadedStorage.get(key),
      setItem: (key, value) => loadedStorage.set(key, value)
    })
  });
  assert.strictEqual(loaded.unlockAchievement('fish'), false);
  assert.strictEqual(loaded.unlockAchievement('nether'), true);

  const storageFailure = createProgressionSystem({
    player: { xp: 0, level: 1, hp: 20, effects: {} },
    getStorage: () => { throw new Error('storage unavailable'); }
  });
  assert.strictEqual(storageFailure.unlockAchievement('first_craft'), true);

  console.log('Progression, potion and achievement behavior passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
