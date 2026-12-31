// ============================================================
// Memory Match — Game Definition (module entry point)
// ============================================================

import type { GameDefinition } from '@/games/types';
import type { MemoryMatchState, MemoryMatchAction } from './types';
import MemoryMatchGame from './MemoryMatchGame';

const memoryMatch: GameDefinition<MemoryMatchState, MemoryMatchAction> = {
  id: 'memory-match',
  name: 'Memory Match',
  description:
    'The classic card-matching game. Take turns flipping two cards. Find a pair to keep it and go again. Most pairs when the board is cleared wins!',
  shortDescription: 'Flip two cards, remember them, find the pairs',
  emoji: '🧠',
  category: 'quick',
  tags: ['classic', 'memory', 'multiplayer', 'turn-based', 'cards'],
  minPlayers: 2,
  maxPlayers: 4,
  supportsSpectators: true,
  estimatedDuration: '3–8 min',
  component: MemoryMatchGame,
  accentColor: '#EC4899',
  wideLayout: true,
  rules: [
    'All the cards start face down. On your turn, flip two of them.',
    'If they match, you keep the pair and go again.',
    'If they don’t, the turn passes. Both cards stay face up until the next player flips a card.',
    'When every pair is found, the player with the most pairs wins.',
    'A tie for the most pairs is a draw.',
  ],
  optionsSchema: [
    {
      key: 'cards',
      label: 'Board Size',
      type: 'select',
      options: [
        { label: '12 cards (quick)', value: 12 },
        { label: '20 cards (classic)', value: 20 },
        { label: '30 cards (long)', value: 30 },
      ],
      default: 20,
    },
  ],
};

export default memoryMatch;
