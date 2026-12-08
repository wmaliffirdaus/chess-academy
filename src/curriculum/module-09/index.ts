import type { Module } from '../../data/types';
import { best, exercise, mc, position, text, tf } from '../helpers';

export const module09: Module = {
  id: 'module-09',
  number: 9,
  title: 'Essential Endgames',
  level: 'intermediate',
  summary: 'The king becomes a fighting piece. Learn king-and-pawn endings, the opposition, the rule of the square, zugzwang and the basic checkmates.',
  objectives: [
    'Activate the king in the endgame',
    'Win and draw king-and-pawn versus king positions',
    'Use the opposition and understand zugzwang',
    'Apply the rule of the square to passed pawns',
    'Checkmate with queen or rook against a lone king',
  ],
  passMark: 0.7,
  lessons: [
    {
      id: 'm09-l1',
      title: 'What changes in the endgame',
      summary: 'Fewer pieces, no mating attack: the king becomes active and pawns decide.',
      minutes: 8,
      objectives: ['Explain why the king is strong in the endgame', 'List endgame priorities', 'Count pawn moves to promotion'],
      blocks: [
        text('The endgame is a different game', ['With the queens and most pieces gone, the king is **no longer in danger** and becomes a strong piece, worth about as much as a minor piece in the fight. Pawns also become far more valuable because every pawn can promote to a queen.'], ['**Activate your king**: bring it to the centre.', '**Create a passed pawn**: a pawn with no enemy pawn in front of it or on a neighbouring file.', '**Rooks belong behind passed pawns**, yours or the enemy’s.', 'Count moves: how many moves does each pawn need to promote?'], 'In the middlegame you hide the king. In the endgame you march it into the centre.'),
        position('King in front of the pawn', { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1' }, 'White’s king stands in front of its pawn on the sixth rank. Whoever is to move, White wins. A king in front of its pawn controls the squares the pawn needs.', [['e6', 'd7'], ['e6', 'f7']], ['e6', 'e5']),
        exercise('m09-l1-x1', { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1' }, 'White to move wins. Keep the king in front of the pawn: which king move?', ['Kf6', 'Kd6'], 'Do not push the pawn yet. Move the king to a square that keeps control of the key squares.', '`Kf6` (or `Kd6`) keeps the king ahead of the pawn. After `Kd7` the pawn advances with check (`e6+`) and the king shelters it all the way to promotion. Pushing `e6?` too early lets Black draw.', { wrong: { e6: 'This pushes the pawn before the king has secured the key squares. Move the king first.' } }),
      ],
      check: [
        mc('m09-l1-q1', 'In the endgame the king is…', ['A strong, active piece', 'Always hidden in the corner', 'Worthless', 'Only a defender'], 0, 'With few pieces left there is no danger of a mating attack, so the king can fight.'),
        tf('m09-l1-q2', 'Rooks are best placed in front of passed pawns.', false, 'Rooks work best behind passed pawns: yours or the opponent’s.'),
      ],
    },
    {
      id: 'm09-l2',
      title: 'King and pawn against king',
      summary: 'The most important endgame: when does the pawn queen, and when is it a draw?',
      minutes: 10,
      objectives: ['Explain key squares', 'Win by keeping the king in front of the pawn', 'Know that the pawn alone cannot win against a well-placed king'],
      blocks: [
        text('Key squares', ['A **key square** is a square that, if your king reaches it, guarantees the pawn promotes. For a pawn on the 5th rank, the key squares are the three squares directly in front of it on the 6th rank. A king that stands on the 6th rank in front of its pawn wins the endgame.'], ['If your king gets in front of the pawn, you win.', 'If the enemy king stands in front of your pawn, you usually draw.', 'A rook pawn (a- or h-file) is a draw if the defending king reaches the corner.']),
        position('Sixth rank, pawn on the fifth', { fen: '3k4/8/3K4/3P4/8/8/8/8 w - - 0 1' }, 'White’s king is on the sixth rank in front of the d5 pawn: one of the key squares. White wins with either side to move.', [['d6', 'c7'], ['d6', 'e7']], ['d6', 'd5']),
        exercise('m09-l2-x1', { fen: '3k4/8/3K4/3P4/8/8/8/8 w - - 0 1' }, 'White to move. Use the king to force the pawn through.', ['Ke6', 'Kc6'], 'Step the king sideways so that it keeps controlling the squares in front of the pawn.', '`Ke6` (or `Kc6`) keeps the king ahead of the pawn. Black’s king must step aside and White promotes. Pushing `d6?` leaves Black able to draw.'),
      ],
      check: [
        mc('m09-l2-q1', 'Where should the stronger king be?', ['In front of the pawn', 'Behind the pawn', 'In the corner', 'Anywhere'], 0, 'The king in front controls the key squares.'),
        tf('m09-l2-q2', 'A pawn can win against a lone king with no help from its king.', false, 'The king must support the pawn: without it the enemy king simply stops the pawn.'),
      ],
    },
    {
      id: 'm09-l3',
      title: 'The opposition',
      summary: 'Kings facing each other with one square between them: whoever must move gives way.',
      minutes: 10,
      objectives: ['Recognise the opposition', 'Explain why the player who must move gives way', 'Take the opposition to draw or win'],
      blocks: [
        text('Opposition', ['Two kings are in **opposition** when they stand on the same file (or rank) with exactly one empty square between them. The side that does **not** have to move *has* the opposition, because the other king must step aside and give up a key square.'], ['Direct opposition: same file, one square apart.', 'Whoever has the opposition forces the enemy king back.', 'The same position can be a win or a draw depending on who is to move.']),
        position('Black to move: White wins', { fen: '8/8/8/4k3/8/4K3/4P3/8 b - - 0 1' }, 'The kings face each other. With **Black** to move, he must give way and White wins. Every Black king move loses: this is called **zugzwang** (compulsion to move).', [['e3', 'e5']], ['e3', 'e5']),
        position('White to move: draw', { fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1' }, 'The same position with **White** to move is a draw: White must give way and Black’s king holds. The side with the move loses the opposition.', [['e3', 'e5']], ['e3', 'e5']),
        exercise('m09-l3-x1', { fen: '8/3k4/8/3PK3/8/8/8/8 b - - 0 1' }, 'Black to move must draw. Take the opposition.', ['Ke7'], 'Put your king two squares in front of the white king on the same file.', '`Ke7` places the black king in opposition to the white king on e5. Any other move lets White’s king reach the key squares and win the pawn ending.', { wrong: { Kc8: 'This leaves the key square d... and White’s king walks in with `Ke6`. Take the opposition instead.', Kd8: 'This gives up the opposition: White plays `Kd6` and the pawn is supported.' } }),
      ],
      check: [
        mc('m09-l3-q1', 'Who benefits from the opposition?', ['The side that does not have to move', 'The side to move', 'The side with more pawns', 'Nobody'], 0, 'The player who has to move must give way.'),
        mc('m09-l3-q2', 'What is zugzwang?', ['Every move makes your position worse', 'A draw', 'A mate threat', 'A pin'], 0, 'You must move, and every move is bad.'),
      ],
    },
    {
      id: 'm09-l4',
      title: 'The rule of the square and passed pawns',
      summary: 'Can the king catch the runaway pawn? Count it with a simple square.',
      minutes: 9,
      objectives: ['Apply the rule of the square', 'Decide whether a pawn is unstoppable', 'Understand outside passed pawns'],
      blocks: [
        text('The rule of the square', ['To decide whether an enemy king can catch a passed pawn, draw a **square** whose side is the number of ranks the pawn still has to travel. If the defending king can step into the square, he catches the pawn. If he cannot, the pawn queens.'], ['A pawn on its starting rank may move two squares, so count it as if it were on its 3rd rank.', 'It matters who is to move: the side on move may gain a tempo.', 'A passed pawn far from the kings (an **outside passed pawn**) often decides the game by dragging the enemy king away.']),
        position('The pawn runs', { fen: '8/8/8/8/P6k/8/8/K7 w - - 0 1' }, 'The a-pawn needs four moves to promote on a8. The black king is far outside the square (it is four moves from the a-file in a straight line and still more from a8), so the pawn cannot be caught.', [['a4', 'a8'], ['h4', 'a4']], ['a4']),
        exercise('m09-l4-x1', { fen: '8/8/8/8/P6k/8/8/K7 w - - 0 1' }, 'The black king is outside the square. Make the pawn run.', ['a5', 'Ka2'], 'Count the black king’s moves to the a-file and compare them with the pawn’s moves.', 'The pawn needs four moves to promote and the king cannot catch it, so `a5` wins. (`Ka2` also wins, but pushing the pawn is the point of the rule.)', { noEngine: true }),
      ],
      check: [
        mc('m09-l4-q1', 'If the enemy king cannot step into the square…', ['The pawn promotes', 'The pawn is lost', 'It is a draw', 'Capture the king'], 0, 'Outside the square means the king cannot catch the pawn.'),
        tf('m09-l4-q2', 'An outside passed pawn can drag the enemy king away from the other pawns.', true, 'This is a classic winning plan.'),
      ],
    },
    {
      id: 'm09-l5',
      title: 'Zugzwang and triangulation',
      summary: 'Sometimes the best move is to lose a tempo.',
      minutes: 9,
      objectives: ['Recognise mutual zugzwang', 'Explain triangulation', 'Know that tempo moves matter in king-and-pawn endings'],
      blocks: [
        text('Zugzwang', ['In **zugzwang** a player would be happy to pass, but the rules force him to move and every move worsens his position. It is most common in king-and-pawn endings, where a king move can give up a key square.'], ['A position can be a zugzwang for one side only, or **mutual** (whoever must move loses).', 'Compare the two opposition positions in the previous lesson: only the side to move decides the result.']),
        text('Triangulation', ['When the same position would be winning if it were the **other player’s** move, a king can **triangulate**: take three moves to reach a square that could have been reached in two, using a triangle of squares. The opponent has no useful waiting moves, so the position is reached with the right player to move.'], ['The triangle needs a spare square for the king to walk around.', 'The defender must have no equal spare squares: otherwise he copies you.', 'Triangulation is just a way of losing a tempo on purpose.'], 'When counting moves in a king-and-pawn ending, always ask: who is in zugzwang, and can I pass the move?'),
        exercise('m09-l5-x1', { fen: '8/8/8/4k3/8/4K3/4P3/8 w - - 0 1' }, 'White to move in the position from the opposition lesson. White cannot win by force, but a wrong move loses the pawn. Choose a safe move that stays in contact with the black king.', ['Kd3', 'Kf3'], 'Keep your king next to the pawn and close to the black king.', '`Kd3` (or `Kf3`) keeps the king in front of the pawn and holds the draw. Pushing the pawn or walking away lets the black king win it.'),
      ],
      check: [
        mc('m09-l5-q1', 'What is triangulation?', ['Losing a tempo by taking a three-move route with the king', 'A rook manoeuvre', 'A pin', 'Promotion'], 0, 'The king covers the same distance in three moves instead of two to change who is to move.'),
        mc('m09-l5-q2', 'Zugzwang is most common in…', ['King and pawn endings', 'Openings', 'Queen sacrifices', 'Mating attacks'], 0, 'Kings and pawns have few safe waiting moves.'),
      ],
    },
    {
      id: 'm09-l6',
      title: 'Basic checkmates',
      summary: 'Queen, two rooks and rook against a lone king: the techniques every player must know.',
      minutes: 10,
      objectives: ['Deliver mate with a queen or two rooks', 'Cut the king off with a rook', 'Avoid stalemate'],
      blocks: [
        text('Mating technique', ['Every winning endgame needs a plan to finish. The basic idea: **confine the enemy king to a shrinking box, then deliver mate on the edge**. Always check for stalemate before you move: if the enemy king has no legal moves and is not in check, the game is drawn.'], ['Queen and king: restrict with a knight’s-move distance, then mate.', 'Two rooks: the **ladder mate** (one rook checks, the other covers the next rank).', 'Rook and king: cut the king off, then use the opposition and box it in.']),
        exercise('m09-l6-x1', { fen: 'k7/8/8/8/8/8/7R/6RK w - - 0 1' }, 'Two rooks and king against king: mate in two. Start the ladder by confining the king.', ['Rg7', 'Rh7', 'Rb1', 'Rb2'], 'Put one rook on the seventh rank (or the b-file) to cut off the king.', 'A rook on the 7th rank takes away the king’s escape squares. After the king moves, the second rook delivers mate on the back rank: this is the ladder mate.'),
        exercise('m09-l6-x2', { fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1' }, 'Queen and king against king. Find the mate (and avoid stalemate).', ['Qg7#'], 'The queen must give check from a square protected by your king.', '`Qg7#` is checkmate. `Qg6?` would be stalemate: the black king would have no legal move yet not be in check.', { wrong: { Qg6: 'Stalemate! Black has no legal move but is not in check: it is a draw. Always count the opponent’s legal moves.' } }),
        exercise('m09-l6-x3', { fen: '8/8/8/8/8/6k1/8/R3K3 w - - 0 1' }, 'Rook and king against king: confine the king to a smaller box.', ['Ra4'], 'Put the rook on a rank that takes away squares from the king.', '`Ra4` cuts off the fourth rank, so the king cannot cross it. The white king can then walk up behind the rook.'),
      ],
      check: [
        mc('m09-l6-q1', 'Before every move in a won endgame you should check for…', ['Stalemate', 'Castling', 'En passant', 'Promotion'], 0, 'Stalemating the opponent turns a win into a draw.'),
        best('m09-l6-q2', 'Find the checkmate.', { fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1' }, ['Qg7#'], 'The king protects the queen.'),
      ],
    },
  ],
  assessment: [
    mc('m09-a1', 'Why is the king strong in the endgame?', ['There is no danger of a mating attack', 'It moves like a queen', 'It is worth 9 points', 'The rules say so'], 0, 'With the queens gone the king can safely join the fight.'),
    best('m09-a2', 'King and pawn: take the key squares.', { fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1' }, ['Kf6', 'Kd6'], 'Keep the king in front of the pawn.'),
    mc('m09-a3', 'Who has the opposition?', ['The side that does not have to move', 'The side with the move', 'Whoever has more pawns', 'Nobody'], 0, 'The other king has to give way.'),
    best('m09-a4', 'Black to move and draw by taking the opposition.', { fen: '8/3k4/8/3PK3/8/8/8/8 b - - 0 1' }, ['Ke7'], 'Place your king in opposition.'),
    mc('m09-a5', 'To check whether a king can catch a pawn you use…', ['The rule of the square', 'The pawn chain', 'The opposition', 'Perpetual check'], 0, 'Count the pawn’s moves and compare with the king’s.'),
    tf('m09-a6', 'In zugzwang you would prefer to pass.', true, 'Any move you make worsens the position.'),
    best('m09-a7', 'Mate in one with queen and king.', { fen: '7k/8/5K2/8/8/8/8/6Q1 w - - 0 1' }, ['Qg7#'], 'The king guards the queen.'),
    mc('m09-a8', 'What is the main danger when you are far ahead in material in the endgame?', ['Stalemate', 'Castling', 'En passant', 'A discovered check'], 0, 'Always check the opponent still has a legal move.'),
    mc('m09-a9', 'A key square is…', ['A square that wins the pawn endgame if your king reaches it', 'A square next to the queen', 'An escape square for the king', 'The e4 square'], 0, 'If your king reaches a key square the pawn promotes.'),
    mc('m09-a10', 'Triangulation is a way of…', ['Losing a tempo', 'Gaining material', 'Castling', 'Promoting'], 0, 'The king takes three moves to change who is to move.'),
  ],
};
