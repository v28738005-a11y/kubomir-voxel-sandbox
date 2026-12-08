'use strict';

const { test, expect } = require('@playwright/test');

test('UI modules expose the HUD, inventory-screen, recipe-book and input factories', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const [hud,inventory,book,input]=await Promise.all([
      import(new URL('./src/ui/hud.js',location.href).href),
      import(new URL('./src/ui/inventory-screen.js',location.href).href),
      import(new URL('./src/ui/recipe-book.js',location.href).href),
      import(new URL('./src/ui/input.js',location.href).href)
    ]);
    return {
      hud:typeof hud.createHud,
      inventory:typeof inventory.createInventoryScreen,
      book:typeof book.createRecipeBook,
      input:typeof input.createInputSystem
    };
  });
  expect(result).toEqual({hud:'function',inventory:'function',book:'function',input:'function'});
});

test('HUD preserves hotbar slot semantics, selected-item message, stats, effects and fishing hints', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createHud}=await import(new URL('./src/ui/hud.js',location.href).href);
    document.body.insertAdjacentHTML('beforeend',`
      <div id="hud"><div id="hotbar"></div><div id="xpBar"></div></div>
      <div id="blockName"></div><div id="fxBar"></div>
      <div id="fishBar"><span id="fishHint"></span><i></i></div>
      <div id="stats"></div><div id="hearts"></div><div id="food"></div>
      <div id="armorBar"></div><div id="air"></div>
    `);
    let nameTimer=0,hotbarBuilds=0;
    const player={hp:14,food:8,air:6,level:2,xp:4,effects:{speed:3,poison:1}};
    const inventory=[{id:2,n:3,d:0},null,null,null,null,null,null,null,null];
    const hud=createHud({
      document,getElement:id=>document.getElementById(id),
      getPlayer:()=>player,getInventory:()=>inventory,getSelectedSlot:()=>0,
      getInfoName:id=>'Stone '+id,getItemMeta:()=>null,isBlockItem:()=>true,
      iconFor:()=>({toDataURL:()=>'data:image/png;base64,AA=='}),
      hudAssets:{h0:'h0',h1:'h1',h2:'h2',f0:'f0',f1:'f1',f2:'f2',a0:'a0',a1:'a1',air:'air'},
      isSurvival:()=>true,getArmorDefense:()=>4,xpToLevel:()=>10,
      getFishingState:()=>({phase:'bite',bite:1,wait:0,age:1}),
      getNameTimer:()=>nameTimer,setNameTimer:value=>{nameTimer=value;},
      onHotbarBuilt:()=>{hotbarBuilds++;}
    });
    hud.showMessage('Блок добыт');
    hud.buildHotbar();
    hud.showSelectedName();
    hud.updateEffects();
    hud.updateFishing();
    hud.buildStats();
    const result={
      message:document.getElementById('blockName').textContent,
      messageVisible:document.getElementById('blockName').classList.contains('on'),
      selectedName:document.getElementById('blockName').textContent,
      hotbarCount:document.getElementById('hotbar').children.length,
      hotbarBuilds,
      firstSlotClass:document.getElementById('hotbar').children[0].className,
      hasCount:!!document.getElementById('hotbar').querySelector('.cnt'),
      effectClasses:[...document.getElementById('fxBar').children].map(el=>el.classList[1]),
      fishingHint:document.getElementById('fishHint').textContent,
      fishingWidth:document.querySelector('#fishBar i').style.width,
      heartCount:document.getElementById('hearts').children.length,
      foodCount:document.getElementById('food').children.length,
      airCount:document.getElementById('air').children.length,
      xp:document.getElementById('xpBar').textContent
    };
    hud.dispose();
    return result;
  });
  expect(result.message).toBe('Stone 2');
  expect(result.messageVisible).toBe(true);
  expect(result.hotbarCount).toBe(9);
  expect(result.hotbarBuilds).toBe(1);
  expect(result.firstSlotClass).toContain('sel');
  expect(result.hasCount).toBe(true);
  expect(result.effectClasses).toEqual(['speed','poison']);
  expect(result.fishingHint).toContain('КЛЮЁТ');
  expect(result.fishingWidth).toBe('100%');
  expect(result.heartCount).toBe(10);
  expect(result.foodCount).toBe(10);
  expect(result.airCount).toBe(6);
  expect(result.xp).toContain('Ур. 2');
});

