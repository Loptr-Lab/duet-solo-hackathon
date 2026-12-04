const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { generateKeyPairSync } = require('node:crypto');
const { mkdtempSync, rmSync, statSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createAuthStore } = require('../services/authStore.js');

test('private OAuth state survives restart and expired state is unavailable', t => {
  const directory = mkdtempSync(path.join(tmpdir(), 'duet-auth-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const filename = path.join(directory, 'auth.sqlite');
  const store = createAuthStore(filename);
  store.set('profile_did:plc:test', { methods: ['DOMAIN VERIFIED'] });
  store.set('state_expired', { value: 'expired', expiresAt: Date.now() - 1 });
  assert.equal(store.get('state_expired'), null);
  assert.throws(() => store.update('profile_did:plc:test', () => { throw new Error('aborted'); }), /aborted/);
  store.close();

  assert.equal(statSync(filename).mode & 0o777, 0o600);
  const reopened = createAuthStore(filename);
  t.after(() => reopened.close());
  assert.deepEqual(reopened.get('profile_did:plc:test'), { methods: ['DOMAIN VERIFIED'] });
  assert.equal(reopened.get('state_expired'), null);
});

test('memory multiplayer serves AT Protocol OAuth without a Firestore project when configured', { timeout: 10000 }, async t => {
  const directory = mkdtempSync(path.join(tmpdir(), 'duet-account-service-'));
  const filename = path.join(directory, 'auth.sqlite');
  const store = createAuthStore(filename);
  store.set('state_pending', {
    value: { appState: JSON.stringify({ nonce: 'a'.repeat(43), emailDid: null }) },
    expiresAt: Date.now() + 60000,
  });
  store.close();

  const { privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  const child = spawn(process.execPath, ['server.js'], {
    cwd: path.join(__dirname, '..'),
    env: {
      ...process.env,
      PORT: '0',
      DUET_STORAGE_MODE: 'memory-demo',
      DUET_AUTH_DB_PATH: filename,
      GOOGLE_CLOUD_PROJECT: '',
      GCP_PROJECT: '',
      ATPROTO_BASE_URL: 'https://accounts.example.org',
      ATPROTO_OAUTH_PRIVATE_KEY: JSON.stringify(privateKey.export({ format: 'jwk' })),
    },
  });
  const closed = new Promise(resolve => child.once('close', resolve));
  t.after(async () => {
    child.kill();
    await closed;
    rmSync(directory, { recursive: true, force: true });
  });

  let output = '';
  const port = await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error('Server startup timed out')), 5000);
    child.stdout.on('data', chunk => {
      output += chunk;
      const match = output.match(/Server listening on http:\/\/0.0.0.0:(\d+)/);
      if (match) { clearTimeout(timeout); resolve(match[1]); }
    });
    child.once('exit', code => { clearTimeout(timeout); reject(new Error(`Server exited with code ${code}`)); });
  });
  const origin = `http://127.0.0.1:${port}`;
  const metadataResponse = await fetch(origin + '/client-metadata.json');
  assert.equal(metadataResponse.status, 200);
  const metadata = await metadataResponse.json();
  assert.equal(metadata.client_id, 'https://accounts.example.org/client-metadata.json');
  assert.deepEqual(metadata.redirect_uris, ['https://accounts.example.org/auth/atproto/callback']);
  assert.equal(metadata.dpop_bound_access_tokens, true);

  const keys = await (await fetch(origin + '/jwks.json')).json();
  assert.equal(keys.keys.length, 1);
  assert.equal(keys.keys[0].d, undefined);
  const account = await fetch(origin + '/auth/me');
  assert.equal(account.status, 401);
  assert.equal(account.headers.get('cache-control'), 'no-store');
  assert.equal((await fetch(origin + '/auth/atproto/login?handle=https%3A%2F%2Fexample.org')).status, 400);

  const callback = await fetch(origin + '/auth/atproto/callback?state=pending', { redirect: 'manual' });
  assert.equal(callback.status, 302);
  assert.equal(callback.headers.get('location'), '/signin.html?auth=error');
  assert.equal(callback.headers.get('set-cookie'), null);

  const page = await (await fetch(origin)).text();
  assert.match(page, /href="\/signin.html"/);
  const runtime = await (await fetch(origin + '/api/runtime')).json();
  assert.equal(runtime.mode, 'memory-demo');
});
