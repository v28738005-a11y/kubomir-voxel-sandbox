'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const browserSpecs=["runtime-contracts.spec.cjs","mechanics.spec.cjs","world-polish.spec.cjs"];
for(const spec of browserSpecs){
  const file=path.join(root,'browser',spec);
  assert.ok(fs.existsSync(file),`migrated browser behavior suite exists: ${spec}`);
}
console.log('Migrated to Playwright runtime behavior checks: '+browserSpecs.join(', '));