test('recipe-book builds craft and smelting sections and filters recipe rows by Russian text', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createRecipeBook}=await import(new URL('./src/ui/recipe-book.js',location.href).href);
    document.body.insertAdjacentHTML('beforeend',`
      <div id="book" class="hidden"></div>
      <input id="recSearch"><div id="recList"></div>
    `);
    let shown=0,hidden=0;
    const book=createRecipeBook({
      document,getElement:id=>document.getElementById(id),
      recipes:[
        {w:2,h:2,cells:[[1,1],[0,0]],out:2,n:4},
        {w:3,h:3,cells:[[1,0,1],[0,2,0],[1,0,1]],out:3,n:1}
      ],
      smelting:{'4':5},IDs:{LOG:6,WOOLW:7},
      infoName:id=>({2:'Доски',3:'Алмазная кирка',4:'Руда',5:'Слиток'}[id]||'Предмет '+id),
      makeIcon:id=>{const el=document.createElement('span');el.dataset.icon=id;return el;},
      onShow:()=>shown++,onHide:()=>hidden++
    });
    book.attach();
    book.open();
    const all=document.querySelectorAll('#recList .rec').length;
    const visible=book.filter('Алмазная');
    const hiddenRows=[...document.querySelectorAll('#recList .rec')].filter(row=>row.style.display==='none').length;
    const search=document.getElementById('recSearch');
    search.value='Алмазная';search.dispatchEvent(new Event('input',{bubbles:true}));
    const searchVisible=[...document.querySelectorAll('#recList .rec')].filter(row=>row.style.display!=='none').length;
    book.close();
    return {all,visible,hiddenRows,searchVisible,shown,hidden,snapshot:book.snapshot()};
  });
  expect(result.all).toBeGreaterThan(8);
  expect(result.visible).toBe(1);
  expect(result.hiddenRows).toBeGreaterThan(0);
  expect(result.searchVisible).toBe(1);
  expect(result.shown).toBe(1);
  expect(result.hidden).toBe(1);
  expect(result.snapshot.built).toBe(true);
  expect(result.snapshot.open).toBe(false);
});


test('inventory screen preserves right-click half splits and shift-click stack merging', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInventoryScreen}=await import(new URL('./src/ui/inventory-screen.js',location.href).href);
    const slots=new Array(36).fill(null);
    const armor=[null,null,null,null],offhand=[null],crafting=new Array(9).fill(null);
    slots[0]={id:7,n:5,d:0};
    let cursor=null;
    const screen=createInventoryScreen({
      document,getElement:id=>document.getElementById(id),
      getState:()=>'inv',getUiMode:()=>'inv',getInventory:()=>slots,
      getArmor:()=>armor,getOffhand:()=>offhand,getCraftingGrid:()=>crafting,
      getCursor:()=>cursor,setCursor:value=>{cursor=value;},
      getSelectedSlot:()=>0,getHalfMode:()=>false,stackMax:()=>16,
      isBlockItem:()=>true,isSurvival:()=>true,
      itemMeta:()=>null,items:{},IDs:{},ITEM_IDS:{},
      markInventoryDirty(){},markHotbarDirty(){},addItem:()=>0
    });
    screen.clickSlot(screen.slotRef(slots,0,{inv:true}),true,false);
    const split={cursor:{...cursor},source:{...slots[0]}};
    screen.clickSlot(screen.slotRef(slots,1,{inv:true}),false,false);
    const placed={cursor,source:slots[0],target:slots[1]};
    slots[0]={id:8,n:12,d:0};
    slots[9]={id:8,n:14,d:0};
    screen.quickMove(screen.slotRef(slots,0,{inv:true}));
    return {
      split,placed,
      quickMove:{
        source:slots[0],
        firstTarget:slots[9],
        secondTarget:slots[10]
      }
    };
  });
  expect(result.split).toEqual({cursor:{id:7,n:3,d:0},source:{id:7,n:2,d:0}});
  expect(result.placed).toEqual({
    cursor:null,source:{id:7,n:2,d:0},target:{id:7,n:3,d:0}
  });
  expect(result.quickMove.source).toBe(null);
  expect(result.quickMove.firstTarget).toEqual({id:8,n:16,d:0});
  expect(result.quickMove.secondTarget).toEqual({id:8,n:10,d:0});
});

