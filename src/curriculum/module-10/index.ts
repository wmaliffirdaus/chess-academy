import type { Module } from '../../data/types';
import { best, exercise, mc, position, text, tf } from '../helpers';

export const module10: Module = {
  id: 'module-10',
  number: 10,
  title: 'Advanced Endgames',
  level: 'advanced',
  summary: 'Rook endings (Lucena and Philidor), bishops and knights, opposite-coloured bishops, converting an advantage and saving difficult positions.',
  objectives: [
    'Play rook endgames with active rooks and cut-offs',
    'Win the Lucena position and hold the Philidor position',
    'Compare bishop and knight, and recognise opposite-coloured bishop draws',
    'Convert a material advantage without allowing counterplay',
    'Use defensive techniques to draw worse endgames',
  ],
  passMark: 0.7,
  lessons: [
    {
      id: 'm10-l1',
      title: 'Rook endgames: active rooks and cut-offs',
      summary: 'The most common endgame. Keep the rook active and cut the enemy king off.',
      minutes: 10,
      objectives: ['State the main rook-endgame principles', 'Cut a king off along a rank or file', 'Place the rook behind passed pawns'],
      blocks: [
        text('Rook endgame principles', ['Rook endgames arise in more games than any other ending. A few rules cover most positions: keep the rook **active** (an active rook is worth more than a pawn), place it **behind passed pawns** and **cut the enemy king off** from the pawn.'], ['Activity beats material: a rook on the 7th rank is often worth a pawn.', 'Rooks belong behind passed pawns, yours or the opponent’s.', 'Use the rook to cut the enemy king off along a rank or file, then bring your own king forward.', 'Avoid passive defence: a passive rook is usually a lost rook.']),
        position('The rook cut-off', { fen: '8/5k2/8/8/8/8/R7/1K6 w - - 0 1' }, 'The white rook can cut the black king off along the sixth rank, giving the white king time to approach the other pawns or the black king.', [['a2', 'a6']], ['a2', 'f7']),
        exercise('m10-l1-x1', { fen: '8/5k2/8/8/8/8/R7/1K6 w - - 0 1' }, 'Use the rook to build a wall the black king cannot cross.', ['Ra6', 'Re2'], 'A rook move along the a-file that takes a whole rank away from the king.', '`Ra6` cuts the black king off along the sixth rank. The white king can now walk up behind the rook.'),
      ],
      check: [
        mc('m10-l1-q1', 'Where should a rook usually stand relative to a passed pawn?', ['Behind it', 'In front of it', 'On the back rank only', 'It does not matter'], 0, 'A rook behind a passed pawn supports it all the way to promotion.'),
        tf('m10-l1-q2', 'In rook endgames passive defence is usually best.', false, 'Activity is more important than a pawn; passive rooks lose.'),
      ],
    },
    {
      id: 'm10-l2',
      title: 'The Lucena position',
      summary: 'The most important winning technique: build a bridge.',
      minutes: 10,
      objectives: ['Recognise the Lucena position', 'Explain how a bridge shelters the king', 'Play the first moves'],
      blocks: [
        text('Winning with a pawn on the seventh', ['A rook and pawn against a rook, with the pawn on the 7th rank and the attacker’s king **in front of the pawn**, is called the **Lucena position**. It is a theoretical win, but the attacker must free his king from the checks. The method is a **bridge**: use your own rook to block the checks on the fourth rank so the king can walk out.'], ['The pawn is on the 7th rank and the attacking king is in front of it.', 'The defending king is cut off on a file by the attacking rook.', 'The winning technique: put the rook on the fourth rank and shelter the king behind it.']),
        position('The Lucena position', { fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1' }, 'White’s king is in front of the b7 pawn but is stuck on b8. The rook on c1 must first cut the black king off, then build the bridge.', [['c1', 'e1']], ['b8', 'b7']),
        exercise('m10-l2-x1', { fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1' }, 'Start the winning plan. Cut the black king off along a file with the rook.', ['Rd1+', 'Re1', 'Rb1'], 'Use the rook to cut the king off along a file: a check on the d-file does it with tempo.', '`Rd1+` forces the king away (`Re1` and `Rb1` also cut it off). After `Ke7` White plays `Rd4` and builds the bridge on the fourth rank: this is the Lucena technique.'),
      ],
      check: [
        mc('m10-l2-q1', 'What is the key idea of the Lucena position?', ['Build a bridge with the rook on the fourth rank', 'Trade rooks', 'Push the pawn at once', 'Sacrifice the rook'], 0, 'The bridge shelters the king from checks.'),
        tf('m10-l2-q2', 'The Lucena position is a theoretical win.', true, 'With the right technique the attacker always wins.'),
      ],
    },
    {
      id: 'm10-l3',
      title: 'The Philidor position and defending',
      summary: 'How to draw a rook endgame a pawn down: the rook stays on the sixth rank until the pawn advances.',
      minutes: 10,
      objectives: ['Recognise the Philidor defence', 'Know when to switch to checks from behind', 'Draw by keeping the rook active'],
      blocks: [
        text('Philidor’s defence', ['In a rook and pawn ending where the defender’s king is on the pawn’s back rank, the defender can usually draw by **keeping the rook on the sixth rank** to stop the enemy king advancing. Once the pawn reaches the sixth rank, the rook switches to the first rank and checks from behind.'], ['Rook on the 6th rank cuts the king off.', 'When the pawn advances to the 6th rank, check from behind.', 'A passive rook on the back rank loses.']),
        position('Active defence', { fen: '4k3/r7/8/3KP3/8/8/8/7R b - - 0 1' }, 'Black’s rook stays active. The engine evaluates this position as equal: Black draws with correct play, but only by keeping the rook active.', [['a7', 'a6']], ['a7', 'e8']),
        exercise('m10-l3-x1', { fen: '4k3/r7/8/3KP3/8/8/8/7R b - - 0 1' }, 'Black to move must draw. Keep the rook active.', ['Ra4', 'Ra6'], 'The rook should stay on a rank in front of the king, ready to check or block.', 'Both `Ra4` and `Ra6` hold the draw because the rook stays active and checks the white king from the side. A passive move would lose.'),
      ],
      check: [
        mc('m10-l3-q1', 'The defender in the Philidor position should…', ['Keep the rook active and cut the king off', 'Move the rook to the corner', 'Trade the rooks', 'Push a pawn'], 0, 'Passive rooks lose; the active rook draws.'),
        mc('m10-l3-q2', 'When the pawn reaches the sixth rank the defender should…', ['Check from behind', 'Block with the king', 'Resign', 'Trade rooks'], 0, 'Switch to checks from behind: the king has no shelter.'),
      ],
    },
    {
      id: 'm10-l4',
      title: 'Bishops and knights in the endgame',
      summary: 'Bishop versus knight, same-coloured and opposite-coloured bishops.',
      minutes: 10,
      objectives: ['Compare bishop and knight in open and closed endgames', 'Understand why opposite-coloured bishops draw so often', 'Keep your pawns on the colour of the enemy bishop'],
      blocks: [
        text('Bishop or knight?', ['In **open positions with pawns on both wings** the bishop is generally stronger: it covers long distances. In **closed positions** the knight can be better because it can jump over blockades. Put your pawns on the opposite colour to your own bishop so it stays active.'], ['Same-coloured bishops: the usual rules for an extra pawn apply and the advantage is often decisive.', '**Opposite-coloured bishops** are very drawish: the defender can blockade pawns on the colour his bishop controls, and the attacker’s bishop cannot attack those squares.', 'With opposite-coloured bishops, an extra pawn often is not enough, and two extra passed pawns separated by several files are needed to win.']),
        position('A pawn up but still a draw', { fen: '8/5kb1/8/4P3/3K4/5B2/8/8 w - - 0 1' }, 'White is a pawn up, but the bishops are on opposite colours. The engine evaluates the position as equal: Black’s bishop blockades the pawn on a square White’s bishop cannot attack.', [['f3', 'd5'], ['g7', 'e5']], ['f3', 'g7']),
        exercise('m10-l4-x1', { fen: '8/5kb1/8/4P3/3K4/5B2/8/8 w - - 0 1' }, 'Find an active move that keeps the balance: use the bishop with check.', ['Bd5+', 'Ke4'], 'The bishop can reach d5 with check, driving the black king back.', '`Bd5+` forces the king back and keeps the position balanced. It shows how little White can do with an extra pawn against opposite-coloured bishops.'),
      ],
      check: [
        mc('m10-l4-q1', 'Opposite-coloured bishops endgames are often…', ['Drawn, even with an extra pawn', 'Always winning for the side with the extra pawn', 'Won for Black', 'Impossible'], 0, 'The defender can blockade on his bishop’s colour.'),
        mc('m10-l4-q2', 'Where should your pawns stand relative to your own bishop?', ['On the opposite colour', 'On the same colour', 'It does not matter', 'On the edge'], 0, 'Pawns on the opposite colour keep the bishop active.'),
      ],
    },
    {
      id: 'm10-l5',
      title: 'Converting an advantage and saving lost positions',
      summary: 'Win the won positions cleanly and use the defender’s resources to draw the worse ones.',
      minutes: 10,
      objectives: ['Convert a material advantage safely', 'Avoid stalemate and counterplay', 'Use stalemate, perpetual check and fortresses when defending'],
      blocks: [
        text('Converting an advantage', ['An advantage that is not converted is worth nothing. Follow a plan: **trade pieces** (not pawns), **activate the king**, **create a passed pawn** and **remove counterplay** before pushing.'], ['Trade pieces, not pawns, when ahead in material.', 'Make a second weakness: a single weakness can be defended.', 'Always check for stalemate and counterplay before you move.', 'Do not rush: slow, safe moves convert advantages.']),
        text('Saving a lost position', ['The defender’s resources are **stalemate**, **perpetual check**, a **fortress** (a position the attacker cannot break through) and **activity**. Never resign while one of these exists, and always look for them before accepting a lost position.'], ['Stalemate: the defender has no legal move but is not in check: a draw.', 'Perpetual check: repeated checks the attacker cannot escape.', 'Fortress: the defender’s king and pieces form a wall that cannot be breached.']),
        exercise('m10-l5-x1', { fen: '2k5/8/2K5/8/8/8/R7/8 w - - 0 1' }, 'Convert cleanly: mate in one with the rook.', ['Ra8#'], 'Your king takes away the escape squares. Check on the back rank.', '`Ra8#` is checkmate: the white king covers b7, c7 and d7, so the black king cannot leave the back rank.'),
      ],
      check: [
        mc('m10-l5-q1', 'When ahead in material you should usually trade…', ['Pieces, not pawns', 'Pawns, not pieces', 'Nothing', 'Queens only'], 0, 'Fewer pieces means fewer chances for counterplay; pawns are needed to promote.'),
        mc('m10-l5-q2', 'Which is a defensive resource in a lost endgame?', ['Stalemate, perpetual check or a fortress', 'Castling', 'En passant', 'Resigning'], 0, 'These resources can save a lost position.'),
      ],
    },
  ],
  assessment: [
    mc('m10-a1', 'A rook belongs…', ['Behind passed pawns', 'In front of them', 'On the edge', 'It depends on the colour'], 0, 'Behind passed pawns the rook supports them all the way.'),
    best('m10-a2', 'Cut the king off with the rook.', { fen: '8/5k2/8/8/8/8/R7/1K6 w - - 0 1' }, ['Ra6', 'Re2'], 'Take away a whole rank from the king.'),
    mc('m10-a3', 'The key winning idea in the Lucena position is…', ['Building a bridge', 'Trading rooks', 'Sacrificing the rook', 'Pushing at once'], 0, 'The bridge protects the king.'),
    best('m10-a4', 'Lucena: start the winning plan.', { fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1' }, ['Re1', 'Rb1'], 'Cut the king off along a file first.'),
    mc('m10-a5', 'The Philidor defence keeps the rook on…', ['The sixth rank, then checks from behind', 'The back rank', 'The a-file only', 'The same rank as the king'], 0, 'The rook cuts the king off until the pawn advances.'),
    best('m10-a6', 'Black to move: keep the rook active.', { fen: '4k3/r7/8/3KP3/8/8/8/7R b - - 0 1' }, ['Ra4', 'Ra6'], 'Active rook: checks and cut-offs.'),
    mc('m10-a7', 'Why do opposite-coloured bishop endings draw so often?', ['The defender blockades on squares the attacking bishop cannot attack', 'The bishops cannot capture', 'It is a rule', 'They are always equal'], 0, 'Each bishop controls only one colour, so blockades hold.'),
    tf('m10-a8', 'When you are ahead you should usually trade pawns, not pieces.', false, 'Trade pieces, keep pawns: pawns are needed to promote.'),
    best('m10-a9', 'Mate in one.', { fen: '2k5/8/2K5/8/8/8/R7/8 w - - 0 1' }, ['Ra8#'], 'The king takes away the escape squares.'),
    mc('m10-a10', 'A fortress is…', ['A position the attacker cannot break through', 'A pawn chain', 'A castling position', 'A checkmate'], 0, 'The defender builds a wall that cannot be breached.'),
  ],
};
