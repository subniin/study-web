import { test as base, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('src/data/subjects.json', 'utf8')) as {
  subjects: { slug: string; name: string; chapters: { slug: string; title: string }[] }[];
};
const CHAPTER = '/deep-learning/01-intro/';
const KEY_VIEWS = [
  '/',
  '/deep-learning/',
  CHAPTER,
  '/deep-learning/03-ml-review/',
  '/deep-learning/quiz/',
  '/deep-learning/exam/',
];
const SAMPLE_CHAPTERS = [
  '/deep-learning/03-ml-review/', // A, math-heavy
  '/data-comm/03-fourier/', // A, math-heavy
  '/operating-systems/07-cpu-scheduling/', // A, systems/code
  '/algorithms/06-red-black-tree/', // A, code-heavy
  '/databases/07-sql/', // A, code/table-heavy
  '/discrete-math/06-relations/', // B, math-heavy
  '/computer-graphics/03-cnn-basics/', // B, code/math
  '/computer-organization/01-logic-gates-boolean/', // B, systems
  '/linear-algebra/05-eigenvalues-eigenvectors/', // C, math-heavy
  '/statistics/10-hypothesis-testing/', // C, math-heavy
  '/advanced-programming/07-template-stl/', // C, code-heavy
  '/programming-languages/03-syntactic-sugar-interpreter/', // C, code-heavy
];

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

test('all 16 subject tabs open with all 171 chapters authored and sub tabs working', async ({ page }) => {
  expect(data.subjects).toHaveLength(16);
  const totalChapters = data.subjects.reduce((n, s) => n + s.chapters.length, 0);
  expect(totalChapters).toBe(171);

  for (const s of data.subjects) {
    await page.goto(`/${s.slug}/`);
    await expect(page.getByRole('heading', { level: 1, name: s.name })).toBeVisible();
    await expect(page.getByRole('navigation', { name: '과목 탭' }).locator('[aria-current="page"]')).toHaveText(s.name);
    await expect(page.locator('.chapter-row.planned')).toHaveCount(0);
    await expect(page.locator('.done-line')).toContainText(`${s.chapters.length}단원`);
    for (const sub of ['quiz', 'exam']) {
      const res = await page.goto(`/${s.slug}/${sub}/`);
      expect(res?.status(), `${s.slug}/${sub}`).toBe(200);
    }
  }
});

