'use strict';
const fs=require('fs');
const path=require('path');
const vm=require('vm');
const assert=require('assert');
const root=path.resolve(__dirname,'../..');
const game=fs.readFileSync(path.join(root,'src/core/game.js'),'utf8');
const expansion=fs.readFileSync(path.join(root,'src/content/registries-expansion.js'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');

// Registry and Dragon encounter checks.
assert.match(expansion,/VERSION\s*=\s*['"]12\.5\.0['"]/,'registry reports current release version');
assert.match(game,/end_dragon:\{name:'Дракон Края',hp:360/,'Dragon boss exists with configured health');
assert.match(game,/function spawnEndDragon\(site\)/,'Dragon spawn function exists');
assert.match(game,/function updateEndDragonAI\(m,dt\)/,'Dragon AI exists');
assert.match(game,/const phase=ratio>\.66\?1:ratio>\.33\?2:3/,'Dragon has three health phases');
assert.match(game,/if\(remaining>0\)dmg=Math\.max\(1,dmg\*\.12\)/,'End crystals protect the Dragon');
assert.match(game,/if\(dimension==='end'\).*spawnEndDragon\(site\)/,'Dragon is spawned from End boss sites');
const bossSystem=game.slice(game.indexOf('function updateBossSystem(dt){'),game.indexOf('\nfunction ',game.indexOf('function updateBossSystem(dt){')+15));
assert.ok(bossSystem.includes("if(dimension==='end')"));
assert.ok(bossSystem.indexOf("if(dimension==='end')")<bossSystem.indexOf('if(!survival())return;'),'Dragon may also spawn in creative mode');

// Enderman AI, model, spawning and teleportation.
assert.match(game,/enderman:\{name:'Эндермен',hp:40/,'Enderman registered as a mob');
assert.match(game,/MODEL\.enderman=/,'Enderman model exists');
assert.match(game,/function endermanSeesPlayer\(m,dist\)/,'look-at trigger exists');
assert.match(game,/function teleportEnderman\(m,approach\)/,'teleport AI exists');
assert.match(game,/m\.teleportPending=true/,'damage can trigger Enderman teleport');
assert.match(game,/col\.biome===BIOME\.END_OUTER&&Math\.random\(\)<\.48/,'Endermen spawn on outer islands');
assert.ok(game.includes('}else if(d.enderman){')&&game.includes("hurtPlayer(diffDmg(d.dmg),m.x,m.z,'Удар эндермена')"),'Endermen have a melee attack');
assert.match(game,/drops:\[\[IT\.ENDER_PEARL,1,3\]\]/,'Endermen drop Ender Pearls');

// Verify gaze geometry with a simple unobstructed/obstructed raycast fixture.
const gazeStart=game.indexOf('function endermanSeesPlayer(m,dist)');
const gazeEnd=game.indexOf('\nfunction updateMobs',gazeStart);
const gazeCtx={Math,P:{yaw:0,pitch:0},camera:{position:{x:0,y:1.62,z:0}},world:{raycast(){return null;}}};
vm.createContext(gazeCtx);
vm.runInContext(game.slice(gazeStart,gazeEnd)+'\nthis.gaze=endermanSeesPlayer;',gazeCtx,{timeout:3000});
assert.strictEqual(gazeCtx.gaze({x:0,y:0,z:-10},10),true,'looking directly at Enderman provokes it');
assert.strictEqual(gazeCtx.gaze({x:0,y:0,z:10},10),false,'looking away does not provoke it');
gazeCtx.world.raycast=()=>({t:2});
assert.strictEqual(gazeCtx.gaze({x:0,y:0,z:-10},10),false,'solid blocks break line of sight');

// Ender Pearl item action, flight, safe landing and cooldown.
assert.match(game,/function throwEnderPearl\(\)/,'Ender Pearl projectile function exists');
assert.match(game,/function landEnderPearl\(a\)/,'Ender Pearl landing function exists');
assert.match(game,/if\(s\.id===IT\.ENDER_PEARL\)\{throwEnderPearl\(\);return;\}/,'right-click uses Ender Pearl');
assert.match(game,/if\(a\.enderPearl\)\s*\{/,'Ender Pearl uses projectile physics');
assert.match(game,/pearlCooldown=1\.0/,'Ender Pearl has a cooldown');
assert.match(game,/hurtPlayer\(5,undefined,undefined,'Телепортация жемчугом Эндера'\)/,'survival teleport costs health');
assert.match(game,/if\(!dest\)dest=\{x:safeSpawnX\(\),y:/,'teleport has a safe fallback destination');

// Proper cast/wait/bite/reel fishing and its UI.
assert.match(game,/function castFishingRod\(\)/,'rod cast exists');
assert.match(game,/function updateFishing\(dt\)/,'fishing state update exists');
assert.match(game,/function reelFishingRod\(\)/,'reel action exists');
assert.match(game,/phase:'flying'/,'cast starts with a flying bobber');
assert.match(game,/f\.phase='waiting'/,'bobber can land on water');
assert.match(game,/f\.phase='bite'/,'fish can bite');
assert.match(game,/state\.phase==='bite'&&state\.bite>0/,'reeling during bite catches the fish');
assert.match(game,/function fishingLoot\(\)/,'fishing has a loot table');
assert.match(game,/IT\.RAW_FISH/,'fish is a possible catch');
assert.match(game,/IT\.HEART_OF_SEA/,'rare treasure is a possible catch');
assert.match(game,/guardedFrameTask\('fishing',\(\)=>updateFishing\(dt\)/,'fishing runs in main simulation tick');
assert.match(game,/function updateFishUI\(\)/,'fishing has state UI');
assert.ok(html.includes('id="fishHint"'),'fish hint element exists in UI');
assert.match(game,/if\(s\.id===IT\.FISHING_ROD\)\{toggleFishingRod\(\);return;\}/,'right-click uses Fishing Rod');
assert.ok(!/if\(held\(\)\.id===IT\.FISHING_ROD&&P\.fishing\)/.test(game),'old hold-to-fish shortcut is removed');

console.log(JSON.stringify({
  version:'12.5.0',
  dragon:{registered:true,threePhases:true,crystalShield:true,creativeSpawn:true},
  enderman:{registered:true,model:true,gazeTrigger:true,lineOfSight:true,teleportOnDamage:true,pearlDrops:true},
  enderPearl:{rightClick:true,projectile:true,safeLandingFallback:true,cooldown:true,survivalDamage:true},
  fishing:{cast:true,bobber:true,waiting:true,bite:true,reel:true,lootTable:true,ui:true,simulationTick:true}
},null,2));
