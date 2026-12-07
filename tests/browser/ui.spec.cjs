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
    let nameTimer=0;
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
      getNameTimer:()=>nameTimer,setNameTimer:value=>{nameTimer=value;}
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
    let dirty=0,shown=0,hidden=0;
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
      spawnItem(){},showMessage(){},
      showScreen:(id,on)=>{document.getElementById(id).classList.toggle('hidden',!on);if(id==='inv')on?shown++:hidden++;},
      lockPointer(){},useEnd(){},clearMovement(){},clearKeys(){},
      selectSlot:value=>{selected=value;},markInventoryDirty:()=>dirty++,
      markHotbarDirty(){},getChest:()=>({slots:[]}),getTile:()=>({}),
      fuelValue:()=>0,creativeCategoryMatches:()=>true,matchRecipe:()=>null,
      hasItemRoom:()=>true,unlockAchievement(){},onQuestProgress(){},
      closeBook(){},isBookOpen:()=>false
    });
    screen.open('inv');
    const openSnapshot={
      state,mode:uiMode,mainSlots:document.getElementById('invMain').children.length,
      hotSlots:document.getElementById('invHot').children.length,
      craftSlots:document.querySelectorAll('#invTop .craft .s').length
    };
    screen.close();
    return {
      openSnapshot,state,mode:uiMode,cursor,
      craft:grid.map(stack=>stack&&stack.id),dirty,shown,hidden,
      panelHidden:document.getElementById('inv').classList.contains('hidden')
    };
  });
  expect(result.openSnapshot).toMatchObject({state:'inv',mode:'inv',mainSlots:27,hotSlots:9,craftSlots:10});
  expect(result.state).toBe('play');
  expect(result.cursor).toBe(null);
  expect(result.craft[0]).toBe(null);
  expect(result.dirty).toBeGreaterThan(0);
  expect(result.shown).toBe(1);
  expect(result.hidden).toBe(1);
  expect(result.panelHidden).toBe(true);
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
