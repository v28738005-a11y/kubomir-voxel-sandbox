'use strict';

const { test, expect } = require('@playwright/test');

test('production save queue serializes writes, skips stale snapshots and persists urgent fallback', async ({ page }) => {
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const result = await page.evaluate(async () => {
    const {createPersistenceSystem}=await import(new URL('./src/core/persistence.js',location.href).href);
    const deferredReads=[],committed=[],local=new Map(),storageWrites=[];
    const fakeIdb={
      transaction(_name,mode) {
        if(mode!=='readwrite')throw new Error('unexpected transaction mode');
        const pending=[];
        const tx={
          objectStore(){return {put(value,key){pending.push([key,value]);}};}
        };
        Object.defineProperty(tx,'oncomplete',{set(fn){queueMicrotask(()=>{committed.push(...pending);if(fn)fn();});}});
        Object.defineProperty(tx,'onerror',{set(){}});
        Object.defineProperty(tx,'onabort',{set(){}});
        return tx;
      }
    };
    const storage={
      getItem(key){return local.has(key)?local.get(key):null;},
      setItem(key,value){local.set(key,String(value));storageWrites.push([key,String(value)]);}
    };
    const idbGet=key=>new Promise(resolve=>deferredReads.push({key,resolve}));
    const api=createPersistenceSystem({
      saveKey:'kubomir-save-v3',saveSchema:11,defs:[],items:[],stackMax:()=>64,
      chunkHeight:192,blockCount:1024,LIQ:[],
      getLocalStorage:()=>storage,getIndexedDB:()=>null,onStatus(){},onMessage(){}
    });
    const initial=api.encode({v:11,seed:1,savedAt:10,mods:[]});
    api.configureAdapters({idb:fakeIdb,idbGet,localStorage:storage,saveRaw:initial});
    const older=api.encode({v:11,seed:1,savedAt:20,mods:[]});
    const newest=api.encode({v:11,seed:1,savedAt:30,mods:[]});
    const acceptedOlder=api.persist(older,false);
    const acceptedNewest=api.persist(newest,true);
    for(let i=0;i<100&&deferredReads.length<2;i++)await Promise.resolve();
    const backupReads=deferredReads.map(item=>item.key);
    deferredReads.forEach(item=>item.resolve(null));
    await api.flush();
    const mainWrites=committed.filter(([key])=>key==='kubomir-save-v3');
    const emergency=storage.getItem('kubomir-save-v3');
    const third=api.encode({v:11,seed:1,savedAt:40,mods:[]});
    const acceptedThird=api.persist(third,false);
    await api.flush();
    return {
      acceptedOlder,acceptedNewest,acceptedThird,backupReads,
      mainWrites:mainWrites.map(([,value])=>value),
      finalWrites:committed.filter(([key])=>key==='kubomir-save-v3').map(([,value])=>value),
      emergency,finalRaw:api.snapshot().saveRaw,
      backupWriteCount:storageWrites.filter(([key])=>key.includes('-bak-')).length
    };
  });
  expect(result.acceptedOlder).toBe(true);
  expect(result.acceptedNewest).toBe(true);
  expect(result.acceptedThird).toBe(true);
  expect(result.backupReads).toEqual(['kubomir-save-v3-bak-1','kubomir-save-v3-bak-2']);
  expect(result.mainWrites).toHaveLength(1);
  expect(result.mainWrites[0]).toBe(result.emergency);
  expect(result.finalWrites).toHaveLength(2);
  expect(result.finalRaw).toBe(result.finalWrites[1]);
  expect(result.backupWriteCount).toBe(1);
});

test('storage initialization restores the newest valid local emergency snapshot over stale IndexedDB', async ({ page }) => {
  await page.goto('/',{waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createPersistenceSystem}=await import(new URL('./src/core/persistence.js',location.href).href);
    const idbWrites=[];
    const idb={transaction(){return {objectStore(){return {put(){}};}};}};
    const local=new Map();
    const storage={
      getItem(key){return local.get(key)||null;},
      setItem(key,value){local.set(key,String(value));}
    };
    const api=createPersistenceSystem({
      saveKey:'kubomir-save-v3',saveSchema:11,defs:[],items:[],stackMax:()=>64,
      chunkHeight:192,blockCount:1024,LIQ:[],
      getLocalStorage:()=>storage,getIndexedDB:()=>null,onStatus(){},onMessage(){}
    });
    const older=api.encode({v:11,seed:1,savedAt:100,mods:[]});
    const newer=api.encode({v:11,seed:1,savedAt:200,mods:[]});
    local.set('kubomir-save-v3',newer);
    api.configureAdapters({
      idb, idbOpen:()=>idb,
      idbGet:async key=>key==='kubomir-save-v3'?older:null,
      idbPut:async(key,value)=>{idbWrites.push([key,value]);return true;},
      localStorage:storage
    });
    await api.initialize();
    return {snapshot:api.snapshot(),idbWrites,newer,older};
  });
  expect(result.snapshot.saveRaw).toBe(result.newer);
  expect(result.idbWrites).toEqual([['kubomir-save-v3',result.newer]]);
  expect(result.newer).not.toBe(result.older);
});
