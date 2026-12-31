// ============================================================
// Liar's Dice — Game Definition (module entry point)
// ============================================================

import type { GameDefinition } from '@/games/types';
import type { LiarsDiceState, LiarsDiceAction } from './types';
import LiarsDiceGame from './LiarsDiceGame';
import LiarsDiceResult from './LiarsDiceResult';

const liarsDice: GameDefinition<LiarsDiceState, LiarsDiceAction> = {
  id: 'liars-dice',
  name: "Liar's Dice",
  description:
    'A bluffing dice game. Everyone rolls in secret, then takes turns bidding on how many dice of one face are on the whole table. Raise the bid or call "Liar!" Get it wrong and you lose a die. Last player with dice wins!',
  shortDescription: 'Bid, bluff, and call out the liars',
  emoji: '🤥',
  category: 'party',
  tags: ['classic', 'dice', 'bluffing', 'multiplayer', 'hidden-info'],
  minPlayers: 2,
  maxPlayers: 6,
  supportsSpectators: true,
  estimatedDuration: '5–15 min',
  component: LiarsDiceGame,
  ResultComponent: LiarsDiceResult,
  accentColor: '#E11D48',
  wideLayout: true,
  // Time to take in the last reveal (the game-over screen keeps it too)
  gameOverDelayMs: 4000,
  rules: [
    'Everyone rolls their dice in secret at the start of each round.',
    'On your turn, bid how many dice of one face there are across all players, or call "Liar!" on the last bid.',
    'Each bid must raise the number of dice, or keep the number and raise the face.',
    'On a call, all dice are shown. If the bid was right, the caller loses a die. If not, the bidder does.',
    'Whoever lost the die starts the next round. Lose all your dice and you are out.',
    'Last player with dice wins.',
    'With wild ones on, 1s count as every face and you bid on 2s to 6s.',
  ],
  optionsSchema: [
    {
      key: 'startingDice',
      label: 'Dice Each',
      type: 'select',
      options: [
        { label: '3 dice (quick)', value: 3 },
        { label: '5 dice (classic)', value: 5 },
      ],
      default: 5,
    },
    {
      key: 'wildOnes',
      label: 'Wild Ones',
      type: 'select',
      options: [
        { label: 'On (1s are wild)', value: 'on' },
        { label: 'Off', value: 'off' },
      ],
      default: 'on',
    },
  ],
};

export default liarsDice;
