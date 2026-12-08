import type { Module } from '../../data/types';
import { best, demo, dm, exercise, mc, position, text, tf } from '../helpers';

const TWO_KNIGHTS = ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Na5', 'Bb5+', 'c6'];
const BERLIN = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'O-O', 'Nxe4', 'd4', 'Nd6', 'Bxc6', 'dxc6', 'dxe5', 'Nf5'];

export const module08: Module = {
  id: 'module-08',
  number: 8,
  title: 'Defensive Strategy',
  level: 'advanced',
  summary: 'How to survive pressure: spot threats early, meet them with the right type of defence, simplify, counterattack and use resources like stalemate.',
  objectives: [
    'Recognise opponent threats before they happen',
    'Choose between moving, protecting, blocking, capturing and counterattacking',
    'Simplify with queen exchanges and piece trades',
    'Create counterplay instead of only defending',
    'Use defensive resources in difficult positions',
  ],
  passMark: 0.7,
  lessons: [
    {
      id: 'm08-l1',
      title: 'Recognise the threat before you move',
      summary: 'The question that prevents most blunders: what does my opponent want to do next?',
      minutes: 9,
      objectives: ['Ask what the opponent threatens on every move', 'Spot mate threats on the king', 'Find the move that parries a threat'],
      blocks: [
        text('Defence starts with a question', ['Before every move, imagine you could pass. **What would your opponent play?** If the answer is a capture, a check or a mating move, you must deal with it before you do anything else.'], ['Look for checks, captures and threats **against you** (the same CCT you use for your own attacks).', 'Check each of your pieces: is it attacked? is it defended?', 'Check your king: could a queen or rook check become mate?'], 'This habit alone stops most beginner losses. The Think Like Your Opponent trainer in Practice trains exactly this.'),
        demo('Scholar’s Mate threat and the right defence', 'White’s queen and bishop aim at f7. The correct defence deals with the threat while developing.', dm('e4|White takes the centre.', 'e5|Black takes space too.', 'Bc4|The bishop looks at f7.', 'Nc6|Develops.', 'Qh5|The queen joins: Qxf7# is threatened.', 'g6|Defends f7 by attacking the queen. It must move.', 'Qd1|The queen retreats: White has gained nothing.', 'Nf6|Black develops with a lead.', 'Nc3|White develops.', 'Bg7|Black’s bishop finds a strong diagonal.')),
        exercise('m08-l1-x1', { moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5'] }, 'White threatens Qxf7#. Defend with a move that also develops or attacks.', ['g6', 'Qe7', 'Nh6'], 'Block the queen’s line or protect f7 with a move that gains time.', '`g6` attacks the queen so it has to move, and it opens the g7 bishop. `Qe7` and `Nh6` also cover f7. `Nf6?` fails to `Qxf7#` because the knight does not protect f7.', { wrong: { Nf6: 'This attacks the queen, but it does not defend f7: `Qxf7#` is checkmate because the bishop on c4 protects the queen.' } }),
        exercise('m08-l1-x2', { fen: 'r1b1k1nr/1ppp1ppp/8/2b1pn1P/1p2P2q/P2B4/2PP1PPR/RNBQK1N1 w Qkq - 2 12' }, 'Black’s queen on h4 threatens Qxf2#. Remove the attacker.', ['Rxh4'], 'Look at the piece that creates the threat: can you capture it?', '`Rxh4` removes the attacking queen, which is the cleanest defence. The knight recapture on h4 costs Black the queen for a rook.'),
      ],
      check: [
        mc('m08-l1-q1', 'What is the first question to ask before every move?', ['What is my opponent threatening?', 'Can I castle?', 'Can I trade queens?', 'Which pawn can I push?'], 0, 'Find the opponent’s threat first, then choose your move.'),
        tf('m08-l1-q2', 'A move that attacks the enemy queen always defends against a mate threat.', false, 'Attacking the queen is not enough if the mating move is still available. Check that the threat is actually stopped.'),
      ],
    },
    {
      id: 'm08-l2',
      title: 'Five ways to meet a threat',
      summary: 'Move away, protect, block, capture the attacker or counterattack: choose the best for the position.',
      minutes: 9,
      objectives: ['List the five ways to meet a threat', 'Choose a defence that also improves the position', 'Avoid passive defence when an active one exists'],
      blocks: [
        text('Five ways to meet a threat', ['Whenever a piece is attacked or a threat appears you have **five options**. Good players run through all of them and pick the one that also does something useful.'], ['**Move away** the attacked piece.', '**Protect** it with another piece or pawn.', '**Block** the line of attack by interposing a piece.', '**Capture** the attacking piece.', '**Counterattack**: make a bigger threat of your own.'], 'Prefer the option that develops a piece or improves your position. A defence that costs time gives your opponent the initiative.'),
        position('Move away with a gain of time', { moves: ['e4', 'Nf6', 'e5'] }, 'White’s pawn attacks the knight. Moving the knight away to the central square d5 also puts it where it eyes the centre.', [['e5', 'f6'], ['f6', 'd5']], ['f6']),
        exercise('m08-l2-x1', { moves: ['e4', 'Nf6', 'e5'] }, 'Your knight is attacked by a pawn. Move it to the best square.', ['Nd5'], 'The centre is the best place for a knight that must move.', '`Nd5` is the main line of Alekhine’s Defence: the knight stays in the centre. `Ng8` loses time by retreating to the start square.', { wrong: { Ng8: 'This is safe but passive: you lose all the time you spent developing the knight.' } }),
      ],
      check: [
        mc('m08-l2-q1', 'Which of these is NOT one of the five ways to meet a threat?', ['Resign', 'Move away', 'Block', 'Counterattack'], 0, 'The five ways are: move away, protect, block, capture the attacker, counterattack.'),
        mc('m08-l2-q2', 'Which is usually best?', ['The defence that also improves your position', 'The one that moves the king', 'The one that loses a tempo', 'Always retreating'], 0, 'Active, useful defences keep the initiative.'),
      ],
    },
    {
      id: 'm08-l3',
      title: 'Simplify: trades and queen exchanges',
      summary: 'When you are under pressure, trading attackers or the queens removes the danger.',
      minutes: 9,
      objectives: ['Explain why trading the attacking pieces reduces danger', 'Know when an early queen exchange is useful', 'Recognise the Berlin Defence idea'],
      blocks: [
        text('Trade the pieces that attack you', ['Attacks need pieces. If you trade the attackers, especially the **queen**, the attack disappears. This is **simplification**.'], ['Trade the most dangerous attacker first.', 'A queen exchange also removes tactical tricks against your king.', 'Do not simplify into a lost endgame: check that the resulting position is safe.']),
        demo('The Berlin Defence: Black trades queens early', 'Black accepts a slightly worse but very solid endgame instead of facing White’s attack.', dm('e4|The centre.', 'e5|Mirror.', 'Nf3|Attacks e5.', 'Nc6|Defends.', 'Bb5|The Ruy Lopez.', 'Nf6|The Berlin Defence.', 'O-O|White castles.', 'Nxe4|Black takes the pawn.', 'd4|White opens the centre.', 'Nd6|The knight retreats and attacks the bishop.', 'Bxc6|Doubles Black’s pawns.', 'dxc6|Black recaptures.', 'dxe5|White regains the pawn.', 'Nf5|The knight steps aside and eyes the centre squares.', 'Qxd8+|Queens come off.', 'Kxd8|The kings are safe and the endgame is solid.')),
        exercise('m08-l3-x1', { moves: BERLIN }, 'White to move. Trade queens to reach the safe, simplified position.', ['Qxd8+'], 'The queens face each other on the d-file.', '`Qxd8+` forces `Kxd8`. Black has given up castling rights, but the king is safe in the endgame and the pawn structure is solid.'),
      ],
      check: [
        mc('m08-l3-q1', 'Why does trading queens reduce danger?', ['Most attacks and tactical threats need the queen', 'It wins material', 'It is forced', 'It gains tempo'], 0, 'Without the queen, king attacks are far weaker.'),
        tf('m08-l3-q2', 'You should always trade queens when you are worse.', false, 'First check that the endgame is not lost. Simplify only into a position you can hold.'),
      ],
    },
    {
      id: 'm08-l4',
      title: 'Counterattack and counterplay',
      summary: 'Sometimes the best defence is a stronger threat: strike at the centre or at the attacker.',
      minutes: 10,
      objectives: ['Counterattack in the centre', 'Sacrifice a pawn to gain activity', 'Recognise the Two Knights counterattack'],
      blocks: [
        text('Counterplay beats passivity', ['When the opponent attacks, the strongest reply is often a **counterattack**: a move that creates your own threat. A central pawn break (…d5 or …c5) is the most common way to hit back.'], ['Strike at the centre with a pawn break.', 'Accept a pawn deficit if you get active pieces and an attack in return.', 'Defend when you must, counterattack when you can.']),
        demo('Two Knights Defence: the …d5 counterattack', 'White’s Ng5 threatens Nxf7. Black ignores the threat and hits the centre instead.', dm('e4|The centre.', 'e5|Mirror.', 'Nf3|Attacks e5.', 'Nc6|Defends.', 'Bc4|Eyes f7.', 'Nf6|The Two Knights Defence.', 'Ng5|Double attack on f7.', 'd5|The counterattack: the pawn attacks the bishop.', 'exd5|White takes.', 'Na5|Attacks the bishop and keeps the pawn in view.', 'Bb5+|White gives check.', 'c6|Black blocks with a pawn that also attacks the bishop.', 'dxc6|White takes.', 'bxc6|Black recaptures, opening the b-file and attacking the bishop again.')),
        exercise('m08-l4-x1', { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5'] }, 'White threatens Nxf7. Do not defend: counterattack.', ['d5'], 'Hit the centre and the bishop at the same time.', '`d5!` attacks the bishop. If `exd5` Black plays `Na5` and the knight wins back the pawn or the bishop pair. The passive `Qe7` loses time.', { wrong: { Nxe4: 'This looks tempting, but after `Bxf7+` Ke7 `Bd5` White gets the better game. The counterattack `d5` is safer.', Qe7: 'This defends passively. White keeps the initiative.' } }),
        exercise('m08-l4-x2', { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5'] }, 'Black’s pawn has been taken. Win it back with a developing move that attacks the bishop.', ['Na5'], 'The knight can attack the bishop from the edge.', '`Na5` attacks the bishop and eyes the pawn on d5. It is better than `Nxd5?` which allows `Nxf7!`.', { wrong: { Nxd5: 'Taking at once allows `Nxf7!` and White wins the king’s pawn shelter. First force the bishop to move.' } }),
      ],
      check: [
        mc('m08-l4-q1', 'In the Two Knights Defence Black replies to Ng5 with…', ['d5, a counterattack in the centre', 'Qe7', 'h6', 'Nxe4'], 0, 'Black hits back instead of defending f7 directly.'),
        mc('m08-l4-q2', 'What is the usual weapon for a counterattack?', ['A central pawn break', 'A rook lift', 'The a-pawn', 'Castling'], 0, 'A pawn break in the centre creates immediate threats.'),
      ],
    },
    {
      id: 'm08-l5',
      title: 'Defending difficult positions',
      summary: 'Solid blocks, capturing the attacker, giving back material and staying calm.',
      minutes: 9,
      objectives: ['Block checks with a useful move', 'Capture the most dangerous attacker', 'Keep calm: find the move that keeps you in the game'],
      blocks: [
        text('Principles for difficult positions', ['When you are worse, **do not panic**. Defence is a skill: choose solid moves, remove the most dangerous attacker, give back material if it reduces the danger and look for a counterattack that changes the position.'], ['Block checks with a pawn when possible: it often attacks the checking piece too.', 'Give up a pawn or the exchange to destroy the attack.', 'Stalemate and perpetual check are real resources when you are far behind.', 'Never resign while a legal escape exists.']),
        exercise('m08-l5-x1', { moves: TWO_KNIGHTS.slice(0, 11) }, 'White gave check with the bishop. Block with a pawn move that also attacks the bishop.', ['c6'], 'A pawn from c7 can both block the check and attack b5.', '`c6` blocks the check with a pawn that attacks the bishop. White must decide what to do with it, and Black keeps the extra pawn for a while.'),
        exercise('m08-l5-x2', { fen: 'rnbqkb1r/1p1n4/2pP3p/1p2Bpp1/3P2Q1/2N5/PPP2PPP/R3K1NR b KQkq - 1 12' }, 'White threatens Qh5#. Capture the attacker.', ['fxg4'], 'The queen on g4 is attacked by the f-pawn.', '`fxg4` captures the queen, which is the cleanest defence, and the h5 mate disappears with it.'),
      ],
      check: [
        mc('m08-l5-q1', 'A good way to block a check from a bishop is…', ['A pawn that also attacks the bishop', 'Moving the king to the corner', 'Ignoring it', 'Resigning'], 0, 'A pawn block that gains a tempo is ideal.'),
        mc('m08-l5-q2', 'When you are much worse, which resource can save the game?', ['Stalemate or perpetual check', 'Resigning', 'Trading all your pieces', 'Pushing every pawn'], 0, 'These resources turn lost positions into draws.'),
      ],
    },
  ],
  assessment: [
    mc('m08-a1', 'What should you ask before each move?', ['What is my opponent threatening?', 'Can I win a pawn?', 'Can I castle?', 'Can I push a pawn?'], 0, 'Defence begins with finding the opponent’s threat.'),
    best('m08-a2', 'White threatens Qxf7#. Defend with a gain of time.', { moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5'] }, ['g6', 'Qe7', 'Nh6'], '`g6` attacks the queen and opens the bishop.'),
    mc('m08-a3', 'Which is one of the five ways to meet a threat?', ['Counterattack', 'Ignore it', 'Resign', 'Sacrifice the queen'], 0, 'Move, protect, block, capture, counterattack.'),
    best('m08-a4', 'Your knight is attacked by a pawn. Move it to the centre.', { moves: ['e4', 'Nf6', 'e5'] }, ['Nd5'], '`Nd5` keeps the knight central.'),
    mc('m08-a5', 'Why trade queens when under attack?', ['Attacks need the queen', 'It wins a pawn', 'It is forced', 'It saves time'], 0, 'Without queens most king attacks fade.'),
    best('m08-a6', 'Counterattack: how does Black meet Ng5 in the Two Knights?', { moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5'] }, ['d5'], '`d5` strikes the centre and the bishop.'),
    tf('m08-a7', 'Attacking the queen always stops a mate threat.', false, 'Check that the mating move is really prevented.'),
    mc('m08-a8', 'The most dangerous attacker is best…', ['Captured or traded', 'Ignored', 'Blocked by the king', 'Left alone'], 0, 'Remove the attacker if you can.'),
    mc('m08-a9', 'In difficult positions you should…', ['Stay calm and look for resources', 'Make random moves', 'Push all pawns', 'Resign immediately'], 0, 'Defence is a skill; resources like stalemate and perpetual check exist.'),
    best('m08-a10', 'Black’s queen threatens mate. Capture it.', { fen: 'rnbqkb1r/1p1n4/2pP3p/1p2Bpp1/3P2Q1/2N5/PPP2PPP/R3K1NR b KQkq - 1 12' }, ['fxg4'], 'Remove the attacking queen.'),
  ],
};
