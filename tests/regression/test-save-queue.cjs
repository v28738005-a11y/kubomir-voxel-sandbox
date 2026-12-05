'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const root = path.resolve(__dirname, '../..');
const source = fs.readFileSync(path.join(root, 'src/core/game.js'), 'utf8');
const start = source.indexOf('function persistSave(str,urgent){');
const end = source.indexOf('\nfunction snapshotDimension', start);
assert.ok(start >= 0 && end > start, 'production persistSave function exists');

const deferredReads = [];
const committed = [];
const local = new Map();
const store = {
  transaction(_name, mode) {
    assert.strictEqual(mode, 'readwrite');
    const puts = [];
    const tx = {
      objectStore() {
        return { put(value, key) { puts.push([key, value]); } };
      }
    };
    Object.defineProperty(tx, 'oncomplete', {
      set(fn) {
        queueMicrotask(() => {
          committed.push(...puts);
          if (typeof fn === 'function') fn();
        });
      }
    });
    Object.defineProperty(tx, 'onerror', { set() {} });
    Object.defineProperty(tx, 'onabort', { set() {} });
    return tx;
  }
};
const context = {
  idb: store,
  saveRaw: 'previous-valid-save________________',
  lastBak: 0,
  saveWriteQueue: Promise.resolve(),
  saveRevision: 0,
  SAVE_KEY: 'kubomir-save-v3',
  BAK_KEYS: ['save-bak-1', 'save-bak-2', 'save-bak-3'],
  saveOk: value => typeof value === 'string' && value.length >= 20,
  saveStatus() {},
  showMsg() {},
  rotateLocalBackups() {},
  idbGet(key) { return new Promise(resolve => deferredReads.push({ key, resolve })); },
  localStorage: {
    setItem(key, value) { local.set(key, value); },
    getItem(key) { return local.get(key) || null; }
  },
  Promise, Date, Math, Number, String, Object, Array, console, queueMicrotask
};
vm.createContext(context);
vm.runInContext(source.slice(start, end) + '\nthis.persist = persistSave;', context, { timeout: 3000 });

(async () => {
  const older = 'older-snapshot-that-is-valid-and-long-enough';
  const newest = 'newest-snapshot-that-is-valid-and-long-enough';
  // Enqueue an ordinary autosave, then an urgent newer save before the first write starts.
  assert.strictEqual(context.persist(older, false), true);
  assert.strictEqual(context.persist(newest, true), true);
  for (let i=0;i<20&&deferredReads.length<2;i++) await Promise.resolve();
  // The stale queued write must be skipped; only the newest write asks for backup reads.
  assert.strictEqual(deferredReads.length, 2, 'superseded save does not start IndexedDB backup reads');
  deferredReads.forEach(r => r.resolve(null));
  await context.saveWriteQueue;

  const mainWrites = committed.filter(([key]) => key === context.SAVE_KEY);
  assert.strictEqual(mainWrites.length, 1, 'only one main IndexedDB save is committed');
  assert.strictEqual(mainWrites[0][1], newest, 'the newest snapshot wins the save queue');
  assert.strictEqual(local.get(context.SAVE_KEY), newest, 'urgent snapshot is synchronously available in localStorage');
  assert.strictEqual(context.saveRaw, newest, 'saveRaw remains aligned with the newest snapshot');

  // A subsequent save is also serialized after the previous transaction.
  const later = 'later-snapshot-that-is-valid-and-long-enough';
  assert.strictEqual(context.persist(later, false), true);
  for (let i=0;i<20&&committed.filter(([key])=>key===context.SAVE_KEY).length<2;i++) await Promise.resolve();
  assert.strictEqual(deferredReads.length, 2, 'backup reads are not repeated inside the five-minute backup interval');
  await context.saveWriteQueue;
  const finalMainWrites = committed.filter(([key]) => key === context.SAVE_KEY);
  assert.strictEqual(finalMainWrites.length, 2, 'second current save is committed after the first');
  assert.strictEqual(finalMainWrites[1][1], later, 'latest subsequent save is last in IndexedDB');

  // Startup must prefer a newer valid emergency local snapshot over an older valid IDB primary.
  const initStart=source.indexOf('async function initStorage()');
  const initEnd=source.indexOf('\nfunction rotateLocalBackups',initStart);
  assert.ok(initStart>=0&&initEnd>initStart,'production initStorage function exists');
  const idbPrimary=JSON.stringify({v:11,seed:1,savedAt:100});
  const localNewest=JSON.stringify({v:11,seed:1,savedAt:200});
  const initWrites=[];
  const initContext={
    idb:null,saveRaw:null,SAVE_KEY:'kubomir-save-v3',BAK_KEY:'kubomir-save-v3-bak',
    BAK_KEYS:['save-bak-1','save-bak-2','save-bak-3'],
    idbOpen:async()=>({database:true}),
    idbGet:async key=>key==='kubomir-save-v3'?idbPrimary:null,
    idbPut:async(key,value)=>{initWrites.push([key,value]);return true;},
    saveOk:value=>{try{const x=JSON.parse(value);return !!x&&x.v===11;}catch(e){return false;}},
    localStorage:{getItem:key=>key==='kubomir-save-v3'?localNewest:null},
    Promise,JSON,Object,Array,Number,String
  };
  vm.createContext(initContext);
  vm.runInContext(source.slice(initStart,initEnd)+'\nthis.initStorage=initStorage;',initContext,{timeout:3000});
  await initContext.initStorage();
  assert.strictEqual(initContext.saveRaw,localNewest,'startup loads the fresher local emergency save');
  assert.deepStrictEqual(initWrites,[[initContext.SAVE_KEY,localNewest]],'fresher local save repairs the stale IndexedDB primary');
  console.log('Kubomir save queue regression passed: ordered writes, urgent fallback and newest-save recovery.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
