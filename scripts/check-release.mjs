import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const site = 'https://ig-friends-tracker.vercel.app';
const live = process.argv.includes('--live');
const routes = JSON.parse(await readFile('vercel.json', 'utf8')).routes;
const rules = routes.slice(0, routes.findIndex(rule => rule.handle === 'filesystem'));

async function check(path, file) {
  if (!live) return readFile('dist/' + file, 'utf8');
  const response = await fetch(site + path, { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, path);
  return response.text();
}

const sitemap = await check('/sitemap.xml', 'sitemap.xml');
const locales = [['en', 'en'], ['zh-TW', 'zh-Hant'], ['zh-CN', 'zh-Hans'], ['ja', 'ja']];
const href = (path, lang) => site + path + (lang === 'en' ? '' : '?lang=' + lang);
const guide = '/share-instagram-profile';
assert.equal(sitemap.match(/<loc>/g)?.length, locales.length * 2 + 1);
assert.ok(!sitemap.includes('/demo'));

async function verifyPage(path, lang, tag, file, canonicalPath = path) {
  const url = href(path, lang).slice(site.length);
  const html = await check(url, file + '.html');
  const expected = href(canonicalPath, lang);
  const demo = canonicalPath === '/demo';
  assert.ok(html.includes('<html lang="' + tag + '"'), url + ' returned the wrong language');
  assert.equal(html.includes('<meta name="robots" content="noindex"'), demo, url);
  assert.equal(sitemap.includes('<loc>' + expected + '</loc>'), !demo);
  assert.ok(html.includes('<link rel="canonical" href="' + expected + '"'), url + ' canonical');
  assert.equal(html.match(/<h1\b/g)?.length, 1, url);
  assert.equal(html.includes('application/ld+json'), path === '/');
  if (file !== 'index') {
    const route = rules.find(rule => new RegExp(rule.src).test(path) &&
      (!rule.has || rule.has.every(param => param.key === 'lang' && new RegExp(param.value).test(lang))));
    assert.equal(route?.dest, '/' + file + '.html', 'Vercel routing ' + url);
  }
  if (file !== 'privacy') {
    for (const [altLang, altTag] of locales) {
      const alt = 'hreflang="' + altTag + '" href="' + href(canonicalPath, altLang) + '"';
      assert.ok(html.toLowerCase().includes(alt.toLowerCase()), url + ' missing ' + altTag);
    }
    assert.ok(html.includes('x-default'));
  }
  if (path === '/') {
    assert.ok(html.includes('href="' + href('/demo', lang).slice(site.length) + '"'));
    assert.ok(html.includes('href="' + href(guide, lang).slice(site.length) + '"'));
  }
  if (path === guide) {
    assert.ok(html.includes(site + '/share#') && html.includes('Apify') && html.includes('id="iphone"') && html.includes('id="android"'));
  }
  if (demo) {
    assert.ok(html.includes('35mm'));
    for (const name of ['demo.mira', 'demo.leo', 'demo.yui']) assert.ok(html.includes(name));
    assert.ok(!html.includes('firebase-'), 'demo should not preload Firebase');
  }
  console.log('OK', url, tag, html.match(/<title>(.*?)<\/title>/)?.[1]);
}

for (const [lang, tag] of locales) {
  await verifyPage('/', lang, tag, lang === 'en' ? 'index' : lang);
  await verifyPage(guide, lang, tag, 'guide-' + lang);
  await verifyPage('/demo', lang, tag, 'demo-' + lang);
}
await verifyPage('/privacy', 'en', 'en', 'privacy');
await verifyPage('/demo/github', 'en', 'en', 'demo-en', '/demo');
await verifyPage('/demo/instagram', 'zh-TW', 'zh-Hant', 'demo-zh-TW', '/demo');
await verifyPage('/demo/threads', 'ja', 'ja', 'demo-ja', '/demo');

const manifest = JSON.parse(await check('/manifest.webmanifest', 'manifest.webmanifest'));
assert.equal(manifest.share_target.action, '/share');
assert.equal(manifest.share_target.method, 'POST');
const sw = await check('/sw.js', 'sw.js');
assert.ok(sw.includes("'/share'") && /ig-friends-[a-f0-9]{12}/.test(sw));
assert.ok(sw.includes('/assets/App-') && sw.includes('/assets/index-'));
const entry = await check('/', 'index.html');
for (const [, asset] of entry.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)) {
  assert.ok(sw.includes(asset), 'Service worker missing ' + asset);
}
if (live) {
  for (const path of ['/share', '/add', '/settings', '/edit/example', '/view/example']) {
    const response = await fetch(site + path, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, path);
    assert.equal(response.headers.get('x-robots-tag'), 'noindex', path);
  }
}
console.log('OK: install manifest, share handler and route checks');