test('input system maps gamepad axes, jump, attack, use and Start pause transitions', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInputSystem}=await import(new URL('./src/ui/input.js',location.href).href);
    const canvas=document.createElement('canvas');
    document.body.appendChild(canvas);
    const buttons=Array.from({length:10},()=>({pressed:false,value:0}));
    const pad={connected:true,axes:[.5,-.4,.25,.5],buttons};
    Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
    let state='play',jumps=0,attacks=0,uses=0,ends=0,pauses=0,resumes=0;
    const player={yaw:0,pitch:0,fly:false};
    const gamepad={x:0,y:0,jump:false,active:false,prevJump:false,prevAttack:false,prevUse:false,prevPause:false};
    const input=createInputSystem({
      window,document,getCanvas:()=>canvas,getState:()=>state,getPlayer:()=>player,
      gamepadInput:gamepad,keys:{},move:{x:0,y:0},isTouch:()=>false,
      jumpPress:()=>jumps++,pressAttack:()=>attacks++,
      useStart:()=>uses++,useEnd:()=>ends++,
      pauseGame:()=>{pauses++;state='pause';},
      resumeGame:()=>{resumes++;state='play';}
    });
    input.attach();
    buttons[0].pressed=true;
    buttons[7].pressed=true;
    buttons[6].pressed=true;
    buttons[9].pressed=true;
    input.update(.1);
    const first={
      axes:[gamepad.x,gamepad.y],
      player:[player.yaw,player.pitch],
      counts:[jumps,attacks,uses,ends,pauses,resumes],
      state
    };
    buttons[0].pressed=false;
    buttons[7].pressed=false;
    buttons[6].pressed=false;
    buttons[9].pressed=false;
    input.update(.1);
    buttons[9].pressed=true;
    input.update(.1);
    const second={counts:[jumps,attacks,uses,ends,pauses,resumes],state};
    input.detach();
    return {first,second,snapshot:input.snapshot()};
  });
  expect(result.first.axes).toEqual([.5,-.4]);
  expect(result.first.player[0]).toBeLessThan(0);
  expect(result.first.player[1]).toBeLessThan(0);
  expect(result.first.counts).toEqual([1,1,1,0,1,0]);
  expect(result.first.state).toBe('pause');
  expect(result.second.counts).toEqual([1,1,1,1,1,1]);
  expect(result.second.state).toBe('play');
  expect(result.snapshot.attached).toBe(false);
});

test('input system binds touch buttons, joystick movement and touch-look pointer lifecycle', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInputSystem}=await import(new URL('./src/ui/input.js',location.href).href);
    document.body.insertAdjacentHTML('beforeend',`
      <canvas id="touchCanvas"></canvas>
      <button id="tJump"></button><button id="tDown"></button>
      <button id="tBreak"></button><button id="tPlace"></button>
      <button id="tFly"></button><button id="tInv"></button><button id="tMenu"></button>
      <div id="joy"><i id="joyK"></i></div>
    `);
    const canvas=document.getElementById('touchCanvas');
    const joystick=document.getElementById('joy');
    const buttonIds=['tJump','tDown','tBreak','tPlace','tFly','tInv','tMenu'];
    for(const id of [...buttonIds,'joy','touchCanvas']){
      const element=document.getElementById(id);
      if(element)element.setPointerCapture=()=>{};
    }
    joystick.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100});
    let state='play',jumps=0,attacks=0,uses=0,ends=0,opened=0,paused=0,flyToggles=0;
    const keys={},move={x:0,y:0},player={yaw:0,pitch:0,fly:false};
    const input=createInputSystem({
      window,document,getCanvas:()=>canvas,getState:()=>state,getPlayer:()=>player,
      keys,move,isTouch:()=>true,isSurvival:()=>false,
      jumpPress:()=>jumps++,pressAttack:()=>attacks++,
      useStart:()=>uses++,useEnd:()=>ends++,
      openInventory:()=>opened++,pauseGame:()=>paused++,
      setFly:value=>{player.fly=value;flyToggles++;}
    });
    input.attach();
    const pointer=(type,id,x,y,target)=>target.dispatchEvent(new PointerEvent(type,{
      bubbles:true,cancelable:true,pointerId:id,pointerType:'touch',clientX:x,clientY:y,button:0
    }));
    const jump=document.getElementById('tJump');
    pointer('pointerdown',1,20,20,jump);
    const jumpDown=keys.jump;
    pointer('pointerup',1,20,20,jump);
    const jumpUp=keys.jump;
    const place=document.getElementById('tPlace');
    pointer('pointerdown',2,20,20,place);
    pointer('pointerup',2,20,20,place);
    pointer('pointerdown',3,20,20,document.getElementById('tBreak'));
    pointer('pointerup',3,20,20,document.getElementById('tBreak'));
    pointer('pointerdown',4,20,20,document.getElementById('tFly'));
    pointer('pointerdown',5,20,20,document.getElementById('tInv'));
    pointer('pointerdown',6,20,20,document.getElementById('tMenu'));
    const touchCanvas={id:7,start:player.yaw};
    pointer('pointerdown',touchCanvas.id,30,30,canvas);
    pointer('pointermove',touchCanvas.id,50,45,canvas);
    const look=[player.yaw,player.pitch];
    pointer('pointerup',touchCanvas.id,50,45,canvas);
    pointer('pointerdown',8,50,50,joystick);
    pointer('pointermove',8,74,26,joystick);
    const joystickMove=[move.x,move.y];
    pointer('pointerup',8,74,26,joystick);
    const cleared=[move.x,move.y,document.getElementById('joyK').style.transform];
    input.detach();
    return {
      jumpDown,jumpUp,jumps,uses,ends,attacks,opened,paused,flyToggles,
      look,joystickMove,cleared,snapshot:input.snapshot()
    };
  });
  expect(result.jumpDown).toBe(true);
  expect(result.jumpUp).toBe(false);
  expect(result.jumps).toBe(1);
  expect(result.uses).toBe(1);
  expect(result.ends).toBe(2);
  expect(result.attacks).toBe(1);
  expect(result.opened).toBe(1);
  expect(result.paused).toBe(1);
  expect(result.flyToggles).toBe(1);
  expect(result.look[0]).not.toBe(0);
  expect(result.look[1]).not.toBe(0);
  expect(result.joystickMove[0]).toBeGreaterThan(0);
  expect(result.joystickMove[1]).toBeLessThan(0);
  expect(result.cleared).toEqual([0,0,'']);
  expect(result.snapshot.attached).toBe(false);
});


