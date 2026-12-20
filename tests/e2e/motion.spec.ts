import { test as base, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const CHAPTER = '/deep-learning/04-perceptron-shallow-nn/';
const test = base.extend<{ errors: string[] }>({
  errors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(e.message));
      await use(errors);
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

const stageTimes = (page: Page) =>
  page.evaluate(() =>
    document.querySelector('.stage-wrap')!.getAnimations({ subtree: true })
      .filter((a) => a.effect!.getTiming().duration === 15600)
      .map((a) => [a.playState, Number(a.currentTime)] as const),
  );
const seek = (page: Page, t: number) =>
  page.evaluate((ms) => document.querySelector('.stage-wrap')!.getAnimations({ subtree: true }).forEach((a) => a.effect!.getTiming().duration === 15600 && (a.currentTime = ms)), t);

async function serious(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes[0]?.html}`);
}

test('stage plays in view, stays in sync, pauses on request and offscreen', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('[data-stage]');
  await expect(stage).toHaveAttribute('data-playing', 'true');
  const times = await stageTimes(page);
  expect(times.length).toBeGreaterThan(20);
  expect(Math.max(...times.map((t) => t[1])) - Math.min(...times.map((t) => t[1]))).toBeLessThan(1);
  await page.getByRole('button', { name: '미리보기 일시정지' }).click();
  await expect(stage).toHaveAttribute('data-playing', 'false');
  await page.getByRole('button', { name: '퀴즈', exact: true }).click();
  expect((await stageTimes(page))[0]).toEqual(['paused', 10200]);
  await page.getByRole('button', { name: '미리보기 재생' }).click();
  await expect(stage).toHaveAttribute('data-playing', 'true');
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(stage).toHaveAttribute('data-playing', 'false');
});

test('stage is hidden from assistive technology and adds no targets', async ({ page }) => {
  await page.goto('/');
  const stage = page.locator('[data-stage]');
  await expect(stage).toHaveAttribute('aria-hidden', 'true');
  await expect(stage).toHaveAttribute('inert', '');
  await expect(stage.locator('a, button, input, progress, h1, h2, h3, [data-subject], [id]:not(svg [id])')).toHaveCount(0);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe holds at every beat of the stage (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('/');
    await page.getByRole('button', { name: '미리보기 일시정지' }).click();
    // axe skips aria-hidden content, so measure the exposed copy.
    await page.locator('[data-stage]').evaluate((el) => { el.removeAttribute('aria-hidden'); el.removeAttribute('inert'); });
    for (const t of [400, 1700, 3400, 5000, 8700, 10200, 12150, 13200]) {
      await seek(page, t);
      expect(await serious(page), `t=${t}`).toEqual([]);
    }
  });
}

test('reduced motion: poster, nothing running, beats still step through', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: '미리보기 재생' })).toBeVisible();
  expect((await stageTimes(page)).every(([s, t]) => s === 'paused' && t === 10200)).toBe(true);
  await page.getByRole('button', { name: '개념', exact: true }).click();
  expect((await stageTimes(page))[0]).toEqual(['paused', 3400]);
  await page.goto(CHAPTER);
  await page.locator('article figure').first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await expect(page.locator('.figure-draw')).toHaveCount(0);
  expect(await page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length)).toBe(0);
});

test('without script the stage shows the poster and keeps its size', async ({ browser, baseURL }) => {
  const still = await browser.newPage({ javaScriptEnabled: false, baseURL, viewport: { width: 1440, height: 900 } });
  await still.goto('/');
  await expect(still.locator('[data-k="fb"]')).toBeVisible();
  expect((await still.locator('[data-stage]').boundingBox())!.height).toBe(480);
  await still.close();
});

for (const width of [1440, 1200, 900, 375]) {
  test(`no overflow and no layout shift at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 375 ? 800 : 900 });
    for (const path of ['/', CHAPTER]) {
      await page.addInitScript(() => {
        (window as any).cls = 0;
        new PerformanceObserver((l) => l.getEntries().forEach((e: any) => { if (!e.hadRecentInput) (window as any).cls += e.value; })).observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(path);
      await page.mouse.move(width / 2, 400);
      for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 500); await page.waitForTimeout(60); }
      const r = await page.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, cls: (window as any).cls }));
      expect(r.over, path).toBeLessThanOrEqual(0);
      expect(r.cls, path).toBeLessThan(0.01);
    }
  });
}

