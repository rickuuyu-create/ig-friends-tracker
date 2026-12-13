import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { demoPaths, guidePath, isDemoPath, localPath, publicPageView } from '../src/lib/publicPages.ts';
import { matchesFriend, matchingNote } from '../src/lib/search.ts';

const example = { name: 'Mira', username: 'demo.mira', usernameHistory: 'old.name, old.name2',
  tags: 'photo, trip', occasion: 'Sketch club', location: '大阪', notes: 'Private line\nLent me a 35mm lens.\nLast line' };

test('search recognises profile handles, history and full-width characters', () => {
  for (const search of ['  @Demo.MirA ', '＠Ｄｅｍｏ．Ｍｉｒａ', 'old.name', '@old.name2', 'PHOTO',
    'sketch', '大阪', '３５ｍｍ', 'lens', 'mira', '  ']) assert.ok(matchesFriend(example, search), search);
  assert.ok(!matchesFriend(example, 'tea'));
  assert.ok(!matchesFriend({ name: '', username: 'test', notes: '' }, 'lens'));
});

test('a search preview exposes only a matching line and respects Unicode boundaries', () => {
  for (const query of ['Mira', ' ', 'osaka', '']) assert.equal(matchingNote(example.notes, query), '');
  assert.equal(matchingNote(example.notes, '３５ｍｍ'), 'Lent me a 35mm lens.');
  const preview = matchingNote('📷'.repeat(28) + '35mm' + '旅'.repeat(100), '35MM');
  assert.ok(preview.startsWith('…' + '📷'.repeat(14) + '35mm'));
  assert.ok(preview.endsWith('…'));
  assert.ok(Array.from(preview).length <= 82);
});

test('each demo keyword finds one fictional person, including after an edit and reset', () => {
  for (const locale of ['en', 'zhTW', 'zhCN', 'ja']) {
    const t = JSON.parse(readFileSync('src/i18n/' + locale + '.json', 'utf8'));
    const list = ['Mira', 'Leo', 'Yui'].map((name, index) => ({
      name, username: 'demo.' + name.toLowerCase(), notes: t['demo.note' + (index + 1)],
      occasion: t['demo.occasion' + (index + 1)],
    }));
    for (const [index, query] of ['35mm', t['demo.coffee'], t['demo.travel']].entries()) {
      assert.deepEqual(list.filter(person => matchesFriend(person, query)), [list[index]], locale + ' ' + query);
    }
    const changed = { ...list[0], notes: 'Sunset pier' };
    assert.ok(matchesFriend(changed, 'pier') && !matchesFriend(changed, '35mm'));
    assert.ok(matchesFriend(list[0], '35mm') && !matchesFriend(list[0], 'pier'));
  }
});

test('page views keep only allowed paths and discard account IDs, UTM, share and note parameters', () => {
  const host = 'https://example.test';
  const view = path => publicPageView(new URL(path, host));
  for (const path of ['/', guidePath, '/add', '/privacy', '/settings', ...demoPaths]) {
    assert.equal(view(path + '?lang=ja&utm_source=example&note=hello#profile'), host + path);
  }
  for (const path of ['/edit', '/view']) assert.equal(view(path + '/aaa-bbb/?text=name#notes'), host + path);
  for (const path of ['/share#handle','/demo/name','/view/user/id','/share?url=example','/people/1234','/unknown']) {
    assert.equal(view(path), null);
  }
});

test('campaign routes are strictly limited to the configured sources', () => {
  const rules = JSON.parse(readFileSync('vercel.json', 'utf8')).routes.filter(rule => rule.dest === '/demo-en.html');
  assert.equal(rules.length, 1);
  const rule = new RegExp(rules[0].src);
  for (const sample of [...demoPaths, '/demo/abc', '/demo/name/other', '/demo/github/123']) {
    assert.equal(rule.test(sample), isDemoPath(sample));
  }
  assert.equal(localPath('en', '/demo/github'), '/demo/github');
  assert.equal(localPath('ja', guidePath), guidePath + '?lang=ja');
});
