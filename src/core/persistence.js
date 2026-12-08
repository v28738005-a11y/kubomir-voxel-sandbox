/* Versioned save encoding, validation and durable write queue. */
export function createPersistenceSystem(context = {}) {
  const {
    saveKey = 'kubomir-save-v3',
    saveSchema = 11,
    defs = [],
    items = [],
    stackMax = () => 64,
    chunkHeight = 192,
    blockCount = 1024,
    LIQ = [],
    getLocalStorage = () => globalThis.localStorage,
    getIndexedDB = () => globalThis.indexedDB,
    onStatus = () => {},
    onMessage = () => {},
    now = () => Date.now()
  } = context;

  const backupKey = saveKey + '-bak';
  const backupKeys = [saveKey + '-bak-1', saveKey + '-bak-2', saveKey + '-bak-3'];
  let idb = null;
  let saveRaw = null;
  let lastBackup = 0;
  let saveWriteQueue = Promise.resolve();
  let saveRevision = 0;
  let adapters = null;

  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let n=0;n<256;n++) {
      let c=n;
      for(let k=0;k<8;k++) c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);
      table[n]=c>>>0;
    }
    return table;
  })();
  const encoder = new TextEncoder();

  function storage() {
    return adapters && adapters.localStorage ? adapters.localStorage : getLocalStorage();
  }

  function crc32(text) {
    const bytes=encoder.encode(text);
    let crc=0xffffffff;
    for(let i=0;i<bytes.length;i++) crc=(crc>>>8)^crcTable[(crc^bytes[i])&255];
    return ((crc^0xffffffff)>>>0).toString(16).padStart(8,'0');
  }

  function encode(payload) {
    const body=JSON.stringify(payload);
    return JSON.stringify(Object.assign({},payload,{crc:crc32(body)}));
  }

  function validStack(stack) {
    return stack===null || !!(
      stack && Number.isInteger(stack.id) && (defs[stack.id]||items[stack.id]) &&
      Number.isFinite(stack.n) && stack.n>=1 && stack.n<=stackMax(stack.id)
    );
  }

  function valid(raw) {
    try {
      const save=JSON.parse(raw);
      if(!save || (save.v!==undefined&&(typeof save.v!=='number'||save.v<4||save.v>saveSchema)) ||
         !Number.isFinite(save.seed) || !Array.isArray(save.mods) || save.mods.length>100000) return false;
      if(save.v>=8) {
        if(save.crc===undefined) {
          if(save.v>=saveSchema)return false;
        } else {
          if(typeof save.crc!=='string'||!/^[0-9a-f]{8}$/i.test(save.crc))return false;
          const payload=Object.assign({},save);delete payload.crc;
          if(crc32(JSON.stringify(payload))!==save.crc.toLowerCase())return false;
        }
      }
      if(save.dimension!==undefined&&!['overworld','nether','end','aether'].includes(save.dimension))return false;
      if(save.dims!==undefined) {
        if(!save.dims||typeof save.dims!=='object'||Array.isArray(save.dims))return false;
        for(const name of Object.keys(save.dims)){
          const dimension=save.dims[name];
          if(!['overworld','nether','end','aether'].includes(name)||!dimension||typeof dimension!=='object'||
             !Array.isArray(dimension.mods)||dimension.mods.length>100000||
             !Array.isArray(dimension.tiles)||dimension.tiles.length>100000||
             !Array.isArray(dimension.crops)||dimension.crops.length>100000||
             !Array.isArray(dimension.flows)||dimension.flows.length>4096||
             !Array.isArray(dimension.drops)||dimension.drops.length>512)return false;
        }
      }
      if(save.mode!==undefined&&save.mode!=='survival'&&save.mode!=='creative')return false;
      for(const entry of save.mods) {
        if(!Array.isArray(entry)||entry.length<3||!Number.isInteger(entry[0])||!Number.isInteger(entry[1])||
           Math.abs(entry[0])>1000000||Math.abs(entry[1])>1000000||!Array.isArray(entry[2])||entry[2].length>chunkHeight)return false;
        for(const item of entry[2]) {
          if(!Array.isArray(item)||item.length<2||!Number.isInteger(item[0])||item[0]<0||item[0]>=chunkHeight||
             !Number.isInteger(item[1])||item[1]<0||item[1]>=blockCount||!defs[item[1]])return false;
        }
      }
      if(save.inv!==undefined&&(!Array.isArray(save.inv)||save.inv.length>36||!save.inv.every(validStack)))return false;
      if(save.armor!==undefined&&(!Array.isArray(save.armor)||save.armor.length>4||!save.armor.every(validStack)))return false;
      if(save.off!==undefined&&!validStack(save.off))return false;
      if(save.pos!==undefined&&(!Array.isArray(save.pos)||save.pos.length<5||!save.pos.slice(0,5).every(Number.isFinite)||
        Math.abs(save.pos[0])>1000000||Math.abs(save.pos[2])>1000000))return false;
      if(save.stats!==undefined&&(!Array.isArray(save.stats)||save.stats.length<3||!save.stats.slice(0,3).every(Number.isFinite)))return false;
      if(save.sp!==undefined&&save.sp!==null&&(!Number.isFinite(save.sp.x)||!Number.isFinite(save.sp.y)||!Number.isFinite(save.sp.z)))return false;
      if(save.tiles!==undefined) {
        if(!Array.isArray(save.tiles)||save.tiles.length>100000)return false;
        for(const entry of save.tiles) {
          if(!Array.isArray(entry)||typeof entry[0]!=='string'||!entry[1]||typeof entry[1]!=='object')return false;
          const tile=entry[1];
          if(tile.chest) {
            if(!Array.isArray(tile.slots)||tile.slots.length!==27||!tile.slots.every(validStack))return false;
          } else if(!validStack(tile.in)||!validStack(tile.fuel)||!validStack(tile.out)||
            ![tile.burn,tile.burnMax,tile.cook].every(value=>Number.isFinite(value)&&value>=0))return false;
        }
      }
      if(save.crops!==undefined) {
        if(!Array.isArray(save.crops)||save.crops.length>100000)return false;
        for(const entry of save.crops)if(!Array.isArray(entry)||typeof entry[0]!=='string'||!Number.isFinite(entry[1])||entry[1]<0)return false;
      }
      if(save.flows!==undefined) {
        if(!Array.isArray(save.flows)||save.flows.length>4096)return false;
        for(const entry of save.flows)if(!Array.isArray(entry)||typeof entry[0]!=='string'||!entry[1]||
          !LIQ[entry[1].b]||![entry[1].x,entry[1].y,entry[1].z,entry[1].level].every(Number.isFinite)||
          !Number.isInteger(entry[1].x)||!Number.isInteger(entry[1].y)||!Number.isInteger(entry[1].z))return false;
      }
      if(save.drops!==undefined) {
        if(!Array.isArray(save.drops)||save.drops.length>512)return false;
        for(const entry of save.drops)if(!Array.isArray(entry)||entry.length<12||!Number.isInteger(entry[0])||
          (!defs[entry[0]]&&!items[entry[0]])||!Number.isFinite(entry[1])||entry[1]<1||entry[1]>stackMax(entry[0])||
          !entry.slice(2,11).every(Number.isFinite))return false;
      }
      if(save.settings!==undefined&&(!save.settings||!Number.isFinite(save.settings.rd)||
        !Number.isFinite(save.settings.volume)||!Number.isFinite(save.settings.quality)))return false;
      if(save.wx!==undefined&&(!save.wx||!Number.isFinite(save.wx.s)||!Number.isFinite(save.wx.t)||!Number.isFinite(save.wx.m)))return false;
      return true;
    } catch(error) {
      return false;
    }
  }

  function openDatabase() {
    if(adapters&&typeof adapters.idbOpen==='function')return Promise.resolve(adapters.idbOpen());
    return new Promise(resolve=>{
      try {
        const request=getIndexedDB().open('kubomir',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('s');
        request.onsuccess=()=>resolve(request.result);
        request.onerror=request.onblocked=()=>resolve(null);
      } catch(error) { resolve(null); }
    });
  }

  function getFromDatabase(key) {
    if(adapters&&typeof adapters.idbGet==='function')return Promise.resolve(adapters.idbGet(key));
    return new Promise(resolve=>{
      if(!idb)return resolve(null);
      try {
        const request=idb.transaction('s').objectStore('s').get(key);
        request.onsuccess=()=>resolve(request.result||null);
        request.onerror=()=>resolve(null);
      } catch(error) { resolve(null); }
    });
  }

  function putToDatabase(key,value) {
    if(adapters&&typeof adapters.idbPut==='function')return Promise.resolve(adapters.idbPut(key,value));
    return new Promise(resolve=>{
      if(!idb)return resolve(false);
      try {
        const transaction=idb.transaction('s','readwrite');
        transaction.objectStore('s').put(value,key);
        transaction.oncomplete=()=>resolve(true);
        transaction.onerror=transaction.onabort=()=>resolve(false);
      } catch(error) { resolve(false); }
    });
  }

  function deleteFromDatabase(key) {
    return new Promise(resolve=>{
      if(!idb)return resolve(false);
      try {
        const transaction=idb.transaction('s','readwrite');
        transaction.objectStore('s').delete(key);
        transaction.oncomplete=()=>resolve(true);
        transaction.onerror=transaction.onabort=()=>resolve(false);
      } catch(error) { resolve(false); }
    });
  }

  async function initialize() {
    idb=await openDatabase();
    let raw=await getFromDatabase(saveKey);
    if(!raw||!valid(raw)) {
      const candidates=[];
      for(const key of backupKeys)candidates.push(await getFromDatabase(key));
      candidates.push(await getFromDatabase(backupKey));
      raw=candidates.find(value=>value&&valid(value))||null;
      if(raw)console.warn('save: restored from backup');
    }
    try {
      const localCandidates=[
        storage().getItem(saveKey),
        ...backupKeys.map(key=>storage().getItem(key)),
        storage().getItem(backupKey)
      ].filter(value=>value&&valid(value));
      const newestLocal=localCandidates.reduce((best,value)=>{
        if(!best)return value;
        const timeOf=rawValue=>{
          try{const parsed=JSON.parse(rawValue);return Number.isFinite(parsed.savedAt)?parsed.savedAt:0;}
          catch(error){return 0;}
        };
        return timeOf(value)>=timeOf(best)?value:best;
      },null);
      const saveTime=value=>{
        try{const parsed=JSON.parse(value);return Number.isFinite(parsed.savedAt)?parsed.savedAt:0;}
        catch(error){return 0;}
      };
      if(newestLocal&&(!raw||saveTime(newestLocal)>=saveTime(raw))) {
        raw=newestLocal;
        if(idb)await putToDatabase(saveKey,raw);
      }
    } catch(error) {}
    saveRaw=raw;
    return saveRaw;
  }

  function rotateBackups(previous) {
    try {
      const first=storage().getItem(backupKeys[0]),second=storage().getItem(backupKeys[1]);
      if(second)storage().setItem(backupKeys[2],second);
      if(first)storage().setItem(backupKeys[1],first);
      if(previous)storage().setItem(backupKeys[0],previous);
    } catch(error) {}
  }

  function persist(raw,urgent) {
    if(!raw||raw.length<20||!valid(raw))return false;
    const previous=saveRaw,timestamp=now(),rotate=!!previous&&(timestamp-lastBackup>300000),revision=++saveRevision;
    saveRaw=raw;
    onStatus('saving','Сохранение…');
    let localEmergencyWritten=false;
    if(urgent) {
      try {
        if(rotate)rotateBackups(previous);
        storage().setItem(saveKey,raw);
        localEmergencyWritten=true;
        if(rotate)lastBackup=timestamp;
      } catch(error) {}
    }
    if(!idb) {
      try {
        if(rotate&&!localEmergencyWritten)rotateBackups(previous);
        if(!localEmergencyWritten)storage().setItem(saveKey,raw);
        if(rotate)lastBackup=timestamp;
        if(revision===saveRevision)onStatus('saved','Сохранено');
        return true;
      } catch(error) {
        if(revision===saveRevision)onStatus('error','Ошибка сохранения');
        return false;
      }
    }

    const writeLatest=async()=>{
      if(revision!==saveRevision)return;
      let old=[];
      if(rotate) {
        try{old=await Promise.all([getFromDatabase(backupKeys[0]),getFromDatabase(backupKeys[1])]);}
        catch(error){old=[];}
      }
      if(revision!==saveRevision)return;
      await new Promise(resolve=>{
        let settled=false;
        const finish=()=>{if(settled)return;settled=true;resolve();};
        const fallback=()=>{
          if(revision===saveRevision) {
            try {
              if(rotate&&!localEmergencyWritten)rotateBackups(previous);
              storage().setItem(saveKey,raw);
              if(rotate)lastBackup=timestamp;
              onStatus('saved','Локальная копия');
            } catch(error) {
              onStatus('error','Ошибка сохранения');
              onMessage('Не удалось сохранить мир: хранилище недоступно');
            }
          }
          finish();
        };
        try {
          const transaction=idb.transaction('s','readwrite');
          const store=transaction.objectStore('s');
          if(rotate) {
            if(old[1])store.put(old[1],backupKeys[2]);
            if(old[0])store.put(old[0],backupKeys[1]);
            if(previous)store.put(previous,backupKeys[0]);
          }
          store.put(raw,saveKey);
          transaction.oncomplete=()=>{
            if(revision===saveRevision) {
              if(rotate)lastBackup=timestamp;
              onStatus('saved','Сохранено');
            }
            finish();
          };
          transaction.onerror=transaction.onabort=fallback;
        } catch(error) { fallback(); }
      });
    };
    saveWriteQueue=saveWriteQueue.then(writeLatest,writeLatest).catch(error=>{
      if(revision===saveRevision) {
        onStatus('error','Ошибка сохранения');
        onMessage('Не удалось сохранить мир: '+(error&&error.message||'ошибка хранилища'));
      }
    });
    return true;
  }

  function configureAdapters(next) {
    adapters=next||{};
    idb=adapters.idb||null;
    saveRaw=adapters.saveRaw||null;
    lastBackup=Number(adapters.lastBackup)||Number(adapters.lastBak)||0;
    saveWriteQueue=Promise.resolve();
    saveRevision=0;
  }

  return {
    configureAdapters,
    encode,
    valid,
    initialize,
    persist,
    flush:()=>saveWriteQueue,
    snapshot:()=>({saveRaw,saveRevision,lastBackup,hasIdb:!!idb}),
    getSavedRaw:()=>saveRaw,
    getDatabase:()=>idb,
    putToDatabase,
    clear() {
      try { storage().removeItem(saveKey); for(const key of backupKeys)storage().removeItem(key); storage().removeItem(backupKey); } catch(error) {}
      saveRaw=null;
      void deleteFromDatabase(saveKey);
      void deleteFromDatabase(backupKey);
      for(const key of backupKeys)void deleteFromDatabase(key);
    },
    getBackups:()=>backupKeys.slice(),
    deleteFromDatabase,
    safeStack(stack) {
      if(!stack||!Number.isInteger(stack.id)||stack.id<=0||(!defs[stack.id]&&!items[stack.id])||
        !Number.isFinite(stack.n)||stack.n<1)return null;
      const limit=stackMax(stack.id),count=Math.min(limit,Math.floor(stack.n));
      const out={id:stack.id,n:count,d:Number.isFinite(stack.d)?Math.max(0,stack.d):0};
      if(stack.ench&&typeof stack.ench==='object') {
        out.ench={};
        for(const key of Object.keys(stack.ench).slice(0,32)) {
          const value=Math.max(0,Math.min(5,stack.ench[key]|0));
          if(value)out.ench[key]=value;
        }
      }
      return out;
    }
  };
}
