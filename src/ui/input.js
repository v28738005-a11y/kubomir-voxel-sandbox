/* Keyboard, pointer, touch, wheel and gamepad bindings. Game actions are injected. */
export function createInputSystem(context = {}) {
  const {
    window:win=window,
    document:doc=document,
    getCanvas=()=>doc.getElementById('c'),
    getState=()=> 'menu',
    getPlayer=()=>({yaw:0,pitch:0,fly:false}),
    keys={},
    move={x:0,y:0},
    gamepadInput={x:0,y:0,jump:false,active:false,prevJump:false,prevAttack:false,prevUse:false,prevPause:false},
    isTouch=()=>false,
    getDragMode=()=>false,
    setDragMode=()=>{},
    getJournalOpen=()=>false,
    getBookOpen=()=>false,
    getDebugOn=()=>false,
    setDebugOn=()=>{},
    isSurvival=()=>true,
    jumpPress=()=>{},
    setFly=()=>{},
    openInventory=()=>{},
    closeInventory=()=>{},
    openJournal=()=>{},
    closeJournal=()=>{},
    closeBook=()=>{},
    closeTrade=()=>{},
    pauseGame=()=>{},
    resumeGame=()=>{},
    dropHeld=()=>{},
    swapOffhand=()=>{},
    selectSlot=()=>{},
    renderInventory=()=>{},
    pressAttack=()=>{},
    pressUse=()=>{},
    useStart=()=>{},
    useEnd=()=>{},
    showMessage=()=>{},
    getHeld=()=>null,
    setBreaking=()=>{},
    getBreaking=()=>false,
    getHalfMode=()=>false,
    onDebug=()=>{},
    onPointerLockChanged=()=>{},
    sensitivity=.0022
  } = context;

  const listeners=[];
  const elementBindings=[];
  let attached=false;
  let drag=null,lookId=null,lx=0,ly=0;
  let joystick=null;

  function listen(target,type,handler,options) {
    if(!target||typeof target.addEventListener!=='function')return;
    target.addEventListener(type,handler,options);
    listeners.push(()=>target.removeEventListener(type,handler,options));
  }
  function bindElement(element,type,handler,options) {
    if(!element||typeof element.addEventListener!=='function')return;
    element.addEventListener(type,handler,options);
    elementBindings.push(()=>element.removeEventListener(type,handler,options));
  }
  function resetHeldInputs() {
    Object.keys(keys).forEach(key=>{keys[key]=false;});
    move.x=move.y=0;
    setBreaking(false);
    useEnd();
    drag=null;
    lookId=null;
  }

  function pointerDown(event) {
    if(getState()!=='play')return;
    const canvas=getCanvas();
    if(event.pointerType==='touch'){
      if(lookId===null){
        lookId=event.pointerId;lx=event.clientX;ly=event.clientY;
        try{canvas.setPointerCapture(event.pointerId);}catch{}
      }
      return;
    }
    if(getDragMode()){
      drag={x:event.clientX,y:event.clientY,moved:false,button:event.button};
      try{canvas.setPointerCapture(event.pointerId);}catch{}
      return;
    }
    if(event.button===0)pressAttack();
    else if(event.button===2)useStart();
  }

  function pointerMove(event) {
    if(getState()!=='play')return;
    const player=getPlayer(),canvas=getCanvas();
    if(event.pointerType==='touch'){
      if(event.pointerId!==lookId)return;
      player.yaw-=(event.clientX-lx)*.005;
      player.pitch=Math.max(-1.55,Math.min(1.55,player.pitch-(event.clientY-ly)*.005));
      lx=event.clientX;ly=event.clientY;return;
    }
    if(doc.pointerLockElement===canvas){
      player.yaw-=event.movementX*sensitivity;
      player.pitch=Math.max(-1.55,Math.min(1.55,player.pitch-event.movementY*sensitivity));
    }else if(drag){
      if(Math.hypot(event.clientX-drag.x,event.clientY-drag.y)>5)drag.moved=true;
      if(drag.moved){
        player.yaw-=(event.movementX||0)*sensitivity;
        player.pitch=Math.max(-1.55,Math.min(1.55,player.pitch-(event.movementY||0)*sensitivity));
      }
    }
  }

  function pointerEnd(event) {
    if(event&&event.pointerType==='touch'){
      if(event.pointerId===lookId)lookId=null;
      return;
    }
    if(drag){
      if(!drag.moved){
        if(drag.button===0)pressAttack();
        else pressUse();
      }
      drag=null;
    }
    setBreaking(false);
    useEnd();
  }

  function keyDown(event) {
    if(event.target&&event.target.tagName==='INPUT')return;
    if(event.code==='F3'){
      event.preventDefault();
      setDebugOn(!getDebugOn());
      onDebug(getDebugOn());
      return;
    }
    if(getJournalOpen()){
      if(event.code==='Escape'||event.code==='KeyE'||event.code==='KeyJ'){
        event.preventDefault();closeJournal();
      }
      return;
    }
    if(getBookOpen()){
      if(event.code==='Escape'||event.code==='KeyE'){event.preventDefault();closeBook();}
      return;
    }
    const state=getState();
    if(state==='trade'&&(event.code==='Escape'||event.code==='KeyE')){
      event.preventDefault();closeTrade();return;
    }
    if(state==='inv'&&(event.code==='KeyE'||event.code==='Escape')){
      event.preventDefault();closeInventory();return;
    }
    if(state==='inv'&&event.code.startsWith('Digit')){
      selectSlot(+event.code.slice(5)-1);renderInventory();return;
    }
    if(state==='pause'&&event.code==='Escape'){resumeGame();return;}
    if(state==='play'&&getDragMode()&&event.code==='Escape'){pauseGame();return;}
    if(state!=='play')return;
    if(event.code==='Space'||event.code.startsWith('Arrow')||event.code==='Tab')event.preventDefault();
    if(event.repeat)return;
    keys[event.code]=true;
    if(event.code==='Space')jumpPress();
    if(event.code==='KeyF'&&!isSurvival())setFly(!getPlayer().fly);
    if(event.code==='KeyE')openInventory('inv');
    if(event.code==='KeyJ')openJournal();
    if(event.code==='KeyQ')dropHeld(!!event.shiftKey);
    if(event.code==='KeyX')swapOffhand();
    if(event.code==='KeyP')pauseGame();
    if(event.code.startsWith('Digit')){
      const number=+event.code.slice(5);
      if(number>=1&&number<=9)selectSlot(number-1);
    }
  }

  function pollGamepad(deltaSeconds) {
    let pad=null;
    try{
      if(win.navigator.getGamepads){
        const list=win.navigator.getGamepads();
        for(let index=0;index<list.length;index++){
          if(list[index]&&list[index].connected){pad=list[index];break;}
        }
      }
    }catch{}
    if(!pad){
      if(gamepadInput.prevUse)useEnd();
      if(gamepadInput.prevAttack)setBreaking(false);
      gamepadInput.x=gamepadInput.y=0;
      gamepadInput.jump=gamepadInput.active=false;
      gamepadInput.prevJump=gamepadInput.prevAttack=gamepadInput.prevUse=gamepadInput.prevPause=false;
      return;
    }
    const axis=index=>{
      const value=Number.isFinite(pad.axes[index])?pad.axes[index]:0;
      return Math.abs(value)<.18?0:value;
    };
    const button=index=>!!(pad.buttons[index]&&(pad.buttons[index].pressed||pad.buttons[index].value>.35));
    gamepadInput.x=axis(0);gamepadInput.y=axis(1);gamepadInput.active=true;
    const state=getState();
    const active=state==='play'||state==='inv';
    if(active){
      const player=getPlayer();
      player.yaw-=axis(2)*deltaSeconds*2.6;
      player.pitch=Math.max(-1.52,Math.min(1.52,player.pitch-axis(3)*deltaSeconds*2.1));
      const jump=button(0),attack=button(7),use=button(6);
      if(jump&&!gamepadInput.prevJump)jumpPress();
      if(attack&&!gamepadInput.prevAttack)pressAttack();
      if(!attack&&gamepadInput.prevAttack)setBreaking(false);
      if(use&&!gamepadInput.prevUse)useStart();
      if(!use&&gamepadInput.prevUse)useEnd();
      gamepadInput.jump=jump;
      gamepadInput.prevJump=jump;
      gamepadInput.prevAttack=attack;
      gamepadInput.prevUse=use;
    }else{
      if(gamepadInput.prevUse)useEnd();
      if(gamepadInput.prevAttack)setBreaking(false);
      gamepadInput.jump=false;
      gamepadInput.prevJump=gamepadInput.prevAttack=gamepadInput.prevUse=false;
    }
    const pause=button(9);
    if(pause&&!gamepadInput.prevPause){
      if(state==='play'||state==='inv')pauseGame();
      else if(state==='pause')resumeGame();
    }
    gamepadInput.prevPause=pause;
  }

  function hold(id,down,up) {
    const element=doc.getElementById(id);
    if(!element)return;
    const onDown=event=>{
      event.preventDefault();event.stopPropagation();
      try{element.setPointerCapture(event.pointerId);}catch{}
      element.classList.add('down');down();
    };
    const end=()=>{
      element.classList.remove('down');
      if(up)up();
    };
    bindElement(element,'pointerdown',onDown);
    bindElement(element,'pointerup',end);
    bindElement(element,'pointercancel',end);
    bindElement(element,'lostpointercapture',end);
  }

  function bindTouchControls() {
    hold('tJump',()=>{keys.jump=true;jumpPress();},()=>{keys.jump=false;});
    hold('tDown',()=>{keys.down=true;},()=>{keys.down=false;});
    hold('tBreak',()=>pressAttack(),()=>setBreaking(false));
    hold('tPlace',()=>useStart(),()=>useEnd());
    hold('tFly',()=>{if(!isSurvival())setFly(!getPlayer().fly);});
    hold('tInv',()=>openInventory('inv'));
    hold('tMenu',()=>pauseGame());

    const joystickElement=doc.getElementById('joy');
    const knob=doc.getElementById('joyK');
    if(!joystickElement||!knob)return;
    const state={id:null,cx:0,cy:0};
    joystick={
      reset(){state.id=null;move.x=move.y=0;knob.style.transform='';},
      update(x,y){
        let dx=x-state.cx,dy=y-state.cy;
        const length=Math.hypot(dx,dy),radius=48;
        if(length>radius){dx*=radius/length;dy*=radius/length;}
        knob.style.transform='translate('+dx+'px,'+dy+'px)';
        move.x=dx/radius;move.y=dy/radius;
      }
    };
    bindElement(joystickElement,'pointerdown',event=>{
      event.preventDefault();event.stopPropagation();state.id=event.pointerId;
      try{joystickElement.setPointerCapture(state.id);}catch{}
      const rect=joystickElement.getBoundingClientRect();
      state.cx=rect.left+rect.width/2;state.cy=rect.top+rect.height/2;
      joystick.update(event.clientX,event.clientY);
    });
    bindElement(joystickElement,'pointermove',event=>{
      if(event.pointerId===state.id)joystick.update(event.clientX,event.clientY);
    });
    const end=event=>{
      if(event.pointerId!==state.id)return;
      joystick.reset();
    };
    bindElement(joystickElement,'pointerup',end);
    bindElement(joystickElement,'pointercancel',end);
  }

  function attach() {
    if(attached)return false;
    attached=true;
    const canvas=getCanvas();
    listen(win,'keydown',keyDown);
    listen(win,'keyup',event=>{keys[event.code]=false;});
    listen(win,'blur',()=>{
      resetHeldInputs();
      if(getState()==='play')pauseGame();
    });
    listen(win,'wheel',event=>{
      if(getState()==='play')selectSlot(getSelectedSlotSafe()+(event.deltaY>0?1:-1));
    },{passive:true});
    listen(win,'contextmenu',event=>event.preventDefault());
    listen(win,'pointermove',event=>{
      const pointer=getLastPointer();
      setLastPointer({x:event.clientX,y:event.clientY});
      pointer&&pointer.x;
    });
    listen(win,'gamepadconnected',()=>showMessage('Геймпад подключён'));
    listen(win,'gamepaddisconnected',()=>showMessage('Геймпад отключён'));
    listen(doc,'pointerlockchange',()=>{
      if(doc.pointerLockElement===canvas)setDragMode(false);
      else if(getState()==='play'&&!getDragMode()&&!isTouch())pauseGame();
      onPointerLockChanged(doc.pointerLockElement===canvas);
    });
    listen(doc,'pointerlockerror',()=>setDragMode(true));
    if(canvas){
      bindElement(canvas,'pointerdown',pointerDown);
      bindElement(canvas,'pointermove',pointerMove);
      bindElement(canvas,'pointerup',pointerEnd);
      bindElement(canvas,'pointercancel',pointerEnd);
      bindElement(canvas,'lostpointercapture',()=>{
        setBreaking(false);useEnd();drag=null;lookId=null;
      });
    }
    bindTouchControls();
    return true;
  }

  function getSelectedSlotSafe() {
    return typeof context.getSelectedSlot==='function'?context.getSelectedSlot():0;
  }
  function getLastPointer() {
    return typeof context.getLastPointer==='function'?context.getLastPointer():null;
  }
  function setLastPointer(value) {
    if(typeof context.setLastPointer==='function')context.setLastPointer(value);
  }
  function detach() {
    if(!attached)return false;
    for(const remove of listeners.splice(0))remove();
    for(const remove of elementBindings.splice(0))remove();
    resetHeldInputs();
    if(joystick)joystick.reset();
    joystick=null;
    attached=false;
    return true;
  }

  function lockPointer() {
    if(isTouch())return;
    const canvas=getCanvas();
    try{
      const result=canvas.requestPointerLock();
      if(result&&result.catch)result.catch(()=>setDragMode(true));
    }catch{setDragMode(true);}
    win.setTimeout(()=>{
      if(getState()==='play'&&doc.pointerLockElement!==canvas)setDragMode(true);
    },500);
  }

  function update(deltaSeconds) { pollGamepad(deltaSeconds); }
  function setMode(mode) {
    if(mode==='touch')setDragMode(false);
    else if(mode==='drag')setDragMode(true);
    else if(mode==='pointer')setDragMode(false);
  }

  return {
    attach,detach,update,setMode,lockPointer,
    snapshot:()=>({attached,dragging:!!drag,looking:lookId!==null,gamepadActive:!!gamepadInput.active})
  };
}
