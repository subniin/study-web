import { test as base, expect, type Page, type Route } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const CHAPTER = '/deep-learning/01-intro/';
const KEY_STORE = 'study_web_ai_key';
const MODELS = {
  data: [
    { id: '~anthropic/claude-haiku-latest', name: 'Claude Haiku', pricing: { prompt: '0.0000001', completion: '0.0000005' }, architecture: { input_modalities: ['text'], output_modalities: ['text'] } },
    { id: '~openai/gpt-luna-latest', name: 'GPT Luna', pricing: { prompt: '0.0000001', completion: '0.0000006' }, architecture: { input_modalities: ['text'], output_modalities: ['text'] } },
  ],
};

// Every test fails on console errors or uncaught page errors, like core.spec.ts.
const test = base.extend<{ errors: string[]; calls: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && !/status of (40\d|429)|net::ERR_FAILED/.test(m.text()) && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
  // Every request that reaches openrouter.ai is answered here; nothing leaves the machine.
  calls: async ({ page }, use) => {
    const calls: string[] = [];
    await page.route('https://openrouter.ai/**', (route) => {
      calls.push(`${route.request().method()} ${new URL(route.request().url()).pathname}`);
      return route.fulfill({ status: 404, body: 'unmocked' });
    });
    await use(calls);
  },
});

// The page is cross-origin to openrouter.ai, so the mock must answer CORS like the real API does.
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'authorization,content-type,x-openrouter-title,x-openrouter-app-visibility', 'access-control-allow-methods': '*' };
const api = (page: Page, url: string, fn: (r: Route) => Promise<void> | void) =>
  page.route(url, (r) => (r.request().method() === 'OPTIONS' ? r.fulfill({ status: 204, headers: CORS }) : fn(r)));
const ok = (r: Route, o: Parameters<Route['fulfill']>[0] = {}) => r.fulfill({ ...o, headers: { ...CORS, ...o.headers } });

const sse = (...chunks: string[]) =>
  `: OPENROUTER PROCESSING\n\n${chunks.map((c) => `data: ${JSON.stringify({ choices: [{ delta: { content: c } }] })}\n\n`).join('')}data: [DONE]\n\n`;

async function mockApi(page: Page, chat: (route: Route) => Promise<void> | void) {
  await api(page, 'https://openrouter.ai/api/v1/models', (r) => ok(r, { json: MODELS }));
  await api(page, 'https://openrouter.ai/api/v1/key', (r) => ok(r, { json: { data: { limit_remaining: 4.25, usage: 0.75 } } }));
  await api(page, 'https://openrouter.ai/api/v1/chat/completions', chat);
}
const withKey = (page: Page, key = 'sk-or-test-key') =>
  page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY_STORE, key]);

