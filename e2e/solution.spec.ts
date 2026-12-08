import { expect, test, type Page } from '@playwright/test';
import { Chess } from 'chess.js';
import { puzzles } from '../src/data/puzzles';
import { endgames } from '../src/data/endgames';
import { resolveFen } from '../src/chess/positions';
import { go, move } from './helpers';

test.use({ viewport: { width: 412, height: 915 } });

const boardFen = (page: Page) => page.getByTestId('chessboard').first().getAttribute('data-fen');
const total = async (page: Page) => Number(((await page.getByTestId('solution-step').innerText()).split('/')[1]));
const current = async (page: Page) => Number(((await page.getByTestId('solution-step').innerText()).split('/')[0]));

/** Reveal, step to the end with the Next button, and return the final board FEN. */
async function revealAndStepToEnd(page: Page) {
  await page.getByRole('button', { name: 'Show solution' }).click();
  await expect(page.getByTestId('solution-player')).toBeVisible();
  const n = await total(page);
  expect(n).toBeGreaterThan(0);
  for (let i = 0; i < n; i++) await page.getByRole('button', { name: 'Next solution move' }).click();
  await expect(page.getByTestId('solution-step')).toHaveText(`${n}/${n}`);
  return n;
}

test('every puzzle: the revealed solution ends on the right position and the board stays put', async ({ page }) => {
  test.setTimeout(240000);
  for (const p of puzzles) {
    await go(page, `/practice/puzzles?id=${p.id}`);
    await expect(page.getByTestId('trainer-title')).toContainText(p.title);
    const startFen = resolveFen(p);
    expect(await boardFen(page)).toBe(startFen);
    await revealAndStepToEnd(page);
    const fin = await boardFen(page);
    if (p.mateIn) expect(new Chess(fin!).isCheckmate(), `${p.id} reveals a checkmate`).toBe(true);
    else {
      const c = new Chess(startFen); for (const s of p.solution) c.move(s);
      expect(fin, `${p.id} final position`).toBe(c.fen());
    }
    await page.waitForTimeout(150);
    expect(await boardFen(page), `${p.id} board must not move after the reveal`).toBe(fin);
  }
});

test('mate in two: autoplay steps through every move and then stops', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m2-001');
  await page.getByRole('button', { name: 'Show solution' }).click();
  await expect(page.getByTestId('solution-step')).toHaveText('3/3', { timeout: 8000 });
  expect(new Chess((await boardFen(page))!).isCheckmate()).toBe(true);
  await expect(page.getByTestId('solution-line')).toContainText('Rh7');
  await expect(page.getByTestId('solution-line')).toContainText('Rg8#');
});

test('reveal right after a correct move: the pending opponent reply never overrides the solution', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m2-001');
  await move(page, 'h2', 'h7');
  await page.getByRole('button', { name: 'Show solution' }).click(); // inside the 450 ms reply delay
  await page.waitForTimeout(2500);
  expect(new Chess((await boardFen(page))!).isCheckmate()).toBe(true);
  expect(await current(page)).toBe(await total(page));
  expect(await total(page)).toBe(2); // Kb8 and Rg8#, no duplicated Rh7
});

test('reveal in the middle of a line continues from the current position', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m2-001');
  await move(page, 'h2', 'h7');
  await page.waitForTimeout(900); // opponent has replied
  await page.getByRole('button', { name: 'Show solution' }).click();
  await expect(page.getByTestId('solution-step')).toHaveText('1/1', { timeout: 5000 });
  expect(new Chess((await boardFen(page))!).isCheckmate()).toBe(true);
});

test('Try again after a reveal restores the start position and nothing moves later', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m2-001');
  const start = await boardFen(page);
  await move(page, 'h2', 'h7');
  await page.getByRole('button', { name: 'Show solution' }).click();
  await page.getByRole('button', { name: 'Try again' }).click();
  await page.waitForTimeout(1800);
  expect(await boardFen(page)).toBe(start);
  await expect(page.getByRole('button', { name: 'Show solution' })).toBeVisible();
});

test('the solution can be revealed repeatedly, exercise after exercise', async ({ page }) => {
  await go(page, '/practice/puzzles');
  for (let i = 0; i < 4; i++) {
    const title = await page.getByTestId('trainer-title').innerText();
    await revealAndStepToEnd(page);
    await page.getByRole('button', { name: 'Next exercise' }).click();
    await expect(page.getByTestId('trainer-title')).not.toHaveText(title);
    await expect(page.getByRole('button', { name: 'Show solution' })).toBeVisible();
  }
});

test('lesson exercise: the solution stays on screen after it is revealed', async ({ page }) => {
  await go(page, '/learn/module-03/m03-l2');
  const ex = page.getByTestId('exercise').first();
  await ex.scrollIntoViewIfNeeded();
  const before = await ex.getByTestId('chessboard').getAttribute('data-fen');
  await ex.getByRole('button', { name: 'Show solution' }).click();
  await expect(ex.getByTestId('feedback-solved')).toContainText('Solution');
  await expect(ex.getByTestId('solution-step')).toHaveText('1/1', { timeout: 5000 });
  const after = await ex.getByTestId('chessboard').getAttribute('data-fen');
  expect(after).not.toBe(before);
  await page.waitForTimeout(1200);
  await expect(ex.getByTestId('feedback-solved')).toContainText('Solution'); // not wiped by a re-render
  expect(await ex.getByTestId('chessboard').getAttribute('data-fen')).toBe(after);
});

