import { defaultPieces } from 'react-chessboard';

/** Ivory and ink rather than pure white and black: softer against the slate board, and the inner lines stay readable. */
export const IVORY = '#fcfaf4';
export const INK = '#1f272d';

type PieceSet = typeof defaultPieces;
export const pieces = Object.fromEntries(
  Object.entries(defaultPieces).map(([k, draw]) => [k, (props?: Parameters<PieceSet[string]>[0]) => draw({ ...props, fill: k[0] === 'w' ? IVORY : INK })]),
) as PieceSet;

export const LIGHT_SQUARE = '#e7ebe9';
export const DARK_SQUARE = '#728a99';
