const DEFAULT_VERSION = '12.5.0';
export const DEFAULT_SAVE_SCHEMA = 11;

/**
 * Creates stable state slices shared by the browser runtime.
 * Game-specific objects are attached after the core constructs them.
 */
export function createCoreState(options = {}) {
  const version = typeof options.version === 'string' ? options.version : DEFAULT_VERSION;
  const saveSchema = Number.isInteger(options.saveSchema) ? options.saveSchema : DEFAULT_SAVE_SCHEMA;
  return {
    app: { version, saveSchema, phase: 'bootstrapping', started: false },
    world: { instance: null, dimension: 'overworld', seed: null },
    player: { instance: null },
    ui: { phase: 'menu' },
    entities: { mobs: null, villagers: null, projectiles: null },
    registries: { ids: null, itemIds: null, textures: null, blockCount: null, blocks: null, items: null, recipes: null, biomes: null },
    extensions: {
      contentInstalled: false,
      adventureInstalled: false,
      adventureAttached: false
    },
    modules: { contentLoaded: false, adventureLoaded: false, coreLoaded: false },
    bootstrap: { order: [], started: false }
  };
}

export function getCoreState(host = globalThis) {
  const state = host && host.KubomirCoreState;
  if (!state || !state.app || !state.world || !state.player) {
    throw new Error('Kubomir core state has not been created by src/main.js');
  }
  return state;
}
