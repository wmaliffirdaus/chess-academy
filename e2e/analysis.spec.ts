import { expect, test, type Page } from '@playwright/test';
import { Chess } from 'chess.js';
import { go } from './helpers';

const GAMES: Record<string, { white: string; black: string; pgn: string }> = {
  scholar: { white: 'Alice', black: 'Bob', pgn: '1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0' },
  opera: { white: 'Morphy', black: 'Duke', pgn: '1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0' },
  legal: { white: 'Legal', black: 'Saint Brie', pgn: '1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0' },
  immortal: { white: 'Anderssen', black: 'Kieseritzky', pgn: '1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0' },
};

const sansOf = (pgn: string) => { const c = new Chess(); c.loadPgn(pgn); return c.history(); };
const fensOf = (pgn: string) => { const c = new Chess(); const out = [c.fen()]; for (const s of sansOf(pgn)) { c.move(s); out.push(c.fen()); } return out; };

async function importAndAnalyse(page: Page, key: keyof typeof GAMES) {
  const g = GAMES[key];
  await go(page, '/play/history');
  await page.getByLabel('PGN text').fill(`[White "${g.white}"]\n[Black "${g.black}"]\n[Result "1-0"]\n\n${g.pgn}`);
  await page.getByTestId('import-pgn').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(`${g.white} vs ${g.black}`);
  await page.getByTestId('run-analysis').click();
  await expect(page.getByTestId('analysis-summary')).toBeVisible({ timeout: 120000 });
}

const boardFen = (page: Page) => page.getByTestId('chessboard').first().getAttribute('data-fen');
const stripText = async (page: Page) => (await page.getByTestId('move-verdict').innerText()).replace(/\s+/g, ' ');
const graphPly = async (page: Page) => Number(await page.getByTestId('eval-graph-plot').getAttribute('aria-valuenow'));

/** The whole board must be on screen and the topmost element at its corners and centre must belong to the board. */
async function expectBoardFullyVisible(page: Page, where: string) {
  const res = await page.evaluate(() => {
    const board = document.querySelector('[data-testid="chessboard"]') as HTMLElement;
    const r = board.getBoundingClientRect();
    const pts = [[r.left + 3, r.top + 3], [r.right - 3, r.top + 3], [r.left + 3, r.bottom - 3], [r.right - 3, r.bottom - 3], [r.left + r.width / 2, r.top + r.height / 2]];
    const covered = pts.filter(([x, y]) => { const el = document.elementFromPoint(x, y); return !el || !board.contains(el); }).length;
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, vw: innerWidth, vh: innerHeight, covered, w: r.width, overflow: document.documentElement.scrollWidth - innerWidth };
  });
  expect(res.covered, `${where}: something covers the board`).toBe(0);
  expect(res.top, `${where}: board top`).toBeGreaterThanOrEqual(0);
  expect(res.bottom, `${where}: board bottom`).toBeLessThanOrEqual(res.vh);
  expect(res.left, `${where}: board left`).toBeGreaterThanOrEqual(0);
  expect(res.right, `${where}: board right`).toBeLessThanOrEqual(res.vw);
  expect(res.overflow, `${where}: horizontal overflow`).toBeLessThanOrEqual(1);
  return res;
}

