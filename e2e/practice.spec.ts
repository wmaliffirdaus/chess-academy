import { expect, test } from '@playwright/test';
import { endgames } from '../src/data/endgames';
import { predictions } from '../src/data/prediction';
import { go, move } from './helpers';

test.use({ viewport: { width: 412, height: 915 } });

test('tactics trainer: wrong move is explained, right move is solved and saved', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m1-001');
  await expect(page.getByTestId('trainer-title')).toContainText('Mate in one #1');
  await move(page, 'h1', 'h2'); // not mate
  await expect(page.getByTestId('feedback-bad')).toBeVisible();
  await move(page, 'h1', 'h8');
  await expect(page.getByTestId('feedback-solved')).toContainText('Correct');
  await expect(page.getByTestId('puzzle-stats')).toContainText('1/');
  await page.reload();
  await expect(page.getByTestId('puzzle-stats')).toContainText('1/');
});

test('tactics trainer: hint and solution reveal work', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m1-002');
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByRole('status').first()).toBeVisible();
  await page.getByRole('button', { name: 'Show solution' }).click();
  await expect(page.getByTestId('feedback-solved')).toContainText('Solution');
});

test('endgame trainer: the stalemate trap is explained and the mate is accepted', async ({ page }) => {
  const e = endgames.find((x) => x.id === 'eg-queen-stalemate')!;
  expect(e).toBeTruthy();
  await go(page, '/practice/endgames');
  await page.getByRole('button', { name: /Show all exercises/ }).click();
  await page.getByRole('button', { name: /Mate, not stalemate/ }).click();
  await move(page, 'g1', 'g6');
  await expect(page.getByTestId('feedback-bad')).toContainText('Stalemate');
  await move(page, 'g1', 'g7');
  await expect(page.getByTestId('feedback-solved')).toContainText('Correct');
});

test('calculation trainer shows the CCT sweep', async ({ page }) => {
  await go(page, '/practice/calculation');
  await page.getByRole('button', { name: /CCT sweep/ }).click();
  await expect(page.getByTestId('cct-sweep')).toContainText('Checks');
});

test('opening trainer: explore, then recall the first move with feedback', async ({ page }) => {
  await go(page, '/practice/openings');
  await expect(page.getByTestId('opening-list').locator('li')).toHaveCount(5);
  await page.getByTestId('opening-list').locator('a').first().click();
  await expect(page.getByTestId('demo-player')).toBeVisible();
  await page.getByRole('tab', { name: 'Train the line' }).click();
  await move(page, 'e2', 'e4');
  await expect(page.getByRole('status').filter({ hasText: 'e4' }).first()).toBeVisible();
  await page.waitForTimeout(900); // opponent reply
  await move(page, 'a2', 'a3'); // wrong second move
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('tab', { name: 'Black repertoire' }).count();
});

test('think like your opponent: full flow with variation tree', async ({ page }) => {
  const ex = predictions[0];
  await go(page, '/practice/prediction');
  await page.getByTestId('prediction-list').locator('button').first().click();
  await expect(page.getByTestId('pred-prompt')).toContainText('threatening');
  await page.getByRole('group', { name: 'Possible threats' }).getByRole('button').nth(ex.threat.answer).click();
  await expect(page.getByRole('status').filter({ hasText: 'checkmate' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByTestId('pred-prompt')).toContainText('undefended');
  await page.getByRole('button', { name: /Check my answer/ }).click();
  await page.getByRole('button', { name: 'Next step' }).click();
  await expect(page.getByTestId('pred-prompt')).toContainText('strongest move');
  const san = ex.opponentBest.moves[0];
  expect(san).toMatch(/#$/);
  await page.getByRole('button', { name: /All exercises/ }).click();
  await expect(page.getByTestId('prediction-list')).toBeVisible();
});

test('profile shows progress and can reset it', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m1-001');
  await move(page, 'h1', 'h8');
  await go(page, '/profile');
  await expect(page.getByTestId('profile-stats')).toContainText('Puzzles solved');
  await page.getByRole('button', { name: /Reset progress/ }).click();
  await page.getByTestId('confirm-reset').click();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('chess-academy:progress')!));
  expect(Object.keys(stored.puzzles)).toHaveLength(0);
});