test('inventory screen opens, renders 36 storage cells and returns cursor/craft-grid items on close', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInventoryScreen}=await import(new URL('./src/ui/inventory-screen.js',location.href).href);
    document.body.insertAdjacentHTML('beforeend',`
      <div id="inv" class="hidden"><h2 id="invTitle"></h2><div id="invName"></div>
        <div id="invTop"></div><div id="secMain"></div><div id="invMain"></div><div id="invHot"></div>
      </div>
      <div id="cursor" class="hidden"></div><div id="hotbar"></div>
    `);
    const inv=new Array(36).fill(null),armor=[null,null,null,null],off=[null];
    inv[9]={id:2,n:7,d:0};
    const grid=new Array(9).fill(null);grid[0]={id:3,n:1,d:0};
    let cursor={id:4,n:2,d:0},state='play',uiMode='inv',furnKey=null,selected=0,lastPointer={x:0,y:0};
    let dirty=0,shown=0,hidden=0,opened=0,breaking=true;
    const screen=createInventoryScreen({
      document,getElement:id=>document.getElementById(id),
      getState:()=>state,setState:value=>{state=value;},
      getUiMode:()=>uiMode,setUiMode:value=>{uiMode=value;},
      getFurnKey:()=>furnKey,setFurnKey:value=>{furnKey=value;},
      getInventory:()=>inv,getArmor:()=>armor,getOffhand:()=>off,
      getCraftingGrid:()=>grid,getCursor:()=>cursor,setCursor:value=>{cursor=value;},
      getSelectedSlot:()=>selected,getHalfMode:()=>false,
      getLastPointer:()=>lastPointer,setLastPointer:value=>{lastPointer=value;},
      getCreativeTab:()=>'all',setCreativeTab(){},
      getPlayer:()=>({x:0,y:10,z:0}),IDs:{TORCH:1},ITEM_IDS:{},
      items:{},definitions:[null,{}],itemCount:2,
      isTouch:()=>false,isSurvival:()=>true,isBlockItem:()=>true,
      stackMax:()=>64,itemMeta:()=>null,armorDefense:()=>0,
      itemName:id=>'item '+id,
      makeIcon:id=>{const el=document.createElement('span');el.dataset.icon=id;return el;},
      decorate:(el,stack)=>{if(stack)el.appendChild(document.createElement('i'));},
      updateSlotElement:(el,stack)=>{el.innerHTML='';if(stack)el.appendChild(document.createElement('i'));},
      buildHotbar(){},addItem:(id,n)=>{let slot=inv.findIndex(s=>!s);if(slot>=0){inv[slot]={id,n,d:0};return 0;}return n;},
      spawnItem(){},showMessage(){},setBreaking:value=>{breaking=value;},onOpen:()=>{opened++;},
      showScreen:(id,on)=>{document.getElementById(id).classList.toggle('hidden',!on);if(id==='inv')on?shown++:hidden++;},
      lockPointer(){},useEnd(){},clearMovement(){},clearKeys(){},
      selectSlot:value=>{selected=value;},markInventoryDirty:()=>dirty++,
      markHotbarDirty(){},getChest:()=>({slots:[]}),getTile:()=>({}),
      fuelValue:()=>0,creativeCategoryMatches:()=>true,matchRecipe:()=>null,
      hasItemRoom:()=>true,unlockAchievement(){},onQuestProgress(){},
      closeBook(){},isBookOpen:()=>false
    });
    screen.open('inv');
    const stableMainSlot=document.querySelector('#invMain .s');
    inv[9].n=5;
    screen.patch(false);
    const domPatchPreserved=stableMainSlot===document.querySelector('#invMain .s')&&
      stableMainSlot._slotRef.get().n===5;
    const openSnapshot={
      state,mode:uiMode,mainSlots:document.getElementById('invMain').children.length,
      hotSlots:document.getElementById('invHot').children.length,
      craftSlots:document.querySelectorAll('#invTop .craft .s').length
    };
    screen.close();
    return {
      openSnapshot,state,mode:uiMode,cursor,
      craft:grid.map(stack=>stack&&stack.id),dirty,shown,hidden,opened,breaking,
      panelHidden:document.getElementById('inv').classList.contains('hidden'),
      domPatchPreserved
    };
  });
  expect(result.openSnapshot).toMatchObject({state:'inv',mode:'inv',mainSlots:27,hotSlots:9,craftSlots:10});
  expect(result.state).toBe('play');
  expect(result.cursor).toBe(null);
  expect(result.craft[0]).toBe(null);
  expect(result.dirty).toBeGreaterThan(0);
  expect(result.shown).toBe(1);
  expect(result.hidden).toBe(1);
  expect(result.opened).toBe(1);
  expect(result.breaking).toBe(false);
  expect(result.panelHidden).toBe(true);
  expect(result.domPatchPreserved).toBe(true);
});

