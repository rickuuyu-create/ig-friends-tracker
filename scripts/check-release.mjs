import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const site = 'https://ig-friends-tracker.vercel.app';
const live = process.argv.includes('--live');
const routes = JSON.parse(await readFile('vercel.json', 'utf8')).routes;

async function check(path, file) {
  if (!live) return readFile('dist/' + file, 'utf8');
  const response = await fetch(site + path, { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path);
  return response.text();
}

const sitemap = await check('/sitemap.xml', 'sitemap.xml');
const pages = [['/', 'en', 'index'], ['/?lang=zh-TW', 'zh-Hant', 'zh-TW'],
  ['/?lang=zh-CN', 'zh-Hans', 'zh-CN'], ['/?lang=ja', 'ja', 'ja'], ['/privacy', 'en', 'privacy']];

for (const [path, tag, file] of pages) {
  const html = await check(path, file + '.html');
  assert.ok(html.includes('<html lang="' + tag + '"'), path + ' returned the wrong language');
  const expected = site + path;
  assert.ok(sitemap.includes('<loc>' + expected + '</loc>'));
  assert.ok(html.includes('<link rel="canonical" href="' + expected + '"'));
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  if (path.startsWith('/?lang=')) {
    // Locale routing must run before Vercel resolves index.html on disk.
    const rules = routes.slice(0, routes.findIndex(rule => rule.handle === 'filesystem'));
    assert.ok(rules.some(rule => rule.dest === '/' + file + '.html' &&
      rule.has?.some(param => param.key === 'lang' && new RegExp(param.value).test(file))));
  }
  if (file !== 'privacy') {
    for (const [altPath, altTag] of pages.slice(0, 4)) {
      assert.ok(html.toLowerCase().includes(('hreflang="' + altTag + '" href="' + site + altPath + '"').toLowerCase()));
    }
    assert.ok(html.includes('x-default'));
  }
  console.log('OK', path, tag, html.match(/<title>(.*?)<\/title>/)?.[1]);
}
const manifest = JSON.parse(await check('/manifest.webmanifest', 'manifest.webmanifest'));
assert.equal(manifest.share_target.action, '/share');
assert.equal(manifest.share_target.method, 'POST');
assert.ok((await check('/sw.js', 'sw.js')).includes("'/share'"));
if (live) {
  for (const path of ['/share', '/add', '/settings', '/edit/example', '/view/example']) {
    const response = await fetch(site + path, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex', path);
  }
}
console.log('OK: install manifest, share handler and route checks');
