/** The visitor's OpenRouter key and model choice. Browser storage only; nothing leaves the device but API calls. */
const KEY = 'study_web_ai_key';
const MODEL = 'study_web_ai_model';
const PENDING = 'study_web_ai_oauth';
const PENDING_TTL_MS = 10 * 60_000;

type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

const safe = <T>(fn: () => T, fallback: T): T => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const getKey = (s: Store) => safe(() => s.getItem(KEY), null);
export const setKey = (s: Store, key: string) => safe(() => (s.setItem(KEY, key), true), false);
/** Log out: removes the key from this browser. The model choice stays. */
export const clearKey = (s: Store) => safe(() => s.removeItem(KEY), undefined);
export const getModel = (s: Store) => safe(() => s.getItem(MODEL), null);
export const setModel = (s: Store, id: string) => safe(() => s.setItem(MODEL, id), undefined);

export interface Pending {
  verifier: string;
  state: string;
  returnTo: string;
  at: number;
}

/** Remembers the PKCE verifier across the redirect to openrouter.ai (session storage, never a URL). */
export const savePending = (s: Store, p: Omit<Pending, 'at'>, now = Date.now()) =>
  safe(() => s.setItem(PENDING, JSON.stringify({ ...p, at: now })), undefined);

/** Reads and always deletes the pending login, so a verifier is used at most once. */
export function takePending(s: Store, now = Date.now()): Pending | null {
  const raw = safe(() => s.getItem(PENDING), null);
  safe(() => s.removeItem(PENDING), undefined);
  if (!raw) return null;
  try {
    const p = JSON.parse(raw) as Pending;
    const ok = [p.verifier, p.state, p.returnTo].every((v) => typeof v === 'string' && v) && now - p.at < PENDING_TTL_MS;
    return ok ? p : null;
  } catch {
    return null;
  }
}

export const hasPending = (s: Store) => safe(() => s.getItem(PENDING) !== null, false);

/** Where visitors revoke the key on OpenRouter (deleting it here only forgets it). */
export async function keySettingsUrl(key: string): Promise<string> {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key));
  return `https://openrouter.ai/keys/${Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')}`;
}
