import { expect, test } from '@playwright/test';
import { expectNoHorizontalScroll, go } from './helpers';

const SIZES = [{ name: 'Android 360', width: 360, height: 740 }, { name: 'Android 412', width: 412, height: 915 }];
const ROUTES = ['/', '/learn', '/learn/module-01', '/learn/module-05', '/practice', '/practice/puzzles', '/practice/openings', '/practice/openings/italian', '/practice/endgames', '/practice/calculation', '/practice/prediction', '/play', '/play/computer', '/play/free', '/play/history', '/profile'];

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: true });

    test('five main sections are reachable from the bottom navigation', async ({ page }) => {
      await go(page, '/');
      const nav = page.getByRole('navigation', { name: 'Main' });
      await expect(nav).toBeVisible();
      for (const [label, hash] of [['Learn', '#/learn'], ['Practice', '#/practice'], ['Play', '#/play'], ['Profile', '#/profile'], ['Home', '#/']] as const) {
        await nav.getByRole('link', { name: label }).click();
        await expect(page).toHaveURL(new RegExp(`${hash.replace('/', '\\/')}$`));
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
      }
    });

    test('no page scrolls horizontally and every page has a heading', async ({ page }) => {
      for (const r of ROUTES) {
        await go(page, r);
        await expect(page.getByRole('heading', { level: 1 }).first(), r).toBeVisible();
        await expectNoHorizontalScroll(page, `${size.name} ${r}`);
      }
    });

    test('board fits the screen and is touch-sized', async ({ page }) => {
      await go(page, '/play/free');
      const box = await page.locator('[data-square="e2"]').first().boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(36);
      const board = await page.locator('[data-square="a1"]').first().boundingBox();
      expect(board!.x).toBeGreaterThanOrEqual(0);
    });
  });
}

// Regression guard: between 768 and 1023 px the content area used to be 100% wide plus a 224 px side-rail margin,
// which made every page scroll sideways and slid the content under the rail.
for (const size of [{ w: 768, h: 1024 }, { w: 800, h: 360 }, { w: 1023, h: 768 }, { w: 1024, h: 768 }, { w: 1280, h: 800 }]) {
  test(`no horizontal overflow on any page at ${size.w}x${size.h}`, async ({ page }) => {
    await page.setViewportSize({ width: size.w, height: size.h });
    for (const r of ROUTES) {
      await go(page, r);
      await expect(page.getByRole('heading', { level: 1 }).first(), r).toBeVisible();
      await expectNoHorizontalScroll(page, `${size.w}x${size.h} ${r}`);
    }
  });
}

// The home panel shares its row with a board; its text column must never be squeezed into one word per line.
for (const w of [360, 640, 768, 1023, 1280]) {
  test(`home panel keeps a readable heading and a one-line action at ${w} px`, async ({ page }) => {
    await page.setViewportSize({ width: w, height: 900 });
    await go(page, '/');
    const h1 = page.getByRole('heading', { level: 1 });
    const lines = await h1.evaluate((el) => Math.round(el.getBoundingClientRect().height / parseFloat(getComputedStyle(el).lineHeight)));
    expect(lines).toBeLessThanOrEqual(2);
    expect((await page.getByTestId('continue-learning').boundingBox())!.height).toBeLessThanOrEqual(46);
  });
}
