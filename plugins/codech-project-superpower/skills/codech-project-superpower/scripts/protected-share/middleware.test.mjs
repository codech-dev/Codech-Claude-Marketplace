// node --test middleware.test.mjs : checks the runtime expiry logic and the click tracking of middleware.template.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const src = fs.readFileSync(new URL('./middleware.template.js', import.meta.url), 'utf8')
  .replace('__EXPIRES__', '1000').replace('__REF__', '"T"').replace('__SITE__', '"site-a"').replace('__SITES__', '{}')
  .replace('__PAGES__', '["/"]').replace('__EXPIRED_HTML__', '"gone"').replace('__TZ__', '"Asia/Hong_Kong"')
  .replace('__GO__', JSON.stringify({ whatsapp: 'https://wa.me/60139473347?text=hi', felli: 'https://felli.my', bad: 'javascript:alert(1)' }));
const file = path.join(os.tmpdir(), `mw-${process.pid}.mjs`);
fs.writeFileSync(file, src);
const mw = await import(pathToFileURL(file));

const db = (row, fail = false) => ({ prepare: (sql) => ({ bind: (...a) => ({ first: async () => { if (fail) throw new Error('no such table'); db.last = { sql, a }; return row; } }) }) });

test('resolveExpiry uses the stored value when there is one', () => {
  assert.equal(mw.resolveExpiry({ expires: 5000 }, 1000), 5000);
  assert.equal(mw.resolveExpiry(null, 1000), 1000);
  assert.equal(mw.resolveExpiry({ expires: 0 }, 1000), 1000);
});
test('currentExpiry reads share_settings for this site', async () => {
  mw._resetExpiryCache();
  assert.equal(await mw.currentExpiry({ DB: db({ expires: 9000 }) }), 9000);
  assert.match(db.last.sql, /share_settings/);
  assert.deepEqual(db.last.a, ['site-a']);
});
test('currentExpiry falls back to the baked value when the table is missing or there is no DB', async () => {
  mw._resetExpiryCache();
  assert.equal(await mw.currentExpiry({ DB: db(null, true) }), 1000);
  mw._resetExpiryCache();
  assert.equal(await mw.currentExpiry({}), 1000);
});
test('currentExpiry caches for 60 seconds', async () => {
  mw._resetExpiryCache();
  await mw.currentExpiry({ DB: db({ expires: 7000 }) });
  assert.equal(await mw.currentExpiry({ DB: db({ expires: 8000 }) }), 7000);
});

