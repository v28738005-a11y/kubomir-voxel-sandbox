/* HUD, hotbar and status rendering. DOM ownership lives here; game rules are injected. */
export function createHud(context = {}) {
  const {
    document: doc = document,
    getElement = id => doc.getElementById(id),
    getPlayer = () => ({}),
    getInventory = () => [],
    getSelectedSlot = () => 0,
    getInfoName = id => 'item' + id,
    getItemMeta = () => null,
    isBlockItem = () => false,
    iconFor = () => null,
    hudAssets = {},
    isSurvival = () => true,
    getArmorDefense = () => 0,
    xpToLevel = () => 0,
    getFishingState = () => null,
    getNameTimer = () => 0,
    setNameTimer = () => {},
    onSelectSlot = () => {},
    onHotbarBuilt = () => {}
  } = context;

  const effectLabels = {
    speed:['⚡','Скорость','speed'],str:['⚔','Сила','str'],night:['☽','Ночное зрение','night'],
    regen:['✚','Регенерация','regen'],fire:['♨','Огнестойкость','fire'],water:['≈','Подводное дыхание','water'],
    jump:['↟','Прыгучесть','jump'],slow:['⌛','Замедление','slow'],weakness:['↓','Слабость','weakness'],
    poison:['☠','Отравление','poison'],invis:['◌','Невидимость','invis'],turtle:['◈','Черепашья мощь','turtle'],
    slowfall:['↓','Медленное падение','slowfall'],haste:['⛏','Спешка','haste'],resistance:['◆','Сопротивление','resistance'],
    burning:['♨','Горение','burning'],clarity:['✧','Ясность','clarity'],ethereal:['◇','Эфирное зрение','ethereal'],
    crystal:['⬡','Кристальная защита','crystal'],portal:['⌁','Сила портала','portal'],ash:['♨','Пепельный шаг','ash']
  };
  let statCache='';
  let disposed=false;

  function iconURL(id) {
    try {
      const icon=iconFor(id);
      return icon && typeof icon.toDataURL==='function' ? icon.toDataURL() : '';
    } catch { return ''; }
  }

  function makeIcon(id) {
    const element=doc.createElement('div');
    element.className='ico';
    element.style.backgroundImage='url(' + iconURL(id) + ')';
    return element;
  }

  function decorate(element,stack) {
    if(!stack)return;
    const metadata=getItemMeta(stack.id)||{};
    element.title=getInfoName(stack.id)+(!isBlockItem(stack.id)&&metadata.dur
      ? ' · прочность '+Math.max(0,metadata.dur-(stack.d||0))+'/'+metadata.dur : '');
    element.appendChild(makeIcon(stack.id));
    if(stack.n>1){
      const count=doc.createElement('span');
      count.className='cnt';
      count.textContent=stack.n;
      element.appendChild(count);
    }
    if(!isBlockItem(stack.id)&&metadata.dur&&stack.d>0){
      const ratio=1-stack.d/metadata.dur;
      const durability=doc.createElement('div');
      durability.className='dur';
      const fill=doc.createElement('i');
      fill.style.width=Math.max(4,ratio*100)+'%';
      fill.style.background=ratio>.5?'#5ccf3a':ratio>.2?'#e8c030':'#e04030';
      durability.appendChild(fill);
      element.appendChild(durability);
    }
  }

  function updateSlotElement(element,stack) {
    if(!element)return;
    for(let index=element.childNodes.length-1;index>=0;index--){
      const child=element.childNodes[index];
      if(child.nodeName!=='B')element.removeChild(child);
    }
    element.title='';
    if(stack)decorate(element,stack);
  }

  function showMessage(message) {
    const element=getElement('blockName');
    if(!element)return;
    element.textContent=String(message);
    element.classList.add('on');
    element.style.opacity='';
    setNameTimer(2.8);
  }

  function hideMessage() {
    const element=getElement('blockName');
    if(element)element.classList.remove('on');
  }

  function showSelectedName() {
    const element=getElement('blockName');
    if(!element)return;
    const inventory=getInventory(),stack=inventory[getSelectedSlot()];
    element.textContent=stack?getInfoName(stack.id):'';
    element.style.opacity=stack?1:0;
    setNameTimer(1.8);
  }

  function buildHotbar() {
    const element=getElement('hotbar');
    if(!element)return;
    const inventory=getInventory(),selected=getSelectedSlot();
    if(element.children.length===9){
      for(let index=0;index<9;index++){
        const slot=element.children[index];
        slot.classList.toggle('sel',index===selected);
        updateSlotElement(slot,inventory[index]);
      }
      onHotbarBuilt();
      return;
    }
    element.innerHTML='';
    for(let index=0;index<9;index++){
      const slot=doc.createElement('div');
      slot.className='slot'+(index===selected?' sel':'');
      slot.setAttribute('role','button');
      slot.setAttribute('aria-label','Ячейка '+(index+1));
      const number=doc.createElement('b');
      number.textContent=index+1;
      slot.appendChild(number);
      decorate(slot,inventory[index]);
      slot.addEventListener('pointerdown',event=>{
        event.stopPropagation();
        onSelectSlot(index);
      });
      element.appendChild(slot);
    }
    onHotbarBuilt();
  }

  function updateEffects() {
    const bar=getElement('fxBar'),player=getPlayer();
    if(!bar||!player.effects)return;
    const bits=[];
    Object.keys(effectLabels).forEach(key=>{
      const value=Number(player.effects[key])||0;
      if(value>0){
        const label=effectLabels[key];
        bits.push('<div class="fxPill '+label[2]+'">'+label[0]+' '+label[1]+' '+Math.ceil(value)+'с</div>');
      }
    });
    const key=bits.join('|');
    if(key!==bar._k){bar._k=key;bar.innerHTML=bits.join('');}
  }

  function updateFishing() {
    const bar=getElement('fishBar');
    if(!bar)return;
    const state=getFishingState();
    if(!state){bar.classList.remove('on');return;}
    bar.classList.add('on');
    const hint=getElement('fishHint'),fill=bar.querySelector('i');
    if(hint)hint.textContent=state.phase==='flying'?'Заброс…':state.phase==='bite'?'КЛЮЁТ! ПКМ — ПОДСЕЧЬ':'Ожидание поклёвки…';
    if(fill){
      const percent=state.phase==='bite'?100:state.phase==='waiting'
        ?Math.max(4,100*(1-state.wait/10)):Math.min(100,state.age/2*100);
      fill.style.width=percent+'%';
      fill.style.background=state.phase==='bite'?'#68e08a':'';
    }
  }

  function buildStats() {
    const stats=getElement('stats'),player=getPlayer();
    if(!stats)return;
    const survival=isSurvival();
    stats.classList.toggle('hidden',!survival);
    if(!survival)return;
    const hp=Math.ceil(player.hp),food=Math.ceil(player.food),air=Math.ceil(player.air);
    const armor=Math.ceil(getArmorDefense()),level=player.level|0,xp=player.xp|0;
    const key=[hp,food,air,armor,level,xp].join(',');
    if(key===statCache)return;
    statCache=key;
    let heartsMarkup='',foodMarkup='';
    for(let index=0;index<10;index++){
      const health=hp-index*2,hunger=food-index*2;
      heartsMarkup+='<div class="ic" style="background-image:url('+(health>=2?hudAssets.h0:health===1?hudAssets.h1:hudAssets.h2)+')"></div>';
      foodMarkup+='<div class="ic" style="background-image:url('+(hunger>=2?hudAssets.f0:hunger===1?hudAssets.f1:hudAssets.f2)+')"></div>';
    }
    getElement('hearts').innerHTML=heartsMarkup;
    getElement('food').innerHTML=foodMarkup;
    getElement('hearts').classList.toggle('low',hp<6);
    getElement('food').classList.toggle('low',food<4);
    let armorMarkup='';
    for(let index=0;index<Math.ceil(armor/2);index++){
      armorMarkup+='<div class="ic" style="background-image:url('+(armor-index*2>=2?hudAssets.a0:hudAssets.a1)+')"></div>';
    }
    getElement('armorBar').innerHTML=armorMarkup;

    let xpElement=getElement('xpBar');
    if(!xpElement){
      xpElement=doc.createElement('div');
      xpElement.id='xpBar';
      xpElement.style.cssText='position:absolute;bottom:52px;left:50%;transform:translateX(-50%);font:12px Pixelify Sans,monospace;color:#aef;text-shadow:0 1px 2px #000;pointer-events:none;z-index:5';
      getElement('hud').appendChild(xpElement);
    }
    const required=xpToLevel(player.level);
    const percent=Math.min(100,required?(xp/required*100):0);
    xpElement.innerHTML='Ур. '+player.level+' · XP '+xp+'/'+required+'<span class="xpFill"><i style="width:'+percent+'%"></i></span>';
    const airElement=getElement('air');
    airElement.classList.toggle('hidden',player.air>=10);
    let airMarkup='';
    for(let index=0;index<Math.max(0,air);index++){
      airMarkup+='<div class="ic" style="background-image:url('+hudAssets.air+')"></div>';
    }
    airElement.innerHTML=airMarkup;
  }

  function resetStatsCache(){statCache='';}
  function dispose(){disposed=true;statCache='';}
  return {
    build:buildHotbar,
    update(){if(disposed)return;buildHotbar();updateEffects();updateFishing();buildStats();},
    showMessage,hideMessage,showSelectedName,
    decorate,makeIcon,updateSlotElement,buildHotbar,updateEffects,updateFishing,buildStats,
    resetStatsCache,dispose
  };
}
