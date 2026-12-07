export function createAdventurePersistence(context) {
  const { api, state, version, content, world, clearCaravanVisual, spawnCaravanVisual } = context;
  const VERSION = version || '12.5.0';
  if (!api || !state || !content || typeof world !== 'function') {
    throw new TypeError('Adventure persistence requires api, state, content and world');
  }
    function snapshot() {
      return {
        version: VERSION, discovered: state.discovered, discoveredBiomes: state.discoveredBiomes, kills: state.kills,
        events: state.events, dungeons: state.dungeons, dungeonCandidates: state.dungeonCandidates, relics: state.relics,
        eventCount: state.eventCount, lastBiome: state.lastBiome, villageReputation: state.villageReputation,
        villageReputationById: state.villageReputationById, mapExplored: state.mapExplored, waypoints: state.waypoints, research: state.research,
        boat: state.boat && (content.boats||[]).includes(state.boat.id) ? {id:state.boat.id,health:Math.max(1,Math.min(80,Number(state.boat.health)||80)),consumed:state.boat.consumed!==false} : null,
        pets: (api.mobs||[]).filter(m=>m&&m.tamed&&['forest_deer','red_fox','snow_owl','cloud_ray'].includes(m.type)).map(m=>({type:m.type,x:m.x,y:m.y,z:m.z,hp:m.hp}))
      };
    }
    function load(saved) {
      state.discovered = saved && saved.discovered && typeof saved.discovered === 'object' ? Object.assign({},saved.discovered) : {};
      state.discoveredBiomes = saved && saved.discoveredBiomes && typeof saved.discoveredBiomes === 'object' ? Object.assign({},saved.discoveredBiomes) : {};
      if (!saved || typeof saved !== 'object') {
        state.kills = {}; state.events = { next: 150, active: null, left: 0 }; state.dungeons = {}; state.dungeonCandidates = {};
        state.discovered = {}; state.discoveredBiomes = {}; state.relics = 0; state.eventCount = 0; state.lastBiome = ''; state.villageReputation = 0; state.villageReputationById={};state.mapExplored={};state.waypoints=[];state.research={};state.events={next:150,active:null,left:0}; state.currentMerchant = false; state.boat = null; state.gliding = false;clearCaravanVisual();
        if (state.boatMesh && api.scene) { api.scene.remove(state.boatMesh); state.boatMesh.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});state.boatMesh=null; }
        return;
      }
      state.kills = saved.kills && typeof saved.kills === 'object' ? Object.assign({},saved.kills) : {};
      state.events = Object.assign({ next: 150, active: null, left: 0 }, saved.events || {});
      const rawDungeons=saved.dungeons&&typeof saved.dungeons==='object'?saved.dungeons:{};
      state.dungeons={};
      Object.keys(rawDungeons).forEach(k=>{
        const d=rawDungeons[k];if(!d||typeof d!=='object')return;
        if(['overworld','nether','end','aether'].includes(k)){
          // v10 stored one dungeon per dimension. Preserve the built structure as a legacy site;
          // the three new v11 blueprint sites are generated separately when approached.
          state.dungeons[k+':legacy']=Object.assign({archetype:'legacy',name:'Старое древнее хранилище',summary:'Комплекс предыдущей эпохи.',legacy:true,gateZ:d.site&&Number.isFinite(d.site.z)?d.site.z+9:undefined},d);
        }else state.dungeons[k]=Object.assign({},d);
      });
      state.dungeonCandidates={};
      state.relics = Math.max(0, saved.relics|0); state.eventCount = Math.max(0,saved.eventCount|0); state.lastBiome = String(saved.lastBiome||''); state.villageReputation = Math.max(0,Math.min(100,saved.villageReputation|0));
      state.villageReputationById=saved.villageReputationById&&typeof saved.villageReputationById==='object'?Object.assign({},saved.villageReputationById):{};
      state.mapExplored=saved.mapExplored&&typeof saved.mapExplored==='object'?Object.assign({},saved.mapExplored):{};
      state.waypoints=Array.isArray(saved.waypoints)?saved.waypoints.filter(w=>w&&typeof w.name==='string'&&['overworld','nether','end','aether'].includes(w.dim)&&Number.isFinite(w.x)&&Number.isFinite(w.z)).slice(0,20):[];
      state.research=saved.research&&typeof saved.research==='object'?Object.assign({},saved.research):{};
      if(state.boatMesh&&api.scene){api.scene.remove(state.boatMesh);state.boatMesh.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});state.boatMesh=null;}
      state.boat=saved.boat&&Number.isInteger(saved.boat.id)&&(content.boats||[]).includes(saved.boat.id)?{id:saved.boat.id,health:Math.max(1,Math.min(80,Number(saved.boat.health)||80)),consumed:saved.boat.consumed!==false}:null;
      state.currentMerchant = state.events.active === 'caravan'||state.events.active==='festival';
      if(state.currentMerchant)spawnCaravanVisual();else clearCaravanVisual();
      (Array.isArray(saved.pets)?saved.pets:[]).slice(0,8).forEach(pet=>{if(!pet||!api.MOBS[pet.type]||!Number.isFinite(pet.x)||!Number.isFinite(pet.z))return;const w=world();if(w&&!w.loaded(Math.floor(pet.x),Math.floor(pet.z)))w.genChunk(Math.floor(pet.x)>>4,Math.floor(pet.z)>>4);const m=api.spawnMob(pet.type,pet.x,pet.y||2,pet.z);if(m){m.tamed=true;m.hp=Math.max(1,Math.min(api.MOBS[pet.type].hp,pet.hp||api.MOBS[pet.type].hp));}});
    }

  return { snapshot, load };
}
