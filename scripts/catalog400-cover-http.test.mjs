import test from 'node:test';
import assert from 'node:assert/strict';
import { boundedSourceCover, exactCoverArchiveTarget } from './catalog400-cover-http.mjs';
const source = 'https://covers.openlibrary.org/b/id/10030425-L.jpg?default=false';
const archive = 'https://archive.org/download/l_covers_0010/l_covers_0010_03.zip/0010030425-L.jpg';
const jpeg = n => { const b = Buffer.alloc(n); b.set([255, 216, 255, 224]); return b; };
const response = (bytes, length) => new Response(jpeg(bytes), { headers: { 'content-type': 'image/jpeg', ...(length === undefined ? {} : { 'content-length': String(length) }) } });

test('observed provider archive redirect preserves exact CoverID and size and stays bounded', async () => {
  let calls = 0;
  const result = await boundedSourceCover(source, { fetchImpl: async (url, options) => {
    assert.equal(options.redirect, 'manual'); calls++;
    return url === source ? new Response(null, { status: 302, headers: { location: archive } }) : response(15_000);
  } });
  assert.equal(calls, 2); assert.equal(result.responseBodyBytes, 15_000); assert.equal(result.redirects.length, 1);
  assert.equal(result.decoded, false); // A JPEG signature is not successful decode.
});

test('actual response bytes enforce 300000 even with absent or false Content-Length', async () => {
  for (const length of [undefined, 100, 300_000]) {
    await assert.rejects(boundedSourceCover(source, { fetchImpl: async () => response(300_001, length) }), /300000/);
  }
  assert.equal((await boundedSourceCover(source, { fetchImpl: async () => response(300_000, 1) })).responseBodyBytes, 300_000);
});

test('unrelated hosts, credentials, wrong identities, query strings and protocols are rejected', async () => {
  for (const target of [archive.replace('archive.org', 'archive.org.evil.example'), archive.replace('10030425-L', '10030426-L'), archive.replace('https:', 'http:'), archive + '?token=private', archive.replace('https://', 'https://user:pass@')]) {
    assert.equal(exactCoverArchiveTarget(target, '10030425', 'L'), false);
    let calls = 0;
    await assert.rejects(boundedSourceCover(source, { fetchImpl: async () => { calls++; return new Response(null, { status: 302, headers: { location: target } }); } }), /Unapproved/);
    assert.equal(calls, 1);
  }
});

test('redirect loop, excessive redirects, HTML and invalid image bodies fail closed', async () => {
  await assert.rejects(boundedSourceCover(source, { fetchImpl: async () => new Response(null, { status: 302, headers: { location: archive } }) }), /loop/);
  await assert.rejects(boundedSourceCover(source, { fetchImpl: async () => new Response('<html>error</html>', { headers: { 'content-type': 'text/html' } }) }), /content type/);
  await assert.rejects(boundedSourceCover(source, { fetchImpl: async () => new Response('not an image', { headers: { 'content-type': 'image/jpeg' } }) }), /signature/);
  await assert.rejects(boundedSourceCover(source, { fetchImpl: async () => new Response(null, { status: 404 }) }), /404/);
});

test('real archive extraction hop is limited to the preceding exact zip member', async () => {
  const zip = 'l_covers_0010/l_covers_0010_03.zip';
  const viewer = 'https://ia800404.us.archive.org/view_archive.php?archive=/33/items/' + zip + '&file=0010030425-L.jpg';
  assert.equal(exactCoverArchiveTarget(viewer, '10030425', 'L', zip), true);
  for (const bad of [viewer + '&url=https://evil.example', viewer + '&file=0010030425-L.jpg', viewer.replace('0010_03.zip', '0010_04.zip'), viewer.replace('0010030425-L', '0010030426-L')]) assert.equal(exactCoverArchiveTarget(bad, '10030425', 'L', zip), false);
  const result = await boundedSourceCover(source, { fetchImpl: async url => url === source ? new Response(null, { status: 302, headers: { location: archive } }) : url === archive ? new Response(null, { status: 302, headers: { location: viewer } }) : response(20_000) });
  assert.equal(result.redirects.length, 2);
  assert.equal(result.responseBodyBytes, 20_000);
});
