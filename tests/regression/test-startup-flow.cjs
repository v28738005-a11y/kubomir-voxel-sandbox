'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../..');
const game = fs.readFileSync(path.join(root, 'src/core/game.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'assets/styles/main.css'), 'utf8');

assert.match(game, /const MAX_DEVICE_PIXEL_RATIO=DEVICE_MEMORY_GB<=2\?1:DEVICE_MEMORY_GB<=4\?1\.1:1\.25/);
assert.match(game, /antialias:false,powerPreference:'default'/);
assert.match(game, /const bootstrap=state==='menu'&&!ready/);
assert.match(game, /bootstrap\?'bootstrap':'stream'/);
assert.match(game, /const R=bootstrap\?2:rd\+1/);
assert.match(game, /function readyCount\(\)[\s\S]*?for\(let dz=-1;dz<=1;dz\+\+\)for\(let dx=-1;dx<=1;dx\+\+\)if\(world\.chunks\.has\(K\(sx\+dx,sz\+dz\)\)\)n\+\+/);
assert.match(game, /if\(n>=9&&center&&center\.meshed\)/);
assert.match(game, /Подготовка мира: '\+n\+'\/9 чанков'/);
assert.match(game, /if\(!ready\)\{showMsg\('Мир ещё готовится/);
assert.match(game, /function startWorld\(sd,saved\)\{\s*ready=false;/);
assert.match(game, /window\.KubomirStartupAudit=Object\.freeze/);
assert.match(game, /recordLocalError\('WebGL context lost/);
assert.match(html, /id="loadProgressText" role="status" aria-live="polite"/);
assert.match(css, /\.loadProgressText\{font-size:12px/);

console.log('Startup guardrails passed: bounded WebGL framebuffer, 3x3 spawn readiness, visible progress and safe Play gating.');