test('input system routes keyboard, hotbar wheel and modal Escape bindings, and detaches cleanly', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInputSystem}=await import(new URL('./src/ui/input.js',location.href).href);
    const canvas=document.createElement('canvas');canvas.id='testCanvas';document.body.appendChild(canvas);
    let state='play',dragMode=false,jumps=0,inventoryOpens=0,inventoryCloses=0,pauses=0,resumes=0,selected=0,attacks=0;
    const keys={},move={x:0,y:0},gamepad={x:0,y:0,jump:false,active:false};
    const player={yaw:0,pitch:0,fly:false};
    const input=createInputSystem({
      window,document,getCanvas:()=>canvas,getState:()=>state,getPlayer:()=>player,
      keys,move,gamepadInput:gamepad,isTouch:()=>false,
      getDragMode:()=>dragMode,setDragMode:value=>{dragMode=value;},
      isSurvival:()=>true,jumpPress:()=>jumps++,
      openInventory:()=>{inventoryOpens++;state='inv';},
      closeInventory:()=>{inventoryCloses++;state='play';},
      pauseGame:()=>{pauses++;state='pause';},resumeGame:()=>{resumes++;state='play';},
      selectSlot:value=>{selected=value;},getSelectedSlot:()=>selected,
      pressAttack:()=>attacks++,setBreaking(){},useEnd(){},pressUse(){},useStart(){},
      onDebug(){},showMessage(){},getLastPointer:()=>({x:0,y:0}),setLastPointer(){}
    });
    input.attach();
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyE',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));
    state='play';
    window.dispatchEvent(new WheelEvent('wheel',{deltaY:1,bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',bubbles:true}));
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',bubbles:true}));
    const beforeDetach={jumps,inventoryOpens,inventoryCloses,selected,pauses,resumes,attacks};
    input.detach();
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'Space',bubbles:true}));
    return {beforeDetach,afterDetach:jumps,snapshot:input.snapshot()};
  });
  expect(result.beforeDetach).toEqual({
    jumps:1,inventoryOpens:1,inventoryCloses:1,selected:1,pauses:1,resumes:1,attacks:0
  });
  expect(result.afterDetach).toBe(1);
  expect(result.snapshot.attached).toBe(false);
});


