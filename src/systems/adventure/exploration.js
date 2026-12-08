export function createAdventureExploration(context) {
  const { api, state, dimension, player, world, randomAround, noteDimensionVisit, IDs } = context;
  if (!api || !state || typeof dimension !== 'function' || typeof player !== 'function' || typeof world !== 'function' || typeof randomAround !== 'function') {
    throw new TypeError('Adventure exploration requires runtime services');
  }
    function tameTarget(){
      const m=api.getMobTarget&&api.getMobTarget();if(!m||m.tamed)return false;const held=api.getHeldStack&&api.getHeldStack();if(!held)return false;
      const needs={forest_deer:[api.IT.APPLE,api.IT.CARROT],red_fox:[api.IT.RAW_FISH,api.IT.COOKED_FISH],snow_owl:[api.IT.RAW_FISH,api.IT.COOKED_FISH],cloud_ray:[api.IT.GLOW_BERRIES,api.IT.GOLDEN_CARROT]};
      const allowed=needs[m.type];if(!allowed||!allowed.includes(held.id))return false;
      if(api.isSurvival())api.consumeHeld(1);m.tamed=true;m.panic=0;m.hp=Math.min(m.hp+4,api.MOBS[m.type].hp);m.timer=0;api.showMsg((api.MOBS[m.type].name||'Существо')+' стало твоим спутником!');api.setInventoryDirty();api.saveGame();return true;
    }
    function caveSpawnSpot() {
      const p = player(), w = world(), y = Math.max(2, Math.floor(p.y));
      if (!w || !w.get || !api.SOLID) return null;
      for (let i=0;i<18;i++) {
        const x = Math.floor(p.x + (Math.random()-.5)*14), z = Math.floor(p.z + (Math.random()-.5)*14);
        const feet = w.get(x,y,z), head = w.get(x,y+1,z), floor = w.get(x,y-1,z);
        if (feet === api.ID.AIR && head === api.ID.AIR && api.SOLID[floor]) return {x,y,z};
      }
      return null;
    }
    function spawnSpecialMob(dt) {
      if (!api.isSurvival()) return;
      const p = player(), w = world(); if (!p || !w || !w.column) return;
      state.specialSpawnTimer -= dt;
      if (state.specialSpawnTimer > 0) return;
      state.specialSpawnTimer = 34 + Math.random() * 28;
      if ((api.mobs || []).length >= 15) return;
      const dim = dimension(), col = w.column(Math.floor(p.x), Math.floor(p.z));
      const biome = String(api.biomeName(col && col.biome) || '').toLowerCase();
      let pool = [];
      if (dim === 'nether') pool = ['ash_beast'];
      else if (dim === 'end') pool = ['cave_stalker','crystal_guard'];
      else if (dim === 'aether') pool = ['cloud_ray','cloud_ray','crystal_guard'];
      else if (/болот|swamp|mangrove/.test(biome)) pool = ['bog_witch'];
      else if (/снег|лед|snow|ice|frozen/.test(biome)) pool = ['ice_golem'];
      else if (p.y < 48) pool = ['cave_stalker'];
      else if (Math.random() < .22) pool = ['bog_witch','cave_stalker'];
      const hostilesEnabled = !api.canSpawnHostiles || api.canSpawnHostiles();
      if (!hostilesEnabled) pool = pool.filter(type => !(api.MOBS[type] && api.MOBS[type].hostile));
      if (!pool.length) return;
      const type = pool[Math.floor(Math.random()*pool.length)];
      const q = type === 'cave_stalker' && dim === 'overworld' && p.y < 48 ? caveSpawnSpot() : randomAround(20);
      if (!q) return;
      if ((api.mobs || []).some(m => Math.hypot(m.x-q.x,m.z-q.z) < 12)) return;
      const mob = api.spawnMob(type,q.x,q.y,q.z);
      if (mob && state.events.active === 'blood_moon' && dim === 'overworld') mob.hp *= 1.35;
    }

    function spawnWildlife(dt){
      if(!api.isSurvival())return;state.wildlifeSpawnTimer-=dt;if(state.wildlifeSpawnTimer>0)return;state.wildlifeSpawnTimer=22+Math.random()*24;
      if((api.mobs||[]).filter(m=>!api.MOBS[m.type].hostile).length>9)return;
      const dim=dimension();if(dim!=='overworld'&&dim!=='aether')return;
      const p=player(),w=world(),biomeCol=w.column(Math.floor(p.x),Math.floor(p.z)),biome=String(api.biomeName(biomeCol&&biomeCol.biome)||'').toLowerCase();
      let pool=dim==='aether'?['cloud_ray']: /snow|ice|снег|лед|frozen|tundra/.test(biome)?['snow_owl','forest_deer']: /forest|лес|birch|taiga|тайг/.test(biome)?['forest_deer','red_fox','snow_owl']:['forest_deer','red_fox'];
      for(let tries=0;tries<8;tries++){const q=randomAround(16),col=w.column(q.x,q.z);if(dim==='overworld'&&(/ocean|море|deep|океан/.test(String(api.biomeName(col.biome)||'').toLowerCase())))continue;
        if(!w.loaded(q.x,q.z))w.genChunk(q.x>>4,q.z>>4);if((api.mobs||[]).some(m=>Math.hypot(m.x-q.x,m.z-q.z)<9))continue;
        const type=pool[Math.floor(Math.random()*pool.length)];if(type==='cloud_ray'&&!col.island)continue;api.spawnMob(type,q.x,Math.floor(col.h)+1,q.z);break;}
    }
  function updateDiscovery(dt) {
          const pMap=player(),mapW=world();if(mapW&&pMap){state.mapRevealTimer=(state.mapRevealTimer||0)-dt;if(state.mapRevealTimer<=0){state.mapRevealTimer=1.1;const gx=Math.floor(pMap.x/4),gz=Math.floor(pMap.z/4),dimKey=dimension();const revealRadius=state.research.cartographer?9:5;for(let dz=-revealRadius;dz<=revealRadius;dz++)for(let dx=-revealRadius;dx<=revealRadius;dx++)state.mapExplored[dimKey+':'+(gx+dx)+','+(gz+dz)]=1;const ks=Object.keys(state.mapExplored);if(ks.length>7000)for(let i=0;i<ks.length-6000;i++)delete state.mapExplored[ks[i]];}}
          const relicQuest = api.getQuestState().relic_hunt;
          if (relicQuest && relicQuest.s === 'active') api.questSetProgress('relic_hunt', Math.min(6, api.countItem(IDs.relic)));
          const p = player(), w = world();
          noteDimensionVisit();
          if (w && w.column) {
            const col = w.column(Math.floor(p.x),Math.floor(p.z));
            const name = api.biomeName(col.biome) || '';
            if (name) state.discoveredBiomes[name] = true;
            if (name && name !== state.lastBiome) { state.lastBiome = name; }
          }
    
  }
  return { tameTarget, caveSpawnSpot, spawnSpecialMob, spawnWildlife, updateDiscovery };
}
