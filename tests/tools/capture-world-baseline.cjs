'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '../..');
const SERVER_URL = `http://127.0.0.1:${Number(process.env.PORT) || 4173}`;
const FIXTURE_PATH = path.join(ROOT, 'tests/fixtures/world-generation.v12.5.0.json');
const SOURCE_COMMIT = 'e47b07e6ae999c20a282a240c1d8094ff7fcf4cb';
const SEEDS = [1, 123456789, 20261206];
const DIMENSIONS = ['overworld', 'nether', 'end', 'aether'];
const CHUNK_COORDINATES = [[0, 0], [12, -7], [-41, 29]];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function waitForServer(child) {
  const deadline = Date.now() + 30_000;
  let lastError;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error(`Static test server exited early with code ${child.exitCode}`);
    }
    try {
      const response = await fetch(SERVER_URL);
      if (response.ok) return;
      lastError = new Error(`Static test server returned HTTP ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    await sleep(250);
  }
  throw new Error(`Static test server did not become ready: ${lastError?.message || 'timeout'}`);
}

async function main() {
  const server = spawn(process.execPath, ['tests/tools/static-server.cjs'], {
    cwd: ROOT,
    stdio: 'ignore',
    env: { ...process.env, PORT: String(Number(process.env.PORT) || 4173) }
  });
  let browser;
  try {
    await waitForServer(server);
    browser = await chromium.launch({
      headless: true,
      args: [
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--use-gl=angle',
        '--use-angle=swiftshader',
        '--enable-unsafe-swiftshader'
      ]
    });
    const page = await browser.newPage();
    const pageErrors = [];
    page.on('pageerror', error => pageErrors.push(error.message));
    await page.goto(SERVER_URL, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => {
      return window.KubomirStartupAudit?.snapshot?.().ready === true &&
        !!window.KubomirCoreState?.world?.instance;
    }, null, { timeout: 90_000 });

    const cases = [];
    for (const seed of SEEDS) {
      for (const dimension of DIMENSIONS) {
        for (const [cx, cz] of CHUNK_COORDINATES) {
          const snapshot = await page.evaluate(input => {
            const activeWorld=window.KubomirCoreState.world.instance;
            const world=new activeWorld.constructor(input.seed,input.dimension);
            const chunk=world.genChunk(input.cx,input.cz);
            const entriesForChunk=map=>Array.from(map.entries())
              .filter(([key])=>{
                const parts=String(key).split(',');
                if(parts.length<3)return false;
                const x=Number(parts[0]),z=Number(parts[2]);
                return Number.isInteger(x)&&Number.isInteger(z)&&
                  (x>>4)===input.cx&&(z>>4)===input.cz;
              })
              .sort(([a],[b])=>String(a).localeCompare(String(b)))
              .map(([key,value])=>[String(key),value]);
            const jsonSafe=value=>JSON.parse(JSON.stringify(value));
            return {
              seed:world.seed,dimension:world.dimension,cx:input.cx,cz:input.cz,
              blocks:Array.from(chunk.d),top:Array.from(chunk.top),
              lights:chunk.lights.map(light=>light.slice()),
              tiles:jsonSafe(entriesForChunk(world.tiles)),
              crops:jsonSafe(entriesForChunk(world.crops)),
              flows:jsonSafe(entriesForChunk(world.flows))
            };
          },{seed,dimension,cx,cz});
          cases.push({
            seed,
            dimension,
            cx,
            cz,
            sha256: crypto.createHash('sha256')
              .update(JSON.stringify(snapshot))
              .digest('hex')
          });
          process.stderr.write(`Captured ${seed}/${dimension}/${cx},${cz}\n`);
        }
      }
    }

    if (pageErrors.length) {
      throw new Error(`Browser page errors: ${pageErrors.join('; ')}`);
    }

    const fixture = {
      gameVersion: '12.5.0',
      saveSchema: 11,
      algorithm: 'sha256-json-v1',
      sourceCommit: SOURCE_COMMIT,
      cases
    };
    const serialized = JSON.stringify(fixture, null, 2) + '\n';

    if (process.env.UPDATE_WORLD_BASELINE === '1') {
      fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
      fs.writeFileSync(FIXTURE_PATH, serialized);
      process.stdout.write(`Updated ${path.relative(ROOT, FIXTURE_PATH)} with ${cases.length} hashes.\n`);
    } else {
      process.stderr.write('Fixture was not written. Set UPDATE_WORLD_BASELINE=1 only for an intentional, reviewed baseline update.\n');
      process.stdout.write(serialized);
    }
  } finally {
    if (browser) await browser.close();
    if (server.exitCode === null) {
      server.kill('SIGTERM');
      await Promise.race([
        new Promise(resolve => server.once('exit', resolve)),
        sleep(2_000)
      ]);
      if (server.exitCode === null) server.kill('SIGKILL');
    }
  }
}

main().catch(error => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exitCode = 1;
});
