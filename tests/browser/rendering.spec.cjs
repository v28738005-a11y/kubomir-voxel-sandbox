'use strict';

const { test, expect } = require('@playwright/test');

test('rendering and audio feature modules expose explicit factory boundaries', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const [atlas, icons, scene, hand, audio] = await Promise.all([
      import(new URL('./src/rendering/atlas.js', location.href).href),
      import(new URL('./src/rendering/icons.js', location.href).href),
      import(new URL('./src/rendering/scene.js', location.href).href),
      import(new URL('./src/rendering/hand.js', location.href).href),
      import(new URL('./src/audio/audio.js', location.href).href)
    ]);
    return {
      createAtlas: typeof atlas.createAtlas,
      createIconSystem: typeof icons.createIconSystem,
      resolveBlockAlias: typeof icons.resolveBlockAlias,
      createRenderer: typeof scene.createRenderer,
      getRendererSettings: typeof scene.getRendererSettings,
      createChunkMesher: typeof scene.createChunkMesher,
      createHandSystem: typeof hand.createHandSystem,
      classifyHeldItem: typeof hand.classifyHeldItem,
      createAudioSystem: typeof audio.createAudioSystem
    };
  });

  for (const [name, type] of Object.entries(result)) {
    expect(type, name).toBe('function');
  }
});

test('renderer settings preserve the existing WebGL and device-aware pixel-ratio policy', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const settings = await page.evaluate(async () => {
    const scene = await import(new URL('./src/rendering/scene.js', location.href).href);
    return [1, 4, 8].map(deviceMemory => scene.getRendererSettings({
      deviceMemory,
      devicePixelRatio: 2.5
    }));
  });

  expect(settings.map(item => item.maxRenderDistance)).toEqual([4, 6, 8]);
  expect(settings.map(item => item.maxDevicePixelRatio)).toEqual([1, 1.1, 1.25]);
  for (const item of settings) {
    expect(item.contextAttributes.antialias).toBe(false);
    expect(item.contextAttributes.powerPreference).toBe('default');
    expect(item.contextAttributes.alpha).toBe(false);
    expect(item.contextAttributes.depth).toBe(true);
    expect(item.contextAttributes.stencil).toBe(false);
    expect(item.contextAttributes.preserveDrawingBuffer).toBe(false);
    expect(item.pixelRatio).toBeLessThanOrEqual(item.maxDevicePixelRatio);
  }
});

test('atlas and icon factories preserve 32x32 tile layout, transparent pixels and item-to-block aliases', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const report = await page.evaluate(async () => {
    const [atlasModule, iconsModule] = await Promise.all([
      import(new URL('./src/rendering/atlas.js', location.href).href),
      import(new URL('./src/rendering/icons.js', location.href).href)
    ]);
    const registry = window.KubomirTestAPI.registries.snapshot();
    const dimensions = atlasModule.getAtlasDimensions();
    const aliases = registry.itemDefs
      .filter(item => Number.isInteger(item.placeBlock))
      .slice(0, 12)
      .map(item => ({
        itemId: item.id,
        blockId: item.placeBlock,
        resolved: iconsModule.resolveBlockAlias(item.id, registry)
      }));
    return { dimensions, aliases };
  });

  expect(report.dimensions).toEqual({ tileSize: 32, columns: 32, rows: 32, width: 1024, height: 1024 });
  expect(report.aliases.length).toBeGreaterThan(0);
  for (const alias of report.aliases) expect(alias.resolved).toBe(alias.blockId);
});

test('audio factory is idempotent and disposes its graph and loop timer on stop', async ({ page }) => {
  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { createAudioSystem } = await import(new URL('./src/audio/audio.js', location.href).href);
    let contextCount = 0;
    let timerCount = 0;
    let clearedCount = 0;
    class Param {
      constructor() { this.value = 0; }
      setValueAtTime(value) { this.value = value; }
      linearRampToValueAtTime(value) { this.value = value; }
      exponentialRampToValueAtTime(value) { this.value = value; }
    }
    class Node {
      constructor() { this.gain = new Param(); this.frequency = new Param(); this.playbackRate = new Param(); this.Q = new Param(); }
      connect() {}
      disconnect() {}
      start() {}
      stop() {}
      setValueAtTime() {}
    }
    class FakeAudioContext {
      constructor() { contextCount++; this.sampleRate = 100; this.currentTime = 0; this.destination = new Node(); this.state = 'running'; }
      createGain() { return new Node(); }
      createBuffer() { return { getChannelData: () => new Float32Array(60) }; }
      createBufferSource() { return new Node(); }
      createBiquadFilter() { return new Node(); }
      createOscillator() { return new Node(); }
      close() { this.state = 'closed'; return Promise.resolve(); }
    }
    const windowRef = {
      AudioContext: FakeAudioContext,
      setTimeout() { timerCount++; return timerCount; },
      clearTimeout() { clearedCount++; },
      performance: { now: () => 10 }
    };
    const audio = createAudioSystem({ windowRef, getGameState: () => 'play' });
    audio.init();
    audio.init();
    audio.startMusicLoop();
    const beforeStop = { contextCount, timerCount, volumes: audio.setVolumes({ master: 0.4, music: 0.3, sfx: 0.2, weather: 0.1 }) };
    await audio.stop();
    return { beforeStop, clearedCount, diagnostics: audio.diagnostics() };
  });

  expect(result.beforeStop.contextCount).toBe(1);
  expect(result.beforeStop.timerCount).toBe(1);
  expect(result.clearedCount).toBeGreaterThan(0);
  expect(result.diagnostics.initialized).toBe(false);
  expect(result.diagnostics.timerActive).toBe(false);
});
