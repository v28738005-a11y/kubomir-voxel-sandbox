'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');
const root = path.resolve(__dirname, '../..');
const core = fs.readFileSync(path.join(root, 'src/core/game.js'), 'utf8');
const mod = fs.readFileSync(path.join(root, 'src/systems/adventure.js'), 'utf8');
const expansion = fs.readFileSync(path.join(root, 'src/content/registries-expansion.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');

assert.match(mod, /const VERSION = '12\.5\.0'/);
assert.match(html, /Кубомир v12\.5\.0/);
assert.match(readme, /Кубомир v12\.5\.0/);
assert.match(mod, /const DUNGEON_ARCHETYPES = \[\s*\{ key:'skull_crypt'/);
assert.match(mod, /key:'lost_library'/);
assert.match(mod, /key:'buried_labyrinth'/);
assert.match(mod, /key:'magma_foundry'/);
assert.match(mod, /key:'piglin_barracks'/);
assert.match(mod, /key:'soul_temple'/);
assert.match(mod, /key:'void_observatory'/);
assert.match(mod, /key:'dragon_citadel'/);
assert.match(mod, /key:'abyss_bridges'/);
assert.match(mod, /key:'sky_temple'/);
assert.match(mod, /key:'crystal_garden'/);
assert.match(mod, /key:'wind_tower'/);
assert.match(mod, /function chooseDungeonSite\(w, archetype, slot\)/);
assert.match(mod, /function buildDungeon\(w, site\)/);
assert.match(mod, /forest_deer/);
assert.match(mod, /function tameTarget/);
assert.match(mod, /function spawnWildlife/);
assert.match(mod, /villageReputationById/);
assert.match(mod, /village_raid/);
assert.match(mod, /rift_surge/);
assert.match(mod, /function spawnCaravanVisual/);
assert.match(mod, /function snapshot\(\)/);
assert.match(mod, /mapExplored/);

// Ensure the registry has one inventory bed item and eight hidden oriented block parts.
assert.match(core, /BED_FOOT_0:240[\s\S]*BED_HEAD_0:244/);
assert.match(core, /for\(let d=0;d<4;d\+\+\)\{\s*def\(ID\.BED_FOOT_0\+d/);
assert.match(core, /function placeBedCells/);
assert.match(core, /function removeBedPair/);
assert.match(core, /function bedPartInfo/);
assert.match(core, /point\.bed=\{x:info\.x,y:info\.y,z:info\.z,dir:info\.dir\}/);
assert.match(core, /if\(spawnPoint\.bed\)[\s\S]{0,330}BED_HEAD_0/);
assert.match(core, /saved\.sp\.bed[\s\S]{0,280}dir:/);
assert.match(core, /const B=\[\[0,0,0,1,\.12,1\],\[0,\.12,0,1,\.56,1\]\]/);
assert.match(core, /if\(isBedPart\(id\)\)removeBedPair\(t\.x,t\.y,t\.z,id\)/);
assert.match(core, /return \(b===ID\.AIR\|\|\(defs\[b\]&&defs\[b\]\.cross\)\)&&SOLID\[below\]/);

// Run the actual production bed-placement and pair-resolution functions in a small world stub.
const begin = core.indexOf('function isBedPart(id)');
const end = core.indexOf('\nfunction placeBlock()', begin);
assert(begin >= 0 && end > begin, 'bed helper functions found');
const bedSource = core.slice(begin, end);
const yawStart = core.indexOf('function yawFace()');
const yawEnd = core.indexOf('\nfunction ', yawStart + 10);
const yawSource = core.slice(yawStart, yawEnd > yawStart ? yawEnd : core.indexOf('\n\n', yawStart));
const ID = { AIR: 0, BED: 46, BED_FOOT_0: 240, BED_HEAD_0: 244, BED_HEAD_3: 247 };
const FD = [[0,-1],[1,0],[0,1],[-1,0]];
const blocks = new Map();
const key = (x,y,z) => `${x},${y},${z}`;
const world = {
  loaded: () => true,
  genChunk: () => {},
  get: (x,y,z) => blocks.get(key(x,y,z)) || ID.AIR,
  setBlock: (x,y,z,id) => { blocks.set(key(x,y,z),id); return true; }
};
const SOLID = new Uint8Array(1024); SOLID[1] = 1;
const PART = new Uint8Array(1024), LIQ = new Uint8Array(1024);
const defs = [];
const ctx = { ID, FD, ID, H: 192, P: {x:40,y:5,z:40,yaw:0}, world, SOLID, PART, LIQ, defs, spawnPoint: null, Math };
vm.createContext(ctx);
vm.runInContext(bedSource + '\n' + yawSource + '\nthis.isBedPart=isBedPart;this.bedPartInfo=bedPartInfo;this.placeBedCells=placeBedCells;this.removeBedPair=removeBedPair;this.yawFace=yawFace;', ctx, { timeout: 3000 });

// Each of four orientations occupies two adjacent cells and both halves resolve to one bed.
for (let dir=0; dir<4; dir++) {
  blocks.clear();
  const support = FD[dir]; blocks.set(key(10,5,10),1); blocks.set(key(10+support[0],5,10+support[1]),1);
  ctx.P.yaw = [0, Math.PI*1.5, Math.PI, Math.PI*.5][dir];
  const expected = dir;
  assert.strictEqual(ctx.yawFace(), expected, `orientation ${dir}`);
  assert.strictEqual(ctx.placeBedCells(10,6,10), true, `placement ${dir}`);
  const foot = ID.BED_FOOT_0 + dir, head = ID.BED_HEAD_0 + dir;
  const d = FD[dir];
  assert.strictEqual(world.get(10,6,10), foot, 'foot cell placed');
  assert.strictEqual(world.get(10+d[0],6,10+d[1]), head, 'head cell placed');
  const fromFoot = ctx.bedPartInfo(10,6,10,foot);
  const fromHead = ctx.bedPartInfo(10+d[0],6,10+d[1],head);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(fromFoot)), {x:10,y:6,z:10,dir,hx:10+d[0],hz:10+d[1]});
  assert.deepStrictEqual(JSON.parse(JSON.stringify(fromHead)), JSON.parse(JSON.stringify(fromFoot)));
  ctx.spawnPoint = {x:10.5,y:6,z:10.5,bed:{x:10,y:6,z:10,dir}};
  ctx.removeBedPair(10+d[0],6,10+d[1],head);
  assert.strictEqual(world.get(10,6,10),ID.AIR,'breaking head removes foot');
  assert.strictEqual(world.get(10+d[0],6,10+d[1]),head,'caller removes the targeted head block itself');
  assert.strictEqual(ctx.spawnPoint,null,'breaking either half clears respawn point');
}

// A water-filled cell or missing support blocks placement; no partial bed may remain.
blocks.clear(); ctx.P.yaw=0;
blocks.set(key(10,5,10),1); blocks.set(key(11,5,10),1);
blocks.set(key(11,6,10),9); // liquid in the head cell
assert.strictEqual(ctx.placeBedCells(10,6,10), false, 'bed cannot overwrite water');
assert.strictEqual(world.get(10,6,10),ID.AIR,'failed placement leaves no foot half');
assert.strictEqual(world.get(11,6,10),9,'failed placement preserves the fluid cell');
blocks.clear(); blocks.set(key(10,5,10),1); blocks.set(key(11,5,10),1); SOLID[1]=0;
assert.strictEqual(ctx.placeBedCells(10,6,10), false, 'both bed cells need solid support');

assert.match(core, /const VC=512,MC=384/);
assert.match(core, /const RC=192/);
assert.match(core, /const ORC=256/);
assert.match(core, /const TC=320/);
assert.match(core, /const SC=192/);
assert.match(core, /const OC=320/);
assert.match(core, /seed\+1700\)<\.94/);
assert.match(core, /seed\+1800\)<\.96/);
assert.match(core, /seed\+2070\)<\.95/);
assert.match(expansion, /const cell=384,reach=172/);
assert.match(expansion, /if\(roll>\.12\)continue/);

console.log(JSON.stringify({
  release: '12.5.0',
  v11DungeonBlueprints: 12,
  bed: { orientations: 4, twoBlocks: true, pairBreaking: true, respawnClearsOnBreak: true, rejectsWater: true, requiresTwoSupports: true },
  structureGeneration: { widerRegions: true, lowerSpawnProbabilities: true },
  livingWorld: { wildlife: true, taming: true, perVillageReputation: true, worldEvents: true, mapFog: true, physicalCaravan: true }
}, null, 2));