test('input system handles pointer-lock acquire, loss and error fallback without leaking listeners', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInputSystem}=await import(new URL('./src/ui/input.js',location.href).href);
    const canvas=document.createElement('canvas');
    document.body.appendChild(canvas);
    let locked=null,dragMode=false,state='play',pauses=0;
    const transitions=[];
    Object.defineProperty(document,'pointerLockElement',{
      configurable:true,
      get:()=>locked
    });
    canvas.requestPointerLock=()=>Promise.reject(new Error('Synthetic pointer-lock denial'));
    const input=createInputSystem({
      window,document,getCanvas:()=>canvas,getState:()=>state,
      getPlayer:()=>({yaw:0,pitch:0,fly:false}),
      getDragMode:()=>dragMode,setDragMode:value=>{dragMode=value;},
      isTouch:()=>false,pauseGame:()=>{pauses++;state='pause';},
      onPointerLockChanged:value=>transitions.push(value)
    });
    input.attach();
    input.lockPointer();
    await Promise.resolve();
    await Promise.resolve();
    const rejectedRequestFallback=dragMode;
    document.dispatchEvent(new Event('pointerlockerror'));
    const errorFallback=dragMode;
    locked=canvas;
    document.dispatchEvent(new Event('pointerlockchange'));
    const acquired={dragMode,state};
    locked=null;
    document.dispatchEvent(new Event('pointerlockchange'));
    const lost={dragMode,state,pauses};
    input.detach();
    const snapshot=input.snapshot();
    return {rejectedRequestFallback,errorFallback,acquired,lost,transitions,snapshot};
  });
  expect(result.rejectedRequestFallback).toBe(true);
  expect(result.errorFallback).toBe(true);
  expect(result.acquired).toEqual({dragMode:false,state:'play'});
  expect(result.lost).toEqual({dragMode:false,state:'pause',pauses:1});
  expect(result.transitions).toEqual([true,false]);
  expect(result.snapshot.attached).toBe(false);
});

test('keyboard bindings route journal, drop, offhand, creative flight, hotbar and debug actions', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createInputSystem}=await import(new URL('./src/ui/input.js',location.href).href);
    const keys={},move={x:0,y:0},player={yaw:0,pitch:0,fly:false};
    let state='play',journal=false,slot=-1,drop=null,swaps=0,flyChanges=0,debugChanges=[];
    const input=createInputSystem({
      window,document,getCanvas:()=>null,getState:()=>state,getPlayer:()=>player,
      keys,move,isTouch:()=>false,isSurvival:()=>false,
      getJournalOpen:()=>journal,getDebugOn:()=>debugChanges.length>0,
      openJournal:()=>{journal=true;state='journal';},
      closeJournal:()=>{journal=false;state='play';},
      dropHeld:shift=>{drop=shift;},swapOffhand:()=>swaps++,
      selectSlot:value=>{slot=value;},
      setFly:value=>{player.fly=value;flyChanges++;},
      setDebugOn:value=>{debugChanges.push(value);},
      onDebug:value=>debugChanges.push(value)
    });
    input.attach();
    const press=(code,options={})=>{
      window.dispatchEvent(new KeyboardEvent('keydown',{code,bubbles:true,...options}));
      window.dispatchEvent(new KeyboardEvent('keyup',{code,bubbles:true}));
    };
    press('KeyJ');
    const journalOpened={journal,state};
    press('Escape');
    press('KeyQ',{shiftKey:true});
    press('KeyX');
    press('Digit8');
    press('KeyF');
    press('F3');
    input.detach();
    return {
      journalOpened,journalClosed:!journal,state,drop,swaps,slot,
      fly:player.fly,flyChanges,debugChanges
    };
  });
  expect(result.journalOpened).toEqual({journal:true,state:'journal'});
  expect(result.journalClosed).toBe(true);
  expect(result.state).toBe('play');
  expect(result.drop).toBe(true);
  expect(result.swaps).toBe(1);
  expect(result.slot).toBe(7);
  expect(result.fly).toBe(true);
  expect(result.flyChanges).toBe(1);
  expect(result.debugChanges).toEqual([true,true]);
});

