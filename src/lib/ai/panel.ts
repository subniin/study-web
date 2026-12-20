import { withBase } from '../url.ts';
import { buildAuthUrl, exchangeCode, parseCallback, randomToken, safeReturn } from './pkce.ts';
import { clearKey, getKey, getModel, keySettingsUrl, savePending, setKey, setModel, takePending } from './key-store.ts';
import { chatEvents } from './sse.ts';
import { maskKeys } from './openrouter.ts';
import {
  defaultModel, DEFAULT_MODELS, fetchKeyInfo, fetchModels, openChat, networkFail,
  type ChatMessage, type Fail, type Model,
} from './openrouter.ts';
import {
  buildUserMessage, LIMITS, nearestHeading, SYSTEM_PROMPT, visibleText, type CtxNode,
} from './page-context.ts';
import { renderMarkdown } from './markdown.ts';

const OPEN = 'study_web_ai_open';
// Plain stylesheet from /public, linked on first use so closed pages carry no panel CSS.
const cssReady = new Promise<void>((done) => {
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = withBase('ai-panel.css');
  l.onload = l.onerror = () => done();
  document.head.append(l);
});
const CHAT = 'study_web_ai_chat';
const MAX_TURNS = 10;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const panel = $<HTMLDialogElement>('ai-panel');
const opener = $<HTMLButtonElement>('ai-open');
const wide = matchMedia('(min-width: 1025px)');

let thread: ChatMessage[] = [];
let selected = '';
let busy: AbortController | null = null;
let models: Model[] = [];
let modelId = DEFAULT_MODELS[0];

const el = {
  login: $('ai-login'), chat: $('ai-chat'), loginErr: $('ai-login-error'), log: $('ai-log'),
  status: $('ai-status'), error: $('ai-error'), model: $<HTMLSelectElement>('ai-model'),
  credit: $('ai-credit'), input: $<HTMLTextAreaElement>('ai-input'), send: $<HTMLButtonElement>('ai-send'),
  stop: $<HTMLButtonElement>('ai-stop'), usePage: $<HTMLInputElement>('ai-use-page'),
  sel: $('ai-selection'), selInfo: $('ai-selection-info'), revoke: $<HTMLAnchorElement>('ai-revoke'),
};

const session = () => { try { return sessionStorage; } catch { return null; } };
const local = () => { try { return localStorage; } catch { return null; } };
const keyNow = () => { const l = local(); return l ? getKey(l) : null; };

// ---- open / close -------------------------------------------------------------------------

const isOpen = () => panel.open;

/** Everything behind a modal panel is inert, which gives the focus trap and hides it from screen readers. */
const setBackgroundInert = (on: boolean) =>
  document.querySelectorAll('.skip-link, .site-header, .site-shell, .site-footer').forEach((n) => ((n as HTMLElement).inert = on));

export async function open() {
  if (isOpen()) return;
  await cssReady;
  if (isOpen()) return;
  panel.classList.toggle('ai-docked', wide.matches);
  panel.style.setProperty('--dialog-from', wide.matches || innerWidth >= 640 ? 'translateX(24px)' : 'translateY(24px)');
  if (wide.matches) panel.show();
  else panel.showModal();
  // Set in both branches: a resize across 1025px closes and reopens, and the queued close event is skipped.
  setBackgroundInert(!wide.matches);
  document.documentElement.toggleAttribute('data-ai-docked', wide.matches);
  opener.setAttribute('aria-expanded', 'true');
  session()?.setItem(OPEN, '1');
  render();
  (keyNow() ? el.input : $('ai-login-btn')).focus({ preventScroll: true });
}

export function close() {
  if (panel.open) panel.close();
}

export const toggle = () => (isOpen() ? close() : void open());

panel.addEventListener('close', () => {
  if (panel.open) return; // closed and reopened in the other mode within the same task
  setBackgroundInert(false);
  document.documentElement.removeAttribute('data-ai-docked');
  opener.setAttribute('aria-expanded', 'false');
  session()?.setItem(OPEN, '0');
  if (panel.contains(document.activeElement) || document.activeElement === document.body) opener.focus({ preventScroll: true });
});
// Docked panel is not modal, so the browser does not close it on Esc.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isOpen() && !e.defaultPrevented && !document.querySelector('dialog:modal')) close();
});
$('ai-close').addEventListener('click', close);
// Crossing the 1025px breakpoint switches between docked and modal.
wide.addEventListener('change', () => {
  if (!isOpen()) return;
  panel.close();
  void open();
});

// ---- login --------------------------------------------------------------------------------

$('ai-login-btn').addEventListener('click', async () => {
  const s = session();
  if (!s) return showLoginError('이 브라우저에서는 로그인 정보를 잠시 보관할 수 없어 로그인할 수 없다.');
  const verifier = randomToken();
  const state = randomToken();
  savePending(s, { verifier, state, returnTo: location.pathname + location.search });
  // An anchor with rel=noreferrer keeps this page's address out of the Referer header.
  const go = document.createElement('a');
  go.rel = 'noreferrer';
  go.href = await buildAuthUrl({
      callbackUrl: location.origin + withBase(''),
      verifier,
      state,
      // Caps what a stolen key could spend; the visitor can change both on the OpenRouter page.
      limitUsd: 5,
      expiration: '30-days',
      keyLabel: '학습 노트',
    });
  go.click();
});

