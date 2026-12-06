'use strict';

const { test, expect } = require('@playwright/test');

test('native ESM entrypoint installs extensions in order before starting the game', async ({ page }) => {
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));

  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const scripts = await page.evaluate(() => {
    const all = [...document.querySelectorAll('script[src]')].map(script => ({
      src: script.getAttribute('src'),
      type: script.getAttribute('type') || 'classic'
    }));
    return {
      local: all.filter(script => script.src.startsWith('./') || script.src.startsWith('/src/')),
      three: all.find(script => /three\.min\.js/.test(script.src)) || null
    };
  });

  expect(scripts.local).toEqual([{ src: './src/main.js', type: 'module' }]);
  expect(scripts.three).not.toBeNull();
  expect(scripts.three.type).toBe('classic');
  expect(scripts.three.src).toContain('three.js/0.160.0/three.min.js');

  const result = await page.evaluate(async () => {
    const entry = await import('/src/main.js');
    if (!entry || typeof entry.bootstrap !== 'function' || !entry.bootstrapPromise) {
      throw new Error('ESM entrypoint must export bootstrap() and bootstrapPromise');
    }
    await entry.bootstrapPromise;
    return {
      audit: window.KubomirBootstrapAudit?.snapshot?.() || null,
      startup: window.KubomirStartupAudit?.snapshot?.() || null
    };
  });

  expect(result.audit).not.toBeNull();
  expect(result.audit.version).toBe('12.5.0');
  expect(result.audit.order).toEqual([
    'runtime-created',
    'content-installed',
    'adventure-installed',
    'adventure-attached',
    'runtime-started'
  ]);
  expect(result.startup.ready).toBe(true);
  expect(result.startup.centerMeshed).toBe(true);
  expect(result.startup.spawnChunks).toBe(9);
  expect(result.startup.webglContextLost).toBe(false);
  expect(pageErrors).toEqual([]);
});
