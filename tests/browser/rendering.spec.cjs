'use strict';

const { test, expect } = require('@playwright/test');

test('rendering and audio feature modules expose explicit factory boundaries', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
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
  await page.goto('/', { waitUntil: 'domcontentloaded' });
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
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.KubomirCoreState?.registries?.items);
  const report = await page.evaluate(async () => {
    const [atlasModule, iconsModule] = await Promise.all([
      import(new URL('./src/rendering/atlas.js', location.href).href),
      import(new URL('./src/rendering/icons.js', location.href).href)
    ]);
    const source=window.KubomirCoreState.registries;
    const registry={
      blocks:Object.keys(source.blocks||{}).filter(key=>source.blocks[key]).map(key=>({id:Number(key)})),
      itemDefs:Object.keys(source.items||{}).filter(key=>source.items[key]).map(key=>({
        id:Number(key),placeBlock:source.items[key].placeBlock
      }))
    };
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
  await page.goto('/', { waitUntil: 'domcontentloaded' });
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


test('renderer factory configures WebGL once, owns scene groups and resizes all cameras', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { createRenderer } = await import(new URL('./src/rendering/scene.js', location.href).href);
    const received = {};
    class Scene {
      constructor() { this.children = []; this.fog = null; }
      add(...objects) { this.children.push(...objects); }
    }
    class Camera {
      constructor(fov, aspect, near, far) {
        this.fov=fov; this.aspect=aspect; this.near=near; this.far=far;
        this.rotation={order:'XYZ'};
        this.position={set:(x,y,z)=>{this.positionValue=[x,y,z];}};
        this.updateProjectionMatrix=()=>{this.updated=(this.updated||0)+1;};
      }
    }
    class Fog { constructor(color, near, far) { this.color=color; this.near=near; this.far=far; } }
    class Light { constructor(color, intensity) { this.color=color; this.intensity=intensity; } }
    class WebGLRenderer {
      constructor(options) {
        received.options=options;
        this.domElement=options.canvas;
        this.shadowMap={enabled:true};
        this.capabilities={getMaxAnisotropy:()=>8};
      }
      setPixelRatio(value) { received.pixelRatio=value; }
      setSize(width,height) {
        this.domElement.width=width; this.domElement.height=height;
        received.size=[width,height];
      }
      getContext() { return {isContextLost:()=>false}; }
      dispose() { received.disposed=true; }
    }
    const THREE={
      Scene, PerspectiveCamera:Camera, Fog,
      AmbientLight:Light, DirectionalLight:Light, WebGLRenderer
    };
    const canvas=document.createElement('canvas');
    const appElement={clientWidth:320,clientHeight:180};
    const system=createRenderer({
      THREE,canvas,appElement,deviceMemory:4,devicePixelRatio:2
    });
    const resized=system.resize();
    const beforeDispose=system.diagnostics();
    system.dispose();
    return {
      options:received.options,
      pixelRatio:received.pixelRatio,
      size:received.size,
      resized,
      cameraAspect:system.camera.aspect,
      handAspect:system.handCam.aspect,
      scenes:[system.scene,system.skyScene,system.handScene].map(scene=>scene.children.length),
      cameraOrder:[system.camera.rotation.order,system.skyCamera.rotation.order],
      fog:system.scene.fog && [system.scene.fog.near,system.scene.fog.far],
      beforeDispose,
      disposed:received.disposed,
      shadowsEnabled:system.renderer.shadowMap.enabled
    };
  });

  expect(result.options.antialias).toBe(false);
  expect(result.options.preserveDrawingBuffer).toBe(false);
  expect(result.pixelRatio).toBe(1.1);
  expect(result.size).toEqual([320,180]);
  expect(result.resized).toEqual({width:320,height:180});
  expect(result.cameraAspect).toBeCloseTo(320/180);
  expect(result.handAspect).toBeCloseTo(320/180);
  expect(result.scenes).toEqual([3,0,0]);
  expect(result.cameraOrder).toEqual(['YXZ','YXZ']);
  expect(result.fog).toEqual([40,120]);
  expect(result.beforeDispose.contextLost).toBe(false);
  expect(result.disposed).toBe(true);
  expect(result.shadowsEnabled).toBe(false);
});

test('WebGL context lost/restored events are handled without disabling the game loop', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.KubomirStartupAudit?.snapshot().ready === true);
  const state = await page.evaluate(() => {
    const canvas=document.getElementById('c');
    const lost=new Event('webglcontextlost',{cancelable:true});
    canvas.dispatchEvent(lost);
    const recoveryShown=!!document.getElementById('runtimeRecovery');
    const restored=new Event('webglcontextrestored');
    canvas.dispatchEvent(restored);
    return {
      prevented:lost.defaultPrevented,
      recoveryShown,
      recoveryCleared:!document.getElementById('runtimeRecovery')
    };
  });
  expect(state.prevented).toBe(true);
  expect(state.recoveryShown).toBe(true);
  expect(state.recoveryCleared).toBe(true);
});


test('chunk mesher tracks rendered chunks and renderer disposal clears them without world access', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const result = await page.evaluate(async () => {
    const { createChunkMesher } = await import(new URL('./src/rendering/scene.js', location.href).href);
    const mesher = createChunkMesher({
      THREE:{},
      scene:{add(){},remove(){}},
      solidMat:{},waterMat:{},
      K:(cx,cz)=>cx+','+cz,
      CS:16,H:192,
      ID:{},defs:[],
      OPAQUE:new Uint8Array(256),
      PART:new Uint8Array(256),
      T:{},
      partBoxes:()=>[],
      getQuality:()=>2
    });
    const chunk={
      cx:0,cz:0,
      d:new Uint8Array(16*16*192),
      lights:[],
      top:new Uint8Array(16*16),
      meshed:false
    };
    const world={chunks:new Map([['0,0',chunk]])};
    mesher.meshChunk(world,chunk);
    const before=mesher.diagnostics();
    mesher.disposeAll();
    return {
      before,
      after:mesher.diagnostics(),
      meshed:chunk.meshed
    };
  });
  expect(result.before.trackedChunks).toBe(1);
  expect(result.after.trackedChunks).toBe(0);
  expect(result.meshed).toBe(true);
});
