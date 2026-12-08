export function installContentMigrations(globalRef = window) {
  const global = globalRef;
  global.KubomirV8 = global.KubomirV8 || {};
    const V7_ITEM_IDS = Object.freeze({
      239:700, 240:701, 241:702, 242:703, 243:704, 254:730,
      250:705, 251:706, 252:707, 253:708, 255:709,
      256:710, 257:711, 258:712, 259:713, 260:714,
      270:720, 271:721, 272:722, 273:723, 274:724,
      275:725, 276:726, 277:727, 280:730, 281:731, 282:732, 283:733
    });
    // v8.0.1 moved the 10 colliding legacy tools/utility items to 284–293,
    // but later occupied 256–675 with new block IDs. These are stack references
    // in schema 9 saves and can be moved without touching placed blocks.
    const V9_ITEM_IDS = Object.freeze({
      284:700, 285:701, 286:702, 287:703, 288:704,
      289:705, 290:706, 291:707, 292:708, 293:709,
      256:710, 257:711, 258:712, 259:713, 260:714,
      270:720, 271:721, 272:722, 273:723, 274:724,
      275:725, 276:726, 277:727, 280:730, 281:731, 282:732, 283:733
    });
    global.KubomirV8.migrateLegacySave = function (saved) {
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return saved;
      const version = Number(saved.v || 0);
      if (version >= 10) return saved;
      const map = version <= 7 ? V7_ITEM_IDS : (version === 9 ? V9_ITEM_IDS : null);
      if (!map) {
        // Schema 8 can contain a mixture of v7 stacks and v8 block IDs 239–255.
        // Only unambiguous item IDs 256+ are translated; preserve 239–255 verbatim.
        const safeV8 = Object.freeze({
          256:710,257:711,258:712,259:713,260:714,270:720,271:721,272:722,273:723,274:724,
          275:725,276:726,277:727,280:730,281:731,282:732,283:733
        });
        // Reuse the same deep stack walker with the restricted map below.
        return migrateWithMap(saved, safeV8);
      }
      return migrateWithMap(saved, map);
    };
    function migrateWithMap(saved, map) {
      const remapStack = stack => {
        if (!stack || typeof stack !== 'object' || !Number.isInteger(stack.id)) return;
        if (Object.prototype.hasOwnProperty.call(map, stack.id)) stack.id = map[stack.id];
      };
      const remapStackArray = list => { if (Array.isArray(list)) list.forEach(remapStack); };
      const remapTiles = list => {
        if (!Array.isArray(list)) return;
        for (const entry of list) {
          if (!Array.isArray(entry) || !entry[1] || typeof entry[1] !== 'object') continue;
          const tile = entry[1];
          if (tile.chest) remapStackArray(tile.slots);
          else { remapStack(tile.in); remapStack(tile.fuel); remapStack(tile.out); }
        }
      };
      const remapDrops = list => {
        if (!Array.isArray(list)) return;
        for (const drop of list) {
          if (Array.isArray(drop) && Number.isInteger(drop[0]) && Object.prototype.hasOwnProperty.call(map, drop[0])) drop[0] = map[drop[0]];
        }
      };
      remapStackArray(saved.inv);
      remapStackArray(saved.armor);
      remapStack(saved.off);
      remapTiles(saved.tiles);
      remapDrops(saved.drops);
      if (saved.dims && typeof saved.dims === 'object' && !Array.isArray(saved.dims)) {
        for (const dimension of Object.keys(saved.dims)) {
          const snapshot = saved.dims[dimension];
          if (!snapshot || typeof snapshot !== 'object') continue;
          remapTiles(snapshot.tiles);
          remapDrops(snapshot.drops);
        }
      }
      saved.v = 10;
      return saved;
    }
    global.KubomirV8.legacyItemIdMap = V7_ITEM_IDS;
    global.KubomirV8.previousV8ItemIdMap = V9_ITEM_IDS;
    global.KubomirV8.getItemName = function (id) {
      const c = global.KubomirV8.content;
      return c && c.itemNames ? (c.itemNames[id] || '') : '';
    };
  
}
