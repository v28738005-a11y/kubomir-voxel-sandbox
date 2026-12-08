'use strict';

const assert = require('node:assert/strict');

async function main() {
  const { createQuestSystem, QUEST_STORY } = await import('../../src/systems/quests.js');
  const inventory = [];
  const rewards = [];
  const messages = [];
  const sounds = [];
  const scheduled = [];
  const toasts = [];
  const position = { x: 7, y: 64, z: -11 };
  let experience = 0;
  let inventoryDirty = 0;
  let survival = true;

  function addItem(id, amount) {
    rewards.push([id, amount]);
    return 0;
  }
  function consumeItem(id, amount) {
    let remaining = amount;
    for (let index = 0; index < inventory.length && remaining > 0; index++) {
      const stack = inventory[index];
      if (!stack || stack.id !== id) continue;
      const used = Math.min(stack.n, remaining);
      stack.n -= used;
      remaining -= used;
      if (stack.n <= 0) inventory[index] = null;
    }
    return remaining === 0;
  }

  const quests = createQuestSystem({
    ID: { TORCH: 37, WOOLW: 18, WOOLR: 19, WOOLB: 20 },
    IT: {
      QUEST_MEDAL: 720, BREAD: 152, EXPLORER_MAP: 724, EMERALD: 191,
      APPLE: 105, IRON: 102, PICK: 120, ANCIENT_RELIC: 722,
      GAPPLE: 162, OBSIDIAN: 220, HERO_BLADE: 721, ARM_D: 182,
      ARROW: 156, WARDEN_TROPHY: 725, WARDEN_BLADE: 726,
      WARDEN_CORE: 727, NETHERITE_SCRAP: 199, NETHERITE_INGOT: 200,
      TOTEM: 217, DIAMONDB: 41, END_CRYSTAL: 800, ENDER_EYE: 214,
      DIAMOND: 104, DRAGON_BONE: 801, ENDER_PEARL: 194,
      ELYTRA: 802, AETHER_EYE: 803, AETHER_CRYSTAL: 804,
      SILVER_INGOT: 805, MYTHRIL_INGOT: 806, AETHER_BLADE: 807,
      DIAMOND_SWORD: 808, SWORD: 132, BED: 46, GLOW: 16,
      SEEDS: 150, XP_BOTTLE: 714
    },
    getInventory: () => inventory,
    isSurvival: () => survival,
    addItem,
    addExperience: amount => { experience += amount; },
    spawnItem: (...args) => rewards.push(['drop', ...args]),
    getPlayerPosition: () => position,
    showMessage: message => messages.push(message),
    onCompletionToast: quest => toasts.push(quest.title),
    playSound: (...args) => sounds.push(args),
    consumeItem,
    markInventoryDirty: () => { inventoryDirty++; },
    schedule: (callback, delay) => scheduled.push({ callback, delay })
  });

  assert.deepStrictEqual(QUEST_STORY, [
    'shelter', 'explorer', 'miner', 'traveler', 'warrior', 'hero', 'warden', 'legend'
  ]);
  assert.strictEqual(Object.keys(quests.definitions).length, 18);

  quests.init(null);
  let state = quests.getState();
  assert.strictEqual(state.shelter.s, 'active');
  assert.strictEqual(state.v_bread.s, 'active');
  assert.strictEqual(state.explorer.s, 'locked');

  quests.progress('shelter', 24);
  assert.strictEqual(state.shelter.p, 24);
  quests.progress('shelter');
  assert.strictEqual(state.shelter.s, 'done');
  assert.strictEqual(state.shelter.p, 25);
  assert.strictEqual(state.explorer.s, 'active');
  assert.strictEqual(rewards.length, 3);
  assert.deepStrictEqual(rewards[0], [720, 1]);
  assert.strictEqual(experience, 15);
  assert.deepStrictEqual(toasts, ['Убежище']);
  assert.ok(messages.includes('Задание выполнено: Убежище'));
  assert.deepStrictEqual(sounds.at(-1), ['pop', 1, 1.2]);
  assert.strictEqual(scheduled.at(-1).delay, 900);

  const snapshot = quests.snapshot();
  assert.strictEqual(snapshot.shelter.s, 'done');
  assert.strictEqual(Object.hasOwn(snapshot.shelter, '_nether'), false);
  assert.strictEqual(Object.keys(snapshot.shelter).sort().join(','), 'p,s');

  quests.init({ quests: {
    legend: { s: 'done', p: 1 },
    end_portal: { s: 'locked', p: 0 },
    unknown_quest: { s: 'done', p: 99 }
  }});
  state = quests.getState();
  assert.strictEqual(state.end_portal.s, 'active');
  assert.strictEqual(state.unknown_quest, undefined);

  quests.init({ quests: { hero: { s: 'active', p: 0 } } });
  quests.noteLevelUp(8, 'overworld');
  assert.strictEqual(quests.getState().hero.p, 1);
  quests.noteDimensionVisit('nether', 7);
  assert.strictEqual(quests.getState().hero.s, 'done');

  quests.init({ quests: { hero: { s: 'active', p: 0 } } });
  quests.noteDimensionVisit('nether', 7);
  assert.strictEqual(quests.getState().hero.p, 1);
  quests.noteLevelUp(8, 'overworld');
  assert.strictEqual(quests.getState().hero.s, 'done');

  quests.init(null);
  inventory.splice(0, inventory.length, { id: 152, n: 12 });
  assert.strictEqual(quests.tryTurnInVillageQuest(), true);
  assert.strictEqual(inventory[0], null);
  assert.strictEqual(quests.getState().v_bread.s, 'done');
  assert.strictEqual(quests.getState().v_guard.s, 'active');

  quests.progress('v_guard', 8);
  assert.strictEqual(quests.getState().v_wool.s, 'active');
  inventory.splice(0, inventory.length, { id: 18, n: 5 }, { id: 19, n: 11 });
  assert.strictEqual(quests.tryTurnInVillageQuest(), true);
  assert.deepStrictEqual(inventory, [null, null]);
  assert.strictEqual(quests.getState().v_wool.s, 'done');
  assert.strictEqual(inventoryDirty, 1);

  quests.progress('v_rare', 1);
  assert.strictEqual(quests.getState().v_rare.s, 'active');
  inventory.splice(0, inventory.length, { id: 191, n: 3 }, { id: 104, n: 1 });
  assert.strictEqual(quests.tryTurnInVillageQuest(), true);
  assert.deepStrictEqual(inventory, [null, null]);
  assert.strictEqual(quests.getState().v_rare.s, 'done');

  quests.init(null);
  inventory.splice(0, inventory.length, { id: 152, n: 11 });
  const inventoryBefore = inventory.map(stack => stack && { ...stack });
  assert.strictEqual(quests.tryTurnInVillageQuest(), false);
  assert.deepStrictEqual(inventory, inventoryBefore);

  quests.init({ quests: { shelter: { s: 'active', p: 2 } } });
  survival = false;
  quests.progress('shelter', 10);
  quests.setProgress('shelter', 25);
  assert.strictEqual(quests.getState().shelter.p, 2);
  survival = true;
  quests.setProgress('shelter', 1);
  assert.strictEqual(quests.getState().shelter.p, 2);
  quests.setProgress('shelter', 999);
  assert.strictEqual(quests.getState().shelter.s, 'done');
  assert.strictEqual(quests.getState().shelter.p, 25);

  console.log('Quest system behavior and save compatibility passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
