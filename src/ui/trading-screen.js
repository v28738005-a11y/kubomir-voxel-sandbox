/* Trade-list rendering and generic inventory exchange flow. */
export function createTradingScreen(context = {}) {
  const {
    document:doc=document,
    getElement=id=>doc.getElementById(id),
    getState=()=> 'play',
    getItemCount=()=>0,
    canAddItem=()=>false,
    consumeItem=()=>false,
    addItem=()=>0,
    showMessage=()=>{},
    onSound=()=>{}
  } = context;

  function render(rows=[]) {
    const list=getElement('tradeList');
    if(!list)return false;
    list.innerHTML='';
    rows.forEach(rowData=>{
      const row=doc.createElement('div');
      row.className='tradeRow';
      const cost=doc.createElement('div');
      cost.className='cost';
      cost.textContent=rowData.label;
      const button=doc.createElement('button');
      button.className='btn sm go';
      button.textContent=rowData.button||'Обменять';
      const custom=typeof rowData.action==='function';
      const disabled=()=>{
        if(typeof rowData.disabled==='function')return !!rowData.disabled();
        if(rowData.disabled!==undefined)return !!rowData.disabled;
        return custom?false:
          !canAddItem(rowData.out,rowData.outN)||
          getItemCount(rowData.cost)<rowData.costN;
      };
      button.disabled=disabled();
      button.addEventListener('click',()=>{
        if(getState()!=='trade'||disabled())return;
        if(custom){rowData.action();return;}
        if(getItemCount(rowData.cost)<rowData.costN||!canAddItem(rowData.out,rowData.outN))return;
        if(!consumeItem(rowData.cost,rowData.costN))return;
        addItem(rowData.out,rowData.outN);
        render(rows);
        showMessage('Обмен выполнен');
        onSound('pop',.7,1.15);
      });
      row.append(cost,button);
      list.appendChild(row);
    });
    return true;
  }

  function dispose() {
    const list=getElement('tradeList');
    if(list)list.innerHTML='';
  }

  return {render,dispose};
}
