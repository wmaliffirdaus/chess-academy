import { expect, type Page } from '@playwright/test';

export const APP = '/chess-academy/';
export const go = (page: Page, route: string) => page.goto(`${APP}#${route}`);

/** Tap-to-move on the chessboard: click the origin square, then the destination. */
export async function move(page: Page, from: string, to: string) {
  await page.locator(`[data-square="${from}"]`).first().click();
  await page.locator(`[data-square="${to}"]`).first().click();
}

export async function expectNoHorizontalScroll(page: Page, where: string) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, `horizontal overflow on ${where}`).toBeLessThanOrEqual(1);
}
