/* Mob roster lifecycle and update scheduling over injected game services. */
export function createMobSystem(context = {}) {
  const {
    mobs = [],
    definitions = {},
    spawnMob = null,
    removeMob = null,
    updateMobs = null,
    trySpawnMob = null,
    getPlayer = () => null,
    getDimension = () => 'overworld',
    getWorld = () => null,
    maxMobs = 64
  } = context;
  if (!Array.isArray(mobs)) throw new TypeError('Mob system requires a live mob array');
  if (typeof spawnMob !== 'function' || typeof removeMob !== 'function') {
    throw new TypeError('Mob system requires spawnMob and removeMob services');
  }

  function spawn(type,x,y,z,options) {
    if (!definitions[type]) return null;
    if (mobs.length >= maxMobs) return null;
    const mob = spawnMob(type,x,y,z,options);
    if (mob && !mobs.includes(mob)) mobs.push(mob);
    return mob || null;
  }

  function remove(mob) {
    if (!mob || !mobs.includes(mob)) return false;
    removeMob(mob);
    const index = mobs.indexOf(mob);
    if (index >= 0) mobs.splice(index,1);
    return true;
  }

  function clear() {
    for (const mob of mobs.slice()) remove(mob);
  }

  function update(deltaSeconds,dayFactor) {
    if (typeof updateMobs === 'function') updateMobs(deltaSeconds,dayFactor);
  }

  function trySpawn(dayFactor) {
    if (typeof trySpawnMob !== 'function') return null;
    const player = getPlayer();
    const world = getWorld();
    if (!player || !world) return null;
    return trySpawnMob(dayFactor);
  }

  function count(type) {
    return type === undefined ? mobs.length : mobs.filter(mob => mob && mob.type === type).length;
  }

  function nearest(x,y,z,predicate = () => true) {
    let best = null, bestDistance = Infinity;
    for (const mob of mobs) {
      if (!mob || !predicate(mob)) continue;
      const distance = Math.hypot(mob.x-x,mob.y-y,mob.z-z);
      if (distance < bestDistance) { best = mob; bestDistance = distance; }
    }
    return best ? {mob:best,distance:bestDistance} : null;
  }

  return {
    spawn,remove,clear,update,trySpawn,count,nearest,
    list:() => mobs,
    hostileCount:() => mobs.filter(mob => definitions[mob.type] && definitions[mob.type].hostile).length,
    snapshot:() => ({
      count:mobs.length,
      byType:Object.fromEntries([...new Set(mobs.map(mob=>mob.type))].map(type=>[type,count(type)])),
      dimension:getDimension()
    })
  };
}

/* Camera-cone and line-of-sight primitive shared by gaze-based entity behavior. */
export function isTargetVisible({origin,direction,target,raycast=()=>null,maxDistance=Infinity,dotThreshold=.992,occlusionMargin=.6}={}) {
  if(!origin||!direction||!target)return false;
  const dx=target.x-origin.x,dy=target.y-origin.y,dz=target.z-origin.z;
  const distance=Math.hypot(dx,dy,dz);
  if(!Number.isFinite(distance)||distance<1e-9||distance>maxDistance)return false;
  const dot=(dx/distance)*direction.x+(dy/distance)*direction.y+(dz/distance)*direction.z;
  if(dot<dotThreshold)return false;
  const hit=raycast(origin.x,origin.y,origin.z,dx/distance,dy/distance,dz/distance,Math.max(.1,distance-.35));
  return !hit||hit.t>=distance-occlusionMargin;
}