test.describe('stepping through analysed games (390x844)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  test.setTimeout(240000);

  for (const key of ['scholar', 'legal', 'opera', 'immortal'] as const) {
    test(`${key}: board, move list, graph and verdict stay in sync on every move`, async ({ page }) => {
      await importAndAnalyse(page, key);
      const fens = fensOf(GAMES[key].pgn), sans = sansOf(GAMES[key].pgn);
      expect(await boardFen(page)).toBe(fens[0]);
      await expect(page.getByRole('button', { name: 'Start position' })).toBeDisabled();
      for (let ply = 1; ply <= sans.length; ply++) {
        await page.getByRole('button', { name: 'Next move' }).click();
        expect(await boardFen(page), `${key} ply ${ply} board`).toBe(fens[ply]);
        expect(await stripText(page), `${key} ply ${ply} verdict`).toContain(sans[ply - 1]);
        expect(await graphPly(page), `${key} ply ${ply} graph`).toBe(ply);
        await expect(page.locator('[data-testid="move-history"] button[aria-current="true"]')).toHaveText(new RegExp(`^${sans[ply - 1].replace(/[+#]/g, '\\$&')}`));
        await expectBoardFullyVisible(page, `${key} ply ${ply}`);
      }
      await expect(page.getByRole('button', { name: 'Next move' })).toBeDisabled();
      for (let ply = sans.length - 1; ply >= 0; ply--) {
        await page.getByRole('button', { name: 'Previous move' }).click();
        expect(await boardFen(page), `${key} back to ply ${ply}`).toBe(fens[ply]);
        expect(await graphPly(page)).toBe(ply);
      }
      await page.getByRole('button', { name: 'Latest position' }).click();
      expect(await boardFen(page)).toBe(fens[sans.length]);
      await page.getByRole('button', { name: 'Start position' }).click();
      expect(await boardFen(page)).toBe(fens[0]);
    });
  }

  test('selecting from the move list and from the graph updates the board and keeps it visible', async ({ page }) => {
    await importAndAnalyse(page, 'opera');
    const fens = fensOf(GAMES.opera.pgn), sans = sansOf(GAMES.opera.pgn);
    for (const ply of [5, 12, 31, 2, 20]) {
      await page.locator('[data-testid="move-history"] button.san', { hasText: new RegExp(`^${sans[ply - 1].replace(/[+#]/g, '\\$&')}`) }).nth(0).scrollIntoViewIfNeeded();
      // several plies share a SAN text (e.g. Rxd7); pick by position in the grid instead
      await page.locator('[data-testid="move-history"] button.san').nth(ply - 1).click();
      expect(await boardFen(page), `list ply ${ply}`).toBe(fens[ply]);
      expect(await graphPly(page)).toBe(ply);
      expect(await stripText(page)).toContain(sans[ply - 1]);
      await expectBoardFullyVisible(page, `list ply ${ply}`);
    }
    for (const frac of [0.05, 0.3, 0.55, 0.8, 0.98, 0.0]) {
      await page.getByTestId('eval-graph').scrollIntoViewIfNeeded();
      const box = (await page.getByTestId('eval-graph-plot').boundingBox())!;
      const x = box.x + box.width * (30 / 320) + frac * box.width * (284 / 320);
      await page.mouse.click(x, box.y + box.height / 2);
      const ply = await graphPly(page);
      expect(ply).toBeGreaterThanOrEqual(0);
      expect(Math.abs(ply - Math.round(frac * sans.length))).toBeLessThanOrEqual(1);
      expect(await boardFen(page), `graph ply ${ply}`).toBe(fens[ply]);
      await expectBoardFullyVisible(page, `graph ply ${ply}`);
    }
  });

  test('dragging across the graph scrubs through the game', async ({ page }) => {
    await importAndAnalyse(page, 'opera');
    const fens = fensOf(GAMES.opera.pgn);
    await page.getByTestId('eval-graph').scrollIntoViewIfNeeded();
    const box = (await page.getByTestId('eval-graph-plot').boundingBox())!;
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width * 0.15, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.5, y, { steps: 6 });
    const mid = await graphPly(page);
    await page.mouse.move(box.x + box.width * 0.9, y, { steps: 6 });
    await page.mouse.up();
    const end = await graphPly(page);
    expect(end).toBeGreaterThan(mid);
    expect(await boardFen(page)).toBe(fens[end]);
  });

  test('critical moments and keyboard shortcuts navigate too', async ({ page }) => {
    await importAndAnalyse(page, 'opera');
    const fens = fensOf(GAMES.opera.pgn);
    const chip = page.getByTestId('critical-moments').locator('button').first();
    await chip.click();
    const p1 = await graphPly(page);
    expect(p1).toBeGreaterThan(0);
    expect(await boardFen(page)).toBe(fens[p1]);
    await page.keyboard.press('ArrowRight');
    expect(await graphPly(page)).toBe(p1 + 1);
    await page.keyboard.press('ArrowLeft'); await page.keyboard.press('ArrowLeft');
    expect(await graphPly(page)).toBe(p1 - 1);
    await page.keyboard.press('End');
    expect(await boardFen(page)).toBe(fens[fens.length - 1]);
    await page.keyboard.press('Home');
    expect(await boardFen(page)).toBe(fens[0]);
  });

  test('a mistake shows its explanation in a panel below the board, with coloured squares', async ({ page }) => {
    await importAndAnalyse(page, 'scholar');
    await page.locator('[data-testid="move-history"] button.san').nth(5).click(); // 3...Nf6?? allows Qxf7#
    await expect(page.getByTestId('move-verdict')).toContainText(/Blunder|Mistake/);
    const panel = page.getByTestId('move-review');
    await expect(panel).toContainText('Nf6');
    await expect(panel).toContainText('Engine preferred');
    await page.evaluate(() => scrollTo(0, 0)); // measure at the top, where the pinned board is in its natural position
    await page.waitForTimeout(100);
    const order = await page.evaluate(() => {
      const top = (sel: string) => { const r = (document.querySelector(sel) as HTMLElement).getBoundingClientRect(); return { y: r.top + scrollY, b: r.bottom + scrollY }; };
      return { board: top('[data-testid="chessboard"]'), panel: top('[data-testid="move-review"]') };
    });
    expect(order.panel.y, 'explanation sits below the board').toBeGreaterThanOrEqual(order.board.b - 1);
    const tint = await page.locator('[data-square="f6"]').first().evaluate((el) => getComputedStyle(el).backgroundColor + getComputedStyle(el).backgroundImage);
    expect(tint).not.toBe('rgba(0, 0, 0, 0)none');
    await expectBoardFullyVisible(page, 'blunder explanation');
    await page.getByRole('button', { name: 'Hide arrows' }).click();
    await expect(page.getByRole('button', { name: 'Show arrows' })).toBeVisible();
  });

  test('scrolling the page keeps the whole board in view', async ({ page }) => {
    await importAndAnalyse(page, 'opera');
    for (const y of [0, 300, 700, 1200, 99999]) {
      await page.evaluate((yy) => scrollTo(0, yy), y);
      await page.waitForTimeout(80);
      await expectBoardFullyVisible(page, `scrollY=${y}`);
    }
  });

  test('the analysis explanation text is not overlaid on the board while a game is analysed', async ({ page }) => {
    await importAndAnalyse(page, 'opera');
    const over = await page.evaluate(() => {
      const b = (document.querySelector('[data-testid="chessboard"]') as HTMLElement).getBoundingClientRect();
      const hits: string[] = [];
      for (const sel of ['[data-testid="move-review"]', '[data-testid="eval-graph"]', '[data-testid="analysis-summary"]', '[data-testid="move-history"]', '[data-testid="critical-moments"]']) {
        const e = (document.querySelector(sel) as HTMLElement | null)?.getBoundingClientRect(); if (!e) continue;
        const overlap = !(e.right <= b.left || e.left >= b.right || e.bottom <= b.top || e.top >= b.bottom);
        if (overlap) hits.push(sel);
      }
      return hits;
    });
    expect(over).toEqual([]);
  });
});

