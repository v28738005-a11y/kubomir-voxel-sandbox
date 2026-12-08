/* Shared creative-catalogue category filtering rules. */
export function createCreativeCategoryFilter(context = {}) {
  const { items = {}, defs = [], getInfo = id => defs[id] || items[id] } = context;
  return function creativeCategoryMatches(id,isBlock,tab) {
    const meta=items[id]||{},placeDef=Number.isInteger(meta.placeBlock)?defs[meta.placeBlock]:null;
    const baseInfo=getInfo(id);
    const nm=((baseInfo&&baseInfo.name||('item'+id))+' '+(placeDef&&placeDef.name||'')).toLowerCase();
    const category=String(meta.category||'').toLowerCase();
    const equipment=!!(meta.tool||meta.armor!==undefined||meta.shield||meta.dmg||meta.bow||meta.fishing);
    if(tab==='all')return true;
    if(tab==='blocks')return !!isBlock;
    if(tab==='items')return !isBlock&&!equipment;
    if(tab==='materials')return !isBlock&&(['material','ingredient','dye'].includes(category)||/руда|слиток|пыль|порошок|осколок|кристалл|самоцвет/.test(nm));
    if(tab==='stations')return category==='station';
    if(tab==='potions')return !!meta.potion||category==='potion';
    if(tab==='enchantments')return category==='enchantment'||!!meta.enchantment||!!meta.enchantKey;
    if(tab==='decor')return ['decor','concrete','glass','terracotta','candle','bed','banner','shulker'].includes(category);
    if(tab==='food')return category==='food'||Number.isFinite(meta.food);
    if(tab==='nature')return (isBlock||!!placeDef)&&/трава|земля|песок|гравий|лист|бревн|дерев|цвет|гриб|папорот|снег|лёд|мох|хвоя|коралл|водорос|хорус/i.test(nm);
    if(tab==='nether')return /нижн|незер|пиглин|блейз|магм|базальт|чернит|душ|грибосвет|багров|искаж|адск|кварцевая руда/i.test(nm);
    if(tab==='dimensions')return /эндер|края|дракон|пурпур|хорус|эфир|облач|серебр|мифрил|элитр|кристалл края/i.test(nm);
    if(tab==='equipment')return !isBlock&&equipment;
    return false;
  };
}