const showLoginError = (msg: string) => {
  el.loginErr.textContent = msg;
  el.loginErr.hidden = false;
};

/** Runs on the page OpenRouter sends the visitor back to: `?code=&state=`, or `?error=` after a denial. */
export async function handleCallback() {
  const s = session();
  const pending = s ? takePending(s) : null; // always consumed: a verifier is used once
  const cb = parseCallback(location.search, pending?.state ?? null);
  // The code is single-use and sensitive: drop code, state and error from the address bar first.
  window.history.replaceState(null, '', location.pathname + location.hash);
  if (!pending) return; // stray parameters: cleaned, nothing exchanged, panel stays closed
  await open();
  if (cb.kind === 'ok') {
    try {
      const key = await exchangeCode(cb.code, pending.verifier);
      const l = local();
      if (!l || !setKey(l, key)) throw new Error('storage');
      // Back to the page the visitor was on, with the panel open.
      const back = safeReturn(pending.returnTo, location.origin, withBase(''));
      if (back && back !== location.pathname + location.search) {
        s?.setItem(OPEN, 'once');
        return location.replace(back);
      }
      return render();
    } catch {
      showLoginError('로그인을 마치지 못했다. 다시 시도한다.');
    }
  } else if (cb.kind === 'bad-state') {
    showLoginError('로그인 요청을 확인하지 못했다(state 불일치). 다시 시도한다.');
  } else {
    showLoginError('로그인이 취소되었거나 끝나지 않았다. 필요하면 다시 로그인한다.');
  }
  render();
}

function logout() {
  busy?.abort();
  const l = local();
  if (l) clearKey(l);
  thread = [];
  saveThread();
  el.log.replaceChildren();
  models = [];
  render();
}
$('ai-logout').addEventListener('click', logout);

function fail(f: Fail) {
  if (f.kind === 'auth') {
    const l = local();
    if (l) clearKey(l);
    render();
    showLoginError(f.message);
    return;
  }
  el.error.textContent = f.message;
  el.error.hidden = false;
}

// ---- view ---------------------------------------------------------------------------------

function render() {
  const key = keyNow();
  el.login.hidden = !!key;
  el.chat.hidden = !key;
  $('ai-new').hidden = !key;
  if (!key) return;
  if (!el.loginErr.hidden) el.loginErr.hidden = true;
  void keySettingsUrl(key).then((u) => (el.revoke.href = u));
  if (!models.length) void loadModels(key);
  if (!el.log.childElementCount) restoreThread();
  void refreshCredit();
  updateSelectionChip();
}

async function loadModels(key: string) {
  const l = local();
  try {
    models = await fetchModels(key);
  } catch (e) {
    fail((e as Fail).kind ? (e as Fail) : networkFail());
    models = [];
  }
  modelId = defaultModel(models, l ? getModel(l) : null);
  el.model.replaceChildren(
    ...(models.length ? models : [{ id: modelId, name: modelId, outPerM: 0 }]).map((m) => {
      const o = document.createElement('option');
      o.value = m.id;
      o.textContent = m.outPerM ? `${m.name} ($${m.outPerM.toFixed(2)}/백만 토큰)` : m.name;
      return o;
    }),
  );
  el.model.value = modelId;
}
el.model.addEventListener('change', () => {
  modelId = el.model.value;
  const l = local();
  if (l) setModel(l, modelId);
});

async function refreshCredit() {
  const key = keyNow();
  if (!key) return;
  try {
    const k = await fetchKeyInfo(key);
    el.credit.textContent = k.remaining !== null ? `남은 한도 $${k.remaining.toFixed(2)}` : `사용 $${k.usage.toFixed(2)}`;
  } catch (e) {
    el.credit.textContent = '';
    if ((e as Fail).kind === 'auth') fail(e as Fail);
  }
}

// ---- messages -----------------------------------------------------------------------------

function addMessage(role: 'user' | 'assistant', content: string) {
  const div = document.createElement('div');
  div.className = `ai-msg ai-msg--${role}`;
  const who = document.createElement('span');
  who.className = 'visually-hidden';
  who.textContent = role === 'user' ? '나: ' : '도우미: ';
  const body = document.createElement('div');
  body.className = 'ai-body';
  if (role === 'user') body.textContent = content;
  else body.innerHTML = renderMarkdown(content);
  div.append(who, body);
  el.log.append(div);
  el.log.scrollTop = el.log.scrollHeight;
  return body;
}

function saveThread() {
  try {
    session()?.setItem(CHAT, JSON.stringify(thread.slice(-MAX_TURNS * 2)));
  } catch {
    // Session storage full or blocked: the chat just does not survive a page change.
  }
}