test('panel is closed by default, opens from the header, Esc closes and returns focus', async ({ page, calls }) => {
  await page.goto(CHAPTER);
  const panel = page.locator('#ai-panel');
  await expect(panel).toBeHidden();
  const opener = page.locator('#ai-open');
  await opener.click();
  await expect(panel).toBeVisible();
  await expect(opener).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('button', { name: 'OpenRouter로 로그인' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(panel).toBeHidden();
  await expect(opener).toBeFocused();
  expect(calls).toEqual([]); // nothing is sent before login
});

for (const width of [1025, 1440]) {
  test(`docked panel leaves the chapter readable beside it at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(CHAPTER);
    await page.locator('#ai-open').click();
    await expect(page.locator('#ai-panel')).toBeVisible();
    await expect(page.locator('#ai-panel')).toHaveCSS('opacity', '1');
    const panel = (await page.locator('#ai-panel').boundingBox())!;
    const main = (await page.locator('main').boundingBox())!;
    expect(main.x + main.width).toBeLessThanOrEqual(panel.x);
    expect(main.width).toBeGreaterThan(400);
    await expect(page.locator('.toc-aside')).toBeHidden();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    // Non-modal on wide screens: the page behind stays usable.
    await expect(page.locator('.site-header')).not.toHaveJSProperty('inert', true);
    await page.keyboard.press('Escape');
    await expect(page.locator('.toc-aside')).toBeVisible();
  });
}

test('narrow screens get a full-screen modal with the page behind it inert', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  await expect(page.locator('#ai-panel')).toBeVisible();
  await expect.poll(() => page.locator('#ai-panel').boundingBox()).toMatchObject({ x: 0, y: 0, width: 375, height: 700 });
  await expect(page.locator('.site-shell')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#ai-panel')).toBeHidden();
  await expect(page.locator('.site-shell')).toHaveJSProperty('inert', false);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test('resizing across 1025px switches modal and docked and lifts the inert page', async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 700 });
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  await expect(page.locator('.site-shell')).toHaveJSProperty('inert', true);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('#ai-panel')).toBeVisible();
  await expect(page.locator('.site-shell')).toHaveJSProperty('inert', false);
  await expect(page.locator('.site-header')).toHaveJSProperty('inert', false);
  await page.setViewportSize({ width: 800, height: 700 });
  await expect(page.locator('.site-shell')).toHaveJSProperty('inert', true);
  await page.keyboard.press('Escape');
  await expect(page.locator('#ai-panel')).toBeHidden();
  await expect(page.locator('.site-shell')).toHaveJSProperty('inert', false);
});

test('login sends the visitor to OpenRouter with a PKCE S256 challenge and state', async ({ page }) => {
  await page.goto(CHAPTER);
  const origin = new URL(page.url()).origin;
  await page.locator('#ai-open').click();
  const [req] = await Promise.all([
    page.waitForRequest((r) => r.url().startsWith('https://openrouter.ai/auth')),
    page.getByRole('button', { name: 'OpenRouter로 로그인' }).click(),
  ]);
  const u = new URL(req.url());
  expect(u.searchParams.get('callback_url')).toBe(`${origin}/`);
  expect(u.searchParams.get('code_challenge_method')).toBe('S256');
  expect(u.searchParams.get('code_challenge')).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(u.searchParams.get('state')).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(u.searchParams.get('limit')).toBe('5');
});

async function loginRoundTrip(page: Page, stateFor: (s: string) => string, exchange: (r: Route) => Promise<void> | void) {
  await page.route('https://openrouter.ai/auth?**', (route) => {
    const u = new URL(route.request().url());
    const back = `${u.searchParams.get('callback_url')}?code=one-time-code&state=${stateFor(u.searchParams.get('state')!)}`;
    return route.fulfill({ status: 302, headers: { Location: back } });
  });
  await api(page, 'https://openrouter.ai/api/v1/auth/keys', exchange);
  await mockApi(page, (r) => r.abort());
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  await page.getByRole('button', { name: 'OpenRouter로 로그인' }).click();
}

test('OAuth callback exchanges the code, stores the key, cleans the URL and reopens the panel', async ({ page }) => {
  let body: any;
  await loginRoundTrip(page, (s) => s, (r) => {
    body = r.request().postDataJSON();
    return ok(r, { json: { key: 'sk-or-new-key' } });
  });
  await expect(page).toHaveURL(new RegExp(`${CHAPTER}$`));
  await expect(page.locator('#ai-panel')).toBeVisible();
  await expect(page.getByLabel('질문')).toBeVisible();
  expect(body).toMatchObject({ code: 'one-time-code', code_challenge_method: 'S256' });
  expect(body.code_verifier).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY_STORE)).toBe('sk-or-new-key');
  expect(await page.evaluate(() => sessionStorage.getItem('study_web_ai_oauth'))).toBeNull();
  await expect(page.locator('#ai-credit')).toHaveText('남은 한도 $4.25');
});

test('a denied login (error, no code) shows a notice, clears the URL and the verifier', async ({ page, calls }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('seeded')) return;
    sessionStorage.setItem('seeded', '1');
    sessionStorage.setItem('study_web_ai_oauth', JSON.stringify({ verifier: 'v'.repeat(43), state: 'st', returnTo: '/', at: Date.now() }));
  });
  await page.goto('/?error=access_denied&state=st');
  await expect(page.locator('#ai-panel')).toBeVisible();
  await expect(page.locator('#ai-login-error')).toContainText('취소');
  expect(page.url()).not.toMatch(/error|state/);
  expect(await page.evaluate(() => sessionStorage.getItem('study_web_ai_oauth'))).toBeNull();
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY_STORE)).toBeNull();
  expect(calls).toEqual([]);
});

test('stray code/state without a pending login are cleaned from the URL and never exchanged', async ({ page, calls }) => {
  await page.goto('/?code=leftover&state=leftover');
  await expect.poll(() => page.url()).not.toMatch(/code|state/);
  await expect(page.locator('#ai-panel')).toBeHidden();
  expect(calls).toEqual([]);
});

test('a failed model list shows a network error', async ({ page }) => {
  await withKey(page);
  await api(page, 'https://openrouter.ai/api/v1/models', (r) => r.abort('failed'));
  await api(page, 'https://openrouter.ai/api/v1/key', (r) => ok(r, { json: { data: { usage: 0 } } }));
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  await expect(page.locator('#ai-error')).toContainText('네트워크');
});

test('OAuth callback with a wrong state is rejected and no key is stored', async ({ page, calls }) => {
  await loginRoundTrip(page, () => 'forged', () => {
    throw new Error('must not exchange');
  });
  await expect(page.locator('#ai-login-error')).toContainText('state');
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY_STORE)).toBeNull();
  expect(page.url()).not.toContain('code=');
  expect(calls.filter((c) => c.includes('auth/keys'))).toEqual([]);
});

test('question sends page text, streams a markdown + math answer, then logout deletes the key', async ({ page }) => {
  let sent: any;
  let auth = '';
  await withKey(page);
  await mockApi(page, (r) => {
    sent = r.request().postDataJSON();
    auth = r.request().headers().authorization;
    return ok(r, { status: 200, contentType: 'text/event-stream', body: sse('**학습률**은 ', '$\\eta$ 이다.\n\n- 하나\n- <b>둘</b>') });
  });
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  await expect(page.locator('#ai-model')).toHaveValue('~anthropic/claude-haiku-latest');
  await page.locator('main h2').first().scrollIntoViewIfNeeded();
  await page.getByLabel('질문').fill('학습률이 뭐야?');
  await page.keyboard.press('Enter');
  const answer = page.locator('.ai-msg--assistant .ai-body');
  await expect(answer.locator('strong')).toHaveText('학습률');
  await expect(answer.locator('.katex')).toHaveCount(1);
  await expect(answer.locator('li').nth(1)).toHaveText('<b>둘</b>'); // escaped, not HTML
  await expect(answer.locator('b')).toHaveCount(0);
  expect(auth).toBe('Bearer sk-or-test-key');
  expect(sent.stream).toBe(true);
  expect(sent.model).toBe('~anthropic/claude-haiku-latest');
  expect(sent.messages[0].role).toBe('system');
  const user = sent.messages.at(-1).content as string;
  expect(user).toContain('<page_content>');
  expect(user).toContain('1장');
  expect(user).toContain('질문: 학습률이 뭐야?');
  expect(user).not.toContain('이 페이지 목차');

  await page.getByRole('button', { name: '로그아웃·키 삭제' }).click();
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY_STORE)).toBeNull();
  await expect(page.getByRole('button', { name: 'OpenRouter로 로그인' })).toBeVisible();
});

test('selected text is attached, page text can be switched off', async ({ page }) => {
  const bodies: any[] = [];
  await withKey(page);
  await mockApi(page, (r) => {
    bodies.push(r.request().postDataJSON());
    return ok(r, { status: 200, contentType: 'text/event-stream', body: sse('ok') });
  });
  await page.goto(CHAPTER);
  await page.evaluate(() => {
    const p = document.querySelector('article p')!;
    const r = document.createRange();
    r.selectNodeContents(p);
    getSelection()!.removeAllRanges();
    getSelection()!.addRange(r);
  });
  await page.locator('#ai-open').click();
  await expect(page.locator('#ai-selection')).toBeVisible();
  await page.getByLabel('질문').fill('이 문장을 설명해 줘');
  await page.keyboard.press('Enter');
  await expect(page.locator('.ai-msg--assistant .ai-body')).toHaveText('ok');
  expect(bodies[0].messages.at(-1).content).toContain('<selected_text>');
  await page.getByLabel('이 페이지 글 함께 보내기').uncheck();
  await page.getByLabel('질문').fill('둘째');
  await page.keyboard.press('Enter');
  await expect.poll(() => bodies.length).toBe(2);
  expect(bodies[1].messages.at(-1).content).toBe('둘째');
});

test('stop keeps the partial answer', async ({ page }) => {
  await withKey(page);
  await mockApi(page, () => new Promise(() => {})); // never answers
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  await page.getByLabel('질문').fill('안녕');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: '중지' }).click();
  await expect(page.locator('.ai-msg--assistant .ai-body')).toHaveText('(중지됨)');
  await expect(page.getByRole('button', { name: '보내기' })).toBeVisible();
});

for (const [status, text, loggedOut] of [
  [402, '크레딧이 부족', false],
  [429, '요청이 너무 많다', false],
  [401, '다시 로그인', true],
] as const) {
  test(`HTTP ${status} shows a clear message`, async ({ page }) => {
    await withKey(page);
    await mockApi(page, (r) => ok(r, { status, headers: { 'Retry-After': '9' }, json: { error: { message: 'x' } } }));
    await page.goto(CHAPTER);
    await page.locator('#ai-open').click();
    await page.getByLabel('질문').fill('안녕');
    await page.keyboard.press('Enter');
    const where = loggedOut ? page.locator('#ai-login-error') : page.locator('#ai-error');
    await expect(where).toContainText(text);
    if (loggedOut) expect(await page.evaluate((k) => localStorage.getItem(k), KEY_STORE)).toBeNull();
  });
}

test('network failure shows a retry message', async ({ page }) => {
  await withKey(page);
  await mockApi(page, (r) => r.abort('failed'));
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  await page.getByLabel('질문').fill('안녕');
  await page.keyboard.press('Enter');
  await expect(page.locator('#ai-error')).toContainText('네트워크');
});

test('panel passes axe in login and chat views', async ({ page }) => {
  await page.goto(CHAPTER);
  await page.locator('#ai-open').click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.evaluate(([k]) => localStorage.setItem(k, 'sk-or-test-key'), [KEY_STORE]);
  await mockApi(page, (r) => r.abort());
  await page.reload();
  await page.locator('#ai-open').click();
  await expect(page.locator('#ai-model')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
