// ============================================================
// Ten Thousand — Game Definition (module entry point)
// ============================================================

import type { GameDefinition } from '@/games/types';
import type { TenThousandState, TenThousandAction } from './types';
import TenThousandGame from './TenThousandGame';

const tenThousand: GameDefinition<TenThousandState, TenThousandAction> = {
  id: 'ten-thousand',
  name: 'Ten Thousand',
  description:
    'The push-your-luck dice game. Roll six dice, set aside the ones that score, then bank your points or risk them on another roll. Roll nothing that scores and you lose the lot!',
  shortDescription: 'Roll, score, and decide when to stop',
  emoji: '🎲',
  category: 'party',
  tags: ['dice', 'push-your-luck', 'multiplayer', 'turn-based', 'classic'],
  minPlayers: 2,
  maxPlayers: 6,
  supportsSpectators: true,
  estimatedDuration: '5–20 min',
  component: TenThousandGame,
  accentColor: '#D946EF',
  wideLayout: true,
  rules: [
    'Roll six dice, then set aside at least one that scores.',
    'Bank your points to end your turn, or roll the dice you have left to add more.',
    'If a roll has nothing that scores, you bust: your points for the turn are gone.',
    'Set aside all six dice and you can roll all six again, keeping your points.',
    'Single 1s are worth 100 and single 5s are worth 50. Three or more of a kind, a straight, and three pairs score more.',
    'When someone banks enough to reach the target, everyone else gets one last turn. The highest score wins.',
  ],
  optionsSchema: [
    {
      key: 'target',
      label: 'Target Score',
      type: 'select',
      options: [
        { label: '3,000 (quick)', value: 3000 },
        { label: '5,000 (standard)', value: 5000 },
        { label: '10,000 (classic)', value: 10000 },
      ],
      default: 5000,
    },
  ],
};

export default tenThousand;
