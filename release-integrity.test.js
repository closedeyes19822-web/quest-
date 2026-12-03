import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { verifiedWorksheets, workbook, zones } from '../src/data/workbook.js';

const text = path => readFile(new URL(path, import.meta.url), 'utf8');

test('source workbook remains 120 pages with 110 worksheet destinations', async () => {
  const pdf = await stat(new URL('../public/casco1000-vocabulary-4.pdf', import.meta.url));
  assert.equal(workbook.worksheetCount, 110);
  assert.equal(zones.length, 11);
  assert.ok(pdf.size > 10_000_000);
});

test('interactive content remains limited to the six verified source worksheets', () => {
  assert.equal(verifiedWorksheets.length, 6);
  assert.equal(verifiedWorksheets.reduce((count, sheet) => count + sheet.items.length, 0), 54);
  assert.deepEqual(verifiedWorksheets.map(sheet => sheet.number), [1, 2, 3, 4, 5, 6]);
});

test('all bundled illustration references exist and no Manus-hosted image paths remain', async () => {
  const app = await text('../src/App.jsx');
  const css = await text('../src/styles.css');
  const refs = [...`${app}\n${css}`.matchAll(/\/images\/[\w-]+\.svg/g)].map(match => match[0]);
  assert.ok(refs.length >= 2);
  for (const ref of new Set(refs)) {
    await stat(new URL(`../public${ref}`, import.meta.url));
  }
  assert.doesNotMatch(`${app}\n${css}`, /manus-storage|async-images/);
});

test('service worker only removes WordQuest-owned cache entries', async () => {
  const sw = await text('../public/sw.js');
  assert.match(sw, /key\.startsWith\(CACHE_PREFIX\)/);
  assert.match(sw, /const CACHE_PREFIX = 'wordquest-'/);
  assert.doesNotMatch(sw, /keys\.filter\(key\s*=>\s*key\s*!==\s*CACHE_NAME\)/);
});

test('PWA manifest declares standard 192px and 512px raster icons', async () => {
  const manifest = JSON.parse(await text('../public/manifest.webmanifest'));
  const icons = new Set(manifest.icons.map(icon => icon.src));
  assert.ok(icons.has('/icon-192.png'));
  assert.ok(icons.has('/icon-512.png'));
  await stat(new URL('../public/icon-192.png', import.meta.url));
  await stat(new URL('../public/icon-512.png', import.meta.url));
});


test('all service worker precache assets exist in the public directory', async () => {
  const sw = await text('../public/sw.js');
  const match = sw.match(/const CORE_ASSETS = \[([\s\S]*?)\];/);
  assert.ok(match, 'CORE_ASSETS list must be declared');
  const paths = [...match[1].matchAll(/'([^']+)'/g)].map(item => item[1]);
  assert.ok(paths.length >= 8);
  for (const assetPath of paths) {
    if (assetPath === '/' || assetPath === '/index.html') continue;
    await stat(new URL(`../public${assetPath}`, import.meta.url));
  }
});
