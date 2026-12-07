/* Boss encounter lifecycle and phase/update routing. */
export function createBossSystem(context = {}) {
  const {
    mobs = [],
    definitions = {},
    updateBossZones = () => {},
    updateBoss = () => {},
    spawnDragon = null,
    spawnQueen = null,
    spawnWarden = null,
    onDefeated = () => {},
    getDimension = () => 'overworld',
    getWorld = () => null,
    getPlayer = () => null,
    isSurvival = () => true,
    isDead = () => false,
    isDefeated = () => false
  } = context;
  if (!Array.isArray(mobs)) throw new TypeError('Boss system requires the live mob array');

  function list() {
    return mobs.filter(mob => mob && definitions[mob.type] && definitions[mob.type].boss);
  }

  function update(deltaSeconds) {
    updateBossZones(deltaSeconds);
    for (const boss of list()) updateBoss(boss,deltaSeconds);

    const world=getWorld(),player=getPlayer(),dimension=getDimension();
    if(!world||!world._bossSites||!player||isDead())return;
    if(dimension==='end'){
      if(list().some(boss=>boss.type==='end_dragon'))return;
      for(const site of world._bossSites){
        if(isDefeated(site.key))continue;
        if(Math.hypot(player.x-site.x,player.z-site.z)<32&&Math.abs(player.y-65)<40){
          spawn('end_dragon',site);break;
        }
      }
      return;
    }
    if(!isSurvival())return;
    if(dimension==='aether'){
      if(list().some(boss=>boss.type==='aether_queen'))return;
      for(const site of world._bossSites){
        if(isDefeated(site.key))continue;
        if(Math.hypot(player.x-site.x,player.z-site.z)<16&&Math.abs(player.y-site.y)<18){
          spawn('aether_queen',site);break;
        }
      }
      return;
    }
    if(dimension!=='nether'||list().some(boss=>boss.type==='nether_warden'))return;
    for(const site of world._bossSites){
      if(isDefeated(site.key))continue;
      if(Math.hypot(player.x-site.x,player.z-site.z)<18&&Math.abs(player.y-site.y)<10){
        spawn('nether_warden',site);break;
      }
    }
  }

  function spawn(type,site) {
    if (type === 'end_dragon' && typeof spawnDragon === 'function') return spawnDragon(site);
    if (type === 'aether_queen' && typeof spawnQueen === 'function') return spawnQueen(site);
    if (type === 'nether_warden' && typeof spawnWarden === 'function') return spawnWarden(site);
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