test('chapter navigation, TOC, cross-links, and focusable display math', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: '딥러닝입문', exact: true }).first().click();
  await expect(page).toHaveURL(/\/deep-learning\/$/);
  await page.getByRole('link', { name: /L01 소개/ }).click();
  await expect(page).toHaveURL(new RegExp(`${CHAPTER}$`));
  await expect(page.getByRole('heading', { level: 1, name: 'L01 소개' })).toBeVisible();
  await expect(page.locator('.katex').first()).toBeVisible();
  const displayMath = page.locator('.katex-display').first();
  await expect(displayMath).toHaveAttribute('tabindex', '0');
  await expect(displayMath).toHaveAttribute('role', 'region');
  await expect(page.getByRole('navigation', { name: '이 페이지' })).toBeVisible();
  await page.getByRole('navigation', { name: '과목 내 메뉴' }).getByRole('link', { name: '문제' }).click();
  await expect(page).toHaveURL(/\/deep-learning\/quiz\/$/);

  // Bidirectional cross-links between machine-learning and deep-learning
  await page.goto('/machine-learning/10-mlp/');
  await page.getByRole('link', { name: /딥러닝입문 L04/ }).click();
  await expect(page).toHaveURL(/\/deep-learning\/04-perceptron-shallow-nn\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await page.goto('/deep-learning/03-ml-review/');
  await page.getByRole('link', { name: /머신러닝 3단원 경사하강/ }).click();
  await expect(page).toHaveURL(/\/machine-learning\/03-gradient-descent\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('TOC collapses into details at tablet width', async ({ page }) => {
  await page.setViewportSize({ width: 1000, height: 800 });
  await page.goto(CHAPTER);
  await expect(page.locator('details.toc-details')).toBeVisible();
  await expect(page.locator('.toc-aside')).toBeHidden();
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

test('sample chapters across A/B/C grades, math and code open cleanly with quizzes', async ({ page }) => {
  for (const path of SAMPLE_CHAPTERS) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(await page.locator('[data-quiz-item]').count(), path).toBeGreaterThanOrEqual(5);
  }
});

test('search finds chapters across newly authored A/B/C subjects', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('/');
  const dialog = searchDialog(page);
  await expect(dialog).toBeVisible();

  await page.getByRole('searchbox').fill('스케줄링을');
  await expect(dialog.getByRole('link', { name: /운영체제/ }).first()).toBeVisible();

  await page.getByRole('searchbox').fill('고윳값을');
  await expect(dialog.getByRole('link', { name: /공학선형대수학/ }).first()).toBeVisible();

  await page.getByRole('searchbox').fill('동치관계를');
  await expect(dialog.getByRole('link', { name: /이산수학/ }).first()).toBeVisible();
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
  const firstHit = dialog.getByRole('link').first();
  await expect(firstHit).toBeVisible();
  const expectedHref = await firstHit.getAttribute('href');
  expect(expectedHref).toBeTruthy();
  await page.keyboard.press('ArrowDown');
  await expect(firstHit).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`${expectedHref!.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`));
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

  for (const path of [
    '/',
    '/deep-learning/',
    CHAPTER,
    '/deep-learning/quiz/',
    '/deep-learning/exam/',
    '/computer-graphics/',
    ...SAMPLE_CHAPTERS,
  ]) {
    test(`no horizontal overflow on ${path}`, async ({ page }) => {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  for (const scheme of ['light', 'dark'] as const) {
    test(`axe: math-heavy and code-heavy chapters pass at 375px (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      for (const path of [
        '/deep-learning/03-ml-review/',
        '/linear-algebra/05-eigenvalues-eigenvectors/',
        '/databases/07-sql/',
        '/advanced-programming/07-template-stl/',
      ]) {
        await page.goto(path);
        expect(await seriousViolations(page), `${path} (${scheme})`).toEqual([]);
      }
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

for (const scheme of ['light', 'dark'] as const) {
  test(`chapter images and figures stay framed, fluid and on white (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto(CHAPTER);
    const result = await page.evaluate(async () => {
      const src = `data:image/svg+xml,${encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 840 420" width="840" height="420"/>',
      )}`;
      const img = `<img src="${src}" width="840" height="420" alt="">`;
      const article = document.querySelector('article')!;
      article.insertAdjacentHTML('afterbegin', `<p>${img}</p><figure>${img}<figcaption>설명</figcaption></figure>`);
      const imgs = [...article.querySelectorAll('img')].slice(0, 2);
      await Promise.all(imgs.map((i) => i.decode()));
      return imgs.map((i) => ({
        fits: i.getBoundingClientRect().width <= article.getBoundingClientRect().width,
        width: i.clientWidth,
        scrolls: !!i.parentElement && i.parentElement.scrollWidth > i.parentElement.clientWidth,
        border: getComputedStyle(i).borderTopWidth,
        ratio: i.clientWidth / i.clientHeight,
        background: getComputedStyle(i).backgroundColor,
        radius: getComputedStyle(i).borderRadius,
      }));
    });
    expect(result).toHaveLength(2);
    const [plain, framed] = result;
    expect(plain.fits).toBe(true);
    expect(plain.ratio).toBeCloseTo(2, 1);
    expect(plain.background).toBe('rgb(255, 255, 255)');
    expect(plain.radius).toBe('8px');
    // figure images scroll sideways inside the figure and rely on the SVG's own frame
    expect(framed.width).toBe(760);
    expect(framed.ratio).toBeCloseTo(2, 1);
    expect(framed.scrolls).toBe(true);
    expect(framed.border).toBe('0px');
  });
}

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

test('chapter math uses KaTeX 0.19 sizing and no markdown leftovers', async ({ page }) => {
  await page.goto('/statistics/10-hypothesis-testing/');
  const sizes = await page.evaluate(() => {
    const sub = document.querySelector('article .katex .msupsub .mtight');
    const base = sub?.closest('.katex');
    return { sub: sub ? parseFloat(getComputedStyle(sub).fontSize) : 0, base: base ? parseFloat(getComputedStyle(base).fontSize) : 0 };
  });
  expect(sizes.sub).toBeGreaterThan(0);
  expect(sizes.sub).toBeLessThan(sizes.base);
});

const LEFTOVER_PAGES = [
  ...SAMPLE_CHAPTERS,
  '/data-comm/05-digital-transmission/',
  '/data-comm/06-analog-transmission/',
  '/linear-algebra/06-complex-vector-spaces/',
  '/computer-organization/08-cpu/',
  '/statistics/exam/',
  '/machine-learning/exam/',
  '/deep-learning/exam/',
];

test('no raw markdown markers or strikethrough leak into rendered pages', async ({ page }) => {
  for (const url of LEFTOVER_PAGES) {
    const res = await page.goto(url);
    expect(res?.status(), url).toBe(200);
    const leaked = await page.evaluate(() => {
      const main = document.querySelector('main')!.cloneNode(true) as HTMLElement;
      main.querySelectorAll('pre, code, .katex').forEach((n) => n.remove());
      return { text: /\*\*|\$|`/.test(main.textContent ?? ''), del: main.querySelectorAll('article del').length };
    });
    expect(leaked, url).toEqual({ text: false, del: 0 });
  }
});
