// Research-only bounded image reader. Not exported to the application or a proxy.
import { canOptimizeCover } from '../lib/books/cover-delivery.ts';

export function exactCoverArchiveTarget(value, id, size, expectedArchive = null) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.port || url.username || url.password || url.hash) return false;
    const file = new RegExp('^0*' + id + '-' + size + '\\.jpg$');
    if (url.hostname === 'archive.org' && !url.search) return /^\/download\/(?:[sml]_covers_\d{4}|olcovers\d+)\/[^/]+\.zip\//.test(url.pathname) && file.test(url.pathname.split('/').at(-1));
    // The observed provider's second hop extracts that SAME zip member. Do not
    // permit arbitrary query keys, signed destinations, archives or filenames.
    if (!expectedArchive || !/^ia\d+\.us\.archive\.org$/.test(url.hostname) || url.pathname !== '/view_archive.php') return false;
    const keys = [...url.searchParams.keys()];
    return keys.length === 2 && new Set(keys).size === 2 && keys.includes('archive') && keys.includes('file')
      && file.test(url.searchParams.get('file') ?? '')
      && new RegExp('^/\\d+/items/' + expectedArchive.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$').test(url.searchParams.get('archive') ?? '');
  } catch { return false; }
}

export async function boundedSourceCover(url, { fetchImpl = fetch, signal = AbortSignal.timeout(20_000) } = {}) {
  if (!canOptimizeCover(url)) throw Error('Existing cover allowlist rejected source');
  const identity = new URL(url).pathname.match(/^\/b\/id\/(\d+)-([SML])\.jpg$/);
  if (!identity) throw Error('Explicit source CoverID required');
  const [, id, size] = identity;
  const seen = new Set(), redirects = [];
  let current = url, expectedArchive = null;
  for (let hop = 0; hop <= 3; hop++) {
    if (seen.has(current)) throw Error('Redirect loop');
    seen.add(current);
    const response = await fetchImpl(current, { redirect: 'manual', signal, headers: { Accept: 'image/jpeg', 'User-Agent': 'LumiScore-edition-presentation-review/20261130' } });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      const next = location ? new URL(location, current).href : '';
      await response.body?.cancel();
      if (hop === 3 || !exactCoverArchiveTarget(next, id, size, expectedArchive)) throw Error('Unapproved redirect target or too many redirects');
      if (new URL(next).hostname === 'archive.org') expectedArchive = new URL(next).pathname.slice('/download/'.length).split('.zip/')[0] + '.zip';
      redirects.push({ status: response.status, from: current, to: next });
      current = next; continue;
    }
    const contentType = response.headers.get('content-type');
    if (response.status !== 200 || !/^image\/jpeg\b/.test(contentType ?? '')) { await response.body?.cancel(); throw Error('Source status/content type: ' + response.status); }
    const chunks = []; let bytes = 0;
    for await (const chunk of response.body) {
      bytes += chunk.length;
      if (bytes > 300_000) throw Error('Body exceeds 300000 bytes');
      chunks.push(chunk);
    }
    const body = Buffer.concat(chunks);
    if (body.length < 4 || body[0] !== 255 || body[1] !== 216 || body[2] !== 255) throw Error('Invalid JPEG signature; pixel decode still required');
    return { body, responseBodyBytes: bytes, contentType, contentLength: response.headers.get('content-length'), finalUrl: current, redirects, decoded: false };
  }
  throw Error('Redirect bound reached');
}