test('endgame exercises reveal their full line', async ({ page }) => {
  const e = endgames.find((x) => x.id === 'eg-queen-stalemate') ?? endgames[0];
  await go(page, '/practice/endgames');
  await page.getByRole('button', { name: /Show all exercises/ }).click();
  await page.getByRole('button', { name: new RegExp(e.title.slice(0, 12)) }).first().click();
  const n = await revealAndStepToEnd(page);
  expect(n).toBeGreaterThan(0);
});

test('an alternative winning first move is accepted and its own solution is revealed', async ({ page }) => {
  await go(page, '/practice/puzzles?id=p-m2-001'); // k7/8/8/8/8/8/7R/6RK: Rg7 also mates in two
  await move(page, 'g1', 'g7');
  await expect(page.getByTestId('feedback-bad')).toHaveCount(0);
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'Show solution' }).click();
  await expect(page.getByTestId('solution-step')).toHaveText('1/1', { timeout: 5000 });
  expect(new Chess((await boardFen(page))!).isCheckmate()).toBe(true);
});

// ---- Opening trainer and calculation trainer share the same class of timing hazards as the puzzle solver ----
import { openings } from '../src/data/openings';
import { calculation } from '../src/data/calculation';
import { replay } from '../src/chess/rules';

const lineFen = (o: (typeof openings)[number], plies: number) => { const r = replay(o.line.slice(0, plies).map((m) => m.san)); return r.fens[r.fens.length - 1]; };
const firstOf = (page: Page) => page.getByTestId('chessboard').first().getAttribute('data-fen');

test('opening trainer: "Show the move" is unavailable during the opponent pause, so no move is skipped', async ({ page }) => {
  const o = openings.find((x) => x.side === 'white')!;
  await go(page, `/practice/openings/${o.id}`);
  await page.getByRole('tab', { name: 'Train the line' }).click();
  const [from, to] = [o.line[0].san === 'e4' ? 'e2' : '', o.line[0].san === 'e4' ? 'e4' : ''];
  test.skip(!from, 'first move of this repertoire is not e4');
  await move(page, from, to);
  await expect(page.getByRole('button', { name: 'Show the move' })).toBeDisabled(); // opponent is thinking
  await page.waitForTimeout(1500);
  expect(await firstOf(page)).toBe(lineFen(o, 2)); // exactly the opponent's reply, nothing skipped
  await expect(page.getByRole('button', { name: 'Show the move' })).toBeEnabled();
});

test('opening trainer: revealing on your turn plays the move once, then the opponent replies once', async ({ page }) => {
  const o = openings.find((x) => x.side === 'white')!;
  await go(page, `/practice/openings/${o.id}`);
  await page.getByRole('tab', { name: 'Train the line' }).click();
  await page.getByRole('button', { name: 'Show the move' }).click();
  expect(await firstOf(page)).toBe(lineFen(o, 1));
  await page.waitForTimeout(1500);
  expect(await firstOf(page)).toBe(lineFen(o, 2));
  await page.waitForTimeout(1000);
  expect(await firstOf(page), 'board must not keep moving').toBe(lineFen(o, 2));
});

test('opening trainer: Restart during the opponent pause leaves a clean position (Black repertoire)', async ({ page }) => {
  const o = openings.find((x) => x.side === 'black')!;
  await go(page, `/practice/openings/${o.id}`);
  await page.getByRole('tab', { name: 'Train the line' }).click();
  await page.getByRole('button', { name: 'Restart' }).click();      // White's first move is pending
  await page.waitForTimeout(1500);
  expect(await firstOf(page)).toBe(lineFen(o, 1));                  // exactly one opponent move
  await page.getByRole('button', { name: 'Show the move' }).click(); // reveal our reply
  await page.getByRole('button', { name: 'Restart' }).click();
  await page.waitForTimeout(1800);
  expect(await firstOf(page)).toBe(lineFen(o, 1));
});

test('calculation trainer: the revealed line steps to the correct final position', async ({ page }) => {
  const c = calculation[0];
  await go(page, '/practice/calculation');
  await expect(page.getByTestId('trainer-title')).toContainText(c.title);
  const startFen = await firstOf(page);
  expect(startFen).toBe(resolveFen(c));
  const n = await revealAndStepToEnd(page);
  expect(n).toBe(c.line.length);
  const r = replay(c.line, resolveFen(c));
  expect(await firstOf(page)).toBe(r.fens[r.fens.length - 1]);
  await page.waitForTimeout(1200);
  expect(await firstOf(page)).toBe(r.fens[r.fens.length - 1]);
});