// Click tracking -------------------------------------------------------------
const rec = () => { const calls = []; return { calls, prepare: (sql) => ({ bind: (...a) => ({ run: async () => { calls.push({ sql, a }); }, first: async () => null }) }) }; };
const ctxFor = (url, { cookie = '', ua = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Safari/604.1', method = 'GET', body } = {}) => {
  const env = { DB: rec() }; const waits = [];
  const request = new Request(url, { method, headers: { cookie, 'user-agent': ua }, body });
  return { env, waits, ctx: { request, env, next: async () => new Response('page'), waitUntil: (p) => waits.push(p) } };
};

test('goTarget only allows https destinations from go.json', () => {
  assert.equal(mw.goTarget('whatsapp'), 'https://wa.me/60139473347?text=hi');
  assert.equal(mw.goTarget('felli/'), 'https://felli.my');
  assert.equal(mw.goTarget('bad'), null);
  assert.equal(mw.goTarget('nope'), null);
  assert.equal(mw.goTarget('__proto__'), null);
});
test('/go/<name> records an email click with the link token and redirects', async () => {
  mw._resetExpiryCache();
  const { env, waits, ctx } = ctxFor('https://site-a.pages.dev/go/whatsapp?r=zt5p4e');
  const res = await mw.onRequest(ctx); await Promise.all(waits);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get('location'), 'https://wa.me/60139473347?text=hi');
  const ins = env.DB.calls.find((c) => /INSERT INTO events/.test(c.sql));
  assert.ok(ins, 'event inserted');
  assert.deepEqual([ins.a[2], ins.a[3], ins.a[6], ins.a[7]], ['site-a', 'zt5p4e', 'email', 'whatsapp']);
});
test('/go/ with an unknown or unsafe name is a 404 and records nothing', async () => {
  for (const u of ['https://site-a.pages.dev/go/nope?r=x1234', 'https://site-a.pages.dev/go/bad?r=x1234']) {
    const { env, waits, ctx } = ctxFor(u);
    const res = await mw.onRequest(ctx); await Promise.all(waits);
    assert.equal(res.status, 404);
    assert.equal(env.DB.calls.length, 0);
  }
});
test('our own browser (cdx_me) is redirected but not recorded; link scanners are marked bot', async () => {
  const me = ctxFor('https://site-a.pages.dev/go/felli?r=zt5p4e', { cookie: 'cdx_me=1' });
  assert.equal((await mw.onRequest(me.ctx)).status, 302); await Promise.all(me.waits);
  assert.equal(me.env.DB.calls.length, 0);
  const bot = ctxFor('https://site-a.pages.dev/go/felli?r=zt5p4e', { ua: 'Mozilla/5.0 (compatible; bingbot/2.0)' });
  await mw.onRequest(bot.ctx); await Promise.all(bot.waits);
  assert.equal(bot.env.DB.calls.find((c) => /INSERT INTO events/.test(c.sql)).a[4], 'bot');
});
test('page click beacon inserts an event from the visit; timing beacon still updates the visit', async () => {
  const v = '12345678-1234-1234-1234-123456789abc';
  const click = ctxFor('https://site-a.pages.dev/_t', { method: 'POST', body: JSON.stringify({ v, c: '  索取報價   now ' }) });
  assert.equal((await mw.onRequest(click.ctx)).status, 204);
  assert.match(click.env.DB.calls[0].sql, /INSERT INTO events[\s\S]*FROM visits WHERE id = \?/);
  assert.equal(click.env.DB.calls[0].a[2], '索取報價 now');
  const timing = ctxFor('https://site-a.pages.dev/_t', { method: 'POST', body: JSON.stringify({ v, s: 30, sc: 80, sec: 's0,s1' }) });
  await mw.onRequest(timing.ctx);
  assert.match(timing.env.DB.calls[0].sql, /^UPDATE visits/);
});
test('/_stats shows clicks, and still renders on a database without the events table', async () => {
  const rows = {
    links: [{ token: 'zt5p4e', label: 'Wing Chan (client)', site: 'site-a', created: 1 }],
    events: [{ token: 'zt5p4e', site: 'site-a', source: 'email', name: 'whatsapp', n: 2, last: 1797240000000, ts: 1797240000000, vid: 'v1', path: '/go/', expired: 0 }],
  };
  const mk = (noEvents) => ({ prepare: (sql) => ({
    all: async () => { if (/FROM events/.test(sql)) { if (noEvents) throw new Error('no such table: events'); return { results: rows.events }; } return { results: /FROM links/.test(sql) ? rows.links : [] }; },
    bind: () => ({ run: async () => {}, first: async () => null }) }) });
  for (const noEvents of [false, true]) {
    const env = { DB: mk(noEvents), STATS_KEY: 'k' };
    const ctx = { request: new Request('https://site-a.pages.dev/_stats', { headers: { cookie: 'cdx_key=k' } }), env, next: async () => new Response(''), waitUntil: () => {} };
    const html = await (await mw.onRequest(ctx)).text();
    assert.match(html, /Clicks by person/);
    if (noEvents) assert.match(html, /No clicks yet/);
    else { assert.match(html, /Wing Chan \(client\)/); assert.match(html, /Email link/); assert.match(html, /whatsapp/); }
  }
});
