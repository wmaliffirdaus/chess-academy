import type { Module } from '../../data/types';
import { best, demo, dm, exercise, mc, position, text, tf, pat } from '../helpers';

const IMMORTAL = ['e4', 'e5', 'f4', 'exf4', 'Bc4', 'Qh4+', 'Kf1', 'b5', 'Bxb5', 'Nf6', 'Nf3', 'Qh6', 'd3', 'Nh5', 'Nh4', 'Qg5', 'Nf5', 'c6', 'g4', 'Nf6', 'Rg1', 'cxb5', 'h4', 'Qg6', 'h5', 'Qg5', 'Qf3', 'Ng8', 'Bxf4', 'Qf6', 'Nc3', 'Bc5', 'Nd5', 'Qxb2', 'Bd6', 'Bxg1', 'e5', 'Qxa1+', 'Ke2', 'Na6', 'Nxg7+', 'Kd8', 'Qf6+', 'Nxf6', 'Be7#'];

export const module07: Module = {
  id: 'module-07',
  number: 7,
  title: 'Attacking Strategy',
  level: 'advanced',
  summary: 'How to attack the king: open lines, bring more attackers than there are defenders, sacrifice with a purpose and finish with mate.',
  objectives: [
    'Decide when an attack is justified',
    'Attack on the king-side and queen-side using pawn storms and open lines',
    'Coordinate pieces and create weaknesses',
    'Calculate sacrifices and build pressure',
    'Recognise mating opportunities and convert an initiative',
  ],
  passMark: 0.7,
  lessons: [
    {
      id: 'm07-l1',
      title: 'When and how to attack the king',
      summary: 'The conditions that make an attack work.',
      minutes: 10,
      objectives: ['List the conditions for a successful attack', 'Count attackers and defenders', 'Open lines toward the king'],
      blocks: [
        text('Attack only when the position justifies it', ['A king attack works when **your pieces are more active near his king than his pieces are**. The classic ingredients are: a lead in development, an open or half-open file toward the king, a weakened pawn shield and more attackers than defenders in the zone.'], ['Count: how many of my pieces can join the attack in 2–3 moves? How many defenders does he have?', 'Open lines: files and diagonals toward the king with pawn breaks.', 'Do not attack with just two pieces unless you can see a forced win.'], 'If the attack fails, you will have weakened your own king and lost time. Attack only after you have solid reasons to do so, and keep your own king safe.'),
        demo('King in the centre: the Légal trap', 'A king that has not castled is the best target. Look for the sacrifice.', dm('e4|The centre.', 'e5|Black copies.', 'Nf3|Attacks e5.', 'd6|Defends solidly.', 'Bc4|Aims at f7.', 'Bg4|Pins the knight but neglects safety.', 'Nc3|Develops.', 'g6|Careless.', 'Nxe5|The sacrifice: Black cannot take the queen without being mated.', 'Bxd1|Black takes the queen out of greed.', 'Bxf7+|Check! The king must go to e7.', 'Ke7|The only legal move.', 'Nd5#|Mate! Three minor pieces cover every square: development plus an uncastled king beats a queen.')),
        exercise('m07-l1-x1', { moves: ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6'] }, 'Black has ignored king safety. Find the knight sacrifice that wins by force.', ['Nxe5'], 'Take the pawn with the knight: the bishop can take the queen, but what happens next?', '`Nxe5!` threatens to take on g4 and also sets the Légal trap: if …Bxd1, then Bxf7+ Ke7 Nd5#. An uncastled king and undeveloped pieces made the sacrifice work.'),
      ],
      check: [
        mc('m07-l1-q1', 'When is a king attack justified?', ['When you have more attackers than he has defenders in the area', 'Whenever you have a queen', 'Only on move 1', 'Never'], 0, 'Count pieces around the king.', 'Some players attack without a concrete reason, then run out of pieces.'),
        mc('m07-l1-q2', 'What is the most common target of an attack?', ['A king that has not castled or whose shelter is damaged', 'A well-defended castled king', 'A passed pawn', 'A knight on the rim'], 0, 'A king in the centre or with a broken shelter is a prime target.'),
      ],
    },
    {
      id: 'm07-l2',
      title: 'Pawn storms and opposite-side castling',
      summary: 'Throwing pawns at the king when the kings are on opposite wings.',
      minutes: 10,
      objectives: ['Recognise opposite-side castling', 'Run a pawn storm with support', 'Use open files after the pawns have broken through'],
      blocks: [
        text('Opposite-side castling means a race', ['When the kings castle on opposite sides, each player can throw his pawns at the enemy king without weakening his own, because his own king is on the other wing. The result is a **race**: whoever opens lines first usually wins. Speed, not caution, is the key.']),
        demo('The Yugoslav Attack in the Dragon Sicilian', 'White castles queenside and attacks the kingside with h4–h5. Black castles kingside and counter-attacks on the c-file.', dm('e4|The centre.', 'c5|The Sicilian.', 'Nf3|Develops.', 'd6|Supports e5.', 'd4|Opens the centre.', 'cxd4|Exchange.', 'Nxd4|Recapture.', 'Nf6|Black develops with an attack on e4.', 'Nc3|Defends e4.', 'g6|The Dragon: the bishop will go to g7 and aim along the long diagonal.', 'Be3|White prepares queenside castling and the pawn storm.', 'Bg7|The dragon bishop.', 'f3|White supports e4 and prepares Qd2 and long castling.', 'O-O|Black castles on the kingside.', 'Qd2|The queen eyes h6 and prepares O-O-O.', 'Nc6|Develops and pressures d4.', 'Bc4|Controls the diagonal.', 'Bd7|Prepares …Rc8 for the counter-attack.', 'O-O-O|Opposite-side castling: the race begins.', 'Rc8|Black puts the rook on the c-file against the white king.', 'Bb3|The bishop retreats so that the c-file attack is slower.', 'Ne5|The knight takes a central square.', 'h4|The pawn storm starts: h4–h5 will open the h-file against the king.', 'h5|Black tries to stop it, but White continues.', 'Bg5|Adds pressure on f6 and threatens to win material.')),
        exercise('m07-l2-x1', { moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'f3', 'O-O', 'Qd2', 'Nc6', 'Bc4', 'Bd7', 'O-O-O', 'Rc8', 'Bb3', 'Ne5'] }, 'You have castled long and Black has castled short. Start the pawn storm.', ['h4'], 'The h-pawn will open a file against the black king.', '`h4` begins the pawn storm. White threatens h5 and hxg6 to open the h-file for the rook. Both sides are racing, so pace is everything.', { noEngine: true }),
      ],
      check: [
        mc('m07-l2-q1', 'Why is a pawn storm safe in opposite-side castling?', ['Your own king is on the other wing, so the advance does not weaken it', 'Pawns are free to move', 'It always wins', 'The queen defends'], 0, 'The advance weakens only the squares near the enemy king.'),
        tf('m07-l2-q2', 'In a pawn race you should play slowly and carefully.', false, 'Speed decides: the first to open lines usually wins.'),
      ],
    },
    {
      id: 'm07-l3',
      title: 'Creating weaknesses and coordinating pieces',
      summary: 'Bring every piece into the attack, and use rook lifts and open files.',
      minutes: 9,
      objectives: ['Coordinate rooks, queen and minor pieces', 'Use a rook lift', 'Open the h-file with a pawn break'],
      blocks: [
        text('Every piece must attack', ['Attacks fail because a piece is left out. Before launching a decisive blow, check that **every piece** is doing something useful, especially the rooks, which are often the last to join. Open a file toward the king with a pawn break, then place a rook on it: that is the usual recipe.'], ['**Rook lift:** bring a rook to the third rank via a pawn gap, then swing it sideways to the kingside.', '**Queen and bishop battery:** put the queen in front of a bishop on the same diagonal.', '**Open the file** with a pawn push or a sacrifice.']),
        position('Queen and bishop battery', { fen: '5rk1/5ppp/8/8/8/3B4/2Q2PPP/5RK1 w - - 0 1' }, 'The queen stands behind the bishop on the same diagonal (b1–h7). Together they aim at the h7 pawn next to the king: a battery adds the strength of two pieces to the same target.', [['d3', 'h7'], ['c2', 'd3']], ['d3', 'c2']),
        exercise('m07-l3-x1', { moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'g6', 'Be3', 'Bg7', 'f3', 'O-O', 'Qd2', 'Nc6', 'Bc4', 'Bd7', 'O-O-O', 'Rc8', 'Bb3', 'Ne5', 'h4', 'h5'] }, 'Bring a minor piece to attack the knight on f6, a defender of Black’s king.', ['Bg5'], 'A bishop on the g5 square pins the knight.', '`Bg5` attacks the f6 knight, one of the main defenders of Black’s king. If the knight is exchanged or pinned, the h-file attack becomes decisive. Every attacking piece should target a defender or a weakness.', { noEngine: true }),
      ],
      check: [
        mc('m07-l3-q1', 'What is a rook lift?', ['Moving a rook up to the third rank so it can swing to the attack', 'Capturing with a rook', 'Castling', 'A rook pin'], 0, 'The rook travels to another wing along the third rank.'),
        mc('m07-l3-q2', 'Why open a file toward the enemy king?', ['So your rooks can join the attack', 'To trade queens', 'To block the bishop', 'It is required by the rules'], 0, 'Open files are highways for the rooks.'),
      ],
    },
    {
      id: 'm07-l4',
      title: 'Sacrifices and building attacking pressure',
      summary: 'When to give up material for the initiative: the Immortal Game.',
      minutes: 12,
      objectives: ['Classify sacrifices by purpose', 'Follow a famous attacking game', 'Calculate a forcing finish'],
      blocks: [
        text('A sacrifice has to buy something', ['A sacrifice gives up material for a concrete reward: an open king, a mating attack, tempo, or a positional advantage. Always know what you are buying. **Calculate to the end** before you sacrifice: if the opponent can decline, or if you run out of attackers, the sacrifice fails.']),
        demo('The Immortal Game (Anderssen–Kieseritzky, 1851)', 'White sacrifices a bishop, both rooks and the queen to checkmate with three minor pieces. Notes mark the main ideas.', IMMORTAL.map((san) => ({ san, note: '' })).map((m, i) => ({
          san: m.san,
          note: [
            'White opens the game in the classic way.', 'Black replies.', 'The King’s Gambit: White offers a pawn for quick development and an open f-file.', 'Black accepts the gambit pawn.', 'The bishop eyes f7, the weakest point.', 'Black gives check, preventing White from castling.', 'White forgoes castling to keep the bishop on c4, a bold choice.', 'Black counter-sacrifices a pawn to get the bishop with tempo.', 'White accepts.', 'Black develops and attacks g4.', 'White develops, defending the kingside.', 'The queen retreats and eyes h-file pressure.', 'White supports e4.', 'Black attacks the f4 pawn.', 'The knight blocks the queen’s attack on the long diagonal.', 'The queen escapes.', 'The knight jumps to f5, attacking g7 and the queen.', 'Black defends.', 'The g-pawn advances to chase the knight.', 'The knight attacks g4.', 'The rook joins the attack along the g-file.', 'Black grabs a second pawn.', 'The h-pawn continues the storm.', 'The queen attacks the h5 pawn.', 'The attack keeps going.', 'Black returns to the long diagonal.', 'The queen defends and eyes f7.', 'The knight retreats.', 'The bishop recaptures with a threat.', 'The queen attacks the bishop.', 'The knight develops with a threat.', 'Black attacks the king’s defences.', 'The knight jumps to d5: a quiet strong move.', '**Queen grab:** Black takes b2, attacking the rook on a1.', '**The first rook sacrifice:** White ignores the threat.', 'Black takes the rook on g1.', 'e5! cuts the queen off from the kingside.', 'Black takes the second rook with check.', 'The king steps aside.', 'The knight reroutes toward the defence.', 'The knight sacrifices itself at g7 with check.', 'The king is forced into the centre.', '**The queen sacrifice:** the queen gives check.', 'Black must take the queen.', 'Checkmate! The bishop mates on e7, supported by the knight on d5 and the pawn on e5.',
          ][i],
        })) ),
        exercise('m07-l4-x1', { moves: IMMORTAL.slice(0, -3) }, 'You are Anderssen. Find the queen sacrifice that forces mate in two.', ['Qf6+'], 'A queen check forces the knight to capture, opening the e7 square for a bishop.', '`Qf6+!` Nxf6 `Be7#`: three minor pieces (bishop on e7, knights on d5 and g7) deliver the final blow. The sacrifices opened lines and deflected defenders. This is called “the Immortal Game”.'),
      ],
      check: [
        pat('m07-l4-q1', 'The queen sacrifices herself to force a knight to take, which allows a bishop to mate. What is the principle?', ['Deflection', 'Zwischenzug', 'Stalemate', 'En passant'], 0, 'The queen deflected the only defender of the key square.'),
        mc('m07-l4-q2', 'Before sacrificing, you must…', ['Calculate the forcing line to the end', 'Trade pieces', 'Castle', 'Offer a draw'], 0, 'A sacrifice without calculation is a gamble.'),
      ],
    },
    {
      id: 'm07-l5',
      title: 'Recognising mating opportunities and converting an initiative',
      summary: 'Spot a mate a move early, and keep the initiative once you have it.',
      minutes: 9,
      objectives: ['See mating patterns before they appear', 'Use a ladder mate with two rooks', 'Convert an initiative into material or mate'],
      blocks: [
        text('Mate is a pattern game', ['After you have studied the patterns (Module 5), look for the **motif** whenever the enemy king is short of flight squares. Typical triggers: the king’s own pieces block it, a rook can reach the back rank, a queen can reach a square next to the king supported by another piece.'], ['**Initiative** means making threats that the opponent has to answer. Keep making them: each forcing move prevents him from organising a defence.', 'When you cannot find a decisive blow, improve a piece with a threat attached.']),
        exercise('m07-l5-x1', { fen: 'k7/8/8/8/8/8/7R/6RK w - - 0 1' }, 'Two rooks and a king against a lone king. Make the first move of a mate in two by confining the king.', ['Rg7', 'Rh7', 'Rb1', 'Rb2'], 'Put one rook on the seventh rank (or b-file) to cut off the king.', 'A rook on the 7th rank takes the king’s escape squares away. After the king moves, the second rook delivers mate on the back rank. This is the “ladder mate”.', { noEngine: true }),
        exercise('m07-l5-x2', { fen: '6k1/8/5B2/8/8/8/6Q1/6K1 w - - 0 1' }, 'Mate in one: your bishop supports a queen move.', ['Qg7#'], 'The queen must land next to the king and be protected by the bishop.', '`Qg7#`: the queen is protected by the bishop, covers every flight square, and the king cannot capture her.'),
      ],
      check: [
        mc('m07-l5-q1', 'What is the initiative?', ['The ability to make threats the opponent must answer', 'The right to move first', 'A pawn lever', 'A draw offer'], 0, 'Keeping the initiative prevents the opponent from organising a defence.'),
        best('m07-l5-q2', 'Find the checkmate.', { fen: '6k1/8/5B2/8/8/8/6Q1/6K1 w - - 0 1' }, ['Qg7#'], 'The bishop supports the queen, so the king cannot take her.'),
      ],
    },
  ],
  assessment: [
    mc('m07-a1', 'When should you attack the king?', ['When you have more attackers than he has defenders nearby', 'At once, always', 'Only after trading queens', 'Never'], 0, 'Count attackers and defenders before you commit.'),
    best('m07-a2', 'Légal’s Mate setup: sacrifice the knight on e5!', { moves: ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6'] }, ['Nxe5'], 'If Black takes the queen, Bxf7+ and Nd5# follow.'),
    mc('m07-a3', 'In opposite-side castling the correct attitude is…', ['Speed: open lines before the enemy does', 'Caution', 'Trade queens', 'Avoid pawn moves'], 0, 'Both sides race to open lines against the enemy king, so speed matters most.'),
    mc('m07-a4', 'What is a rook lift?', ['Bringing a rook to the third rank to swing to the attack', 'A rook capture', 'A pin', 'Promotion'], 0, 'The rook travels along the third rank.'),
    best('m07-a5', 'Find the queen sacrifice leading to mate in two (Immortal Game).', { moves: IMMORTAL.slice(0, -3) }, ['Qf6+'], 'Qf6+ Nxf6 Be7# is a deflection followed by mate.'),
    mc('m07-a6', 'Why must you calculate before a sacrifice?', ['The opponent may have a way to decline or defend', 'It is a rule', 'To save time', 'To trade queens'], 0, 'Unsound sacrifices lose material.'),
    mc('m07-a7', 'Which is the best target for an attack?', ['A king stuck in the centre with undeveloped pieces', 'A castled king with all pieces at home', 'A rook', 'A pawn on a2'], 0, 'The uncastled king with undeveloped pieces is the best target.'),
    best('m07-a8', 'Queen and bishop battery: find mate in one.', { fen: '6k1/8/5B2/8/8/8/6Q1/6K1 w - - 0 1' }, ['Qg7#'], 'The bishop protects the queen on g7.'),
    tf('m07-a9', 'You should attack with just two pieces if the other pieces are already developed.', false, 'Two attackers are rarely enough: bring more pieces first.'),
    mc('m07-a10', 'To keep the initiative you should…', ['Keep making threats', 'Retreat', 'Offer a draw', 'Play quietly'], 0, 'Forcing moves keep the opponent busy.'),
  ],
};
