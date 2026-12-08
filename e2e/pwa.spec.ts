import { expect, test } from '@playwright/test';
import { APP, go } from './helpers';

test('manifest is installable', async ({ request }) => {
  const res = await request.get(`${APP}manifest.webmanifest`);
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m.name).toBe('Chess Academy');
  expect(m.display).toBe('standalone');
  expect(m.start_url).toBe(APP);
  const sizes = m.icons.map((i: { sizes: string }) => i.sizes);
  expect(sizes).toContain('192x192');
  expect(sizes).toContain('512x512');
  expect(m.icons.some((i: { purpose?: string }) => i.purpose?.includes('maskable'))).toBe(true);
});

test('service worker caches the app so lessons work offline', async ({ page, context }) => {
  await go(page, '/learn');
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null || true);
  // reload once so the page is controlled by the service worker, and wait for the precache to settle
  await page.reload();
  await page.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: 15000 });
  await page.waitForTimeout(2000);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Learn');
  await go(page, '/learn/module-01/m01-l1');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByTestId('demo-player').or(page.getByTestId('exercise')).first()).toBeVisible();
  // an offline lesson can still be completed and stored
  await page.getByTestId('complete-lesson').click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('chess-academy:progress')!));
  expect(Object.keys(stored.lessons).length).toBeGreaterThan(0);
  await context.setOffline(false);
});
