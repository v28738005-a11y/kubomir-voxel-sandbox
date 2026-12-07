/* Recipe-book screen and its search filter. */
export function createRecipeBook(context = {}) {
  const {
    document:doc=document,
    getElement=id=>doc.getElementById(id),
    recipes=[],
    smelting={},
    IDs={},
    infoName=id=>'item'+id,
    makeIcon=()=>doc.createElement('div'),
    onShow=()=>{},
    onHide=()=>{},
    onBuild=()=>{}
  }=context;
  let built=false,open=false;

  function build() {
    const list=getElement('recList');
    if(!list)return false;
    list.innerHTML='';
    const icon=(id,count)=>{
      const element=doc.createElement('div');
      element.className='ms';
      element.appendChild(makeIcon(id));
      if(count>1){
        const badge=doc.createElement('span');
        badge.className='cnt';
        badge.style.fontSize='11px';
        badge.textContent=count;
        element.appendChild(badge);
      }
      return element;
    };
    const header=label=>{
      const element=doc.createElement('div');
      element.className='sec';
      element.style.margin='8px 0 2px';
      element.textContent=label;
      list.appendChild(element);
    };
    header('КРАФТ');
    recipes.forEach(recipe=>{
      const row=doc.createElement('div');row.className='rec';
      const grid=doc.createElement('div');grid.className='mini';
      grid.style.gridTemplateColumns='repeat('+recipe.w+',30px)';
      for(let y=0;y<recipe.h;y++)for(let x=0;x<recipe.w;x++){
        const symbol=recipe.cells[y][x],cell=doc.createElement('div');
        cell.className='ms';
        if(symbol)cell.appendChild(makeIcon(symbol==='#log'?IDs.LOG:symbol==='#wool'?IDs.WOOLW:symbol));
        grid.appendChild(cell);
      }
      const arrow=doc.createElement('div');arrow.className='arrow';arrow.textContent='➜';
      const output=icon(recipe.out,recipe.n);
      const name=doc.createElement('div');name.className='nm';
      name.innerHTML=infoName(recipe.out)+'<small>'+((recipe.w>2||recipe.h>2)?'нужен верстак':'в рюкзаке')+
        (recipe.cells.some(row=>row.includes('#log'))?' · любое бревно':'')+
        (recipe.cells.some(row=>row.includes('#wool'))?' · любая шерсть':'')+'</small>';
      row.append(grid,arrow,output,name);
      list.appendChild(row);
    });
    header('НИЖНИЙ МИР');
    [
      'Переплавь незерак в кирпичи Нижнего мира.',
      'Кварцевая руда добывается железной киркой.',
      'Рамка портала: 4×5 обсидиановых блоков, отверстие 2×3. Зажги внутри огнивом.',
      'Пиглины обменивают золото на редкие предметы.',
      'В Нижнем мире есть пять биомов, крепости и бастионы.'
    ].forEach(text=>{
      const row=doc.createElement('div');row.className='rec';
      row.innerHTML='<div class=nm>'+text+'</div>';list.appendChild(row);
    });
    header('ПЛАВКА В ПЕЧИ (10 секунд на предмет)');
    Object.keys(smelting).forEach(key=>{
      const row=doc.createElement('div');row.className='rec';
      const arrow=doc.createElement('div');arrow.className='arrow';arrow.textContent='➜';
      const name=doc.createElement('div');name.className='nm';
      name.innerHTML=infoName(Number(key))+' → '+infoName(smelting[key]);
      row.append(icon(Number(key),1),arrow,icon(smelting[key],1),name);
      list.appendChild(row);
    });
    header('ТОПЛИВО');
    const fuel=doc.createElement('div');fuel.className='rec';
    fuel.innerHTML='<div class="nm">Уголь — 8 предметов, бревно и доски — 1,5 предмета, палка — полпредмета</div>';
    list.appendChild(fuel);
    header('ДОБЫЧА');
    [
      'Бревно рубится рукой, камень без кирки не даёт ничего. Деревянная кирка берёт камень и уголь.',
      'Железная руда требует каменную кирку, золото и алмазы — железную. Руды ищите в пещерах: алмазы только у самого дна.',
      'Факелы (уголь + палка) освещают пещеры и не дают монстрам появляться рядом.',
      'Зомби и скелеты горят на солнце. Крипер взрывается рядом с вами.'
    ].forEach(text=>{
      const row=doc.createElement('div');row.className='rec';
      row.innerHTML='<div class="nm">'+text+'</div>';list.appendChild(row);
    });
    built=true;
    onBuild();
    return true;
  }

  function openBook() {
    if(!built)build();
    open=true;
    onShow();
    const search=getElement('recSearch');
    if(search){search.value='';filter('');}
    return true;
  }
  function closeBook() {
    if(!open)return false;
    open=false;
    onHide();
    return true;
  }
  function filter(query) {
    const normalized=String(query||'').trim().toLowerCase();
    const list=getElement('recList');
    if(!list)return 0;
    let visible=0;
    list.querySelectorAll('.rec').forEach(row=>{
      const show=!normalized||(row.textContent||'').toLowerCase().includes(normalized);
      row.style.display=show?'':'none';
      if(show)visible++;
    });
    return visible;
  }
  function attach() {
    const search=getElement('recSearch');
    if(!search||search._recipeBookBound)return;
    search._recipeBookBound=true;
    search.addEventListener('input',()=>filter(search.value));
  }
  function dispose(){open=false;built=false;}
  return {build,open:openBook,close:closeBook,filter,attach,dispose,
    snapshot:()=>({built,open,rows:getElement('recList')?.querySelectorAll('.rec').length||0})};
}
