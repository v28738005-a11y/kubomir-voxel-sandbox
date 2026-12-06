'use strict';

const { test, expect } = require('@playwright/test');

test('game starts, prepares spawn chunks and enters play state', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  await page.waitForFunction(() => {
    try {
      return window.KubomirStartupAudit
        && window.KubomirStartupAudit.snapshot().ready === true;
    } catch {
      return false;
    }
  }, null, { timeout: 90_000 });

  const startup = await page.evaluate(() => window.KubomirStartupAudit.snapshot());
  expect(startup.centerMeshed).toBe(true);
  expect(startup.spawnChunks).toBe(9);
  expect(startup.webglContextLost).toBe(false);

  const playButton = page.locator('#bPlay');
  await expect(playButton).toBeEnabled();
  await playButton.click();

  await page.waitForFunction(() => {
    try {
      return window.KubomirStartupAudit.snapshot().state === 'play';
    } catch {
      return false;
    }
  }, null, { timeout: 20_000 });

  expect(pageErrors).toEqual([]);
});
