import type { Module } from '../../data/types';
import { best, demo, dm, ev, exercise, mc, position, text, tf } from '../helpers';

const RUY = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Be7', 'Re1', 'b5', 'Bb3', 'd6', 'c3', 'O-O'];
const FRIED = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5'];

export const module12: Module = {
  id: 'module-12',
  number: 12,
  title: 'Advanced Thinking and Game Analysis',
  level: 'advanced',
  summary: 'Plan, prevent, trade wisely, manage the clock, then analyse your own games to learn from your mistakes and build a personal improvement plan.',
  objectives: [
    'Make strategic plans and use prophylactic thinking',
    'Decide when to exchange pieces and manage risk',
    'Manage time and play under time pressure',
    'Recognise recurring patterns in your own games',
    'Analyse games, understand engine evaluations and build an improvement plan',
  ],
  passMark: 0.7,
  lessons: [
    {
      id: 'm12-l1',
      title: 'Strategic planning and prophylaxis',
      summary: 'Pick a plan from the position, and stop your opponent’s plan before it starts.',
      minutes: 10,
      objectives: ['Make a plan from the pawn structure and piece placement', 'Use prophylaxis: prevent the opponent’s idea', 'Recognise a prophylactic move'],
      blocks: [
        text('A plan has three parts', ['A plan is not a single move. It answers three questions: **What does the pawn structure tell me?** (where are the open files and weak squares?), **Which pieces are badly placed?** and **What is my opponent trying to do?** The last is the heart of **prophylaxis**: making a quiet move whose job is to stop your opponent’s plan.'], ['Look at the pawn structure: it tells you where to attack.', 'Improve your worst-placed piece.', 'Ask what your opponent wants, then prevent it.']),
        position('A prophylactic move', { moves: RUY }, 'Black’s plan is …Bg4, pinning the knight on f3. White’s next move, h3, looks slow but prevents it. This is prophylaxis: stopping the opponent’s idea before it begins.', [['c8', 'g4']], ['g4', 'h3']),
        exercise('m12-l1-x1', { moves: RUY }, 'White to move in the Closed Ruy Lopez. Black wants …Bg4: choose a move that prevents it and keeps the position solid.', ['h3', 'd4'], 'A pawn move on the kingside takes the g4 square away from the bishop.', '`h3` takes g4 away, so Black’s bishop has to find a different job. It is a typical prophylactic move in the Ruy Lopez. (`d4` is also fine and also fights for the centre.)'),
      ],
      check: [
        mc('m12-l1-q1', 'What is prophylaxis?', ['A move that prevents the opponent’s plan', 'A forcing attack', 'A sacrifice', 'Castling'], 0, 'Prophylaxis means stopping your opponent’s idea before it starts.'),
        mc('m12-l1-q2', 'Where does a plan begin?', ['In the pawn structure and the placement of the pieces', 'With the clock', 'With the queen', 'With a sacrifice'], 0, 'The structure tells you where to play.'),
      ],
    },
    {
      id: 'm12-l2',
      title: 'Exchange decisions and risk management',
      summary: 'Trade pieces for a reason and take risks only when the reward justifies them.',
      minutes: 10,
      objectives: ['Decide which pieces to trade', 'Avoid unnecessary risks when ahead', 'Take calculated risks when behind'],
      blocks: [
        text('Trade with a purpose', ['Every exchange changes the position. Ask: **Does this trade my worst piece for his best?** **Does it relieve pressure or remove an attacker?** **Does it leave me with a better pawn structure?** Trade when ahead, avoid trades when attacking, and trade pieces that defend.'], ['When ahead, trade pieces (not pawns).', 'When attacking, keep pieces on.', 'Trade your bad bishop for his good knight.', 'When behind, avoid trades and keep tension.']),
        text('Risk management', ['Chess is a game of risk. When you are better, **minimise risk**: simplify, avoid tricks, keep the king safe. When you are worse, **maximise complexity** and create chances. Do not gamble when you are winning.'], ['Ahead: play safe, trade, avoid complications.', 'Behind: create counterplay, keep pieces, avoid simplification.', 'Equal: play the plan that fits the position.']),
        exercise('m12-l2-x1', { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'd4', 'exd4', 'Nxd4', 'Nf6', 'Nxc6', 'bxc6', 'e5', 'Qe7', 'Qe2', 'Nd5', 'c4', 'Ba6'] }, 'White to move in the Scotch Game. Develop with a move that keeps the position solid.', ['b3'], 'The bishop on a6 is annoying: support the pawn that controls the diagonal.', '`b3` supports the c4 pawn and prepares to develop the bishop on b2. A quiet, safe move: low risk, good structure.'),
      ],
      check: [
        mc('m12-l2-q1', 'When you are winning you should usually…', ['Simplify and avoid risks', 'Complicate the position', 'Sacrifice your queen', 'Offer a draw'], 0, 'Trade pieces, keep the king safe and convert.'),
        mc('m12-l2-q2', 'When you are worse you should often…', ['Keep pieces on and create complications', 'Trade everything', 'Resign', 'Castle immediately'], 0, 'Complexity gives chances.'),
      ],
    },
    {
      id: 'm12-l3',
      title: 'Time management and playing under pressure',
      summary: 'Spend your time on the critical moments and keep calm when the clock is short.',
      minutes: 8,
      objectives: ['Divide the clock between opening, middlegame and endgame', 'Recognise critical moments worth extra time', 'Keep a routine under time pressure'],
      blocks: [
        text('Time is a resource', ['A game has **a few critical moments** and many routine ones. Play routine moves quickly, so you have time for the critical ones: a sacrifice, an exchange decision, a position where the pawn structure changes.'], ['Opening moves you know: play fast.', 'Spend time when the position changes: captures, pawn breaks, sacrifices.', 'Do not try to calculate everything: choose three candidates and stop.', 'Leave yourself at least a few minutes for the endgame.']),
        text('Under time pressure', ['When the clock is short, **simplify your routine**: check CCT quickly, avoid long calculations, prefer solid moves and keep your king safe. Practise with a clock so that the routine becomes automatic.'], ['Play forcing moves: they limit the opponent’s replies.', 'Avoid tactics you cannot calculate.', 'Do not panic: a calm routine beats a fast guess.']),
        exercise('m12-l3-x1', { fen: 'rnb4r/3k3p/ppp1q1pn/3P4/3PQ3/b3B2P/1PK1PPP1/1R3BNR b - - 1 15' }, 'Under time pressure, play the forcing move: a check that wins material.', ['Qxe4+'], 'Checks and captures first: is there a capture that is also a check?', '`Qxe4+` captures the queen with check: forcing and winning. When the clock is short, forcing moves are the safest choice.'),
      ],
      check: [
        mc('m12-l3-q1', 'Where should you spend the most time?', ['On the critical moments', 'On the first move', 'Equally on all moves', 'On castling'], 0, 'A few moments decide the game.'),
        mc('m12-l3-q2', 'Which is a good habit under time pressure?', ['Play forcing, solid moves and run CCT quickly', 'Calculate everything', 'Resign', 'Play at random'], 0, 'A calm routine beats a fast guess.'),
      ],
    },
    {
      id: 'm12-l4',
      title: 'Analysing your own games',
      summary: 'Play, save, review: find the critical moment, the mistake and the lesson.',
      minutes: 10,
      objectives: ['Review a game in four steps', 'Identify the critical moment', 'Write down a lesson'],
      blocks: [
        text('A four-step review', ['The fastest way to improve is to analyse **your own games**. After each game: (1) **Find the critical moment**: where did the evaluation change? (2) **Find the mistake**: what did you miss? (3) **Find the pattern**: have you made this mistake before? (4) **Write the lesson**: one sentence.'], ['Use the Play → Game history screen to import or save a game and run the analysis.', 'Check inaccuracies, mistakes and blunders: understand why before looking at the best move.', 'Look for recurring patterns: hanging pieces, missed forks, weak openings.']),
        demo('Critical moment: the Fried Liver Attack', 'Black’s 5…Nxd5 looks natural, but it is the mistake: it allows a famous sacrifice.', dm('e4|The centre.', 'e5|Mirror.', 'Nf3|Attacks e5.', 'Nc6|Defends.', 'Bc4|Eyes f7.', 'Nf6|The Two Knights Defence.', 'Ng5|Double attack on f7.', 'd5|The correct counterattack.', 'exd5|White takes the pawn.', 'Nxd5|The critical moment. Natural, but it allows a strong sacrifice.', 'Nxf7|The Fried Liver Attack: the knight takes f7 and drags the king out.', 'Kxf7|The king must take.', 'Qf3+|Check: the king is exposed.', 'Ke6|The king walks into the centre.')),
        exercise('m12-l4-x1', { moves: FRIED }, 'You are White at the critical moment. Which sacrifice punishes Black’s natural-looking move?', ['Nxf7'], 'The knight can attack the square next to the king and the rook at once.', '`Nxf7!` is the Fried Liver Attack: after `Kxf7` the queen checks on f3 and the black king is dragged into the open.', { wrong: { d4: 'This is also good, but it misses the strongest idea. Look for a sacrifice at f7.' } }),
      ],
      check: [
        mc('m12-l4-q1', 'What is the critical moment of a game?', ['The move where the evaluation changed', 'The last move', 'The first move', 'The castling move'], 0, 'It is the point where the game turned.'),
        tf('m12-l4-q2', 'You should look at the engine’s best move before trying to understand your own mistake.', false, 'First ask yourself why the move was a mistake; then compare with the engine.'),
      ],
    },
    {
      id: 'm12-l5',
      title: 'Engine evaluations and your improvement plan',
      summary: 'Read an evaluation correctly, learn from mistakes and write a plan you can follow.',
      minutes: 10,
      objectives: ['Interpret an engine evaluation', 'Avoid over-trusting small differences', 'Build a personal improvement plan'],
      blocks: [
        text('Reading an engine evaluation', ['An evaluation is measured in **pawns**: +1.0 means White is about one pawn ahead in value. Roughly: **0.0 to ±0.3** is equal; **±0.5 to ±1.0** is a clear edge; **±2.0 or more** is a big advantage; a **mate score** means a forced checkmate. Remember that the engine assumes perfect play: a +0.5 position can still be hard to win for humans.'], ['Small differences (±0.3) matter less than understanding the plan.', 'Compare the evaluation before and after your move to see how much it changed.', 'Look at the best line, not only the score.']),
        position('Evaluations in context', { fen: '8/5kb1/8/4P3/3K4/5B2/8/8 w - - 0 1' }, 'White is a pawn up here, but the engine says the position is equal because the bishops have opposite colours. An evaluation is more than counting material.', [['f3', 'd5']], ['f3', 'g7']),
        text('Build your improvement plan', ['Write a plan with three parts: **Strengths** (what do you do well?), **Weaknesses** (which mistakes repeat?) and **Training** (what will you practise each week?). Use the app: tactics puzzles for missed tactics, the opening trainer for early mistakes, endgame challenges for converting, and game analysis to find the next weakness.'], ['Daily: 10 minutes of tactics.', 'Weekly: review one game with the analysis tool.', 'Monthly: choose one opening or endgame to learn properly.', 'Track your accuracy in the Profile screen.']),
      ],
      check: [
        ev('m12-l5-q1', 'The engine shows 0.0 but White has an extra pawn. What is the likely reason?', ['Opposite-coloured bishops make the position a draw', 'The engine is broken', 'White is losing', 'The pawn is not real'], 0, 'Opposite-coloured bishops often draw even a pawn up.', { fen: '8/5kb1/8/4P3/3K4/5B2/8/8 w - - 0 1' }),
        mc('m12-l5-q2', 'A good improvement plan has…', ['Strengths, weaknesses and a weekly training routine', 'Only openings', 'Only tactics', 'No routine'], 0, 'Name what you do well, what repeats and how you will train.'),
      ],
    },
  ],
  assessment: [
    mc('m12-a1', 'Prophylaxis means…', ['Preventing the opponent’s plan', 'Attacking the king', 'Trading queens', 'Castling'], 0, 'Stop their idea before it starts.'),
    best('m12-a2', 'Closed Ruy Lopez: stop …Bg4 with a quiet move.', { moves: RUY }, ['h3', 'd4'], '`h3` takes the g4 square away from the bishop.'),
    mc('m12-a3', 'When ahead you should…', ['Simplify and keep the king safe', 'Complicate', 'Attack at any cost', 'Offer a draw'], 0, 'Trade pieces and avoid risk.'),
    mc('m12-a4', 'Where should you spend the most clock time?', ['On critical moments', 'On the first move', 'On castling', 'Evenly on all moves'], 0, 'A few moments decide the game.'),
    best('m12-a5', 'Under time pressure, play the forcing capture.', { fen: 'rnb4r/3k3p/ppp1q1pn/3P4/3PQ3/b3B2P/1PK1PPP1/1R3BNR b - - 1 15' }, ['Qxe4+'], 'Captures with check are safe and strong.'),
    best('m12-a6', 'Find the critical sacrifice.', { moves: FRIED }, ['Nxf7'], 'The Fried Liver Attack.'),
    mc('m12-a7', 'An engine score of +1.0 means…', ['White is about a pawn ahead in value', 'White has won', 'Black is better', 'The game is drawn'], 0, 'The score is measured in pawns.'),
    tf('m12-a8', 'A position with an extra pawn is always winning.', false, 'Opposite-coloured bishops and fortresses can draw.'),
    mc('m12-a9', 'What is the first step in reviewing a game?', ['Find the critical moment', 'Read the engine’s best move', 'Delete the game', 'Count the moves'], 0, 'Find where the evaluation changed.'),
    mc('m12-a10', 'A personal improvement plan should include…', ['Strengths, weaknesses and training', 'Only opening names', 'Nothing', 'Only endgames'], 0, 'A plan names what you will practise.'),
  ],
};
