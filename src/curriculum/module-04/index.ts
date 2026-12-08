import type { Block, Lesson, Module } from '../../data/types';
import { openings } from '../../data/openings';
import type { Opening } from '../../data/types';

function lessonFromOpening(o: Opening, index: number): Lesson {
  const startNote = `${o.side === 'white' ? 'White' : 'Black'} repertoire · ECO ${o.eco}`;
  const blocks: Block[] = [
    { type: 'text', heading: 'Overview', paragraphs: [o.summary, `**Starting moves:** \`${o.startMoves.map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m)).join(' ')}\``], callout: `${startNote}. Practise this line with the opening trainer in Practice → Openings.` },
    { type: 'demo', title: `${o.name}: move-by-move`, intro: 'Step through the main line. Every move is explained by its purpose, so you are learning ideas, not just memorising.', moves: o.line, flip: o.side === 'black' },
    { type: 'text', heading: 'Strategic ideas', bullets: o.ideas },
    { type: 'text', heading: 'Typical pawn structures', bullets: o.structures },
    { type: 'text', heading: 'Common tactical patterns', bullets: o.tactics },
    { type: 'text', heading: 'Common mistakes', bullets: o.mistakes.map((m) => `**${m.title}.** ${m.text}`) },
    { type: 'text', heading: 'Recommended responses to deviations', bullets: o.responses.map((r) => `**${r.when}:** ${r.reply}`) },
    ...o.practice.map((p): Block => ({ type: 'exercise', id: p.id, moves: p.moves, prompt: p.prompt, solutions: p.solutions, hint: p.hint, explanation: p.explanation, wrong: p.wrong, flip: o.side === 'black', noEngine: true })),
  ];
  return {
    id: `m04-l${index + 1}`,
    title: o.name,
    summary: `${o.side === 'white' ? 'A White' : 'A Black'} repertoire opening (${o.level}).`,
    minutes: 12,
    objectives: [`Play the first moves of the ${o.name} and know why each is played`, 'Recognise the typical plans, pawn structures and traps', 'Respond correctly to the most common deviations'],
    blocks,
    check: [
      { id: `m04-l${index + 1}-c1`, type: 'multiple-choice', prompt: `Which description best matches the ${o.name}?`, options: [o.summary.split('.')[0] + '.', 'A defence that gives up the centre for no reason.', 'An opening in which you attack with the queen on move 2.', 'An opening that avoids developing the knights.'], answer: 0, explanation: o.summary },
      { id: `m04-l${index + 1}-c2`, type: 'multiple-choice', prompt: `One of the most important ideas in the ${o.name} is…`, options: [o.ideas[0], 'Move the king to the centre at once.', 'Trade queens on move 3.', 'Never castle.'], answer: 0, explanation: `Key idea: ${o.ideas[0]}` },
    ],
  };
}

const order = ['italian', 'ruy-lopez', 'scotch', 'queens-gambit', 'london', 'sicilian', 'french', 'caro-kann', 'kings-indian', 'qgd'];

export const module04: Module = {
  id: 'module-04',
  number: 4,
  title: 'Opening Repertoire',
  level: 'intermediate',
  summary: 'Ten complete openings: five for White and five for Black, taught through ideas, pawn structures, tactics and common mistakes.',
  objectives: [
    'Play five openings as White and five as Black',
    'Explain the purpose of each move rather than memorising it',
    'Recognise typical pawn structures and tactical patterns',
    'Respond to common deviations',
  ],
  passMark: 0.7,
  lessons: order.map((id, i) => lessonFromOpening(openings.find((o) => o.id === id)!, i)),
  assessment: [
    { id: 'm04-a1', type: 'multiple-choice', prompt: 'In the Italian Game, which square does the c4 bishop target?', options: ['f7', 'e5', 'h7', 'b7'], answer: 0, explanation: 'The Italian bishop aims at f7, the weakest point in Black’s camp.' },
    { id: 'm04-a2', type: 'best-move', prompt: 'You are White in the Giuoco Piano. Prepare d4 with a pawn move.', moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Bc5'], bestMoves: ['c3'], explanation: 'c3 prepares d4 and gives the bishop a retreat square on b3.' },
    { id: 'm04-a3', type: 'multiple-choice', prompt: 'What is the point of 3.Bb5 in the Ruy Lopez?', options: ['To pressure the knight that defends e5', 'To win the c6 pawn immediately', 'To threaten mate in two', 'To block the queen'], answer: 0, explanation: 'The pin builds long-term pressure on the defender of e5.' },
    { id: 'm04-a4', type: 'best-move', prompt: 'You are White in the London. Play the key bishop move before locking in with e3.', moves: ['d4', 'd5'], bestMoves: ['Bf4'], explanation: 'The London bishop goes to f4 before e3 closes it in.' },
    { id: 'm04-a5', type: 'multiple-choice', prompt: 'Why is the Queen’s Gambit not a true gambit?', options: ['White can regain the pawn', 'White never loses material', 'Black cannot accept', 'It is played by the queen'], answer: 0, explanation: 'After …dxc4 White normally regains the pawn with Bxc4 or e3.' },
    { id: 'm04-a6', type: 'best-move', prompt: 'You are Black. Play the Sicilian Defence.', moves: ['e4'], bestMoves: ['c5'], explanation: '1…c5 fights for the d4 square without copying White.' },
    { id: 'm04-a7', type: 'multiple-choice', prompt: 'In the French Defence, which pawn break does Black aim for?', options: ['…c5, attacking d4', '…a5', '…h5', '…g5'], answer: 0, explanation: '…c5 attacks the base of White’s pawn chain.' },
    { id: 'm04-a8', type: 'best-move', prompt: 'You are Black in the Caro-Kann. Develop the bishop before …e6.', moves: ['e4', 'c6', 'd4', 'd5', 'Nc3', 'dxe4', 'Nxe4'], bestMoves: ['Bf5'], explanation: 'Developing the c8 bishop outside the chain is the main point of the Caro-Kann.' },
    { id: 'm04-a9', type: 'multiple-choice', prompt: 'In the King’s Indian, Black allows White to build a big centre because…', options: ['He intends to undermine it with …e5 or …c5', 'He cannot take the centre', 'It is forced', 'White has to castle queenside'], answer: 0, explanation: 'The King’s Indian is hypermodern: attack the centre rather than occupy it.' },
    { id: 'm04-a10', type: 'multiple-choice', prompt: 'What does the QGD move 3…e6 accomplish?', options: ['Supports d5 but blocks the c8 bishop', 'Wins a pawn', 'Develops the knight', 'Castles'], answer: 0, explanation: '…e6 declines the gambit and holds d5, with the c8 bishop to be freed later.' },
  ],
};
