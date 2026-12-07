'use strict';

const assert = require('node:assert/strict');

async function main() {
  const [atlas, icons, scene, hand, audio] = await Promise.all([
    import('../../src/rendering/atlas.js'),
    import('../../src/rendering/icons.js'),
    import('../../src/rendering/scene.js'),
    import('../../src/rendering/hand.js'),
    import('../../src/audio/audio.js')
  ]);
  assert.strictEqual(typeof atlas.createAtlas, 'function');
  assert.deepStrictEqual(atlas.getAtlasDimensions(), {
    tileSize:32, columns:32, rows:32, width:1024, height:1024
  });
  assert.strictEqual(typeof icons.createIconSystem, 'function');
  assert.strictEqual(typeof icons.resolveBlockAlias, 'function');
  assert.strictEqual(typeof scene.createRenderer, 'function');
  assert.strictEqual(typeof scene.getRendererSettings, 'function');
  assert.strictEqual(typeof scene.createChunkMesher, 'function');
  assert.strictEqual(typeof hand.createHandSystem, 'function');
  assert.strictEqual(typeof hand.classifyHeldItem, 'function');
  assert.strictEqual(typeof audio.createAudioSystem, 'function');

  assert.deepStrictEqual(
    [1,4,8].map(deviceMemory => scene.getRendererSettings({deviceMemory,devicePixelRatio:2.5}))
      .map(value => [value.maxRenderDistance,value.maxDevicePixelRatio,value.contextAttributes.antialias]),
    [[4,1,false],[6,1.1,false],[8,1.25,false]]
  );
  const blocks = new Set([1,4,7]);
  const alias = icons.resolveBlockAlias(40,{blocks:[1,4,7].map(id=>({id})),itemDefs:[{id:40,placeBlock:4}]});
  assert.strictEqual(alias,4);

  console.log('Rendering and audio ESM boundaries passed.');
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
