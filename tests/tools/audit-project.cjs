'use strict';

const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const registry = fs.readFileSync(path.join(root, 'src/content/catalog.js'), 'utf8');
const adventure = fs.readFileSync(path.join(root, 'src/systems/adventure/index.js'), 'utf8');
const pagesWorkflow = fs.readFileSync(path.join(root, '.github/workflows/pages.yml'), 'utf8');
const sourceVersion = (html.match(/Кубомир v([0-9.]+)/) || [])[1] || null;
const registryVersion = (registry.match(/export const VERSION = '([0-9.]+)'/) || [])[1] || null;
const adventureVersion = (adventure.match(/const VERSION = '([0-9.]+)'/) || [])[1] || null;
const versionConsistent = !!sourceVersion && sourceVersion === registryVersion && sourceVersion === adventureVersion;
const localReferences = [...html.matchAll(/(?:src|href)=["']([^"']+)["']/g)]
  .map((match) => match[1])
  .filter((reference) => reference.startsWith('./'));
const missingLocalReferences = localReferences.filter((reference) => {
  const absolute = path.resolve(root, reference.slice(2));
  return !absolute.startsWith(root + path.sep) || !fs.existsSync(absolute);
});

const pagesPullRequestBuild = /pull_request:\s*\r?\n\s*branches:\s*\[main\]/.test(pagesWorkflow);
const pagesDeployMainOnly = /deploy:\s*\r?\n\s*if:\s*github\.ref == 'refs\/heads\/main' && \(github\.event_name == 'push' \|\| github\.event_name == 'workflow_dispatch'\)/.test(pagesWorkflow);
const pagesConcurrencyScoped = /group:\s*github-pages-\$\{\{\s*github\.ref\s*\}\}/.test(pagesWorkflow);

const requiredPaths = [
  'src/main.js',
  'src/core/state.js',
  'src/core/extension-api.js',
  'src/core/persistence.js',
  'src/core/game.js',
  'src/world/index.js',
  'src/world/noise.js',
  'src/world/generation.js',
  'src/world/structures.js',
  'src/world/chunks.js',
  'src/world/fluids.js',
  'src/rendering/index.js',
  'src/rendering/atlas.js',
  'src/rendering/icons.js',
  'src/rendering/scene.js',
  'src/rendering/hand.js',
  'src/rendering/block-geometry.js',
  'src/audio/audio.js',
  'src/gameplay/index.js',
  'src/gameplay/player.js',
  'src/gameplay/inventory.js',
  'src/gameplay/interactions.js',
  'src/gameplay/fishing.js',
  'src/gameplay/progression.js',
  'src/entities/index.js',
  'src/entities/mobs.js',
  'src/entities/bosses.js',
  'src/entities/villagers.js',
  'src/entities/projectiles.js',
  'src/ui/hud.js',
  'src/ui/inventory-screen.js',
  'src/ui/recipe-book.js',
  'src/ui/input.js',
  'src/ui/quest-journal.js',
  'src/ui/trading-screen.js',
  'src/ui/catalog-filter.js',
  'src/ui/index.js',
  'src/content/core-registry.js',
  'src/content/catalog.js',
  'src/content/expansion/index.js',
  'src/content/expansion/migrations.js',
  'src/content/expansion/codex-ui.js',
  'src/systems/adventure/index.js',
  'src/systems/adventure/equipment.js',
  'src/systems/adventure/dungeons.js',
  'src/systems/adventure/dungeon-data.js',
  'src/systems/adventure/events.js',
  'src/systems/adventure/exploration.js',
  'src/systems/adventure/persistence.js',
  'src/systems/quests.js',
  'assets/styles/main.css',
  'assets/reference/dungeon-concept-sheet.png',
  'tests/regression',
  'tests/tools',
  'docs/reports',
  'docs/DEVELOPMENT.md',
  '.github/workflows/ci.yml',
  '.github/workflows/pages.yml'
];
const temporaryFacadeSearchPaths = [
  'src/core/game.js',
  'tests/tools/capture-world-baseline.cjs',
  ...fs.readdirSync(path.join(root,'tests/browser'))
    .filter(name=>name.endsWith('.spec.cjs'))
    .map(name=>path.join('tests/browser',name))
];
const temporaryFacadeReferences = temporaryFacadeSearchPaths.filter(relativePath=>{
  const source=fs.readFileSync(path.join(root,relativePath),'utf8');
  return source.includes('KubomirTestAPI')||source.includes('test-api=1');
});
const temporaryTestFacadeRemoved = temporaryFacadeReferences.length===0;

