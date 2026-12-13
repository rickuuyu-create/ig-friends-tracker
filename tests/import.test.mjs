import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { applyProfile, consumeShare, parseProfile, sharedHandle } from '../src/lib/profile.ts';
import { fetchInstagramProfile } from '../src/lib/apify.ts';
import { addFriend, updateFriend } from '../src/lib/api.ts';

test('accept handles, profile URLs, tracking parameters and shared captions', () => {
  for (const value of ['@Kai_09.abc','Kai_09.abc','https://www.instagram.com/Kai_09.abc/?igsh=demo',
    'instagram.com/Kai_09.abc','https://m.instagram.com/_u/Kai_09.abc#bio',
    '分享： https://instagram.com/Kai_09.abc/?utm_source=ig_web_copy_link']) {
    assert.equal(parseProfile(value), 'Kai_09.abc', value);
  }
  assert.equal(sharedHandle(['', 'visit https://instagram.com/test.me/', 'Instagram']), 'test.me');
  assert.equal(sharedHandle(['', '', 'Instagram']), null);
  assert.equal(sharedHandle(['','@abc','Instagram']), 'abc');
});

test('reject non-profiles, deceptive URLs, invalid names and formula text', () => {
  for (const bad of ['.a','a.','a..b','a'.repeat(31),'@','a b','@a/b','=SUM(A1)',
    'https://example.org/instagram.com/name','https://instagram.com.evil.test/name',
    'https://instagram.com@host/name', 'https://instagram.com/../name',
    'https://www.instagram.com/a%2Fb', 'https://www.instagram.com/a/b',
    'https://www.instagram.com/reel/example/', 'https://instagram.com/p/abc',
    'https://instagram.com/stories/', 'https://instagram.com/share/abc', 'https://instagram.com/']) {
    assert.equal(parseProfile(bad), null, bad);
  }
});

test('only fill blanks on the same account and keep manual edits', () => {
  const profile = { username:'kai', id:'12345678901234567', fullName:'Kay', profilePicUrl:'https://cdn.example/p' };
  const current = { username:'KAI', name:'', photoUrl:'', notes:'Meetup' };
  const next = applyProfile(current, profile);
  assert.deepEqual(next, { ...current, name:'Kay', photoUrl:profile.profilePicUrl, instagramUserId:profile.id });
  for (const other of [{ username:'changed' }, { instagramUserId:'987' }, {name:'A',photoUrl:'custom',instagramUserId:profile.id}]) {
    const original = { ...current, ...other };
    assert.deepEqual(applyProfile(original, profile), original);
  }
});

test('native POST remains local, is script-safe and imports once', async () => {
  const manifest = JSON.parse(readFileSync('public/manifest.webmanifest'));
  const { action, method, params } = manifest.share_target;
  assert.equal(method,'POST');
  const origin = 'https://example.org';
  const listeners = {};
  const self = { location:{origin}, addEventListener:(event, handler) => listeners[event] = handler };
  runInNewContext(readFileSync('public/sw.js','utf8'), {self, URL, Response, FormData});
  const body = new URLSearchParams({[params.text]:'https://instagram.com/Kay/?igsh=abc', [params.title]:'</script><b>'});
  const request = new Request(origin + action,{method,body});
  let response;
  listeners.fetch({request, respondWith:promise=>response=promise});
  const html = await (await response).text();
  assert.equal(html.includes('</script><b>'),false);
  const store = new Map();
  globalThis.sessionStorage = { setItem:(k,v)=>store.set(k,v), getItem:k=>store.get(k), removeItem:k=>store.delete(k) };
  let next;
  runInNewContext(html.match(/<script>(.*)<\/script>/s)[1],{sessionStorage,location:{replace:path=>next=path}});
  assert.equal(next,action);
  globalThis.location = {pathname:next,hash:'',search:''};
  let draft;
  globalThis.history = {replaceState:(state,_,url)=>{ draft=state.usr; assert.equal(url,'/add'); }};
  consumeShare();
  assert.deepEqual(draft,{handle:'Kay',auto:true});
  assert.equal(store.size,0);
  location.hash='#'+encodeURIComponent('https://instagram.com/shortcut/');
  consumeShare();
  assert.deepEqual(draft,{handle:'shortcut',auto:false});
  location.hash='#%ZZ';
  consumeShare();
  assert.deepEqual(draft,{handle:'',auto:false});
});

test('lookup validates identity and CDN, never puts credentials into URLs', async () => {
  globalThis.localStorage = {getItem:()=> 'test-token'};
  const item = {username:'kai',id:'12345678901234567',profilePicUrl:'https://scontent.cdninstagram.com/a.jpg'};
  globalThis.fetch = async (url, options) => {
    assert.ok(!url.includes('test-token'));
    assert.equal(options.headers.Authorization,'Bearer test-token');
    assert.deepEqual(JSON.parse(options.body), {usernames:['kai']});
    return Response.json([item]);
  };
  assert.equal((await fetchInstagramProfile('kai')).profilePicUrl,item.profilePicUrl);
  item.profilePicUrl='https://cdninstagram.com.evil.org/a';
  assert.equal((await fetchInstagramProfile('kai')).profilePicUrl,'');
  item.username='different';
  assert.equal(await fetchInstagramProfile('kai'),null);
  item.username='kai';
  item.id=Number.MAX_SAFE_INTEGER+1;
  assert.equal(await fetchInstagramProfile('kai'),null);
});

test('Google Sheets uses raw values for names, numeric IDs and notes', async () => {
  const friend={id:'test', username:'00123', instagramUserId:'12345678901234567', name:'=1+2', notes:'=3+4'};
  globalThis.fetch=async (url,options)=>{
    assert.match(url,/valueInputOption=RAW/);
    const [row]=JSON.parse(options.body).values;
    assert.deepEqual([row[1],row[2],row[7],row[10]],['00123','=1+2','=3+4',friend.instagramUserId]);
    return Response.json({});
  };
  await addFriend('test','sheet',friend);
  await updateFriend('test','sheet',friend,[friend]);
});

test('language dictionaries have matching keys and substitutions', () => {
  const read = name => JSON.parse(readFileSync('src/i18n/'+name+'.json'));
  const en = read('en');
  for (const name of ['zhTW','zhCN','ja']) {
    const lang = read(name);
    assert.deepEqual(Object.keys(lang).sort(),Object.keys(en).sort());
    for (const key in en) {
      const args = value => (value.match(/\{\w+\}/g) || []).sort();
      assert.ok(lang[key].trim());
      assert.deepEqual(args(lang[key]),args(en[key]),name+' '+key);
    }
  }
});
