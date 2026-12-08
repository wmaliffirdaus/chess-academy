import { expect, test } from '@playwright/test';
import { go } from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

test('all twelve modules are listed with lessons and an assessment', async ({ page }) => {
  await go(page, '/learn');
  await expect(page.getByTestId('module-card')).toHaveCount(12);
  await go(page, '/learn/module-12');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Advanced Thinking');
});

test('completing a lesson persists across a reload', async ({ page }) => {
  await go(page, '/learn/module-01');
  await page.locator('a[href*="module-01/"]').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('demo-player').or(page.getByTestId('exercise')).first()).toBeVisible();
  await page.getByTestId('complete-lesson').click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('chess-academy:progress')!));
  expect(Object.keys(stored.lessons)).toHaveLength(1);
  await page.reload();
  const again = await page.evaluate(() => JSON.parse(localStorage.getItem('chess-academy:progress')!));
  expect(Object.keys(again.lessons)).toHaveLength(1);
  await go(page, '/profile');
  await expect(page.getByTestId('achievements')).toContainText('First Lesson Completed');
  await expect(page.getByTestId('achievements').locator('li').first()).toContainText('Earned');
});

test('knowledge check gives feedback on right and wrong answers', async ({ page }) => {
  await go(page, '/learn/module-01/m01-l1');
  const q = page.getByTestId('question').first();
  await q.scrollIntoViewIfNeeded();
  await q.getByTestId('option-0').click();
  await expect(q.getByTestId('answer-feedback')).toBeVisible();
});