function restoreThread() {
  try {
    const raw = JSON.parse(session()?.getItem(CHAT) ?? '[]');
    thread = Array.isArray(raw) ? raw.filter((m) => m && typeof m.content === 'string' && (m.role === 'user' || m.role === 'assistant')) : [];
  } catch {
    thread = [];
  }
  for (const m of thread) addMessage(m.role as 'user' | 'assistant', m.content);
}

$('ai-new').addEventListener('click', () => {
  busy?.abort();
  thread = [];
  saveThread();
  el.log.replaceChildren();
  el.error.hidden = true;
  el.input.focus();
});

// ---- page context -------------------------------------------------------------------------

const main = () => document.querySelector<HTMLElement>('main');

function pageInput() {
  const m = main();
  if (!m) return null;
  const heads = [...m.querySelectorAll<HTMLElement>('h2, h3')].map((h) => ({ text: h.textContent?.trim() ?? '', top: h.getBoundingClientRect().top }));
  return {
    url: location.href,
    title: document.title,
    heading: m.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim() ?? document.title,
    text: visibleText(m as unknown as CtxNode),
    section: nearestHeading(heads, innerHeight * 0.15),
    selection: selected,
  };
}

// Focusing the question box clears the page selection, so remember the last one made inside <main>.
function captureSelection() {
  const sel = getSelection();
  const text = sel?.toString().trim();
  if (text && sel?.anchorNode && main()?.contains(sel.anchorNode) && !panel.contains(sel.anchorNode)) {
    selected = text.slice(0, LIMITS.selection);
    updateSelectionChip();
  }
}
document.addEventListener('selectionchange', captureSelection);
captureSelection(); // the panel loads lazily, so pick up a selection made before the first open
$('ai-selection-clear').addEventListener('click', () => {
  selected = '';
  updateSelectionChip();
});
function updateSelectionChip() {
  el.sel.hidden = !selected || !el.usePage.checked;
  el.selInfo.textContent = `선택한 글 ${selected.length}자 포함`;
}
el.usePage.addEventListener('change', updateSelectionChip);

// ---- send ---------------------------------------------------------------------------------

el.input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
    e.preventDefault();
    $<HTMLFormElement>('ai-form').requestSubmit();
  }
});
el.stop.addEventListener('click', () => busy?.abort());

$('ai-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const question = el.input.value.trim();
  const key = keyNow();
  if (!question || !key || busy) return;
  el.error.hidden = true;
  el.input.value = '';

  const page = el.usePage.checked ? pageInput() : null;
  const built = buildUserMessage(question, page);
  const prior = thread.slice(-MAX_TURNS * 2);
  thread.push({ role: 'user', content: question });
  addMessage('user', question);
  selected = '';
  updateSelectionChip();
  if (built.truncated) el.status.textContent = '페이지가 길어 앞부분 일부만 보냈다.';

  const ctl = (busy = new AbortController());
  el.send.hidden = true;
  el.stop.hidden = false;
  el.log.setAttribute('aria-busy', 'true');
  el.status.textContent = '답변을 만드는 중이다.';
  const body = addMessage('assistant', '');
  body.parentElement!.classList.add('ai-msg--pending');
  let answer = '';
  let frame = 0;
  const paint = () => {
    frame = 0;
    body.innerHTML = renderMarkdown(answer);
    el.log.scrollTop = el.log.scrollHeight;
  };

  try {
    const stream = await openChat(
      key,
      modelId,
      [{ role: 'system', content: SYSTEM_PROMPT }, ...prior, { role: 'user', content: built.content }],
      ctl.signal,
    );
    for await (const ev of chatEvents(stream)) {
      if (ev.type === 'error') throw { kind: 'other', message: `모델 제공사 오류: ${maskKeys(ev.message).slice(0, 200)}` } satisfies Fail;
      if (ev.type === 'delta') {
        answer += ev.text;
        frame ||= requestAnimationFrame(paint);
      }
    }
    if (!answer) throw { kind: 'other', message: '빈 답변이 왔다. 다른 모델로 다시 시도한다.' } satisfies Fail;
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      answer += answer ? '\n\n(중지됨)' : '(중지됨)';
    } else {
      fail((err as Fail).kind ? (err as Fail) : networkFail());
    }
  } finally {
    cancelAnimationFrame(frame);
    paint();
    body.parentElement!.classList.remove('ai-msg--pending');
    if (!answer) body.parentElement!.remove();
    else thread.push({ role: 'assistant', content: answer });
    saveThread();
    busy = null;
    el.send.hidden = false;
    el.stop.hidden = true;
    el.log.removeAttribute('aria-busy');
    // The log is not a live region (it would re-read the growing answer); announce once, here.
    el.status.textContent = answer ? `답변이 끝났다. ${(body.textContent ?? '').slice(0, 200)}` : '답변이 끝났다.';
    void refreshCredit();
    if (isOpen()) el.input.focus({ preventScroll: true });
  }
});
