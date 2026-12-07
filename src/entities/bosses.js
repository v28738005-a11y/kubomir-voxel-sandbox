/* Boss encounter lifecycle and phase/update routing. */
export function createBossSystem(context = {}) {
  const {
    mobs = [],
    definitions = {},
    updateBossZones = () => {},
    updateBoss = () => {},
    spawnDragon = null,
    spawnQueen = null,
    onDefeated = () => {},
    getDimension = () => 'overworld'
  } = context;
  if (!Array.isArray(mobs)) throw new TypeError('Boss system requires the live mob array');

  function list() {
    return mobs.filter(mob => mob && definitions[mob.type] && definitions[mob.type].boss);
  }

  function update(deltaSeconds) {
    updateBossZones(deltaSeconds);
    for (const boss of list()) updateBoss(boss,deltaSeconds);
  }

  function spawn(type,site) {
    if (type === 'end_dragon' && typeof spawnDragon === 'function') return spawnDragon(site);
    if (type === 'aether_queen' && typeof spawnQueen === 'function') return spawnQueen(site);
    return null;
  }

  function defeat(boss) {
    if (!boss || !list().includes(boss)) return false;
    onDefeated(boss);
    return true;
  }

  function nearest(x,y,z) {
    let result=null, distance=Infinity;
    for (const boss of list()) {
      const current=Math.hypot(boss.x-x,boss.y-y,boss.z-z);
      if (current<distance) {result=boss;distance=current;}
    }
    return result ? {boss:result,distance} : null;
  }

  return {
    list,update,spawn,defeat,nearest,
    snapshot:() => ({dimension:getDimension(),active:list().length,types:list().map(boss=>boss.type)})
  };
}
