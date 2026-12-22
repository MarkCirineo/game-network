// ============================================================
// Dots and Boxes — Game Definition (module entry point)
// ============================================================

import type { GameDefinition } from '@/games/types';
import type { DotsAndBoxesState, DotsAndBoxesAction } from './types';
import DotsAndBoxesGame from './DotsAndBoxesGame';

const dotsAndBoxes: GameDefinition<DotsAndBoxesState, DotsAndBoxesAction> = {
  id: 'dots-and-boxes',
  name: 'Dots and Boxes',
  description:
    'The classic pencil-and-paper game. Take turns drawing a line between two dots. Close a box to claim it and go again. Most boxes when the grid is full wins!',
  shortDescription: 'Draw lines, close boxes, claim the grid',
  emoji: '🟦',
  category: 'strategy',
  tags: ['classic', 'strategy', 'multiplayer', 'turn-based', 'grid'],
  minPlayers: 2,
  maxPlayers: 4,
  supportsSpectators: true,
  estimatedDuration: '3–8 min',
  component: DotsAndBoxesGame,
  accentColor: '#6366F1',
  wideLayout: true,
  rules: [
    'Take turns drawing one line between two neighboring dots.',
    'Draw the fourth side of a box to claim it and score a point.',
    'Claiming a box gives you another turn, and you must take it.',
    'One line can close two boxes at once.',
    'When every box is claimed, the player with the most boxes wins.',
  ],
  optionsSchema: [
    {
      key: 'size',
      label: 'Grid Size',
      type: 'select',
      options: [
        { label: '4 × 4 (quick)', value: 4 },
        { label: '5 × 5 (classic)', value: 5 },
        { label: '6 × 6 (long)', value: 6 },
      ],
      default: 5,
    },
  ],
};

export default dotsAndBoxes;
