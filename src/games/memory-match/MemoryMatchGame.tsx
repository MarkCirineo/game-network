'use client';

// ============================================================
// Memory Match — Game UI Component
// ============================================================

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { GameComponentProps } from '@/games/types';
import type { MemoryMatchState, MemoryMatchAction } from './types';
import { boardColumns, mismatchedCards, pairsLeft, statusText } from './logic';

/** Player colors by seat */
const SEAT_COLORS = ['#60A5FA', '#F87171', '#FBBF24', '#34D399'];

/** Ignore more taps for this long, or until the server answers */
const TAP_LOCK_MS = 1000;

/** The next player waits this long before a flip can hide a mismatch */
const MISMATCH_HOLD_MS = 1200;

export default function MemoryMatchGame({
  gameState,
  myPlayerId,
  isMyTurn,
  isSpectator,
  sendAction,
}: GameComponentProps<MemoryMatchState, MemoryMatchAction>) {
  const { faces, owners, firstCard, scores, currentTurn, players, seats, playerNames } = gameState;

  const left = pairsLeft(gameState);
  const isGameOver = left === 0;
  const myTurn = isMyTurn && !isSpectator && !isGameOver;

  const colorOf = (playerId: string) => SEAT_COLORS[seats.indexOf(playerId) % SEAT_COLORS.length];
  const nameOf = (playerId: string) => playerNames[playerId] ?? 'Unknown';

  // Give everyone time to see a mismatch before the next flip hides it
  const mismatch = mismatchedCards(gameState);
  const mismatchKey = mismatch?.join() ?? null;
  const [seenMismatch, setSeenMismatch] = useState<string | null>(null);
  useEffect(() => {
    if (mismatchKey === null) return;
    const timer = setTimeout(() => setSeenMismatch(mismatchKey), MISMATCH_HOLD_MS);
    return () => {
      clearTimeout(timer);
      setSeenMismatch(null);
    };
  }, [mismatchKey]);
  const canFlip = myTurn && (mismatchKey === null || seenMismatch === mismatchKey);

  // A quick extra tap must not send another flip before this one lands
  const lastTap = useRef<{ state: MemoryMatchState; at: number } | null>(null);
  const flip = (index: number, at: number) => {
    const last = lastTap.current;
    if (last && last.state === gameState && at - last.at < TAP_LOCK_MS) return;
    lastTap.current = { state: gameState, at };
    sendAction({ type: 'flip', index });
  };

  const columns = boardColumns(faces.length);
  const rows = faces.length / columns;

  return (
    <div className="flex w-full flex-col items-center gap-4 py-4 sm:gap-5 sm:py-6">
      {/* ── Pairs per player ──────────────────────── */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {players.map((pid) => {
          const isCurrent = pid === currentTurn && !isGameOver;
          return (
            <div
              key={pid}
              data-testid="score"
              className={cn(
                'flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors',
                isCurrent ? 'bg-white/10 text-text-primary' : 'bg-white/5 text-text-secondary',
              )}
              style={{ '--tw-ring-color': isCurrent ? colorOf(pid) : 'transparent' } as React.CSSProperties}
            >
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: colorOf(pid) }} />
              <span className="max-w-[100px] truncate">{pid === myPlayerId ? 'You' : nameOf(pid)}</span>
              <span className="font-bold tabular-nums">{scores[pid] ?? 0}</span>
            </div>
          );
        })}
      </div>

      {/* ── Status ────────────────────────────────── */}
      <p
        role="status"
        className={cn(
          'max-w-full truncate rounded-full px-4 py-1.5 text-sm font-semibold xl:text-base',
          myTurn ? 'bg-white/10' : 'bg-white/5 text-text-secondary',
        )}
        style={myTurn ? { color: colorOf(myPlayerId) } : undefined}
      >
        {statusText(gameState, myTurn)}
      </p>

      {/* ── Board: sized so the whole game fits in the window ── */}
      <div
        className="grid w-full gap-2 sm:gap-2.5"
        style={{
          gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
          maxWidth: `clamp(18rem, calc((100dvh - 17rem) * ${columns / rows}), 36rem)`,
        }}
        role="group"
        aria-label={`Board, ${faces.length} cards`}
      >
        {faces.map((face, index) => {
          const owner = owners[index];
          const isMismatch = mismatch?.includes(index) ?? false;
          const tappable = canFlip && owner === null && index !== firstCard;
          const label = [
            `Card ${index + 1}`,
            face ?? 'face down',
            owner !== null && `matched by ${owner === myPlayerId ? 'you' : nameOf(owner)}`,
            isMismatch && 'no match',
          ];
          return (
            <button
              key={index}
              type="button"
              data-card={index}
              aria-label={label.filter(Boolean).join(', ')}
              // Not `disabled`, which would drop keyboard focus after every flip
              aria-disabled={!tappable}
              onClick={(e) => tappable && flip(index, e.timeStamp)}
              className={cn(
                'relative aspect-square touch-manipulation select-none rounded-xl outline-none transition-transform focus-visible:ring-2 focus-visible:ring-white',
                tappable ? 'cursor-pointer hover:scale-[1.04] active:scale-95' : 'cursor-default',
              )}
            >
              <motion.span
                key={face === null ? 'down' : 'up'}
                initial={{ rotateY: 90 }}
                animate={{ rotateY: 0 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  'flex h-full w-full items-center justify-center rounded-xl border-2',
                  face === null && 'border-white/15 bg-elevated',
                  face !== null && owner === null && 'border-white/70 bg-white/20',
                  isMismatch && 'border-dashed',
                )}
                style={
                  owner !== null
                    ? { borderColor: colorOf(owner), backgroundColor: `${colorOf(owner)}26` }
                    : undefined
                }
              >
                {face === null ? (
                  <span aria-hidden className="h-1/4 w-1/4 rotate-45 rounded-sm bg-[var(--game-accent)] opacity-60" />
                ) : (
                  // An SVG so the face scales with the card
                  <svg viewBox="0 0 10 10" aria-hidden className={cn('h-full w-full', owner !== null && 'opacity-60')}>
                    <text x={5} y={5.3} fontSize={5.6} textAnchor="middle" dominantBaseline="central">
                      {face}
                    </text>
                  </svg>
                )}
              </motion.span>

              {/* The owner's initial, so color isn't the only cue */}
              {owner !== null && (
                <span
                  aria-hidden
                  data-testid="matched-card"
                  className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-midnight"
                  style={{ backgroundColor: colorOf(owner) }}
                >
                  {Array.from(nameOf(owner))[0]?.toUpperCase()}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Footer info ───────────────────────────── */}
      <p className="text-xs text-text-muted">
        {left} {left === 1 ? 'pair' : 'pairs'} left
        {isSpectator && ' · Spectating'}
      </p>
    </div>
  );
}
