type RecoveryFetch = (url: string, init: RequestInit) => Promise<{ ok: boolean; url: string }>;

/** A native navigation POST under no-referrer can send Origin: null. Fetch keeps
 * the browser's same-origin proof without exposing a referrer or changing CSRF.
 * An empty referrer suppresses Referer; same-origin policy preserves Origin even
 * in browsers that apply no-referrer to fetch's Origin per the Fetch standard.
 * Payload/proof are never persisted or retried. The server owns validation.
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
    redirect: 'follow', referrer: '', referrerPolicy: 'same-origin', signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error('recovery submission failed');
  const target = new URL(response.url);
  if (target.origin !== base.origin || target.hash ||
    !/^\/(?:nl\/|en\/)?(?:login|forgot-password|update-password)$/.test(target.pathname)) {
    throw new Error('invalid recovery destination');
  }
  return target.pathname + target.search;
}
