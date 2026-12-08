export function createAdventureEvents(context) {
  const { api, state, dimension, player, world, IDs } = context;
  if (!api || !state || typeof dimension !== 'function' || typeof world !== 'function') {
    throw new TypeError('Adventure events require api, state, dimension and world');
  }
    function randomAround(radius) {
      const a = Math.random() * Math.PI * 2, r = radius * (.7 + Math.random() * .6), p = player();
      const x = Math.floor(p.x + Math.cos(a) * r), z = Math.floor(p.z + Math.sin(a) * r), col = world().column(x,z);
      return { x: x, y: Math.max(2, Math.floor(col.h) + 1), z: z };
    }
    function clearCaravanVisual(){
      if(state.caravanMesh&&api.scene){api.scene.remove(state.caravanMesh);state.caravanMesh.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});}
      state.caravanMesh=null;
    }
    function spawnCaravanVisual(){
      clearCaravanVisual();if(!api.THREE||!api.scene)return;const T=api.THREE,q=randomAround(16),g=new T.Group();
      const wood=new T.MeshLambertMaterial({color:0x80512c}),trim=new T.MeshLambertMaterial({color:0xd6b06a}),cloth=new T.MeshLambertMaterial({color:0x4f8d75}),skin=new T.MeshLambertMaterial({color:0xc58e68});
      const cube=(w,h,d,x,y,z,mat)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);return m;};
      cube(2.1,.22,1.35,0,.7,0,wood);cube(1.75,.9,1.05,0,1.25,-.05,wood);cube(2.25,.12,1.45,0,1.82,-.05,trim);cube(2.35,.13,1.55,0,2.1,-.05,cloth);
      for(const x of [-.88,.88]){const wheel=new T.Mesh(new T.CylinderGeometry(.42,.42,.14,12),wood);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.48,.05);g.add(wheel);}
      cube(.2,.72,.2,.25,2.43,-.1,skin);cube(.36,.38,.34,.25,2.97,-.1,skin);cube(.44,.12,.42,.25,3.18,-.1,cloth);
      g.position.set(q.x,q.y-.2,q.z);g.rotation.y=Math.random()*Math.PI*2;api.scene.add(g);state.caravanMesh=g;
    }
    function spawnEventMob(type,radius,boost){const q=randomAround(radius),w=world();if(w&&!w.loaded(q.x,q.z))w.genChunk(q.x>>4,q.z>>4);const m=api.spawnMob(type,q.x,q.y,q.z);if(m&&boost)m.hp*=boost;return m;}
    function startEvent(type) {
      const dim=dimension(),w=world(),hostilesEnabled=!api.canSpawnHostiles||api.canSpawnHostiles();
      if((type==='blood_moon'||type==='village_raid'||type==='rift_surge'||type==='crystal_storm')&&!hostilesEnabled)return false;
      if(type==='blood_moon'&&dim!=='overworld')return false;
      if(type==='village_raid'&&dim!=='overworld')return false;
      if(type==='village_raid'&&!(api.villagers||[]).some(v=>v&&Math.hypot(v.x-player().x,v.z-player().z)<100))return false;
      if(type==='crystal_storm'&&dim!=='aether')return false;
      if(type==='meteor'&&(dim==='end'||dim==='aether'))return false;
      state.events.active=type;state.events.left=(type==='caravan'||type==='festival')?110: type==='village_raid'?100:65;state.eventCount++;
      if(type==='blood_moon'){
        for(let i=0;i<6;i++)spawnEventMob(i%2?'skeleton':'zombie',15,1.45);
        api.showMsg('Кровавая луна! Волны усиленных врагов охотятся на жителей и игрока.');
      }else if(type==='meteor'){
        for(let n=0;n<3;n++){
          const q=randomAround(18+n*7);if(!w.loaded(q.x,q.z))w.genChunk(q.x>>4,q.z>>4);
          for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
            const col=w.column(q.x+dx,q.z+dz),y=Math.max(1,Math.floor(col.h));
            w.setBlock(q.x+dx,y,q.z+dz,api.ID.AIR);
            if((dx===0&&dz===0)||Math.abs(dx)+Math.abs(dz)===1)w.setBlock(q.x+dx,y-1,q.z+dz,api.ID.MAGMA||api.ID.BASALT);
          }
          api.spawnItem(q.x,q.y+.8,q.z,IDs.meteor,2+Math.floor(Math.random()*3),0,1,0);
        }
        api.showMsg('Метеоритный дождь! Три кратера с осколками появились поблизости.');
      }else if(type==='crystal_storm'){
        for(let i=0;i<5;i++)spawnEventMob('crystal_guard',18,1.2);
        api.showMsg('Кристальный шторм! Стражи вышли из разломов, кристаллы пульсируют.');
      }else if(type==='caravan'||type==='festival'){
        state.currentMerchant=true;spawnCaravanVisual();api.showMsg(type==='festival'?'Праздник поселения! Прибыл караван с особыми товарами.':'Караван торговцев прибыл. Повозка отмечена на местности; нажми N для обмена.');
      }else if(type==='village_raid'){
        const p=player(),near=(api.villagers||[]).filter(v=>Math.hypot(v.x-p.x,v.z-p.z)<100).sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
        const center=near[0]||{x:p.x,z:p.z};for(let i=0;i<7;i++){const a=i*Math.PI*2/7,r=13+Math.random()*5,qx=Math.floor(center.x+Math.cos(a)*r),qz=Math.floor(center.z+Math.sin(a)*r),col=w.column(qx,qz),qy=Math.floor(col.h)+1;if(!w.loaded(qx,qz))w.genChunk(qx>>4,qz>>4);api.spawnMob(i%3===0?'skeleton':'zombie',qx,qy,qz);}
        api.showMsg('Налёт на деревню! Защити жителей от семи захватчиков.');
      }else if(type==='rift_surge'){
        const pool=dim==='nether'?['ash_beast','ash_beast','bog_witch']:dim==='end'?['crystal_guard','cave_stalker','stone_titan']:dim==='aether'?['crystal_guard','cave_stalker']:['cave_stalker','bog_witch','ice_golem'];
        for(let i=0;i<5;i++)spawnEventMob(pool[i%pool.length],20,1.18);
        api.showMsg('Разлом измерения открылся! Из него вышли усиленные существа.');
      }
      state.lastEventAt=Date.now();return true;
    }
    function updateEvents(dt){
      const ev=state.events;
      if(ev.active){ev.left-=dt;if(ev.left<=0){if(ev.active==='caravan'||ev.active==='festival'){state.currentMerchant=false;clearCaravanVisual();}ev.active=null;ev.left=0;ev.next=220+Math.random()*210;api.showMsg('Мировое событие завершилось.');}}
      else{ev.next-=dt;if(ev.next<=0){
        const dim=dimension(),hostilesEnabled=!api.canSpawnHostiles||api.canSpawnHostiles();let pool=[];
        if(dim==='aether')pool=hostilesEnabled?['crystal_storm','rift_surge','caravan','festival']:['caravan','festival'];
        else if(dim==='overworld')pool=hostilesEnabled?['blood_moon','meteor','village_raid','rift_surge','caravan','festival']:['meteor','caravan','festival'];
        else if(dim==='end')pool=hostilesEnabled?['rift_surge','caravan']:['caravan'];
        else pool=hostilesEnabled?['meteor','rift_surge','caravan']:['meteor','caravan'];
        const pick=pool[Math.floor(Math.random()*pool.length)];if(!startEvent(pick))ev.next=90;
      }}
    }

  return { randomAround, clearCaravanVisual, spawnCaravanVisual, spawnEventMob, startEvent, updateEvents };
}
