// ============================================================
// Reversi — Game Definition (module entry point)
// ============================================================

import type { GameDefinition } from '@/games/types';
import type { ReversiState, ReversiAction } from './types';
import ReversiGame from './ReversiGame';

const reversi: GameDefinition<ReversiState, ReversiAction> = {
  id: 'reversi',
  name: 'Reversi',
  description:
    'The classic disc-flipping strategy game. Trap a line of your opponent\'s discs between two of yours to flip them to your color. Most discs when nobody can move wins!',
  shortDescription: 'Trap discs, flip them, own the board',
  emoji: '⚪',
  category: 'strategy',
  tags: ['classic', 'strategy', 'two-player', 'turn-based', 'grid'],
  minPlayers: 2,
  maxPlayers: 2,
  supportsSpectators: true,
  estimatedDuration: '5–15 min',
  component: ReversiGame,
  accentColor: '#65A30D',
  wideLayout: true,
  rules: [
    'Dark goes first, then players take turns placing one disc.',
    'Every move must trap at least one opposing disc in a straight line between the new disc and another of yours.',
    'Lines run across, down, and diagonally. Every disc you trap flips to your color.',
    'If you have no legal move, your turn is skipped.',
    'When neither player can move, the player with the most discs wins.',
  ],
};

export default reversi;
