'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'..');
const regressionRoot=path.join(root,'regression');
const forbidden=['src','core','game.js'].join('/');
const violations=[];

function walk(directory){
  for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
    const absolute=path.join(directory,entry.name);
    if(entry.isDirectory())walk(absolute);
    else if(entry.isFile()&&entry.name.endsWith('.cjs')&&absolute!==__filename){
      const source=fs.readFileSync(absolute,'utf8');
      if(source.includes(forbidden))violations.push(path.relative(root,absolute));
    }
  }
}

walk(regressionRoot);
assert.deepStrictEqual(
  violations,
  [],
  'Regression tests must call runtime/browser APIs; they must not read or slice src/core/game.js'
);
console.log('Source-scraping guard passed: regression tests do not inspect the core engine source.');
