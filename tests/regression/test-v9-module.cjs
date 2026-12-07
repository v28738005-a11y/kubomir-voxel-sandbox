'use strict';

const assert = require('node:assert/strict');

async function main() {
  global.window = {};
  const adventure = await import('../../src/systems/adventure/index.js');
  const dungeons = await import('../../src/systems/adventure/dungeons.js');
  const events = await import('../../src/systems/adventure/events.js');
  const equipment = await import('../../src/systems/adventure/equipment.js');
  const exploration = await import('../../src/systems/adventure/exploration.js');
  const persistence = await import('../../src/systems/adventure/persistence.js');

  assert.strictEqual(typeof adventure.installAdventure, 'function');
  assert.strictEqual(typeof window.KubomirV9.install, 'function');
  assert.strictEqual(window.KubomirV9.install, adventure.installAdventure);
  assert.strictEqual(window.KubomirV9.version, '12.5.0');
  assert.strictEqual(dungeons.DUNGEON_ARCHETYPES.length, 12);
  assert.strictEqual(new Set(dungeons.DUNGEON_ARCHETYPES.map(item => item.key)).size, 12);
  for (const dimension of ['overworld', 'nether', 'end', 'aether']) {
    assert.strictEqual(dungeons.DUNGEON_ARCHETYPES.filter(item => item.dimension === dimension).length, 3);
  }
  assert.strictEqual(typeof dungeons.createAdventureDungeons, 'function');
  assert.strictEqual(typeof events.createAdventureEvents, 'function');
  assert.strictEqual(typeof equipment.createAdventureEquipment, 'function');
  assert.strictEqual(typeof exploration.createAdventureExploration, 'function');
  assert.strictEqual(typeof persistence.createAdventurePersistence, 'function');

  console.log('Adventure ESM installers and feature module exports passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
