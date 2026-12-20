import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PILOTS = [
  '/databases/09-normalization/',
  '/computer-networks/10-tcp-congestion-control/',
  '/computer-graphics/03-cnn-basics/',
];

for (const path of PILOTS) {
  test(`pilot ${path}: no serious a11y violations, no horizontal overflow at 375/800/1440`, async ({ page }) => {
    for (const width of [375, 800, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0);
    }
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  });
}

test('heading and numbering agree on list, page and pager', async ({ page }) => {
  await page.goto('/computer-networks/');
  await expect(page.locator('.chapter-row').nth(9)).toContainText('10장 TCP 혼잡 제어');
  await page.getByRole('link', { name: /10장 TCP 혼잡 제어/ }).click();
  await expect(page.getByRole('heading', { level: 1, name: '10장 TCP 혼잡 제어' })).toBeVisible();
  await expect(page.getByRole('link', { name: /이전: 9장/ })).toBeVisible();
  await expect(page.getByRole('link', { name: /다음: 11장/ })).toBeVisible();
});

test('steps visual: one step at a time, buttons and arrow keys', async ({ page }) => {
  await page.goto('/databases/09-normalization/');
  const fig = page.locator('figure[data-viz="steps"]');
  await expect(fig.locator('.viz-steps > li:visible')).toHaveCount(1);
  await fig.getByRole('button', { name: '다음 단계' }).click();
  await expect(fig.getByRole('heading', { name: /2NF/ })).toBeVisible();
  await fig.getByRole('button', { name: '3 단계 보기' }).click();
  await page.keyboard.press('ArrowLeft');
  await expect(fig.getByRole('heading', { name: /2NF/ })).toBeVisible();
  await expect(fig.getByRole('status')).toHaveText('2 / 3 단계');
});

test('volume visual: slider sets output depth, keys rotate, reduced motion keeps working', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/computer-graphics/03-cnn-basics/');
  const fig = page.locator('figure[data-viz="volume"]');
  await expect(fig.locator('.vol-out .pl')).toHaveCount(10);
  await fig.getByRole('slider').fill('4');
  await expect(fig.locator('.vol-out .pl')).toHaveCount(4);
  await expect(fig.locator('.vol-labels')).toContainText('28×28×4');
  const scene = fig.locator('.vol-scene');
  await scene.focus();
  await page.keyboard.press('ArrowRight');
  await expect(scene).toHaveCSS('--ry', '-28deg');
  await fig.getByRole('button', { name: '각도 초기화' }).click();
  await expect(scene).toHaveCSS('--ry', '-34deg');
});

test('graph visual has a text alternative and a data table', async ({ page }) => {
  await page.goto('/computer-networks/10-tcp-congestion-control/');
  const svg = page.locator('figure[data-viz="graph"] svg');
  await expect(svg).toHaveAttribute('role', 'img');
  await expect(svg).toHaveAccessibleName('라운드별 cwnd 그래프');
  await expect(page.locator('figure[data-viz="graph"] details table')).toBeAttached();
});

// One page per figure type added in the rollout: a11y and no horizontal overflow on phones and desktop.
const ROLLOUT = [
  '/data-comm/05-digital-transmission/',
  '/data-comm/07-multiplexing/',
  '/data-comm/08-transmission-media/',
  '/operating-systems/07-cpu-scheduling/',
  '/computer-organization/02-kmap-combinational/',
  '/algorithms/06-red-black-tree/',
  '/databases/04-data-modeling/',
  '/data-structures/08-hashing/',
  '/deep-learning/09-optimizer/',
  '/statistics/09-estimation/',
];

for (const path of ROLLOUT) {
  test(`rollout ${path}: no serious a11y violations, no horizontal overflow`, async ({ page }) => {
    for (const width of [375, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0);
    }
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
  });
}
