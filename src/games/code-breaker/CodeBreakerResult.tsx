'use client';

// ============================================================
// Code Breaker — Both Codes Revealed
// Shown on the board once the game ends, and on the game-over screen.
// ============================================================

import type { GameResultProps } from '@/games/types';
import type { CodeBreakerState } from './types';
import { displayOrder } from './logic';
import { CodePegs } from './Pegs';

export default function CodeBreakerResult({
  gameState,
  myPlayerId,
}: Pick<GameResultProps<CodeBreakerState>, 'gameState' | 'myPlayerId'>) {
  if (gameState?.phase !== 'finished') return null;

  return (
    <div className="grid w-full grid-cols-1 gap-2">
      {displayOrder(gameState, myPlayerId).map((pid) => {
        const code = gameState.codes[pid];
        return (
          <div
            key={pid}
            data-testid="revealed-code"
            className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-white/5 bg-elevated/50 px-3 py-2 sm:px-4"
          >
            <span className="min-w-0 truncate text-sm font-medium text-text-secondary">
              {pid === myPlayerId ? 'Your code' : `${gameState.playerNames[pid] ?? 'Their'}'s code`}
            </span>
            {code ? (
              <CodePegs code={code} className="size-7 sm:size-8" />
            ) : (
              <span className="shrink-0 text-sm text-text-secondary">Not set</span>
            )}
          </div>
        );
      })}
    </div>
  );
}
