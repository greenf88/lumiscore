import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { submitRecoveryForm } from './recovery-form.ts';

test('recovery POST supplies only a bare-origin referrer for WebKit without manually setting Origin', async () => {
  const form = new FormData();
  form.set('locale', 'nl'); form.set('password', 'synthetic-only');
  form.set('passwordConfirmation', 'synthetic-only'); form.set('recoveryTokenHash', 'A'.repeat(64));
  let requests = 0;
  const destination = await submitRecoveryForm(form, 'https://preview.example', async (url, init) => {
    requests++;
    assert.equal(url, 'https://preview.example/auth/update-password');
    assert.equal(init.method, 'POST'); assert.equal(init.mode, 'same-origin');
    assert.equal(init.credentials, 'same-origin'); assert.equal(init.referrer, 'https://preview.example/');
    assert.equal(init.referrerPolicy, 'same-origin');
    assert.equal(init.redirect, 'follow'); assert.equal(init.headers, undefined);
    assert.equal((init.body as URLSearchParams).get('recoveryTokenHash'), 'A'.repeat(64));
    return { ok: true, url: 'https://preview.example/nl/login?message=password_updated' };
  });
  assert.equal(destination, '/nl/login?message=password_updated'); assert.equal(requests, 1);
});

test('recovery referrer cannot carry a mail URL, query, proof, credentials or foreign origin', async () => {
  const origin = 'https://preview.example';
  await submitRecoveryForm(new FormData(), origin, async (url, init) => {
    const request = new Request(url, init);
    assert.equal(request.referrer, origin + '/');
    assert.equal(request.mode, 'same-origin');
    assert.equal(new URL(request.referrer).search, '');
    assert.equal(new URL(request.referrer).hash, '');
    return { ok: true, url: origin + '/en/login?message=password_updated' };
  });
  for (const invalid of [origin + '/nl/update-password', origin + '?recovery_state=secret', origin + '#secret', 'https://user:secret@preview.example', 'file:///tmp/test']) {
    await assert.rejects(submitRecoveryForm(new FormData(), invalid, async () => { throw Error('must not reach network'); }));
  }
});

test('recovery transport preserves EN/NL validation destinations and never retries', async () => {
  for (const locale of ['nl', 'en']) for (const path of ['login?message=password_updated', 'forgot-password?error=invalid_link', 'update-password?error=password_mismatch']) {
    const destination = '/' + locale + '/' + path;
    assert.equal(await submitRecoveryForm(new FormData(), 'https://preview.example', async () => ({ ok: true, url: 'https://preview.example' + destination })), destination);
  }
  let calls = 0;
  await assert.rejects(submitRecoveryForm(new FormData(), 'https://preview.example', async () => { calls++; throw Error('synthetic network failure'); }));
  assert.equal(calls, 1);
});

test('recovery transport fails closed on HTTP failure, external destinations, unexpected pages and file data', async () => {
  for (const response of [{ ok: false, url: 'https://preview.example/auth/update-password' }, { ok: true, url: 'https://other.example/nl/login' }, { ok: true, url: 'https://preview.example/account' }, { ok: true, url: 'https://preview.example/nl/login#secret' }]) {
    await assert.rejects(submitRecoveryForm(new FormData(), 'https://preview.example', async () => response));
  }
  const file = new FormData(); file.set('unexpected', new Blob(['synthetic']), 'fixture.txt');
  await assert.rejects(submitRecoveryForm(file, 'https://preview.example', async () => { throw Error('must not reach network'); }));
});

test('only password update uses the recovery transport; server origin checks and no-referrer remain intact', async () => {
  const read = (path: string) => readFile(new URL('../../' + path, import.meta.url), 'utf8');
  const [component, route, proxy, hook] = await Promise.all(['app/components/LumiScorePasswordRecovery.tsx', 'app/auth/update-password/route.ts', 'proxy.ts', 'app/components/useAuthFormSubmission.ts'].map(read));
  assert.match(component, /mode === 'update'/); assert.match(component, /submitRecoveryForm\(/);
  assert.match(component, /event.preventDefault\(\)/); assert.match(component, /submission.reset\(\)/);
  assert.match(route, /isSameOriginRequest\(request\)/); assert.match(proxy, /'no-referrer'/);
  assert.match(hook, /reset/); assert.doesNotMatch(component, /console\.(log|warn|error)/);
});
