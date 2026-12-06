'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const registry = fs.readFileSync(path.join(root, 'src/content/registries-expansion.js'), 'utf8');
const adventure = fs.readFileSync(path.join(root, 'src/systems/adventure.js'), 'utf8');
const sourceVersion = (html.match(/Кубомир v([0-9.]+)/) || [])[1] || null;
const registryVersion = (registry.match(/const VERSION = '([0-9.]+)'/) || [])[1] || null;
const adventureVersion = (adventure.match(/const VERSION = '([0-9.]+)'/) || [])[1] || null;
const versionConsistent = !!sourceVersion && sourceVersion === registryVersion && sourceVersion === adventureVersion;
const localReferences = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((reference) => reference.startsWith('./'));
const missingLocalReferences = localReferences.filter((reference) => {
  const absolute = path.resolve(root, reference.slice(2));
  return !absolute.startsWith(root + path.sep) || !fs.existsSync(absolute);
});

const requiredPaths = [
  'src/core/game.js',
  'src/content/registries-expansion.js',
  'src/systems/adventure.js',
  'assets/styles/main.css',
  'assets/reference/dungeon-concept-sheet.png',
  'tests/regression',
  'tests/tools',
  'docs/reports'
];
const missingRequiredPaths = requiredPaths.filter((relativePath) => {
  return !fs.existsSync(path.join(root, relativePath));
});

const scriptOrder = [
  './src/content/registries-expansion.js',
  './src/systems/adventure.js',
  './src/core/game.js'
];
const actualLocalScripts = [...html.matchAll(/<script\s+src=["']([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((reference) => reference.startsWith('./'));
const correctScriptOrder = scriptOrder.every((reference, index) => actualLocalScripts[index] === reference);

const markdownFiles = [];
const ignoredMarkdownDirectories = new Set([
  '.git',
  'node_modules',
  'coverage',
  'playwright-report',
  'test-results'
]);
function walkMarkdown(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredMarkdownDirectories.has(entry.name)) walkMarkdown(absolute);
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      markdownFiles.push(absolute);
    }
  }
}
walkMarkdown(root);
const brokenMarkdownLinks = [];
for (const markdownFile of markdownFiles) {
  const markdown = fs.readFileSync(markdownFile, 'utf8');
  for (const match of markdown.matchAll(/\]\(([^)]+)\)/g)) {
    const target = match[1].split(/\s+/, 1)[0].replace(/^<|>$/g, '');
    if (!target || /^(?:https?:|mailto:|#)/i.test(target)) continue;
    const relativeTarget = target.split('#', 1)[0];
    if (!relativeTarget) continue;
    const absoluteTarget = path.resolve(path.dirname(markdownFile), relativeTarget);
    if (!absoluteTarget.startsWith(root + path.sep) || !fs.existsSync(absoluteTarget)) {
      brokenMarkdownLinks.push({
        file: path.relative(root, markdownFile),
        target
      });
    }
  }
}

const legacyFoldersRemoved = !fs.existsSync(path.join(root, 'js')) && !fs.existsSync(path.join(root, 'css'));
const report = {
  project: 'Kubomir',
  sourceVersion,
  registryVersion,
  adventureVersion,
  versionConsistent,
  audit: 'organized-source-tree',
  entry: 'index.html',
  localReferences,
  missingLocalReferences,
  requiredPaths,
  missingRequiredPaths,
  actualLocalScripts,
  expectedScriptOrder: scriptOrder,
  correctScriptOrder,
  legacyFoldersRemoved,
  markdownFilesChecked: markdownFiles.length,
  brokenMarkdownLinks
};

assert.deepEqual(missingLocalReferences, [], 'All local HTML assets must exist');
assert.deepEqual(missingRequiredPaths, [], 'All expected project sections must exist');
assert.equal(correctScriptOrder, true, 'Runtime script order must remain unchanged');
assert.equal(versionConsistent, true, 'HTML, content registry and adventure modules must report the same release version');
assert.equal(legacyFoldersRemoved, true, 'Old flat js/ and css/ folders must not remain');
assert.deepEqual(brokenMarkdownLinks, [], 'All local Markdown links must resolve');

const reportDir = path.join(root, 'docs/reports');
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, 'HTML_AUDIT.json'), JSON.stringify(report, null, 2) + '\n');
console.log('Project structure audit passed:', {
  localReferences: localReferences.length,
  scriptOrder: correctScriptOrder,
  version: sourceVersion,
  versionConsistent,
  expectedPaths: requiredPaths.length,
  markdownFiles: markdownFiles.length,
  markdownLinks: brokenMarkdownLinks.length,
  legacyFoldersRemoved
});
