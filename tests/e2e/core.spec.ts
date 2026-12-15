import { test as base, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('src/data/subjects.json', 'utf8')) as {
  subjects: { slug: string; name: string }[];
};
const CHAPTER = '/deep-learning/01-intro/';
const KEY_VIEWS = ['/', '/deep-learning/', CHAPTER, '/deep-learning/quiz/', '/deep-learning/exam/'];

// Every test fails on console errors or uncaught page errors.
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

const quizItem = (page: Page, id: string) => page.locator(`[data-quiz-item][data-id="${id}"]`);
const searchDialog = (page: Page) => page.getByRole('dialog', { name: '검색' });

async function seriousViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes[0]?.html}`);
}

test('all 20 subject tabs open with their sub tabs', async ({ page }) => {
  expect(data.subjects).toHaveLength(20);
  for (const s of data.subjects) {
    await page.goto(`/${s.slug}/`);
    await expect(page.getByRole('heading', { level: 1, name: s.name })).toBeVisible();
    await expect(page.getByRole('navigation', { name: '과목 탭' }).locator('[aria-current="page"]')).toHaveText(s.name);
    for (const sub of ['quiz', 'exam']) {
      const res = await page.goto(`/${s.slug}/${sub}/`);
      expect(res?.status(), `${s.slug}/${sub}`).toBe(200);
    }
  }
});

test('chapter navigation, TOC and planned chapters', async ({ page }) => {
  await page.goto('/data-comm/');
  await expect(page.getByText('준비 중').first()).toBeVisible();
  await page.goto('/');
  await page.getByRole('link', { name: '딥러닝입문', exact: true }).first().click();
  await expect(page).toHaveURL(/\/deep-learning\/$/);
  await page.getByRole('link', { name: /L01 소개/ }).click();
  await expect(page).toHaveURL(new RegExp(`${CHAPTER}$`));
  await expect(page.getByRole('heading', { level: 1, name: 'L01 소개' })).toBeVisible();
  await expect(page.locator('.katex').first()).toBeVisible();
  await expect(page.getByRole('navigation', { name: '이 페이지' })).toBeVisible();
  await page.getByRole('navigation', { name: '과목 내 메뉴' }).getByRole('link', { name: '문제' }).click();
  await expect(page).toHaveURL(/\/deep-learning\/quiz\/$/);
});

test('TOC collapses into details at tablet width', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto(CHAPTER);
  await expect(page.locator('details.toc-details')).toBeVisible();
  await expect(page.locator('aside.toc-aside')).toBeHidden();
});

test('progress persists across reload and shows on home', async ({ page }) => {
  await page.goto(CHAPTER);
  const btn = page.getByRole('button', { name: /학습 완료/ });
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await btn.click();
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await page.reload();
  await expect(page.getByRole('button', { name: /학습 완료/ })).toHaveAttribute('aria-pressed', 'true');

  await page.goto('/');
  await expect(page.locator('[data-subject="deep-learning"] .count')).toHaveText('1 / 18단원');
  await expect(page.locator('#continue-anchor')).toHaveText(/딥러닝입문: L01 소개/);

  await page.goto('/deep-learning/');
  await expect(page.locator('.done-mark:not([hidden])')).toHaveCount(1);
});

test('visiting and scrolling does not mark complete', async ({ page }) => {
  await page.goto(CHAPTER);
  await page.mouse.wheel(0, 5000);
  await page.goto('/');
  await expect(page.locator('[data-subject="deep-learning"] .count')).toHaveText('0 / 18단원');
});

test('quiz grading for choice, ox and short, wrong-only mode', async ({ page }) => {
  await page.goto(CHAPTER);

  const choice = quizItem(page, 'dl-01-01');
  await choice.getByRole('button', { name: '채점' }).click();
  await expect(choice.locator('.res-text')).toContainText('답을 고른');
  await choice.getByRole('radio').nth(1).check();
  await choice.getByRole('button', { name: '채점' }).click();
  await expect(choice.locator('.res-text')).toHaveText('정답이다.');
  await expect(choice.locator('.ico-ok')).toBeVisible();
  await expect(choice.locator('.quiz-explain')).toBeVisible();

  const ox = quizItem(page, 'dl-01-02');
  await ox.getByRole('radio', { name: 'O (참)' }).check();
  await ox.getByRole('button', { name: '채점' }).click();
  await expect(ox.locator('.res-text')).toHaveText('오답이다.');
  await expect(ox.locator('.ico-bad')).toBeVisible();

  const short = quizItem(page, 'dl-01-05');
  await short.getByRole('button', { name: '모범 답안 보기' }).click();
  await short.getByRole('button', { name: '틀렸다' }).click();
  await expect(short.locator('.res-text')).toHaveText('오답이다.');

  await page.goto('/deep-learning/quiz/');
  await page.getByRole('button', { name: '틀린 문제만 보기' }).click();
  await expect(page.locator('[data-quiz-item]:visible')).toHaveCount(2);
  await expect(page.locator('#quiz-status')).toContainText('2개');

  await page.getByRole('button', { name: '무작위 10문항' }).click();
  await expect(page.locator('[data-quiz-item]:visible')).toHaveCount(10);

  // Answering a wrong item correctly removes it from the wrong list.
  await page.getByRole('button', { name: '틀린 문제만 보기' }).click();
  const ox2 = quizItem(page, 'dl-01-02');
  await ox2.getByRole('radio', { name: 'X (거짓)' }).check();
  await ox2.getByRole('button', { name: '채점' }).click();
  await expect(ox2.locator('.res-text')).toHaveText('정답이다.');
  await page.getByRole('button', { name: '틀린 문제만 보기' }).click();
  await expect(page.locator('[data-quiz-item]:visible')).toHaveCount(1);
});

test('empty states for a subject without chapters', async ({ page }) => {
  await page.goto('/data-comm/quiz/');
  await expect(page.getByText('아직 등록된 문제가 없다')).toBeVisible();
  await page.goto('/data-comm/exam/');
  await expect(page.getByText('아직 작성된 단원이 없다')).toBeVisible();
});

test('exam tab derives summary and formulas from chapters', async ({ page }) => {
  await page.goto('/deep-learning/exam/');
  await expect(page.getByRole('heading', { name: '학습 점검표' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '핵심 요약' }).first()).toBeVisible();
  await expect(page.locator('.formula .katex').first()).toBeVisible();
});

test('search loads lazily, finds Korean with particles and navigates by keyboard', async ({ page }) => {
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));
  await page.goto('/');
  expect(requested.some((u) => u.includes('search-index.json'))).toBe(false);

  await page.keyboard.press('/');
  const dialog = searchDialog(page);
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('searchbox')).toBeFocused();
  await expect(page.locator('#search-status')).toHaveText('검색어를 입력한다.');
  await page.getByRole('searchbox').fill('표현 학습을');
  await expect(dialog.getByRole('link', { name: /L01 소개/ })).toBeVisible();
  expect(requested.filter((u) => u.includes('search-index.json'))).toHaveLength(1);

  await page.getByRole('searchbox').fill('zzzqqqxx');
  await expect(page.locator('#search-status')).toContainText('결과가 없다');

  await page.getByRole('searchbox').fill('표현 학습을');
  await expect(dialog.getByRole('link').first()).toBeVisible();
  await page.keyboard.press('ArrowDown');
  await expect(dialog.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/deep-learning\//);
});

test('search shows an error state when the index cannot load, then retries', async ({ page, errors }) => {
  await page.route('**/search-index.json', (r) => r.abort());
  await page.goto('/');
  await page.getByRole('button', { name: '검색' }).click();
  await expect(page.locator('#search-status')).toContainText('불러오지 못했다');
  errors.length = 0; // the aborted request itself logs a resource error, which is the point of this test
  await page.unroute('**/search-index.json');
  await page.getByRole('button', { name: '다시 시도' }).click();
  await page.getByRole('searchbox').fill('손실');
  await expect(searchDialog(page).getByRole('link').first()).toBeVisible();
});

test('keyboard: skip link, toggle completion, escape closes search, slash ignored in fields', async ({ page }) => {
  await page.goto(CHAPTER);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '본문으로 바로가기' })).toBeFocused();
  await page.getByRole('button', { name: /학습 완료/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: /학습 완료/ })).toHaveAttribute('aria-pressed', 'true');
  await page.keyboard.press('/');
  await expect(searchDialog(page)).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(searchDialog(page)).toBeHidden();

  await quizItem(page, 'dl-01-05').locator('textarea').focus();
  await page.keyboard.type('a/b');
  await expect(searchDialog(page)).toBeHidden();
});

test.describe('mobile 375px', () => {
  test.use({ viewport: { width: 375, height: 800 } });

  for (const path of ['/', '/deep-learning/', CHAPTER, '/deep-learning/quiz/', '/deep-learning/exam/', '/computer-graphics/']) {
    test(`no horizontal overflow on ${path}`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test('subject dialog opens and navigates', async ({ page }) => {
    await page.goto(CHAPTER);
    await expect(page.getByRole('navigation', { name: '과목 탭' })).toBeHidden();
    await page.getByRole('button', { name: '과목' }).click();
    const dialog = page.getByRole('dialog', { name: '과목 선택' });
    await expect(dialog).toBeVisible();
    await dialog.getByRole('link', { name: '운영체제' }).click();
    await expect(page).toHaveURL(/\/operating-systems\/$/);
  });
});

test('theme toggle switches and persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: '다크 모드' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByRole('button', { name: '라이트 모드' })).toBeVisible();
});

test('corrupt storage is recovered with a notice, invalid import is rejected', async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('study_web_progress', '{broken');
      sessionStorage.setItem('seeded', '1');
    }
  });
  await page.goto('/');
  await expect(page.locator('#storage-notice')).toContainText('손상');

  await page.goto(CHAPTER);
  await page.getByRole('button', { name: /학습 완료/ }).click();
  await page.goto('/');
  await expect(page.locator('[data-subject="deep-learning"] .count')).toHaveText('1 / 18단원');

  await page.locator('#import-file').setInputFiles({
    name: 'bad.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":99}'),
  });
  await expect(page.locator('#backup-status')).toContainText('가져오기에 실패했다');
  await expect(page.locator('[data-subject="deep-learning"] .count')).toHaveText('1 / 18단원');

  await page.locator('#import-file').setInputFiles({
    name: 'ok.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{"version":1,"completed":{},"last":null,"wrong":[]}'),
  });
  await expect(page.locator('#backup-status')).toHaveText('진도를 가져왔다.');
  await expect(page.locator('[data-subject="deep-learning"] .count')).toHaveText('0 / 18단원');
});

test('export downloads a JSON file', async ({ page }) => {
  await page.goto('/');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: '진도 내보내기' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('study-progress.json');
});

test('no em or en dashes in visible text on key pages', async ({ page }) => {
  for (const path of KEY_VIEWS) {
    await page.goto(path);
    expect(await page.locator('body').innerText(), path).not.toMatch(/[–—]/);
  }
});

for (const scheme of ['light', 'dark'] as const) {
  test(`axe: key views have no serious violations (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    for (const path of KEY_VIEWS) {
      await page.goto(path);
      expect(await seriousViolations(page), path).toEqual([]);
    }
  });
}

test('axe: graded quiz and open search dialog (dark)', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto(CHAPTER);
  const item = quizItem(page, 'dl-01-01');
  await item.getByRole('radio').nth(0).check();
  await item.getByRole('button', { name: '채점' }).click();
  expect(await seriousViolations(page)).toEqual([]);
  await page.keyboard.press('/');
  await page.getByRole('searchbox').fill('손실');
  await expect(searchDialog(page).getByRole('link').first()).toBeVisible();
  expect(await seriousViolations(page)).toEqual([]);
});
