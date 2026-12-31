'use client';

// ============================================================
// Liar's Dice — Game Over Reveal
// Keeps the last call on the game-over screen, dice and all.
// ============================================================

import type { GameResultProps } from '@/games/types';
import type { LiarsDiceState } from './types';
import { countOfFace, matchesFace } from './logic';
import Die from './Die';

export default function LiarsDiceResult({ gameState }: GameResultProps<LiarsDiceState>) {
  const { reveal, phase, wildOnes, seats, playerNames } = gameState ?? {};
  if (!reveal || phase !== 'reveal') return null;
  const { bid, callerId, dice, matching } = reveal;

  return (
    <div className="flex w-full flex-col gap-2 rounded-lg border border-white/5 bg-elevated/50 p-3 text-sm">
      <p className="text-center text-text-secondary">
        {playerNames[callerId]} called {playerNames[bid.playerId]}&apos;s bid of {countOfFace(bid.quantity, bid.face)}.{' '}
        <span className="font-semibold text-foreground">There {matching === 1 ? 'was' : 'were'} {matching}.</span>
      </p>
      {seats
        .filter((pid) => dice[pid])
        .map((pid) => (
          <div key={pid} className="flex items-center justify-between gap-3">
            <span className="truncate font-medium">{playerNames[pid]}</span>
            <span className="flex gap-1">
              {dice[pid].map((die, i) => (
                <Die key={i} value={die} match={matchesFace(die, bid.face, wildOnes)} className="h-6 w-6" />
              ))}
            </span>
          </div>
        ))}
    </div>
  );
}
