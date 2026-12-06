'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { test, expect } = require('@playwright/test');

const FIXTURE_PATH = path.resolve(__dirname, '../fixtures/world-generation.v12.5.0.json');
const SOURCE_COMMIT = 'e47b07e6ae999c20a282a240c1d8094ff7fcf4cb';
const SEEDS = [1, 123456789, 20261206];
const DIMENSIONS = ['overworld', 'nether', 'end', 'aether'];
const CHUNK_COORDINATES = [[0, 0], [12, -7], [-41, 29]];

function caseKey(record) {
  return `${record.seed}:${record.dimension}:${record.cx}:${record.cz}`;
}

test('world generation remains byte-for-byte stable across seeds, dimensions and chunk coordinates', async ({ page }) => {
  test.setTimeout(180_000);
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/?test-api=1', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    return typeof window.KubomirTestAPI?.generateChunkSnapshot === 'function';
  }, null, { timeout: 15_000 });

  const fixtureExists = fs.existsSync(FIXTURE_PATH);
  const fixture = fixtureExists
    ? JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'))
    : null;
  let expected = new Map();

  if (fixture) {
    expect(fixture.gameVersion).toBe('12.5.0');
    expect(fixture.saveSchema).toBe(11);
    expect(fixture.algorithm).toBe('sha256-json-v1');
    expect(fixture.sourceCommit).toBe(SOURCE_COMMIT);
    expect(fixture.cases).toHaveLength(SEEDS.length * DIMENSIONS.length * CHUNK_COORDINATES.length);
    expected = new Map(fixture.cases.map(record => [caseKey(record), record.sha256]));
  }

  const generatedCases = [];
  for (const seed of SEEDS) {
    for (const dimension of DIMENSIONS) {
      for (const [cx, cz] of CHUNK_COORDINATES) {
        const snapshot = await page.evaluate(
          input => window.KubomirTestAPI.generateChunkSnapshot(
            input.seed,
            input.dimension,
            input.cx,
            input.cz
          ),
          { seed, dimension, cx, cz }
        );
        const actualHash = crypto
          .createHash('sha256')
          .update(JSON.stringify(snapshot))
          .digest('hex');
        const record = { seed, dimension, cx, cz, sha256: actualHash };
        generatedCases.push(record);
        if (fixture) {
          const key = caseKey(record);
          expect(expected.has(key), `baseline fixture is missing ${key}`).toBe(true);
          expect(actualHash, `world-generation hash changed for ${key}`).toBe(expected.get(key));
        }
      }
    }
  }

  if (!fixture) {
    const baseline = {
      gameVersion: '12.5.0',
      saveSchema: 11,
      algorithm: 'sha256-json-v1',
      sourceCommit: SOURCE_COMMIT,
      cases: generatedCases
    };
    console.log('WORLD_GENERATION_BASELINE_JSON_BEGIN');
    console.log(JSON.stringify(baseline, null, 2));
    console.log('WORLD_GENERATION_BASELINE_JSON_END');
  }

  expect(fixture, 'baseline fixture must be captured from the unchanged v12.5.0 generator; JSON output above contains actual values').not.toBeNull();
  expect(generatedCases).toHaveLength(36);
  expect(pageErrors).toEqual([]);
});