const missingRequiredPaths = requiredPaths.filter((relativePath) => {
  return !fs.existsSync(path.join(root, relativePath));
});

const scriptOrder = ['./src/main.js'];
const actualLocalScriptTags = [...html.matchAll(/<script\b([^>]*)>/gi)]
  .map((match) => {
    const attributes = match[1];
    const src = (attributes.match(/\bsrc=["']([^"']+)["']/i) || [])[1] || null;
    const type = (attributes.match(/\btype=["']([^"']+)["']/i) || [])[1] || 'classic';
    return { src, type };
  })
  .filter((script) => script.src && script.src.startsWith('./'));
const actualLocalScripts = actualLocalScriptTags.map((script) => script.src);
const correctScriptOrder = JSON.stringify(actualLocalScripts) === JSON.stringify(scriptOrder);
const correctModuleEntry = actualLocalScriptTags.length === 1 &&
  actualLocalScriptTags[0].type === 'module';
const threeScript = [...html.matchAll(/<script\b([^>]*)>/gi)]
  .map((match) => match[1])
  .find((attributes) => /cdnjs\.cloudflare\.com\/ajax\/libs\/three\.js\/0\.160\.0\/three\.min\.js/.test(attributes));
const threeRemainsClassic = !!threeScript && !/\btype=["']module["']/i.test(threeScript);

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



const codeFiles=[];
function walkCode(directory){
  for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
    const absolute=path.join(directory,entry.name);
    if(entry.isDirectory()){
      if(!['node_modules','.git','coverage','playwright-report','test-results'].includes(entry.name))walkCode(absolute);
    }else if(entry.isFile()&&/\.(?:js|mjs|cjs)$/.test(entry.name)){
      codeFiles.push(absolute);
    }
  }
}
walkCode(path.join(root,'src'));
walkCode(path.join(root,'tests'));
const importPatterns=[
  /\bimport\s+[^'"]*?\s+from\s+['"]([^'"]+)['"]/g,
  /\bexport\s+(?:\*|\{[\s\S]*?\})\s+from\s+['"]([^'"]+)['"]/g,
  /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
  /\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/g
];
const brokenImports=[];
let relativeImportsChecked=0;
for(const file of codeFiles){
  const source=fs.readFileSync(file,'utf8');
  for(const pattern of importPatterns){
    pattern.lastIndex=0;
    for(const match of source.matchAll(pattern)){
      const specifier=match[1];
      if(!specifier.startsWith('./')&&!specifier.startsWith('../'))continue;
      relativeImportsChecked++;
      const target=path.resolve(path.dirname(file),specifier);
      if(!target.startsWith(root+path.sep)||!fs.existsSync(target)){
        brokenImports.push({file:path.relative(root,file),specifier});
      }
    }
  }
}

const packageJson=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const coreStateSource=fs.readFileSync(path.join(root,'src/core/state.js'),'utf8');
const coreGameSource=fs.readFileSync(path.join(root,'src/core/game.js'),'utf8');
const packageVersion=packageJson.version||null;
const stateSaveSchema=Number((coreStateSource.match(/DEFAULT_SAVE_SCHEMA\s*=\s*(\d+)/)||[])[1]);
const gameSaveSchema=Number((coreGameSource.match(/SAVE_SCHEMA\s*=\s*(\d+)/)||[])[1]);
const versionConsistentWithPackage=!!sourceVersion&&sourceVersion===packageVersion;
const saveSchemaConsistent=Number.isInteger(stateSaveSchema)&&stateSaveSchema===gameSaveSchema&&stateSaveSchema===11;
const regressionSourceScrapingGuard=(()=>{
  const regressionRoot=path.join(root,'tests/regression');
  const forbidden=['src','core','game.js'].join('/');
  const violations=[];
  function walk(directory){
    for(const entry of fs.readdirSync(directory,{withFileTypes:true})){
      const absolute=path.join(directory,entry.name);
      if(entry.isDirectory())walk(absolute);
      else if(entry.isFile()&&entry.name.endsWith('.cjs')&&path.resolve(absolute)!==path.join(regressionRoot,'test-no-source-scraping.cjs')){
        if(fs.readFileSync(absolute,'utf8').includes(forbidden))violations.push(path.relative(root,absolute));
      }
    }
  }
  walk(regressionRoot);
  return {ok:violations.length===0,violations};
})();

