'use strict';

const assert=require('node:assert/strict');

async function main(){
  const modules=await Promise.all([
    import('../../src/ui/hud.js'),
    import('../../src/ui/inventory-screen.js'),
    import('../../src/ui/recipe-book.js'),
    import('../../src/ui/input.js'),
    import('../../src/ui/quest-journal.js'),
    import('../../src/ui/trading-screen.js')
  ]);
  const expected=['createHud','createInventoryScreen','createRecipeBook','createInputSystem','createQuestJournal','createTradingScreen'];
  for(let index=0;index<modules.length;index++){
    assert.strictEqual(typeof modules[index][expected[index]],'function',expected[index]);
  }
  console.log('UI ESM factory contracts passed.');
}

main().catch(error=>{
  console.error(error);
  process.exitCode=1;
});
