/* Inventory, crafting and equipment operations over injected live state. */
export function createInventorySystem(context = {}) {
  const {
    slots = [],
    armor = [],
    selectedSlot = () => 0,
    stackMax = () => 64,
    itemMeta = () => null,
    isBlockItem = () => false,
    onChange = () => {},
    onItemBroken = () => {},
    onEquipBlocked = () => {},
    durabilityAllowed = () => true
  } = context;

  if (!Array.isArray(slots) || !Array.isArray(armor)) {
    throw new TypeError('Inventory system requires live slots and armor arrays');
  }
  if (typeof selectedSlot !== 'function' || typeof stackMax !== 'function' ||
      typeof itemMeta !== 'function' || typeof isBlockItem !== 'function') {
    throw new TypeError('Inventory system requires slot and item metadata services');
  }

  function maximum(id) {
    const value = Number(stackMax(id));
    return Number.isFinite(value) && value >= 1 ? Math.floor(value) : 1;
  }

  function meta(id) {
    return itemMeta(id) || null;
  }

  function countItem(id) {
    return slots.reduce((total, stack) => stack && stack.id === id
      ? total + Math.max(0, Number(stack.n) || 0)
      : total, 0);
  }

  function canAddItem(id, amount) {
    let remaining = Math.max(0, Math.floor(Number(amount) || 0));
    if (!remaining) return true;
    const limit = maximum(id);
    if (limit > 1) {
      for (const stack of slots) {
        if (stack && stack.id === id) remaining -= Math.max(0, limit - (Number(stack.n) || 0));
      }
    }
    for (const stack of slots) {
      if (!stack) remaining -= limit;
    }
    return remaining <= 0;
  }

  function addItem(id, amount, durability = 0) {
    let remaining = Math.max(0, Math.floor(Number(amount) || 0));
    const limit = maximum(id);
    if (limit > 1) {
      for (const stack of slots) {
        if (!remaining) break;
        if (stack && stack.id === id && stack.n < limit) {
          const moved = Math.min(limit - stack.n, remaining);
          stack.n += moved;
          remaining -= moved;
        }
      }
    }
    for (let index = 0; index < slots.length && remaining > 0; index++) {
      if (slots[index]) continue;
      const moved = Math.min(limit, remaining);
      slots[index] = { id, n:moved, d:durability || 0 };
      remaining -= moved;
    }
    if (remaining !== Math.max(0, Math.floor(Number(amount) || 0))) onChange({type:'add',id,amount,remaining});
    return remaining;
  }

  function consumeItem(id, amount) {
    let remaining = Math.max(0, Math.floor(Number(amount) || 0));
    for (let index = 0; index < slots.length && remaining > 0; index++) {
      const stack = slots[index];
      if (!stack || stack.id !== id) continue;
      const consumed = Math.min(remaining, Math.max(0, Number(stack.n) || 0));
      stack.n -= consumed;
      remaining -= consumed;
      if (stack.n <= 0) slots[index] = null;
    }
    if (remaining !== Math.max(0, Math.floor(Number(amount) || 0))) onChange({type:'consume',id,amount,remaining});
    return remaining === 0;
  }

  function consumeHeld(amount) {
    const index = Number(selectedSlot());
    const stack = Number.isInteger(index) ? slots[index] : null;
    const quantity = Math.max(0, Math.floor(Number(amount) || 0));
    if (!stack || quantity <= 0 || stack.n < quantity) return false;
    stack.n -= quantity;
    if (stack.n <= 0) slots[index] = null;
    onChange({type:'consume-held',id:stack.id,amount:quantity});
    return true;
  }

  function wearStack(stack, amount, location, index) {
    if (!stack) return false;
    const definition = meta(stack.id);
    if (!definition || !(definition.dur > 0) || !durabilityAllowed(stack, location)) return false;
    stack.d = (stack.d || 0) + amount;
    if (stack.d >= definition.dur) {
      if (location === 'armor') armor[index] = null;
      else if (location === 'inventory') slots[index] = null;
      onItemBroken(stack.id, stack, location, index);
    }
    onChange({type:'durability',id:stack.id,location,index});
    return true;
  }

  function wearTool(amount = 1) {
    const index = Number(selectedSlot());
    const stack = Number.isInteger(index) ? slots[index] : null;
    if (!stack || isBlockItem(stack.id)) return false;
    const definition = meta(stack.id);
    if (!definition || !definition.tool) return false;
    return wearStack(stack, amount, 'inventory', index);
  }

  function wearItem(index, amount = 1) {
    const stack = slots[index];
    return wearStack(stack, amount, 'inventory', index);
  }

  function wearShieldStack(stack, isOffhand = false) {
    if (!stack) return false;
    const definition = meta(stack.id);
    if (!definition || !definition.shield || !(definition.dur > 0) ||
        !durabilityAllowed(stack, isOffhand ? 'offhand' : 'inventory')) return false;
    stack.d = (stack.d || 0) + 1;
    if (stack.d >= definition.dur) {
      if (isOffhand) onItemBroken(stack.id, stack, 'offhand', 0);
      else {
        const index = Number(selectedSlot());
        if (slots[index] === stack) slots[index] = null;
        onItemBroken(stack.id, stack, 'inventory', index);
      }
    }
    onChange({type:'shield-durability',id:stack.id,isOffhand});
    return true;
  }

  function armorDefinition() {
    return armor.reduce((total, stack) => {
      const definition = stack && meta(stack.id);
      return total + (definition ? Number(definition.def) || 0 : 0);
    }, 0);
  }

  function wearArmor() {
    let worn = false;
    for (let index = 0; index < armor.length; index++) {
      const stack = armor[index];
      const definition = stack && meta(stack.id);
      if (!definition || definition.armor !== index) continue;
      worn = wearStack(stack, 1, 'armor', index) || worn;
    }
    if (worn) onChange({type:'armor-durability'});
    return worn;
  }

  function equipArmor() {
    const index = Number(selectedSlot());
    if (!Number.isInteger(index) || !slots[index]) return false;
    const stack = slots[index], definition = meta(stack.id);
    if (!definition || !Number.isInteger(definition.armor) ||
        definition.armor < 0 || definition.armor >= armor.length) return false;
    const armorIndex = definition.armor;
    const old = armor[armorIndex];
    if (old && old.ench && old.ench.curse_binding) {
      onEquipBlocked(old, armorIndex);
      return false;
    }
    armor[armorIndex] = stack;
    slots[index] = old || null;
    onChange({type:'equip-armor',id:stack.id,slot:armorIndex});
    return true;
  }

  function craft(recipe) {
    if (!recipe || !recipe.output || !Array.isArray(recipe.ingredients)) return false;
    const outputId = recipe.output.id;
    const outputCount = Math.max(1, Math.floor(Number(recipe.output.n) || 1));
    if (!canAddItem(outputId, outputCount)) return false;

    const required = new Map();
    for (const ingredient of recipe.ingredients) {
      if (!ingredient || !Number.isFinite(Number(ingredient.id))) return false;
      const amount = Math.max(0, Math.floor(Number(ingredient.n) || 0));
      if (!amount) continue;
      required.set(ingredient.id, (required.get(ingredient.id) || 0) + amount);
    }
    for (const [id, amount] of required) if (countItem(id) < amount) return false;

    for (const [id, amount] of required) {
      if (!consumeItem(id, amount)) throw new Error('Inventory changed during atomic craft');
    }
    const remainder = addItem(outputId, outputCount, recipe.output.d || 0);
    if (remainder) throw new Error('Craft output capacity changed during atomic craft');
    onChange({type:'craft',id:outputId,amount:outputCount});
    return true;
  }

  return {
    addItem, canAddItem, consumeItem, consumeHeld, countItem, craft,
    wearTool, wearItem, wearShieldStack, wearArmor, armorDefinition, equipArmor,
    snapshot:() => ({
      slots:slots.map(stack => stack ? {...stack} : null),
      armor:armor.map(stack => stack ? {...stack} : null)
    })
  };
}
