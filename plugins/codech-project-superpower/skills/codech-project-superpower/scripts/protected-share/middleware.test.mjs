// node --test middleware.test.mjs : checks the runtime expiry logic of middleware.template.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const src = fs.readFileSync(new URL('./middleware.template.js', import.meta.url), 'utf8')
  .replace('__EXPIRES__', '1000').replace('__REF__', '"T"').replace('__SITE__', '"site-a"').replace('__SITES__', '{}')
  .replace('__PAGES__', '["/"]').replace('__EXPIRED_HTML__', '"gone"').replace('__TZ__', '"Asia/Hong_Kong"');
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