const SIZES = [
  { name: 'phone 360x640', width: 360, height: 640 }, { name: 'phone 360x740', width: 360, height: 740 },
  { name: 'phone 412x915', width: 412, height: 915 }, { name: 'phone landscape 800x360', width: 800, height: 360 },
  { name: 'tablet 768x1024', width: 768, height: 1024 }, { name: 'desktop 1280x800', width: 1280, height: 800 },
];
for (const s of SIZES) {
  test.describe(`responsive ${s.name}`, () => {
    test.use({ viewport: { width: s.width, height: s.height }, hasTouch: s.width < 800 });
    test.setTimeout(120000);
    test('board fully visible and large enough, controls usable, no overflow', async ({ page }) => {
      await importAndAnalyse(page, 'opera');
      const r = await expectBoardFullyVisible(page, s.name);
      expect(r.w / 8, `${s.name}: square size`).toBeGreaterThanOrEqual(s.height <= 360 ? 27 : 33);
      await page.locator('[data-testid="move-history"] button.san').nth(14).click();
      const fens = fensOf(GAMES.opera.pgn);
      expect(await boardFen(page)).toBe(fens[15]);
      await expectBoardFullyVisible(page, `${s.name} after select`);
      for (const name of ['Start position', 'Previous move', 'Next move', 'Latest position', 'Flip board']) {
        const b = await page.getByRole('button', { name }).boundingBox();
        expect(b!.height, `${s.name} ${name} touch height`).toBeGreaterThanOrEqual(40);
        expect(b!.width, `${s.name} ${name} touch width`).toBeGreaterThanOrEqual(40);
      }
      await page.getByRole('button', { name: 'Flip board' }).click();
      await expectBoardFullyVisible(page, `${s.name} flipped`);
      await page.evaluate(() => scrollTo(0, 99999));
      await page.waitForTimeout(100);
      await expectBoardFullyVisible(page, `${s.name} scrolled`);
    });
  });
}
