type RecoveryFetch = (url: string, init: RequestInit) => Promise<{ ok: boolean; url: string }>;

/** Recovery pages keep no-referrer. For this same-origin POST only, supply the
 * bare origin as referrer: WebKit versions deriving Origin from the outgoing
 * referrer must not see an empty/opaque origin. No path, query or proof is sent
 * in Referer, and same-origin mode blocks cross-origin redirects. The server's
 * Origin check stays unchanged. Payload/proof are never persisted or retried.
 */
export async function submitRecoveryForm(
  form: FormData,
  origin: string,
  send: RecoveryFetch = fetch,
): Promise<string> {
  const base = new URL(origin);
  if (!['https:', 'http:'].includes(base.protocol) || base.origin !== origin) {
    throw new Error('invalid recovery origin');
  }
  const body = new URLSearchParams();
  for (const [name, value] of form) {
    if (typeof value !== 'string') throw new Error('invalid recovery form');
    body.append(name, value);
  }
  const response = await send(new URL('/auth/update-password', base).href, {
    method: 'POST', body, mode: 'same-origin', credentials: 'same-origin',
    redirect: 'follow', referrer: base.origin + '/', referrerPolicy: 'same-origin', signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error('recovery submission failed');
  const target = new URL(response.url);
  if (target.origin !== base.origin || target.hash ||
    !/^\/(?:nl\/|en\/)?(?:login|forgot-password|update-password)$/.test(target.pathname)) {
    throw new Error('invalid recovery destination');
  }
  return target.pathname + target.search;
}