test('HUD and inventory patch update existing DOM slot nodes instead of replacing them', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const [{createHud},{createInventoryScreen}]=await Promise.all([
      import(new URL('./src/ui/hud.js',location.href).href),
      import(new URL('./src/ui/inventory-screen.js',location.href).href)
    ]);
    document.body.innerHTML += '<div id="hud"><div id="hotbar"></div><div id="xpBar"></div></div><div id="blockName"></div><div id="fxBar"></div><div id="fishBar"><i id="fishHint"></i></div><div id="stats"></div><div id="hearts"></div><div id="food"></div><div id="armorBar"></div><div id="air"></div><div id="inv" class="hidden"><h2 id="invTitle"></h2><div id="invName"></div><div id="invTop"></div><div id="secMain"></div><div id="invMain"></div><div id="invHot"></div></div><div id="cursor" class="hidden"></div>';
    const inventory=new Array(36).fill(null),armor=[null,null,null,null],offhand=[null];
    inventory[0]={id:1,n:2,d:0};inventory[9]={id:2,n:3,d:0};
    const player={hp:20,food:20,air:10,level:0,xp:0,effects:{}};
    const hud=createHud({
      document,getElement:id=>document.getElementById(id),
      getPlayer:()=>player,getInventory:()=>inventory,getSelectedSlot:()=>0,
      getInfoName:id=>'item '+id,getItemMeta:()=>null,isBlockItem:()=>true,
      iconFor:()=>({toDataURL:()=>'data:image/png;base64,AA=='}),
      hudAssets:{h0:'h0',h1:'h1',h2:'h2',f0:'f0',f1:'f1',f2:'f2',a0:'a0',a1:'a1',air:'air'},
      isSurvival:()=>true,getArmorDefense:()=>0,xpToLevel:()=>10
    });
    hud.buildHotbar();
    const hotbarNode=document.querySelector('#hotbar .slot');
    inventory[0].n=4;
    hud.buildHotbar();
    const hotbarPreserved=hotbarNode===document.querySelector('#hotbar .slot');
    let state='play',mode='inv',cursor=null;
    const grid=new Array(9).fill(null);
    const screen=createInventoryScreen({
      document,getElement:id=>document.getElementById(id),
      getState:()=>state,setState:value=>{state=value;},
      getUiMode:()=>mode,setUiMode:value=>{mode=value;},
      getFurnKey:()=>null,setFurnKey(){},
      getInventory:()=>inventory,getArmor:()=>armor,getOffhand:()=>offhand,
      getCraftingGrid:()=>grid,getCursor:()=>cursor,setCursor:value=>{cursor=value;},
      getSelectedSlot:()=>0,getHalfMode:()=>false,getLastPointer:()=>({x:0,y:0}),setLastPointer(){},
      getCreativeTab:()=>'all',setCreativeTab(){},getPlayer:()=>player,
      IDs:{TORCH:1},ITEM_IDS:{},items:{},definitions:[null,{}],itemCount:3,
      isTouch:()=>false,isSurvival:()=>true,isBlockItem:()=>true,
      stackMax:()=>64,itemMeta:()=>null,armorDefense:()=>0,itemName:id=>'item '+id,
      makeIcon:id=>{const el=document.createElement('span');el.dataset.icon=id;return el;},
      decorate:(el,stack)=>{if(stack)el.appendChild(document.createElement('i'));},
      updateSlotElement:(el,stack)=>{el.innerHTML='';if(stack)el.appendChild(document.createElement('i'));},
      buildHotbar:hud.buildHotbar,addItem:()=>0,spawnItem(){},showMessage(){},showScreen:(id,on)=>document.getElementById(id)?.classList.toggle('hidden',!on),
      lockPointer(){},useEnd(){},clearMovement(){},clearKeys(){},setBreaking(){},
      selectSlot(){},markInventoryDirty(){},markHotbarDirty(){},getChest:()=>({slots:[]}),getTile:()=>({}),
      fuelValue:()=>0,creativeCategoryMatches:()=>true,matchRecipe:()=>null,hasItemRoom:()=>true,
      unlockAchievement(){},onQuestProgress(){},closeBook(){},isBookOpen:()=>false
    });
    screen.open('inv');
    const inventoryNode=document.querySelector('#invMain .s');
    inventory[9].n=6;
    screen.patch(false);
    const inventoryPreserved=inventoryNode===document.querySelector('#invMain .s')&&inventoryNode._slotRef.get().n===6;
    const count=document.querySelectorAll('#invMain .s').length;
    screen.close();
    hud.dispose();screen.dispose();
    return {hotbarPreserved,inventoryPreserved,count};
  });
  expect(result.hotbarPreserved).toBe(true);
  expect(result.inventoryPreserved).toBe(true);
  expect(result.count).toBe(27);
});


