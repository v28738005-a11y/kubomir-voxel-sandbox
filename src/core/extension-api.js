function requireInstaller(moduleRef, name) {
  if (!moduleRef || typeof moduleRef.install !== 'function') {
    throw new TypeError(`Kubomir ${name} installer is unavailable`);
  }
  return moduleRef.install;
}

/** Compatibility boundary for the existing V8/V9 extension contracts. */
export function createExtensionApi(coreState) {
  if (!coreState || !coreState.extensions || !coreState.bootstrap) {
    throw new TypeError('createExtensionApi requires a Kubomir core state');
  }

  const record = stage => coreState.bootstrap.order.push(stage);

  return Object.freeze({
    installContent(moduleRef, adapter) {
      if (coreState.extensions.contentInstalled) {
        throw new Error('Kubomir content extension has already been installed');
      }
      const result = requireInstaller(moduleRef, 'V8 content').call(moduleRef, adapter);
      coreState.extensions.contentInstalled = true;
      coreState.registries.ids = adapter.ID;
      coreState.registries.itemIds = adapter.IT;
      coreState.registries.textures = adapter.T;
      coreState.registries.blockCount = adapter.NB;
      coreState.registries.blocks = adapter.defs;
      coreState.registries.items = adapter.items;
      coreState.registries.recipes = adapter.RECIPES;
      coreState.registries.biomes = adapter.BIOME;
      record('content-installed');
      return result;
    },

    installAdventure(moduleRef, adapter) {
      if (!coreState.extensions.contentInstalled) {
        throw new Error('Kubomir Adventure cannot install before content registries');
      }
      if (coreState.extensions.adventureInstalled) {
        throw new Error('Kubomir Adventure has already been installed');
      }
      const result = requireInstaller(moduleRef, 'V9 Adventure').call(moduleRef, adapter);
      coreState.extensions.adventureInstalled = true;
      record('adventure-installed');
      // V9 install() registers its panels and menu entry points synchronously.
      coreState.extensions.adventureAttached = true;
      record('adventure-attached');
      return result;
    },

    markRuntimeStarted() {
      if (!coreState.extensions.contentInstalled || !coreState.extensions.adventureAttached) {
        throw new Error('Kubomir runtime cannot start before content and Adventure are attached');
      }
      if (!coreState.bootstrap.started) {
        coreState.bootstrap.started = true;
        coreState.app.started = true;
        coreState.app.phase = 'running';
        record('runtime-started');
      }
      return coreState;
    }
  });
}

export function getExtensionApi(host = globalThis) {
  const api = host && host.KubomirExtensionApi;
  if (!api || typeof api.installContent !== 'function' ||
      typeof api.installAdventure !== 'function' ||
      typeof api.markRuntimeStarted !== 'function') {
    throw new Error('Kubomir extension API has not been created by src/main.js');
  }
  return api;
}
