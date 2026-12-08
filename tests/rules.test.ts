import { describe, expect, it } from 'vitest';
import { Chess } from 'chess.js';
import { START_FEN, perft, outcomeOf, isPromotionMove, tryMove, replay, forcedMateFirstMoves, undefendedPieces, nullMoveFen } from '../src/chess/rules';

describe('chess rules (chess.js integration)', () => {
  it('perft matches known node counts from the start position', () => {
    expect(perft(START_FEN, 1)).toBe(20);
    expect(perft(START_FEN, 2)).toBe(400);
    expect(perft(START_FEN, 3)).toBe(8902);
  });
  it('perft on the Kiwipete position exercises castling, en passant and promotion', () => {
    const kiwipete = 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1';
    expect(perft(kiwipete, 1)).toBe(48);
    expect(perft(kiwipete, 2)).toBe(2039);
    const pos3 = '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1';
    expect(perft(pos3, 3)).toBe(2812);
  });
  it('rejects illegal moves and allows castling only when legal', () => {
    expect(tryMove(START_FEN, 'e2', 'e5')).toBeNull();
    expect(tryMove(START_FEN, 'e1', 'g1')).toBeNull();
    const f = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    expect(tryMove(f, 'e1', 'g1')?.san).toBe('O-O');
    expect(tryMove(f, 'e1', 'c1')?.san).toBe('O-O-O');
    // cannot castle through check: black rook on f8 attacks f1
    expect(tryMove('5r1k/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1', 'g1')).toBeNull();
    // cannot castle out of check
    expect(tryMove('4r2k/8/8/8/8/8/8/R3K2R w KQ - 0 1', 'e1', 'g1')).toBeNull();
  });
  it('supports en passant only immediately', () => {
    const { fens } = replay(['e4', 'a6', 'e5', 'd5']);
    expect(tryMove(fens[4], 'e5', 'd6')?.san).toBe('exd6');
    const later = replay(['e4', 'a6', 'e5', 'd5', 'Nf3', 'a5']).fens.pop()!;
    expect(tryMove(later, 'e5', 'd6')).toBeNull();
  });
  it('detects promotion and handles underpromotion', () => {
    const f = '8/P6k/8/8/8/8/8/K7 w - - 0 1';
    expect(isPromotionMove(f, 'a7', 'a8')).toBe(true);
    expect(tryMove(f, 'a7', 'a8', 'n')?.san).toBe('a8=N');
    expect(tryMove(f, 'a7', 'a8', 'q')?.san).toBe('a8=Q');
  });
  it('detects checkmate, stalemate, insufficient material, repetition', () => {
    expect(outcomeOf(new Chess('rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3'))).toMatchObject({ over: true, kind: 'checkmate', winner: 'b' });
    expect(outcomeOf(new Chess('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))).toMatchObject({ over: true, kind: 'stalemate' });
    expect(outcomeOf(new Chess('8/8/8/4k3/8/8/8/4KB2 w - - 0 1'))).toMatchObject({ over: true, kind: 'insufficient' });
    const c = new Chess();
    for (const m of ['Nf3', 'Nf6', 'Ng1', 'Ng8', 'Nf3', 'Nf6', 'Ng1', 'Ng8']) c.move(m);
    expect(outcomeOf(c)).toMatchObject({ over: true, kind: 'threefold' });
    expect(outcomeOf(new Chess('8/8/8/4k3/8/8/8/4K2R w - - 99 80'))).toMatchObject({ over: false });
  });
  it('brute-force mate finder agrees with known puzzles', () => {
    expect(forcedMateFirstMoves('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', 1)).toEqual(['Ra8#']);
    // Fool's mate: Black mates in 1
    expect(forcedMateFirstMoves('rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', 1)).toEqual(['Qh4#']);
  });
  it('helper utilities', () => {
    expect(undefendedPieces(START_FEN, 'w').sort()).toEqual(['a1', 'h1']); // corner rooks are not defended at the start
    expect(nullMoveFen(START_FEN).split(' ')[1]).toBe('b');
  });
});