test('quest journal factory renders story status, locked descriptions, rewards and progress summary', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createQuestJournal}=await import(new URL('./src/ui/quest-journal.js',location.href).href);
    document.body.innerHTML += '<div id="questList"></div><div id="journalHint"></div>';
    const definitions={
      shelter:{title:'Первое укрытие',desc:'Построй дом',target:10,reward:[[4,2]]},
      warrior:{title:'Охотник',desc:'Победи моба',target:3,reward:[[5,1]]},
      hero:{title:'Герой',desc:'Открой портал',target:1,reward:[[6,1]]}
    };
    const progress={
      shelter:{s:'done',p:10},
      warrior:{s:'active',p:2},
      hero:{s:'locked',p:0}
    };
    const journal=createQuestJournal({
      document,getElement:id=>document.getElementById(id),
      questDefinitions:definitions,questStory:['shelter','warrior','hero'],
      getQuestState:()=>progress,itemInfo:id=>({name:'item '+id})
    });
    const rendered=journal.render();
    const rows=[...document.querySelectorAll('#questList .questRow')];
    const value={
      rendered,classes:rows.map(row=>row.className),
      texts:rows.map(row=>row.textContent),
      sections:[...document.querySelectorAll('#questList .questSec')].map(row=>row.textContent),
      hint:document.getElementById('journalHint').textContent
    };
    journal.dispose();
    return value;
  });
  expect(result.rendered).toBe(true);
  expect(result.classes).toEqual(['questRow done','questRow active','questRow locked']);
  expect(result.texts[0]).toContain('Награда: item 4 ×2');
  expect(result.texts[1]).toContain('Прогресс: 2 / 3');
  expect(result.texts[2]).toContain('???');
  expect(result.texts[2]).not.toContain('Открой портал');
  expect(result.sections).toEqual(['СЮЖЕТ','ЗАДАНИЯ ЖИТЕЛЕЙ']);
  expect(result.hint).toContain('1 из 3');
});

test('trading screen factory owns standard exchange checks and custom trade actions', async ({ page }) => {
  await page.goto('/?test-api=1', {waitUntil:'domcontentloaded'});
  const result=await page.evaluate(async () => {
    const {createTradingScreen}=await import(new URL('./src/ui/trading-screen.js',location.href).href);
    document.body.innerHTML += '<div id="tradeList"></div>';
    let state='trade',customActions=0;
    const counts=new Map([[1,4],[9,1]]);
    const messages=[],sounds=[];
    const getCount=id=>counts.get(id)||0;
    const rows=[
      {label:'3 медных слитка → 1 железо',cost:1,costN:3,out:2,outN:1},
      {label:'Редкий бартер',button:'Предложить',disabled:()=>getCount(9)<1,
        action:()=>{customActions++;counts.set(9,0);}}
    ];
    const screen=createTradingScreen({
      document,getElement:id=>document.getElementById(id),getState:()=>state,
      getItemCount:getCount,canAddItem:()=>true,
      consumeItem:(id,n)=>{if(getCount(id)<n)return false;counts.set(id,getCount(id)-n);return true;},
      addItem:(id,n)=>counts.set(id,getCount(id)+n),
      showMessage:value=>messages.push(value),onSound:(...args)=>sounds.push(args)
    });
    screen.render(rows);
    const buttons=[...document.querySelectorAll('#tradeList button')];
    const initialDisabled=buttons.map(button=>button.disabled);
    buttons[0].click();
    const afterStandard={cost:getCount(1),output:getCount(2),message:messages[0],sound:sounds[0]};
    const customButton=document.querySelectorAll('#tradeList button')[1];
    const customInitiallyEnabled=!customButton.disabled;
    customButton.click();
    const customAfter=customActions;
    state='play';
    screen.render(rows);
    document.querySelector('#tradeList button').click();
    const afterClosedState={cost:getCount(1),output:getCount(2)};
    return {initialDisabled,afterStandard,customInitiallyEnabled,customAfter,afterClosedState};
  });
  expect(result.initialDisabled).toEqual([false,false]);
  expect(result.afterStandard).toEqual({
    cost:1,output:1,message:'Обмен выполнен',sound:['pop',.7,1.15]
  });
  expect(result.customInitiallyEnabled).toBe(true);
  expect(result.customAfter).toBe(1);
  expect(result.afterClosedState).toEqual({cost:1,output:1});
});
