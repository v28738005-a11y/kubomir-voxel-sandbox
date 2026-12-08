/* Quest journal rendering. Quest progress is owned by Adventure/game state. */
export function createQuestJournal(context = {}) {
  const {
    document:doc=document,
    getElement=id=>doc.getElementById(id),
    questDefinitions={},
    questStory=[],
    getQuestState=()=>({}),
    itemInfo=()=>null,
    journalHint='Выполнено'
  } = context;

  function render() {
    const list=getElement('questList');
    if(!list)return false;
    const state=getQuestState()||{};
    list.innerHTML='';

    const section=label=>{
      const heading=doc.createElement('div');
      heading.className='questSec';
      heading.textContent=label;
      list.appendChild(heading);
    };

    const rowFor=id=>{
      const definition=questDefinitions[id];
      if(!definition)return;
      const progress=state[id]||{s:'locked',p:0};
      const status=progress.s==='done'?'✓ Выполнено':
        progress.s==='active'?'В процессе':'Закрыто';
      const row=doc.createElement('div');
      row.className='questRow '+(progress.s==='done'?'done':progress.s==='active'?'active':'locked');
      const progressMarkup=progress.s==='active'
        ?'<div class="qProg">Прогресс: '+(progress.p|0)+' / '+definition.target+'</div>'
        :'<div class="qProg">'+status+'</div>';
      const reward=(definition.reward||[]).map(entry=>{
        const item=itemInfo(entry[0]);
        return (item?item.name:('#'+entry[0]))+(entry[1]>1?' ×'+entry[1]:'');
      }).join(', ');
      row.innerHTML='<div class="qTitle">'+definition.title+'</div>'+
        '<div class="qDesc">'+(progress.s==='locked'?'???':definition.desc)+'</div>'+
        progressMarkup+
        (progress.s!=='locked'&&reward?'<div class="qReward">Награда: '+reward+'</div>':'');
      list.appendChild(row);
    };

    section('СЮЖЕТ');
    questStory.forEach(rowFor);
    section('ЗАДАНИЯ ЖИТЕЛЕЙ');
    ['v_bread','v_guard','v_wool','v_rare'].forEach(rowFor);

    const completed=Object.keys(questDefinitions).filter(id=>state[id]&&state[id].s==='done').length;
    const total=Object.keys(questDefinitions).length;
    const hint=getElement('journalHint');
    if(hint)hint.textContent=journalHint+' '+completed+' из '+total+' · клавиша J';
    return true;
  }

  return {render,dispose(){}};
}
