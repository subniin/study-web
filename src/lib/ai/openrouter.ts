/** OpenRouter API calls made straight from the visitor's browser with their own key. No DOM. */
const API = 'https://openrouter.ai/api/v1';
/** First one found in the live model list becomes the default. All are cheap, fast aliases. */
export const DEFAULT_MODELS = ['~anthropic/claude-haiku-latest', '~openai/gpt-luna-latest', '~google/gemini-flash-latest'];

export interface Model {
  id: string;
  name: string;
  /** USD per million output tokens */
  outPerM: number;
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export type FailKind = 'auth' | 'credits' | 'budget' | 'rate' | 'network' | 'other';
export interface Fail {
  kind: FailKind;
  message: string;
}

/** Hides anything shaped like an OpenRouter key before text reaches the screen. */
export const maskKeys = (s: string) => s.replace(/sk-or-[\w-]*/gi, '[키]');

/** Maps an HTTP failure to what the visitor should do next. */
export function classifyHttp(status: number, retryAfter: string | null = null): Fail {
  const sec = Number(retryAfter);
  switch (status) {
    case 401:
      return { kind: 'auth', message: '로그인이 만료되었거나 키가 유효하지 않다. 다시 로그인한다.' };
    case 402:
      return { kind: 'credits', message: '크레딧이 부족하다. OpenRouter에서 충전한 뒤 다시 시도한다.' };
    case 403:
      return { kind: 'budget', message: '이 키의 사용 한도에 도달했거나 이 모델을 쓸 수 없다. 다른 모델을 고르거나 한도를 확인한다.' };
    case 429:
      return { kind: 'rate', message: `요청이 너무 많다. ${sec > 0 ? `${Math.ceil(sec)}초 뒤에` : '잠시 뒤에'} 다시 시도한다.` };
    default:
      // Fixed text: API error bodies are not shown, so they cannot echo secrets.
      return { kind: 'other', message: `OpenRouter 오류(${status}). 잠시 뒤 다시 시도한다.` };
  }
}

export const networkFail = (): Fail => ({
  kind: 'network',
  message: '네트워크 오류. 연결을 확인한 뒤 다시 시도한다.',
});

const failFrom = (res: Response): Fail => classifyHttp(res.status, res.headers.get('Retry-After'));

const headers = (key: string) => ({
  Authorization: `Bearer ${key}`,
  'Content-Type': 'application/json',
  // The first request with a new HTTP-Referer lists the app publicly on openrouter.ai; keep it unlisted.
  'X-OpenRouter-Title': 'Study Web',
  'X-OpenRouter-App-Visibility': 'hidden',
});

/** Short picker list: `~…-latest` aliases with a real price. Falls back to the cheapest text models. */
export function pickModels(data: any[]): Model[] {
  const textual = data.filter(
    (m) =>
      m?.architecture?.input_modalities?.includes('text') &&
      m?.architecture?.output_modalities?.includes('text') &&
      Number(m?.pricing?.completion) >= 0 &&
      Number(m?.pricing?.prompt) >= 0,
  );
  let list = textual.filter((m) => m.id.startsWith('~') && !m.id.includes(':'));
  if (!list.length) list = textual.filter((m) => !m.id.includes(':')).sort((a, b) => a.pricing.completion - b.pricing.completion).slice(0, 20);
  return list
    .map((m) => ({ id: m.id as string, name: String(m.name ?? m.id), outPerM: Number(m.pricing.completion) * 1e6 }))
    .sort((a, b) => a.outPerM - b.outPerM);
}

export function defaultModel(models: Model[], saved: string | null): string {
  if (saved && models.some((m) => m.id === saved)) return saved;
  return DEFAULT_MODELS.find((id) => models.some((m) => m.id === id)) ?? models[0]?.id ?? DEFAULT_MODELS[0];
}

export async function fetchModels(key: string, signal?: AbortSignal): Promise<Model[]> {
  const res = await fetch(`${API}/models`, { headers: headers(key), signal, referrerPolicy: 'no-referrer' });
  if (!res.ok) throw failFrom(res);
  return pickModels((await res.json()).data ?? []);
}

export interface KeyInfo {
  /** Remaining USD under this key's cap, or null when the key has no cap. */
  remaining: number | null;
  usage: number;
}

export async function fetchKeyInfo(key: string, signal?: AbortSignal): Promise<KeyInfo> {
  const res = await fetch(`${API}/key`, { headers: headers(key), signal, referrerPolicy: 'no-referrer' });
  if (!res.ok) throw failFrom(res);
  const d = (await res.json()).data ?? {};
  return { remaining: typeof d.limit_remaining === 'number' ? d.limit_remaining : null, usage: Number(d.usage) || 0 };
}

/** Opens the streaming chat response. Throws a Fail for every non-2xx or network error. */
export async function openChat(key: string, model: string, messages: ChatMessage[], signal: AbortSignal) {
  let res: Response;
  try {
    res = await fetch(`${API}/chat/completions`, {
      method: 'POST',
      headers: headers(key),
      body: JSON.stringify({ model, messages, stream: true, max_tokens: 4000 }),
      referrerPolicy: 'no-referrer',
      signal,
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw networkFail();
  }
  if (!res.ok || !res.body) throw failFrom(res);
  return res.body;
}