// The rollout replaced every chapter image with inline figures, so no built page has a `figure > img` left.
// Re-enable these two when a chapter embeds an image figure again.
test.skip('figure draws once, then leaves only the original image', async ({ page }) => {
  await page.goto(CHAPTER);
  const fig = page.locator('article figure').first();
  await expect(page.locator('.figure-draw')).toHaveCount(0);
  // Wheel in steps: a figure that is first seen already on screen is left alone on purpose.
  await page.mouse.move(640, 400);
  await expect(async () => {
    await page.mouse.wheel(0, 150);
    expect(await page.locator('.figure-draw').count()).toBe(1);
  }).toPass({ intervals: [80] });
  await expect(page.locator('.figure-draw')).toHaveCount(0, { timeout: 4000 });
  await expect(fig.locator(':scope > img')).toHaveCount(1);
});

test.skip('figure zoom opens, is accessible, closes with Escape and returns focus', async ({ page }) => {
  await page.goto(CHAPTER);
  const btn = page.getByRole('button', { name: '도해 크게 보기' });
  await btn.click();
  const dialog = page.getByRole('dialog', { name: '도해 크게 보기' });
  await expect(dialog).toBeVisible();
  expect(await serious(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(btn).toBeFocused();
});

test('reading bar and TOC marker follow the reader', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(CHAPTER);
  const toc = page.getByRole('navigation', { name: '이 페이지' });
  const bar = () => page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.site-header')!, '::after').transform).a);
  expect(await bar()).toBeLessThan(0.01);
  await toc.getByRole('link', { name: '퀴즈' }).click();
  await expect(toc.locator('[aria-current="location"]')).toHaveText('퀴즈');
  expect(await bar()).toBeGreaterThan(0.2);
  await page.evaluate(() => scrollTo(0, 0));
  await expect(toc.locator('[aria-current="location"]')).not.toHaveText('퀴즈');
  // A jump past several headings must still update the marker.
  await page.evaluate(() => scrollTo(0, document.body.scrollHeight));
  await expect(toc.locator('[aria-current="location"]')).toHaveText('퀴즈');
});

test('quiz tally fills and the graded panel passes axe on its first frames', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CHAPTER);
  const item = page.locator('[data-quiz-item][data-id="dl-04-02"]');
  await item.getByRole('radio').nth(1).check();
  await item.getByRole('button', { name: '채점' }).click();
  await expect(page.locator('[data-score]')).toHaveText(/^1 \/ \d+ 풀이, 정답 1$/);
  expect(await serious(page)).toEqual([]);
  await item.getByRole('button', { name: '다시 풀기' }).click();
  await expect(page.locator('[data-score]')).toHaveText(/^0 \/ \d+ 풀이, 정답 0$/);
});

test('section tab glides between pages', async ({ page }) => {
  await page.addInitScript(() => {
    addEventListener('pagereveal', (e: any) => e.viewTransition?.ready.then(() => {
      (window as any).groups = document.getAnimations().map((a) => (a.effect as KeyframeEffect).pseudoElement);
    }));
  });
  await page.goto('/deep-learning/');
  await page.getByRole('navigation', { name: '과목 내 메뉴' }).getByRole('link', { name: '문제' }).click();
  await expect(page).toHaveURL(/quiz\/$/);
  await expect.poll(() => page.evaluate(() => (window as any).groups)).toContain('::view-transition-group(section-tab)');
});

test('subject drawer sits on the bottom edge at 375px', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(CHAPTER);
  await page.getByRole('button', { name: '과목', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '과목 선택' });
  await expect.poll(async () => { const b = await dialog.boundingBox(); return b && Math.round(b.y + b.height); }).toBe(800);
  expect(await serious(page)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
});
