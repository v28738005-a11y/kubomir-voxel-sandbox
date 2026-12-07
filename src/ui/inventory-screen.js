/* Inventory screen DOM, slot gestures, crafting-grid rendering and quick-move UX. */
export function createInventoryScreen(context = {}) {
  const {
    document:doc=document,
    getElement=id=>doc.getElementById(id),
    getState=()=> 'play',
    setState=()=>{},
    getUiMode=()=> 'inv',
    setUiMode=()=>{},
    getFurnKey=()=>null,
    setFurnKey=()=>{},
    getInventory=()=>[],
    getArmor=()=>[],
    getOffhand=()=>[null],
    getCraftingGrid=()=>[],
    getCursor=()=>null,
    setCursor=()=>{},
    getSelectedSlot=()=>0,
    getHalfMode=()=>false,
    getLastPointer=()=>({x:0,y:0}),
    setLastPointer=()=>{},
    getCreativeTab=()=> 'all',
    setCreativeTab=()=>{},
    getPlayer=()=>({x:0,y:0,z:0}),
    getSkin=()=>({shirt:'#2aa7a7',pants:'#3b3f96'}),
    IDs={},
    ITEM_IDS={},
    items={},
    definitions=[],
    itemCount=0,
    isTouch=()=>false,
    isSurvival=()=>true,
    isBlockItem=()=>false,
    stackMax=()=>64,
    itemMeta=()=>null,
    armorDefense=()=>0,
    itemName=id=>'item'+id,
    makeIcon=()=>doc.createElement('div'),
    decorate=()=>{},
    updateSlotElement=()=>{},
    buildHotbar=()=>{},
    addItem=()=>0,
    spawnItem=()=>{},
    showMessage=()=>{},
    showScreen=()=>{},
    lockPointer=()=>{},
    useEnd=()=>{},
    clearMovement=()=>{},
    clearKeys=()=>{},
    setBreaking=()=>{},
    onOpen=()=>{},
    selectSlot=()=>{},
    markInventoryDirty=()=>{},
    markHotbarDirty=()=>{},
    getChest=()=>({slots:[]}),
    getTile=()=>({}),
    fuelValue=()=>0,
    creativeCategoryMatches=()=>true,
    matchRecipe=()=>null,
    hasItemRoom=()=>false,
    unlockAchievement=()=>{},
    onQuestProgress=()=>{},
    closeBook=()=>{},
    onRender=()=>{}
  } = context;

  let disposed=false;

  function mode(){return getUiMode();}
  function size(){return mode()==='table'?3:2;}
  function slotRef(array,index,options) {
    return Object.assign({
      array,index,
      get:()=>array[index],
      set:value=>{array[index]=value;}
    },options||{});
  }

  function mergeInto(stack,lo,hi) {
    const inventory=getInventory(),limit=stackMax(stack.id);
    if(limit>1)for(let index=lo;index<hi&&stack.n>0;index++){
      const target=inventory[index];
      if(target&&target.id===stack.id&&target.n<limit){
        const moved=Math.min(limit-target.n,stack.n);
        target.n+=moved;stack.n-=moved;
      }
    }
    for(let index=lo;index<hi&&stack.n>0;index++)if(!inventory[index]){
      inventory[index]={id:stack.id,n:Math.min(limit,stack.n),d:stack.d};
      stack.n-=inventory[index].n;
    }
  }

  function mergeArray(array,stack) {
    const limit=stackMax(stack.id);
    if(limit>1)for(let index=0;index<array.length&&stack.n>0;index++){
      const target=array[index];
      if(target&&target.id===stack.id&&target.n<limit){
        const moved=Math.min(limit-target.n,stack.n);
        target.n+=moved;stack.n-=moved;
      }
    }
    for(let index=0;index<array.length&&stack.n>0;index++)if(!array[index]){
      array[index]={id:stack.id,n:Math.min(limit,stack.n),d:stack.d};
      stack.n-=array[index].n;
    }
  }

  function quickMove(reference) {
    const stack=reference.get();
    if(!stack||(reference.canTake&&!reference.canTake(stack)))return;
    if(reference.inv&&mode()==='chest'&&getFurnKey()){
      const copy={id:stack.id,n:stack.n,d:stack.d};
      mergeArray(getChest(getFurnKey()).slots,copy);
      if(copy.n<=0)reference.set(null);
      else stack.n=copy.n;
      return;
    }
    if(reference.inv){
      const copy={id:stack.id,n:stack.n,d:stack.d};
      if(reference.index<9)mergeInto(copy,9,36);
      else mergeInto(copy,0,9);
      if(copy.n<=0)reference.set(null);
      else stack.n=copy.n;
    }else{
      const remainder=addItem(stack.id,stack.n,stack.d);
      if(remainder>0)stack.n=remainder;
      else reference.set(null);
    }
    markInventoryDirty();
  }

  function clickSlot(reference,right,shift) {
    const stack=reference.get();
    let cursor=getCursor();
    if(stack&&reference.canTake&&!reference.canTake(stack))return;
    if(shift&&stack&&!reference.noShift){quickMove(reference);return;}
    if(reference.takeOnly){
      if(!stack)return;
      if(!cursor){setCursor(stack);reference.set(null);}
      else if(cursor.id===stack.id&&cursor.n+stack.n<=stackMax(stack.id)){
        cursor.n+=stack.n;reference.set(null);setCursor(cursor);
      }
      return;
    }
    if(!cursor){
      if(!stack)return;
      if(right){
        const half=Math.ceil(stack.n/2);
        setCursor({id:stack.id,n:half,d:stack.d});
        stack.n-=half;
        if(stack.n<=0)reference.set(null);
      }else{
        setCursor(stack);reference.set(null);
      }
    }else{
      if(reference.accept&&!reference.accept(cursor))return;
      if(!stack){
        if(right&&cursor.n>1){
          reference.set({id:cursor.id,n:1,d:cursor.d});
          cursor.n--;setCursor(cursor);
        }else{reference.set(cursor);setCursor(null);}
      }else if(stack.id===cursor.id&&stackMax(stack.id)>1){
        const room=stackMax(stack.id)-stack.n;
        const moved=right?Math.min(1,room):Math.min(room,cursor.n);
        stack.n+=moved;cursor.n-=moved;
        if(cursor.n<=0)setCursor(null);else setCursor(cursor);
      }else if(!right){
        reference.set(cursor);setCursor(stack);
      }
    }
    markInventoryDirty();markHotbarDirty();
  }

  function currentRecipe() {
    const grid=getCraftingGrid(),gridSize=size(),cells=[];
    for(let index=0;index<gridSize*gridSize;index++)cells.push(grid[index]?grid[index].id:0);
    return matchRecipe(cells,gridSize);
  }

  function takeCraft(shift) {
    let guard=0;
    do{
      const recipe=currentRecipe();
      if(!recipe)return;
      unlockAchievement('first_craft');
      if(shift){if(!hasItemRoom(recipe.out,recipe.n))return;}
      else{
        const cursor=getCursor();
        if(cursor&&(cursor.id!==recipe.out||cursor.n+recipe.n>stackMax(recipe.out)))return;
      }
      const grid=getCraftingGrid(),gridSize=size();
      for(let index=0;index<gridSize*gridSize;index++){
        const stack=grid[index];
        if(stack){stack.n--;if(stack.n<=0)grid[index]=null;}
      }
      if(shift)addItem(recipe.out,recipe.n);
      else{
        const cursor=getCursor();
        if(cursor){cursor.n+=recipe.n;setCursor(cursor);}
        else setCursor({id:recipe.out,n:recipe.n,d:0});
        if(recipe.out===ITEM_IDS.NETHERITE_INGOT||recipe.out===ITEM_IDS.DIAMOND){
          if(recipe.out===ITEM_IDS.NETHERITE_INGOT)onQuestProgress('legend',1);
          if(recipe.out===ITEM_IDS.DIAMOND)onQuestProgress('miner',1);
        }
        markInventoryDirty();
        return;
      }
      markInventoryDirty();
    }while(shift&&++guard<64);
  }

  function updateCursor() {
    const element=getElement('cursor'),cursor=getCursor(),pointer=getLastPointer();
    if(!element)return;
    if(cursor){
      element.innerHTML='';
      decorate(element,cursor);
      element.style.left=pointer.x+'px';
      element.style.top=pointer.y+'px';
      element.classList.remove('hidden');
    }else element.classList.add('hidden');
  }

  function patch(forceFull) {
    if(forceFull||mode()==='table'||mode()==='furnace'||mode()==='creative'){
      render();return;
    }
    const panel=getElement('inv');
    if(!panel||panel.classList.contains('hidden')){render();return;}
    let patched=0;
    panel.querySelectorAll('.s').forEach(element=>{
      if(!element._slotRef||element._slotOut)return;
      updateSlotElement(element,element._slotRef.get());
      if(element._slotSel!==undefined)element.style.borderColor=element._slotSel===getSelectedSlot()?'var(--amber)':'';
      patched++;
    });
    const output=panel.querySelector('.s.out');
    if(output&&(mode()==='inv'||mode()==='table')){
      const recipe=currentRecipe();
      updateSlotElement(output,recipe?{id:recipe.out,n:recipe.n,d:0}:null);
    }
    updateCursor();
    markHotbarDirty();buildHotbar();
    if(patched<5)render();
  }

  function makeSlot(reference,options={}) {
    const element=doc.createElement('button');
    element.className='s'+(options.out?' out':'');
    element._slotRef=reference;
    if(options.out)element._slotOut=true;
    if(options.sel){element._slotSel=reference.index;element.style.borderColor='var(--amber)';}
    decorate(element,reference.get());
    element.addEventListener('mouseenter',()=>{
      const stack=reference.get();
      const name=getElement('invName');
      if(name)name.innerHTML=stack?itemName(stack.id):'&nbsp;';
    });
    element.addEventListener('pointerdown',event=>{
      event.preventDefault();
      setLastPointer({x:event.clientX,y:event.clientY});
      const right=event.button===2||getHalfMode();
      const shift=event.shiftKey;
      if(options.onClick)options.onClick(right,shift);
      else clickSlot(reference,right,shift);
      const stack=reference.get()||getCursor();
      const name=getElement('invName');
      if(name)name.innerHTML=stack?itemName(stack.id):'&nbsp;';
      if(shift||options.onClick)render();
      else patch(false);
    });
    return element;
  }

  function drawCharacter(canvas) {
    const unit=5,context2d=canvas.getContext('2d');
    context2d.imageSmoothingEnabled=false;
    context2d.clearRect(0,0,canvas.width,canvas.height);
    const skin=getSkin()||{shirt:'#2aa7a7',pants:'#3b3f96'};
    const shirt=skin.shirt||'#2aa7a7',pants=skin.pants||'#3b3f96';
    const rect=(x,y,width,height,color)=>{
      context2d.fillStyle=color;
      context2d.fillRect(x*unit,y*unit,width*unit,height*unit);
    };
    rect(4,8,4,12,'#e2b48a');rect(16,8,4,12,'#e2b48a');
    rect(4,8,4,4,shirt);rect(16,8,4,4,shirt);
    rect(8,20,4,12,pants);rect(12,20,4,12,pants);
    rect(8,28,4,4,'#4a4a52');rect(12,28,4,4,'#4a4a52');
    rect(8,8,8,12,'#2aa7a7');rect(8,0,8,8,'#e2b48a');
    rect(8,0,8,2,'#4a3320');rect(8,2,1,2,'#4a3320');rect(15,2,1,2,'#4a3320');
    rect(9,4,2,1,'#fff');rect(13,4,2,1,'#fff');
    rect(10,4,1,1,'#3a4fbf');rect(13,4,1,1,'#3a4fbf');rect(11,6,2,1,'#a8664a');
    const colors=[['#9a6a3a','#6b4524'],['#e4e4ea','#9a9aa6'],['#fadb52','#c49a1e'],['#5eeee6','#25a8a2'],['#4c4e58','#292b34']];
    const armor=getArmor(),metadata=index=>itemMeta(armor[index]&&armor[index].id);
    const armorRect=(index,draw)=>{
      const definition=metadata(index);
      if(!definition)return;
      const color=colors[definition.amat||0];
      draw(color[0],color[1]);
    };
    armorRect(2,(light,dark)=>{rect(8,20,8,8,light);rect(11,20,2,8,dark);rect(8,20,8,1,dark);});
    armorRect(3,(light,dark)=>{rect(8,28,4,4,light);rect(12,28,4,4,light);rect(8,31,8,1,dark);});
    armorRect(1,(light,dark)=>{rect(8,8,8,12,light);rect(4,8,4,5,light);rect(16,8,4,5,light);rect(8,8,8,1,dark);rect(11,9,2,11,dark);rect(8,19,8,1,dark);});
    armorRect(0,(light,dark)=>{rect(8,0,8,3,light);rect(8,3,2,4,light);rect(14,3,2,4,light);rect(8,2,8,1,dark);});
  }

  function filterCreative(query) {
    const normalized=String(query||'').trim().toLowerCase();
    const palette=getElement('palette');
    if(!palette)return;
    palette.querySelectorAll('.s').forEach(element=>{
      const name=(element.title||'').toLowerCase();
      element.style.display=!normalized||name.includes(normalized)?'':'none';
    });
  }

  function render() {
    if(disposed)return false;
    const currentMode=mode(),inventory=getInventory(),armor=getArmor(),offhand=getOffhand(),grid=getCraftingGrid();
    const titles={inv:'Рюкзак',table:'Верстак',furnace:'Печь',chest:'Сундук',creative:'Творчество'};
    const title=getElement('invTitle');
    if(title)title.textContent=(titles[currentMode]||'Рюкзак')+(currentMode==='inv'&&armorDefense()>0?' · защита '+armorDefense():'');
    const previousPalette=getElement('palette');
    const paletteScroll=previousPalette?previousPalette.scrollTop:0;
    const top=getElement('invTop');
    top.innerHTML='';
    const creative=currentMode==='creative';
    getElement('inv').classList.toggle('creativeMode',creative);
    getElement('invMain').classList.remove('hidden');
    getElement('secMain').classList.remove('hidden');
    getElement('secMain').textContent=creative?'ИНВЕНТАРЬ':'РЮКЗАК';

    if(currentMode==='inv'||currentMode==='table'){
      const gridSize=size(),wrap=doc.createElement('div');wrap.className='craft';
      const cells=doc.createElement('div');cells.className='grid '+(gridSize===3?'g3':'g2');
      for(let index=0;index<gridSize*gridSize;index++)cells.appendChild(makeSlot(slotRef(grid,index)));
      const arrow=doc.createElement('div');arrow.className='arrow';arrow.textContent='➜';
      const recipe=currentRecipe(),output=[recipe?{id:recipe.out,n:recipe.n,d:0}:null];
      const outputSlot=makeSlot(slotRef(output,0),{out:true,onClick:(right,shift)=>takeCraft(shift)});
      if(currentMode==='inv'){
        const armorGrid=doc.createElement('div');armorGrid.className='grid g1';
        for(let index=0;index<4;index++){
          armorGrid.appendChild(makeSlot(slotRef(armor,index,{
            accept:stack=>!isBlockItem(stack.id)&&items[stack.id]&&items[stack.id].armor===index,
            canTake:stack=>!isSurvival()||!(stack.ench&&stack.ench.curse_binding)
          })));
        }
        wrap.style.flexWrap='wrap';wrap.style.justifyContent='center';
        const middle=doc.createElement('div');
        middle.style.cssText='display:flex;flex-direction:column;align-items:center;gap:4px';
        const canvas=doc.createElement('canvas');canvas.width=120;canvas.height=160;
        canvas.style.cssText='width:84px;height:112px;image-rendering:pixelated;background:rgba(0,0,0,.25);border:2px solid var(--edge)';
        drawCharacter(canvas);
        const label=doc.createElement('div');label.textContent='левая рука';
        label.style.cssText='font-size:11px;color:var(--muted)';
        middle.appendChild(canvas);
        middle.appendChild(makeSlot(slotRef(offhand,0,{
          accept:stack=>stack&&(stack.id===IDs.TORCH||(items[stack.id]&&items[stack.id].shield)),
          canTake:stack=>!isSurvival()||!(stack.ench&&stack.ench.curse_binding)
        })));
        middle.appendChild(label);
        wrap.append(armorGrid,middle);
      }
      wrap.append(cells,arrow,outputSlot);top.appendChild(wrap);
    }else if(creative){
      const tabs=doc.createElement('div');tabs.className='creativeTabs';
      const tabDefinitions=[
        ['all','Все'],['blocks','Блоки'],['items','Предметы'],['materials','Ресурсы'],
        ['stations','Станции'],['potions','Зелья'],['enchantments','Книги'],
        ['decor','Декор'],['food','Еда'],['nature','Природа'],['nether','Незер'],
        ['dimensions','Измерения'],['equipment','Снаряжение']
      ];
      tabDefinitions.forEach(([key,label])=>{
        const button=doc.createElement('button');
        button.className='btn sm'+(getCreativeTab()===key?' on':'');
        button.textContent=label;
        button.addEventListener('click',()=>{setCreativeTab(key);render();});
        tabs.appendChild(button);
      });
      top.appendChild(tabs);
      if(getCreativeTab()==='equipment'){
        const wrap=doc.createElement('div');wrap.className='creativeEquip';
        const armorGrid=doc.createElement('div');armorGrid.className='grid g1';
        for(let index=0;index<4;index++){
          armorGrid.appendChild(makeSlot(slotRef(armor,index,{
            accept:stack=>!isBlockItem(stack.id)&&items[stack.id]&&items[stack.id].armor===index,
            canTake:stack=>!isSurvival()||!(stack.ench&&stack.ench.curse_binding)
          })));
        }
        const middle=doc.createElement('div');middle.style.cssText='display:flex;flex-direction:column;align-items:center;gap:5px';
        const canvas=doc.createElement('canvas');canvas.width=120;canvas.height=160;
        canvas.style.cssText='width:84px;height:112px;image-rendering:pixelated;background:rgba(0,0,0,.25);border:2px solid var(--edge)';
        drawCharacter(canvas);
        const label=doc.createElement('small');label.textContent='Модель игрока';label.style.color='var(--muted)';
        const stats=doc.createElement('small');stats.textContent='Броня: '+armorDefense();stats.style.cssText='color:var(--amber);font-size:12px';
        middle.append(canvas,label,makeSlot(slotRef(offhand,0,{
          accept:stack=>stack&&(stack.id===IDs.TORCH||(items[stack.id]&&items[stack.id].shield)),
          canTake:stack=>!isSurvival()||!(stack.ench&&stack.ench.curse_binding)
        })));
        wrap.append(armorGrid,middle,stats);top.appendChild(wrap);
      }
      const captions={
        all:'ВСЕ ПРЕДМЕТЫ И БЛОКИ',blocks:'СТРОИТЕЛЬНЫЕ БЛОКИ',items:'ПРЕДМЕТЫ И МАТЕРИАЛЫ',
        materials:'МАТЕРИАЛЫ И ИНГРЕДИЕНТЫ',stations:'РАБОЧИЕ СТАНЦИИ',potions:'ЗЕЛЬЯ И ЭЛИКСИРЫ',
        enchantments:'КНИГИ ЗАЧАРОВАНИЙ',decor:'ДЕКОР И СТРОИТЕЛЬНЫЕ СЕМЕЙСТВА',food:'ЕДА И НАПИТКИ',
        nature:'РАСТЕНИЯ И ПРИРОДНЫЕ БЛОКИ',nether:'БЛОКИ И ПРЕДМЕТЫ НИЖНЕГО МИРА',
        dimensions:'КРАЙ И ЭФИР',equipment:'ОРУЖИЕ, ИНСТРУМЕНТЫ И БРОНЯ'
      };
      const caption=doc.createElement('div');caption.className='creativeSec';
      caption.textContent=(captions[getCreativeTab()]||'КАТАЛОГ')+' · нажмите, чтобы взять';
      top.appendChild(caption);
      const search=doc.createElement('input');search.type='text';search.id='creSearch';
      search.placeholder='Поиск по названию…';search.maxLength=32;search.autocomplete='off';
      search.style.cssText='width:100%;margin:0 0 8px;font-family:var(--font);font-size:15px;color:var(--text);background:var(--ink);border:3px solid var(--edge);padding:8px 10px';
      search.addEventListener('input',()=>filterCreative(search.value));top.appendChild(search);
      const palette=doc.createElement('div');palette.id='palette';
      const cells=doc.createElement('div');cells.className='grid g9';
      const seen=new Set(),ids=[];
      const matches=(id,isBlock)=>creativeCategoryMatches(id,isBlock,getCreativeTab());
      for(let id=1;id<itemCount;id++){
        if(definitions[id]&&id!==IDs.WATER&&id!==IDs.LAVA&&id!==IDs.BEDROCK&&id!==IDs.FURNACE_ON&&!definitions[id].hid&&matches(id,true)){
          ids.push(id);seen.add(id);
        }
      }
      for(const key in items){
        const id=Number(key);
        if(Number.isFinite(id)&&id>0&&!seen.has(id)&&matches(id,false)){ids.push(id);seen.add(id);}
      }
      ids.forEach(id=>{
        const element=doc.createElement('button');element.className='s';
        element.appendChild(makeIcon(id));element.title=itemName(id);
        element.addEventListener('pointerdown',event=>{
          event.preventDefault();event.stopPropagation();
          setLastPointer({x:event.clientX,y:event.clientY});
          const count=(event.button===2||getHalfMode())?1:(stackMax(id)>1?64:1);
          if(isTouch()){
            const remainder=addItem(id,count,0);
            if(remainder>0)setCursor({id,n:remainder,d:0});
            else{setCursor(null);showMessage(itemName(id));}
          }else{
            const cursor=getCursor();
            setCursor(cursor&&cursor.id===id?null:{id,n:count,d:0});
          }
          getElement('invName').textContent=itemName(id);
          render();
        });
        cells.appendChild(element);
      });
      palette.appendChild(cells);top.appendChild(palette);palette.scrollTop=paletteScroll||0;
    }else if(currentMode==='chest'){
      const chest=getChest(getFurnKey()),cells=doc.createElement('div');cells.className='grid g9';
      for(let index=0;index<27;index++)cells.appendChild(makeSlot(slotRef(chest.slots,index)));
      top.appendChild(cells);
    }else if(currentMode==='furnace'){
      const tile=getTile(getFurnKey()),wrap=doc.createElement('div');wrap.className='furn';
      const first=doc.createElement('div');first.className='col';
      first.appendChild(makeSlot(slotRef(tile,'in')));
      const flame=doc.createElement('div');flame.className='flame';
      flame.innerHTML='<i id="flameI" style="height:'+(tile.burnMax>0?Math.max(0,tile.burn/tile.burnMax*100):0)+'%"></i>';
      first.appendChild(flame);
      first.appendChild(makeSlot(slotRef(tile,'fuel',{accept:stack=>fuelValue(stack.id)>0})));
      const second=doc.createElement('div');second.className='col';
      const progress=doc.createElement('div');progress.className='prog';
      progress.innerHTML='<i id="progI" style="width:'+Math.min(100,tile.cook*10)+'%"></i>';
      second.appendChild(progress);
      const third=doc.createElement('div');third.className='col';
      third.appendChild(makeSlot(slotRef(tile,'out',{takeOnly:true}),{out:true}));
      wrap.append(first,second,third);top.appendChild(wrap);
    }else{
      const palette=doc.createElement('div');palette.id='palette';
      const cells=doc.createElement('div');cells.className='grid g9';
      const ids=[];
      for(let id=1;id<itemCount;id++){
        if(definitions[id]&&id!==IDs.WATER&&id!==IDs.LAVA&&id!==IDs.BEDROCK&&id!==IDs.FURNACE_ON&&!definitions[id].hid)ids.push(id);
      }
      for(const key in items)ids.push(Number(key));
      ids.forEach(id=>{
        const element=doc.createElement('button');element.className='s';
        element.appendChild(makeIcon(id));
        element.addEventListener('mouseenter',()=>{getElement('invName').textContent=itemName(id);});
        element.addEventListener('pointerdown',event=>{
          event.preventDefault();setLastPointer({x:event.clientX,y:event.clientY});
          const cursor=getCursor();
          setCursor(cursor?null:{id,n:(event.button===2||getHalfMode())?1:(stackMax(id)>1?64:1),d:0});
          getElement('invName').textContent=itemName(id);render();
        });
        cells.appendChild(element);
      });
      palette.appendChild(cells);top.appendChild(palette);palette.scrollTop=paletteScroll;
    }

    const main=getElement('invMain');main.innerHTML='';
    for(let index=9;index<36;index++)main.appendChild(makeSlot(slotRef(inventory,index,{inv:true})));
    const hotbar=getElement('invHot');hotbar.innerHTML='';
    for(let index=0;index<9;index++)hotbar.appendChild(makeSlot(slotRef(inventory,index,{inv:true}),{sel:index===getSelectedSlot()}));
    buildHotbar();updateCursor();onRender();
    return true;
  }

  function open(modeName,stationKey) {
    if(getState()!=='play')return false;
    setState('inv');
    setBreaking(false);
    onOpen();
    const panel=getElement('inv');
    if(panel&&!panel._dropBound){
      panel._dropBound=true;
      panel.addEventListener('pointerdown',event=>{
        const cursor=getCursor();
        if(getState()!=='inv'||!cursor)return;
        if(event.target.closest&&(event.target.closest('.s')||event.target.closest('.btn')||event.target.closest('input')))return;
        if(event.button===2||event.altKey){
          event.preventDefault();
          setCursor(null);
          const player=getPlayer();
          spawnItem(player.x,player.y+1.2,player.z,cursor.id,cursor.n,
            (Math.random()-.5)*3,(Math.random()-.5)*3,1.2,cursor.d);
          showMessage('Выброшено: '+itemName(cursor.id));
          render();
        }
      });
    }
    const chosenMode=!isSurvival()&&(modeName==='inv'||modeName==='creative')?'creative':(modeName||'inv');
    setUiMode(chosenMode);
    if(chosenMode==='creative')setCreativeTab(getCreativeTab()||'all');
    setFurnKey(stationKey||null);
    getElement('inv').classList.toggle('creativeMode',chosenMode==='creative');
    if(doc.pointerLockElement)doc.exitPointerLock();
    showScreen('inv',true);
    render();
    return true;
  }

  function close() {
    if(getState()!=='inv')return false;
    if(context.isBookOpen&&context.isBookOpen()){closeBook();return false;}
    const grid=getCraftingGrid(),cursor=getCursor(),player=getPlayer();
    for(let index=0;index<9;index++){
      const stack=grid[index];
      if(stack){
        const remainder=addItem(stack.id,stack.n,stack.d);
        if(remainder>0)spawnItem(player.x,player.y+1.2,player.z,stack.id,remainder,0,0,1,stack.d);
        grid[index]=null;
      }
    }
    if(cursor){
      if(isSurvival()){
        const remainder=addItem(cursor.id,cursor.n,cursor.d);
        if(remainder>0)spawnItem(player.x,player.y+1.2,player.z,cursor.id,remainder,0,0,1,cursor.d);
      }
      setCursor(null);
    }
    setFurnKey(null);useEnd();setState('play');
    showScreen('inv',false);showScreen('cursor',false);
    getElement('inv').classList.remove('creativeMode');
    lockPointer();
    markInventoryDirty();
    return true;
  }

  function updateFurnace() {
    if(getState()!=='inv'||mode()!=='furnace'||!getFurnKey())return;
    const tile=getTile(getFurnKey()),flame=getElement('flameI'),progress=getElement('progI');
    if(flame)flame.style.height=(tile.burnMax>0?Math.max(0,tile.burn/tile.burnMax*100):0)+'%';
    if(progress)progress.style.width=Math.min(100,tile.cook*10)+'%';
  }

  function dispose(){disposed=true;}
  return {
    open,close,render,patch,updateCursor,updateFurnace,slotRef,mergeInto,mergeArray,quickMove,clickSlot,makeSlot,takeCraft,
    currentRecipe,drawCharacter,filterCreative,dispose,
    snapshot:()=>({mode:mode(),state:getState(),selected:getSelectedSlot(),cursor:!!getCursor(),crafting:gridSnapshot()})
  };
  function gridSnapshot(){return getCraftingGrid().map(stack=>stack?{...stack}:null);}
}
