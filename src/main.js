import { createCoreState } from './core/state.js';
import { createExtensionApi } from './core/extension-api.js';

let sharedBootstrapPromise = null;

async function runBootstrap() {
  const coreState = createCoreState({ version: '12.5.0', saveSchema: 11 });
  coreState.bootstrap.order.push('runtime-created');

  window.KubomirCoreState = coreState;
  window.KubomirExtensionApi = createExtensionApi(coreState);
  window.KubomirBootstrapAudit = Object.freeze({
    snapshot() {
      return {
        version: coreState.app.version,
        saveSchema: coreState.app.saveSchema,
        order: coreState.bootstrap.order.slice(),
        started: coreState.bootstrap.started,
        modules: { ...coreState.modules },
        extensions: { ...coreState.extensions }
      };
    }
  });

  // Preserve the dependency order explicitly: content, Adventure, then core.
  await import('./content/expansion/index.js');
  coreState.modules.contentLoaded = true;
  if (!window.KubomirV8 || typeof window.KubomirV8.install !== 'function') {
    throw new Error('Kubomir V8 content module did not expose its installer');
  }

  await import('./systems/adventure/index.js');
  coreState.modules.adventureLoaded = true;
  if (!window.KubomirV9 || typeof window.KubomirV9.install !== 'function') {
    throw new Error('Kubomir V9 Adventure module did not expose its installer');
  }

  const engine = await import('./core/game.js');
  coreState.modules.coreLoaded = true;

  // This diagnostic mode audits the registries without creating a world.
  if (new URLSearchParams(window.location.search).get('test') === 'icons') {
    return coreState;
  }

  if (!engine || typeof engine.startGame !== 'function') {
    throw new Error('Kubomir core module did not export startGame()');
  }
  await engine.startGame();
  return coreState;
}

export function bootstrap() {
  if (!sharedBootstrapPromise) sharedBootstrapPromise = runBootstrap();
  return sharedBootstrapPromise;
}

export const bootstrapPromise = bootstrap();
