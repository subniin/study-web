/** OAuth PKCE (RFC 7636) helpers for OpenRouter's key-exchange flow. No DOM; runs in browsers and Node. */
export const AUTH_URL = 'https://openrouter.ai/auth';
export const KEY_EXCHANGE_URL = 'https://openrouter.ai/api/v1/auth/keys';

const b64url = (bytes: Uint8Array) =>
  btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/** 32 random bytes as base64url: 43 characters, inside RFC 7636's 43..128 range. */
export const randomToken = () => b64url(crypto.getRandomValues(new Uint8Array(32)));

/** S256: base64url(SHA-256(verifier)). */
export async function challengeFor(verifier: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return b64url(new Uint8Array(hash));
}

export interface AuthRequest {
  /** Where OpenRouter sends the visitor back. Must be the page that will run the exchange. */
  callbackUrl: string;
  verifier: string;
  state: string;
  /** The key is created with this USD cap and lifetime prefilled; the visitor can change both. */
  limitUsd?: number;
  expiration?: string;
  keyLabel?: string;
}

export async function buildAuthUrl(r: AuthRequest): Promise<string> {
  const u = new URL(AUTH_URL);
  u.searchParams.set('callback_url', r.callbackUrl);
  u.searchParams.set('code_challenge', await challengeFor(r.verifier));
  u.searchParams.set('code_challenge_method', 'S256');
  u.searchParams.set('state', r.state);
  if (r.limitUsd) u.searchParams.set('limit', String(r.limitUsd));
  if (r.expiration) u.searchParams.set('expiration', r.expiration);
  if (r.keyLabel) u.searchParams.set('key_label', r.keyLabel);
  return u.toString();
}

export type Callback = { kind: 'none' } | { kind: 'ok'; code: string } | { kind: 'bad-state' };

/** Reads `?code=&state=` from the callback. The state must equal the one stored before the redirect. */
export function parseCallback(search: string, expectedState: string | null): Callback {
  const p = new URLSearchParams(search);
  const code = p.get('code');
  if (!code) return { kind: 'none' };
  const state = p.get('state');
  if (!expectedState || !state || state !== expectedState) return { kind: 'bad-state' };
  return { kind: 'ok', code };
}

/** Trades the one-time code for the visitor's own API key. */
export async function exchangeCode(code: string, verifier: string, fetcher: typeof fetch = fetch): Promise<string> {
  const res = await fetcher(KEY_EXCHANGE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, code_verifier: verifier, code_challenge_method: 'S256' }),
    referrerPolicy: 'no-referrer',
  });
  if (!res.ok) throw new Error(`exchange-${res.status}`);
  const { key } = (await res.json()) as { key?: unknown };
  if (typeof key !== 'string' || !key) throw new Error('exchange-empty');
  return key;
}

/** Same-origin path under the site base, or null. Rejects backslashes and control characters. */
export function safeReturn(back: string, origin: string, base: string): string | null {
  if ([...back].some((c) => c === '\\' || c <= '\u001f' || c === '\u007f')) return null;
  try {
    const u = new URL(back, origin);
    return u.origin === origin && u.pathname.startsWith(base) ? u.pathname + u.search : null;
  } catch {
    return null;
  }
}