const uiCompositionValid = [
  /createHud\s*\(/,
  /createInventoryScreen\s*\(/,
  /createRecipeBook\s*\(/,
  /createInputSystem\s*\(/,
  /createQuestJournal\s*\(/,
  /createTradingScreen\s*\(/
].every((pattern) => pattern.test(coreGameSource));
const uiScreenImplementationsDelegated =
  /function renderInv\(\)\s*\{\s*return inventoryScreen\.render\(\);\s*\}/.test(coreGameSource) &&
  /function openInv\([^)]*\)\s*\{\s*return inventoryScreen\.open\(/.test(coreGameSource) &&
  /function buildBook\(\)\s*\{\s*return recipeBook\.build\(\);\s*\}/.test(coreGameSource) &&
  /function buildHotbar\(\)\s*\{\s*return hudSystem\.buildHotbar\(\);\s*\}/.test(coreGameSource) &&
  /function renderJournal\(\)\s*\{\s*return questJournal\.render\(\);\s*\}/.test(coreGameSource) &&
  /function renderTrade\(rows\)\s*\{\s*return tradingScreen\.render\(rows\);\s*\}/.test(coreGameSource);
const uiEventListenersDelegated = ![
  /addEventListener\(['"]keydown['"]/,
  /addEventListener\(['"]keyup['"]/,
  /canvas\.addEventListener\(['"]pointerdown['"]/,
  /canvas\.addEventListener\(['"]pointermove['"]/,
  /addEventListener\(['"]gamepadconnected['"]/,
  /addEventListener\(['"]gamepaddisconnected['"]/,
  /addEventListener\(['"]pointerlockchange['"]/
].some((pattern) => pattern.test(coreGameSource));
const uiInputImplementationsDelegated =
  /function pollGamepad\([^)]*\)\s*\{\s*return inputSystem\.update\(/.test(coreGameSource) &&
  !/function\s+(?:keyDown|pointerDown|pointerMove|pointerEnd|bindTouchControls)\s*\(/.test(coreGameSource);
const uiHudImplementationsDelegated =
  /function showMsg\([^)]*\)\s*\{\s*return hudSystem\.showMessage\(/.test(coreGameSource) &&
  /function buildHotbar\(\)\s*\{\s*return hudSystem\.buildHotbar\(\);\s*\}/.test(coreGameSource) &&
  /function buildStats\(\)\s*\{\s*return hudSystem\.buildStats\(\);\s*\}/.test(coreGameSource);

const worldModulePaths = [
  'src/world/index.js',
  'src/world/noise.js',
  'src/world/generation.js',
  'src/world/structures.js',
  'src/world/chunks.js',
  'src/world/fluids.js'
];
const worldModuleSource = worldModulePaths
  .map((relativePath) => fs.readFileSync(path.join(root, relativePath), 'utf8'))
  .join('\n');
const worldModulesRendererIndependent = !/\bTHREE\b|three\.js/i.test(worldModuleSource);
const legacyFoldersRemoved = !fs.existsSync(path.join(root, 'js')) && !fs.existsSync(path.join(root, 'css'));
const legacyMonolithsRemoved =
  !fs.existsSync(path.join(root, 'src/content/registries-expansion.js')) &&
  !fs.existsSync(path.join(root, 'src/systems/adventure.js'));
const report = {
  project: 'Kubomir',
  sourceVersion,
  registryVersion,
  adventureVersion,
  versionConsistent,
  packageVersion,
  versionConsistentWithPackage,
  stateSaveSchema,
  gameSaveSchema,
  saveSchemaConsistent,
  relativeImportsChecked,
  brokenImports,
  regressionSourceScrapingGuard,
  temporaryTestFacadeRemoved,
  temporaryFacadeReferences,
  pagesPullRequestBuild,
  pagesDeployMainOnly,
  pagesConcurrencyScoped,
  audit: 'organized-source-tree',
  entry: 'index.html',
  localReferences,
  missingLocalReferences,
  requiredPaths,
  missingRequiredPaths,
  actualLocalScripts,
  expectedScriptOrder: scriptOrder,
  correctScriptOrder,
  actualLocalScriptTags,
  correctModuleEntry,
  threeRemainsClassic,
  legacyFoldersRemoved,
  legacyMonolithsRemoved,
  worldModulesRendererIndependent,
  uiCompositionValid,
  uiScreenImplementationsDelegated,
  uiEventListenersDelegated,
  uiInputImplementationsDelegated,
  uiHudImplementationsDelegated,
  markdownFilesChecked: markdownFiles.length,
  brokenMarkdownLinks
};

assert.deepEqual(missingLocalReferences, [], 'All local HTML assets must exist');
assert.deepEqual(missingRequiredPaths, [], 'All expected project sections must exist');
assert.deepEqual(brokenImports, [], 'All relative ESM, dynamic import and CommonJS targets must exist inside the repository');
assert.equal(versionConsistentWithPackage, true, 'package.json and release metadata must share the same version');
assert.equal(saveSchemaConsistent, true, 'core state and runtime must both preserve save schema 11');
assert.equal(regressionSourceScrapingGuard.ok, true, 'Regression tests must not inspect src/core/game.js');
assert.equal(temporaryTestFacadeRemoved,true,'The temporary KubomirTestAPI facade and test-api query mode must be absent');
assert.equal(pagesPullRequestBuild,true,'Pages build must be validated on pull requests');
assert.equal(pagesDeployMainOnly,true,'The Pages deploy job must only publish push/workflow_dispatch runs on main');
assert.equal(pagesConcurrencyScoped,true,'PR Pages builds must not cancel a production main-branch deployment');
assert.equal(correctScriptOrder, true, 'Only the native ESM main entrypoint may be referenced locally from HTML');
assert.equal(correctModuleEntry, true, 'The single local entrypoint must use type=module');
assert.equal(threeRemainsClassic, true, 'Three.js 0.160.0 must remain a classic CDN script before the ESM entrypoint');
assert.equal(versionConsistent, true, 'HTML, content registry and adventure modules must report the same release version');
assert.equal(legacyFoldersRemoved, true, 'Old flat js/ and css/ folders must not remain');
assert.equal(legacyMonolithsRemoved, true, 'V8 content and V9 Adventure monoliths must be replaced by feature modules');
assert.equal(worldModulesRendererIndependent, true, 'World modules must not import or reference Three.js');
assert.equal(uiCompositionValid, true, 'Core must compose all UI feature factories including journal and trading screens');
assert.equal(uiScreenImplementationsDelegated, true, 'Core must delegate screen and HUD rendering to UI modules');
assert.equal(uiEventListenersDelegated, true, 'Keyboard, pointer, touch and gamepad listeners must be owned by the input system');
assert.equal(uiInputImplementationsDelegated, true, 'Input event handlers must be implemented by the input feature module');
assert.equal(uiHudImplementationsDelegated, true, 'HUD message, hotbar and stat rendering must be implemented by the HUD feature module');
assert.deepEqual(brokenMarkdownLinks, [], 'All local Markdown links must resolve');

const reportDir = path.join(root, 'docs/reports');
fs.mkdirSync(reportDir, { recursive: true });
fs.writeFileSync(path.join(reportDir, 'HTML_AUDIT.json'), JSON.stringify(report, null, 2) + '\n');
console.log('Project structure audit passed:', {
  localReferences: localReferences.length,
  scriptOrder: correctScriptOrder,
  version: sourceVersion,
  versionConsistent,
  versionConsistentWithPackage,
  saveSchemaConsistent,
  relativeImportsChecked,
  brokenImports: brokenImports.length,
  regressionSourceScrapingGuard: regressionSourceScrapingGuard.ok,
  temporaryTestFacadeRemoved,
  pagesPullRequestBuild,
  pagesDeployMainOnly,
  pagesConcurrencyScoped,
  expectedPaths: requiredPaths.length,
  markdownFiles: markdownFiles.length,
  markdownLinks: brokenMarkdownLinks.length,
  legacyFoldersRemoved,
  legacyMonolithsRemoved,
  worldModulesRendererIndependent,
  uiCompositionValid,
  uiScreenImplementationsDelegated,
  uiEventListenersDelegated
});
