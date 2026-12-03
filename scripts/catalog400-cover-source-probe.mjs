// Small, explicitly selected presentation probe, not a cover crawler or proxy.
// A source pass is NOT hosted browser/optimizer acceptance.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { canOptimizeCover } from '../lib/books/cover-delivery.ts';
const root = 'outputs/catalog-400-20261130/';
const selected = JSON.parse(fs.readFileSync(root + 'cover-probe-input.json', 'utf8'));
if (!Array.isArray(selected) || selected.length > 4 || selected.some(x => !/^OL\d+W$/.test(x.work) || !Number.isSafeInteger(x.coverId) || x.coverId <= 0)) throw Error('At most four explicit identities per probe');
const folder = root + 'cover-probe/';
fs.mkdirSync(folder, { recursive: true });
const receipts = [];
for (const item of selected) for (const size of ['S', 'M', 'L']) {
  const url = `https://covers.openlibrary.org/b/id/${item.coverId}-${size}.jpg?default=false`;
  if (!canOptimizeCover(url)) throw Error('Existing source allowlist rejected image');
  const path = folder + `${item.work}-${size}.json`;
  if (fs.existsSync(path)) { receipts.push(JSON.parse(fs.readFileSync(path, 'utf8'))); continue; }
  const receipt = { checkedAt: new Date().toISOString(), work: item.work, edition: item.edition, url, variant: size, status: null, responseBodyBytes: 0, sourceWithinLimit: false, decoded: false, visualIdentityApproved: false, hostedAccepted: false };
  try {
    const response = await fetch(url, { redirect: 'error', headers: { 'User-Agent': 'LumiScore-edition-presentation-review/20261130', Accept: 'image/jpeg' }, signal: AbortSignal.timeout(20_000) });
    receipt.status = response.status;
    receipt.contentType = response.headers.get('content-type');
    receipt.advertisedContentLength = response.headers.get('content-length');
    if (!response.ok || !/^image\/jpeg\b/.test(receipt.contentType ?? '')) { await response.body?.cancel(); throw Error('Non-JPEG or unsuccessful source'); }
    const chunks = [];
    for await (const chunk of response.body) {
      receipt.responseBodyBytes += chunk.length;
      if (receipt.responseBodyBytes > 300_000) { receipt.limitExceeded = true; throw Error('Body exceeds 300000 bytes'); }
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);
    if (body.length < 4 || body[0] !== 255 || body[1] !== 216 || body[2] !== 255) throw Error('Invalid JPEG signature; decode still required');
    receipt.sha256 = createHash('sha256').update(body).digest('hex');
    receipt.sourceWithinLimit = true;
    receipt.localQAFile = folder + `${item.work}-${size}.jpg`;
    fs.writeFileSync(receipt.localQAFile, body);
  } catch (error) { receipt.error = error.name + ': ' + error.message; }
  fs.writeFileSync(path, JSON.stringify(receipt, null, 2));
  receipts.push(receipt);
  console.log(JSON.stringify({ work: receipt.work, variant: size, status: receipt.status, bytes: receipt.responseBodyBytes, sourceWithinLimit: receipt.sourceWithinLimit, error: receipt.error ?? null }));
  await new Promise(resolve => setTimeout(resolve, 500));
}
const cumulative = fs.readdirSync(folder).filter(name => /^OL\d+W-[SML]\.json$/.test(name)).map(name => JSON.parse(fs.readFileSync(folder + name, 'utf8')));
fs.writeFileSync(root + 'cover-source-probe.json', JSON.stringify({ checkedAt: new Date().toISOString(), scope: 'Explicitly selected source presentation requests; not a structural browser cap or hosted acceptance', receipts: cumulative }, null, 2));
