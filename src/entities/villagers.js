/* Villager roster, proximity sync and trade routing. */
export function createVillagerSystem(context = {}) {
  const {
    villagers = [],
    spawnVillager = null,
    removeVillager = null,
    updateVillagers = null,
    syncVillagers = null,
    openTrade = null,
    damageVillager = null,
    maxVillagers = 12,
    getDimension = () => 'overworld'
  } = context;
  if (!Array.isArray(villagers)) throw new TypeError('Villager system requires the live villager array');

  function spawn(key,x,y,z,job) {
    if (getDimension() !== 'overworld' || villagers.length >= maxVillagers) return null;
    if (villagers.some(villager => villager.key === key)) return null;
    if (typeof spawnVillager !== 'function') return null;
    const villager=spawnVillager(key,x,y,z,job);
    if (villager && !villagers.includes(villager)) villagers.push(villager);
    return villager || null;
  }

  function remove(villager,dead = false) {
    if (!villager || !villagers.includes(villager)) return false;
    if (typeof removeVillager === 'function') removeVillager(villager,dead);
    const index=villagers.indexOf(villager);
    if (index>=0) villagers.splice(index,1);
    return true;
  }

  function clear() {
    for (const villager of villagers.slice()) remove(villager);
  }

  function update(deltaSeconds,dayFactor) {
    if (getDimension() !== 'overworld') { clear(); return; }
    if (typeof updateVillagers === 'function') updateVillagers(deltaSeconds,dayFactor);
  }

  function sync() {
    if (getDimension() !== 'overworld') { clear(); return; }
    if (typeof syncVillagers === 'function') syncVillagers();
  }

  function trade(villager) {
    if (!villager || !villagers.includes(villager) || typeof openTrade !== 'function') return false;
    openTrade(villager);
    return true;
  }

  function damage(villager,amount,x,z) {
    if (!villager || !villagers.includes(villager) || typeof damageVillager !== 'function') return false;
    damageVillager(villager,amount,x,z);
    return true;
  }

  return {
    spawn,remove,clear,update,sync,trade,damage,
    list:() => villagers,
    snapshot:() => ({dimension:getDimension(),count:villagers.length})
  };
}
