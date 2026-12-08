import type { Module } from '../../data/types';
import { best, ev, exercise, mc, position, pred, text, tf } from '../helpers';

const PRED1 = '1n2kbnr/1pp1pp1p/r7/p4Qp1/2qP1P2/PPp1BN2/4P1bP/RN2KBR1 b Qk - 0 14';

export const module11: Module = {
  id: 'module-11',
  number: 11,
  title: 'Prediction and Calculation',
  level: 'advanced',
  summary: 'Think before you move: find your opponent’s intentions, choose candidate moves, calculate forcing lines with CCT and compare the resulting positions.',
  objectives: [
    'Identify threats and opponent intentions before every move',
    'Select and compare candidate moves',
    'Calculate one-, two- and three-move variations with forcing moves first',
    'Use Checks, Captures and Threats (CCT) as a checklist',
    'Evaluate the resulting positions',
  ],
  passMark: 0.7,
  lessons: [
    {
      id: 'm11-l1',
      title: 'Thinking before moving: what does your opponent want?',
      summary: 'The six questions that turn guessing into thinking.',
      minutes: 10,
      objectives: ['Ask the six prediction questions', 'Find your opponent’s threat', 'List your undefended pieces'],
      blocks: [
        text('Six questions before every move', ['Strong players do not start with their own plan. They start with **their opponent’s**. The Think Like Your Opponent trainer asks six questions; use them on every move:'], ['1. What is your opponent threatening?', '2. Which of your pieces are undefended?', '3. What is your opponent’s strongest move?', '4. What are your three candidate moves?', '5. What happens after your intended move?', '6. Can your opponent counterattack?'], 'Practice these in Practice → Think like your opponent. The more you ask, the fewer blunders you make.'),
        position('What is White threatening?', { fen: PRED1 }, 'Black to move. If Black passed, White would play Qc8#. Your first job is to see that threat; only then can you choose a move that stops it.', [['f5', 'c8']], ['f5', 'c8']),
        exercise('m11-l1-x1', { fen: PRED1 }, 'White threatens Qc8#. Find the move that stops it and keeps the advantage.', ['Qe6'], 'Which piece can block or defend the c8 square while attacking something?', '`Qe6` covers c8 and keeps the queen active. The tempting `e6` also stops the mate, but the engine rates the result as clearly worse for Black.'),
      ],
      check: [
        pred('m11-l1-q1', 'What does White threaten in this position?', ['Qc8#', 'Qd7+', 'Qxf7+', 'Qxh7'], 0, 'Qc8# is checkmate: the other moves win material at best.', { fen: PRED1 }),
        tf('m11-l1-q2', 'You should look at your own plan before looking at your opponent’s.', false, 'Look at your opponent’s threats first.'),
      ],
    },
    {
      id: 'm11-l2',
      title: 'Candidate moves: choose three and compare',
      summary: 'Never play the first move you see. Find three, compare them and choose with a reason.',
      minutes: 10,
      objectives: ['List candidate moves systematically', 'Compare the results of each candidate', 'Avoid the “first move I see” trap'],
      blocks: [
        text('The candidate move method', ['Instead of playing the first move that looks good, list **three candidate moves**: forcing ones first (checks, captures, threats), then a solid improving move. For each, ask “what does my opponent do next?” and compare the resulting positions.'], ['List checks, captures and threats first.', 'Add a quiet improving move as a baseline.', 'For each candidate find the opponent’s best reply.', 'Choose the move whose worst reply is best.']),
        position('A double attack', { fen: 'rn4nr/3k2bp/p6p/4pp2/2Qp4/5P2/PP2P1PP/RN2KBNR w KQ - 3 18' }, 'White could play many moves, but one check attacks the king and the rook on a8 at once. A check is always a candidate.', [['c4', 'd5'], ['d5', 'a8']], ['c4', 'a8', 'd7']),
        exercise('m11-l2-x1', { fen: 'rn4nr/3k2bp/p6p/4pp2/2Qp4/5P2/PP2P1PP/RN2KBNR w KQ - 3 18' }, 'White to move. Find the check that wins the rook.', ['Qd5+'], 'The queen must give check and attack another piece on the same move.', '`Qd5+` attacks the king and the rook on a8 at the same time. The king must move and the queen takes the rook.'),
      ],
      check: [
        mc('m11-l2-q1', 'How many candidate moves should you consider?', ['At least three', 'Only one', 'All 30 legal moves', 'None'], 0, 'Three is a practical number: it forces you to compare.'),
        mc('m11-l2-q2', 'Which candidate moves do you list first?', ['Checks, captures and threats', 'Quiet pawn moves', 'Castling', 'Rook moves'], 0, 'Forcing moves can win or lose the game fastest.'),
      ],
    },
    {
      id: 'm11-l3',
      title: 'Checks, captures and threats (CCT)',
      summary: 'A forcing-moves checklist that makes calculation manageable.',
      minutes: 10,
      objectives: ['Apply CCT to both sides', 'Find forcing moves quickly', 'Use forcing moves to shorten calculation'],
      blocks: [
        text('CCT: the calculation checklist', ['Calculating every legal move is impossible. **CCT** narrows the search: first look at **Checks**, then **Captures**, then **Threats**. Forcing moves limit the opponent’s replies, so you can calculate them accurately. Do the same for the opponent’s forcing moves.'], ['Checks: the opponent must respond; few replies.', 'Captures: change the material balance; check what is defended.', 'Threats: moves that threaten mate or material.', 'Run CCT for both sides every move.']),
        position('Checks first', { fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4' }, 'White has one check that is also mate. Always scan the checks first.', [['h5', 'f7']], ['h5', 'f7']),
        exercise('m11-l3-x1', { fen: 'r1bqk1nr/pp1pnNp1/2p2Q2/3Bp3/1b2P1pP/8/PPPP1P2/RNB1K2R w KQkq - 1 12' }, 'Mate in two. Calculate with checks: which check starts it?', ['Nd6+'], 'The knight can give check and open the f-file for the queen.', '`Nd6+` forces `Bxd6`, Black’s most stubborn reply, and then `Qf7#` is checkmate. Every other defence mates even faster.'),
      ],
      check: [
        mc('m11-l3-q1', 'What does CCT stand for?', ['Checks, Captures, Threats', 'Castle, Capture, Trade', 'Control, Centre, Tempo', 'Check, Counter, Take'], 0, 'CCT is the checklist for forcing moves.'),
        tf('m11-l3-q2', 'You should run CCT only for your own moves.', false, 'Run it for the opponent as well, to see their threats.'),
      ],
    },
    {
      id: 'm11-l4',
      title: 'Calculating variations: one, two and three moves',
      summary: 'Visualise the board, follow the forcing line to the end and check the final position.',
      minutes: 11,
      objectives: ['Calculate a three-move forcing line', 'Visualise positions without moving the pieces', 'Check the final position before you play'],
      blocks: [
        text('How to calculate', ['Calculation is a skill that improves with practice. Start with one move: what happens after it? Then two moves, then three. Always **finish the line** and **evaluate the final position**: a line that ends with your queen hanging is a mistake.'], ['Visualise: imagine the board after each move.', 'Use a notation list: first move, reply, second move, reply.', 'Consider the opponent’s best reply, not their worst.', 'Stop when the position becomes quiet and evaluate it.']),
        exercise('m11-l4-x1', { fen: 'r1b1q1nr/p2kp2p/n6b/1NPP1pp1/Q5P1/P6N/3PPPRP/R1B1KB2 w Q - 1 15' }, 'Mate in three. Only one move starts the forced mate. Calculate the whole line.', ['c6+'], 'The first move must be a check that restricts the king.', '`c6+ Kd8 Qa5+ Nc7 Qxc7#`. Each check leaves the black king one move, so the line is completely forced and ends in checkmate.', { wrong: { Qxa6: 'Capturing the knight wins material but does not force mate. Look for the check that leads to mate in three.' } }),
        exercise('m11-l4-x2', { fen: 'r1bqk1nr/pp1pnNp1/2p2Q2/3Bp3/1b2P1pP/8/PPPP1P2/RNB1K2R w KQkq - 1 12' }, 'Mate in two again, but this time say the whole line in your head: your move, his only reply, mate.', ['Nd6+'], 'Name each reply before you play.', 'After `Nd6+` the only reply is `Bxd6`, then `Qf7#`. If you can name the full line before you play, you are calculating, not guessing.'),
      ],
      check: [
        mc('m11-l4-q1', 'When should you stop calculating a line?', ['When the position is quiet or the result is clear', 'After one move', 'Never', 'After 20 moves'], 0, 'Stop at a quiet position and evaluate it.'),
        mc('m11-l4-q2', 'Whose reply should you assume?', ['The opponent’s best reply', 'The worst reply', 'A random reply', 'No reply'], 0, 'Always assume your opponent finds the best defence.'),
      ],
    },
    {
      id: 'm11-l5',
      title: 'Evaluating the resulting position',
      summary: 'After you calculate, judge the position: material, king safety, activity and structure.',
      minutes: 10,
      objectives: ['List the four evaluation factors', 'Judge a position as equal, better or winning', 'Compare two candidate positions'],
      blocks: [
        text('Four factors', ['At the end of a calculated line, ask four questions: **Material** (who is ahead?), **King safety** (is either king exposed?), **Activity** (whose pieces are better placed?) and **Structure** (are there weaknesses or passed pawns?). Compare the resulting positions of your candidate moves and pick the best.'], ['Material is the easiest factor: count it first.', 'An exposed king often outweighs a pawn.', 'Active pieces are worth more than passive ones.', 'A passed pawn is a long-term advantage.']),
        position('A winning king-and-pawn ending', { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1' }, 'Material is only a single pawn, yet the position is completely winning because of **king activity**: White’s king stands in front of the pawn. Evaluation is more than counting material.', [['e6', 'e7']], ['e6', 'e5']),
        exercise('m11-l5-x1', { fen: 'r1b1kbnr/3p2p1/1p6/4p2p/1n2P3/3P1N2/RPPNKPPP/2B2B1R w - - 0 16' }, 'White to move. Win material: which capture is best?', ['Rxa8'], 'A rook can capture on the a-file: what is on a8?', '`Rxa8` wins a whole rook. After `Ne7` White has won the exchange and more, and the evaluation changes from equal to winning.'),
      ],
      check: [
        ev('m11-l5-q1', 'White has an extra pawn but the black king is active in front of it. Who is better?', ['White is winning', 'Black is better', 'It depends on whose king is more active', 'Equal always'], 2, 'King activity decides pawn endings.', { fen: '8/3k4/8/3PK3/8/8/8/8 b - - 0 1' }),
        mc('m11-l5-q2', 'Which factor is NOT part of a position evaluation?', ['The colour of the pieces', 'Material', 'King safety', 'Activity'], 0, 'The four factors are material, king safety, activity and structure.'),
      ],
    },
  ],
  assessment: [
    mc('m11-a1', 'What should you ask first?', ['What is my opponent threatening?', 'Which piece can I attack?', 'Can I castle?', 'Which pawn can I push?'], 0, 'Find the threats against you first.'),
    pred('m11-a2', 'White threatens…', ['Qc8#', 'Qd7+', 'Qxf7+', 'Qxh7'], 0, 'Qc8# is checkmate: the queen reaches c8 next to the king, and nothing can stop it.', { fen: PRED1 }),
    best('m11-a3', 'Stop the mate and keep the advantage.', { fen: PRED1 }, ['Qe6'], '`Qe6` covers c8 and keeps the queen active.'),
    mc('m11-a4', 'How many candidate moves should you list?', ['At least three', 'One', 'Ten', 'None'], 0, 'Three forces you to compare.'),
    best('m11-a5', 'Find the double-attack check.', { fen: 'rn4nr/3k2bp/p6p/4pp2/2Qp4/5P2/PP2P1PP/RN2KBNR w KQ - 3 18' }, ['Qd5+'], 'Check the king and attack the rook.'),
    mc('m11-a6', 'CCT stands for…', ['Checks, Captures, Threats', 'Castle, Centre, Trade', 'Counter, Capture, Take', 'Check, Control, Tempo'], 0, 'The forcing-moves checklist.'),
    best('m11-a7', 'Mate in two: find the first move.', { fen: 'r1bqk1nr/pp1pnNp1/2p2Q2/3Bp3/1b2P1pP/8/PPPP1P2/RNB1K2R w KQkq - 1 12' }, ['Nd6+'], 'A check that opens a line for the queen.'),
    best('m11-a8', 'Mate in three: find the first move.', { fen: 'r1b1q1nr/p2kp2p/n6b/1NPP1pp1/Q5P1/P6N/3PPPRP/R1B1KB2 w Q - 1 15' }, ['c6+'], 'Each check leaves the king one move.'),
    tf('m11-a9', 'You should assume the opponent makes their worst reply when calculating.', false, 'Always assume the best defence.'),
    mc('m11-a10', 'Which is one of the four evaluation factors?', ['King safety', 'The colour of the squares', 'The opening name', 'The move number'], 0, 'Material, king safety, activity and structure.'),
  ],
};
