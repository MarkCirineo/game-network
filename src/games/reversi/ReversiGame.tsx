'use client';

// ============================================================
// Reversi — Game UI Component
// ============================================================

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { GameComponentProps } from '@/games/types';
import type { ReversiState, ReversiAction } from './types';
import { SIZE, countDiscs, flipDelay, squareName } from './logic';

type DiscColor = 'dark' | 'light';

/** Ignore more taps for this long, or until the server answers */
const TAP_LOCK_MS = 1000;

const FACE: Record<DiscColor, string> = {
  dark: 'bg-[radial-gradient(circle_at_35%_30%,#475569,#0F172A_65%)] ring-1 ring-inset ring-white/25',
  light: 'bg-[radial-gradient(circle_at_35%_30%,#FFFFFF,#CBD5E1_85%)] ring-1 ring-inset ring-black/20',
};

/** A two-sided disc: changing color turns it over. */
function Disc({ color, delay, isLast }: { color: DiscColor; delay: number; isLast: boolean }) {
  const rotateY = color === 'dark' ? 0 : 180;
  return (
    <motion.span
      className="absolute inset-[9%] [transform-style:preserve-3d]"
      initial={{ rotateY, scale: isLast ? 0.4 : 1 }}
      animate={{ rotateY, scale: 1 }}
      transition={{
        rotateY: { duration: 0.4, delay, ease: 'easeInOut' },
        scale: { type: 'spring', stiffness: 400, damping: 22 },
      }}
    >
      <span className={cn('absolute inset-0 rounded-full [backface-visibility:hidden]', FACE.dark)} />
      <span
        className={cn(
          'absolute inset-0 rounded-full [backface-visibility:hidden] [transform:rotateY(180deg)]',
          FACE.light,
        )}
      />
    </motion.span>
  );
}

export default function ReversiGame({
  gameState,
  myPlayerId,
  isMyTurn,
  isSpectator,
  sendAction,
}: GameComponentProps<ReversiState, ReversiAction>) {
  const { board, currentTurn, players, playerNames, legalMoves, lastMove, skippedPlayer } = gameState;

  const isGameOver = legalMoves.length === 0;
  const canPlay = isMyTurn && !isSpectator && !isGameOver;
  const discsPlaced = board.filter((owner) => owner !== null).length;
  const emptySquares = board.length - discsPlaced;

  const colorOf = (playerId: string): DiscColor => (playerId === players[0] ? 'dark' : 'light');
  const nameOf = (playerId: string) => playerNames[playerId] ?? 'Unknown';

  // A double tap must not play a second disc before the first one lands
  const lastTap = useRef<{ discsPlaced: number; at: number } | null>(null);
  const placeDisc = (index: number, at: number) => {
    if (!canPlay || !legalMoves.includes(index)) return;
    const last = lastTap.current;
    if (last && last.discsPlaced === discsPlaced && at - last.at < TAP_LOCK_MS) return;
    lastTap.current = { discsPlaced, at };
    sendAction({ type: 'place_disc', index });
  };

  const status = (() => {
    if (isGameOver) return emptySquares === 0 ? 'The board is full!' : 'No moves left for either player!';
    if (skippedPlayer) {
      if (canPlay) return `${nameOf(skippedPlayer)} has no legal move. Go again!`;
      return skippedPlayer === myPlayerId && !isSpectator
        ? `You have no legal move, so ${nameOf(currentTurn)} goes again`
        : `${nameOf(skippedPlayer)} has no legal move. ${nameOf(currentTurn)} goes again`;
    }
    if (canPlay) return `Your turn: place a ${colorOf(myPlayerId)} disc`;
    return `Waiting for ${nameOf(currentTurn)}…`;
  })();

  return (
    <div className="flex w-full flex-col items-center gap-4 py-4 sm:gap-5 sm:py-6">
      {/* ── Disc counts ───────────────────────────── */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {players.map((pid) => {
          const isCurrent = pid === currentTurn && !isGameOver;
          return (
            <div
              key={pid}
              data-testid="score"
              className={cn(
                'flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors',
                isCurrent
                  ? 'bg-white/10 text-text-primary ring-lime-400'
                  : 'bg-white/5 text-text-secondary ring-transparent',
              )}
            >
              <span
                role="img"
                aria-label={colorOf(pid) === 'dark' ? 'Dark' : 'Light'}
                className={cn('h-4 w-4 shrink-0 rounded-full', FACE[colorOf(pid)])}
              />
              <span className="max-w-[80px] truncate sm:max-w-[100px]">
                {pid === myPlayerId && !isSpectator ? 'You' : nameOf(pid)}
              </span>
              <span className="font-bold tabular-nums">{countDiscs(board, pid)}</span>
            </div>
          );
        })}
      </div>

      {/* ── Status: room for two lines on phones, so a long skipped-turn
             message can't move the board under a finger ── */}
      <div className="flex min-h-13 max-w-full items-center sm:min-h-0">
        <p
          role="status"
          className={cn(
            'max-w-full rounded-2xl px-4 py-1.5 text-center text-sm font-semibold break-words xl:text-base',
            skippedPlayer && !isGameOver
              ? 'bg-amber-400/15 text-amber-300'
              : canPlay
                ? 'bg-white/10 text-lime-300'
                : 'bg-white/5 text-text-secondary',
          )}
        >
          {status}
        </p>
      </div>

      {/* ── Board: fits the window, and runs nearly edge to edge on phones
             so squares stay big enough to tap ── */}
      <div
        role="group"
        aria-label="Board, 8 by 8 squares"
        className="grid aspect-square w-[calc(100%+1.5rem)] max-w-[clamp(22.5rem,calc(100dvh-17rem),36rem)] shrink-0 touch-manipulation grid-cols-8 overflow-hidden rounded-xl bg-emerald-800 ring-1 ring-white/15 select-none sm:w-full"
      >
        {board.map((owner, index) => {
          const isLegal = canPlay && legalMoves.includes(index);
          const isLast = lastMove?.index === index;
          const contents = owner ? `${colorOf(owner)} disc${isLast ? ', last move' : ''}` : isLegal ? 'legal move' : 'empty';
          return (
            <button
              key={index}
              type="button"
              data-square={index}
              disabled={!isLegal}
              aria-label={`${squareName(index)}, ${contents}`}
              onClick={(e) => placeDisc(index, e.timeStamp)}
              className={cn(
                'group relative aspect-square border-emerald-950/60 outline-none',
                index % SIZE !== SIZE - 1 && 'border-r',
                index < SIZE * (SIZE - 1) && 'border-b',
                isLegal
                  ? 'cursor-pointer hover:bg-emerald-700 focus-visible:bg-emerald-600'
                  : 'cursor-default',
              )}
            >
              {owner && (
                <Disc
                  color={colorOf(owner)}
                  isLast={isLast}
                  delay={lastMove?.flipped.includes(index) ? flipDelay(index, lastMove.index) : 0}
                />
              )}
              {isLast && (
                <span className="absolute inset-[38%] rounded-full bg-ember ring-2 ring-white/70" />
              )}
              {isLegal && (
                <span className="absolute inset-[34%] rounded-full border-2 border-lime-300 bg-lime-300/25 transition-all group-hover:inset-[14%] group-focus-visible:inset-[14%]" />
              )}
            </button>
          );
        })}
      </div>

      {/* ── Footer info ───────────────────────────── */}
      <p className="text-xs text-text-muted">
        {emptySquares} {emptySquares === 1 ? 'square' : 'squares'} left
        {isSpectator && ' · Spectating'}
      </p>
    </div>
  );
}
