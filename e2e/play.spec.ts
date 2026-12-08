import { expect, test } from '@playwright/test';
import { go, move } from './helpers';

test.use({ viewport: { width: 412, height: 915 } });

test('free play: legal moves only, illegal moves are refused', async ({ page }) => {
  await go(page, '/play/free');
  await move(page, 'e2', 'e5'); // illegal
  await expect(page.locator('[data-testid="game-status"]')).toContainText('White to move');
  await move(page, 'e2', 'e4');
  await expect(page.locator('[data-testid="game-status"]')).toContainText('Black to move');
});

test('computer opponent uses Stockfish, replies, and allows take-back', async ({ page }) => {
  await go(page, '/play/computer');
  await page.getByTestId('level-beginner').click();
  await page.getByTestId('start-game').click();
  await expect(page.getByText(/Stockfish 19/)).toBeVisible({ timeout: 20000 });
  await expect(page.getByTestId('engine-fallback')).toHaveCount(0);
  await move(page, 'e2', 'e4');
  await expect(page.getByTestId('game-status')).toContainText('Your move', { timeout: 20000 });
  await expect(page.locator('button.san', { hasText: /^e4/ }).first()).toBeVisible();
  await page.getByTestId('takeback').click();
  await expect(page.locator('[data-square="e4"] [data-piece]')).toHaveCount(0);
  await expect(page.locator('[data-square="e2"] [data-piece]')).toHaveCount(1);
});

test('computer opponent falls back to the labelled basic engine when Stockfish is switched off', async ({ page }) => {
  await go(page, '/profile');
  await page.getByLabel('Use Stockfish').uncheck();
  await go(page, '/play/computer');
  await page.getByTestId('level-easy').click();
  await page.getByTestId('start-game').click();
  await expect(page.getByTestId('engine-fallback')).toContainText('basic built-in engine');
  await move(page, 'd2', 'd4');
  await expect(page.getByTestId('game-status')).toContainText('Your move', { timeout: 30000 });
});

test('import PGN, review it and run the analysis with explanations', async ({ page }) => {
  await go(page, '/play/history');
  await page.getByLabel('PGN text').fill('[White "Alice"]\n[Black "Bob"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0');
  await page.getByTestId('import-pgn').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Alice vs Bob');
  await page.getByTestId('run-analysis').click();
  await expect(page.getByTestId('analysis-summary')).toBeVisible({ timeout: 60000 });
  await expect(page.getByTestId('eval-graph')).toBeVisible();
  await page.getByRole('button', { name: /Move 3/ }).click();
  await expect(page.getByTestId('move-review')).toContainText('blunder');
  await expect(page.getByTestId('move-review')).toContainText('Qxf7#');
  await go(page, '/profile');
  await expect(page.getByTestId('achievements').locator('li', { hasText: 'Chess Analyst' })).toContainText('Earned');
});

test('invalid PGN gives a helpful message', async ({ page }) => {
  await go(page, '/play/history');
  await page.getByLabel('PGN text').fill('1. e4 e5 2. Ke5 *');
  await page.getByTestId('import-pgn').click();
  await expect(page.getByRole('alert')).toContainText('could not be read');
});
