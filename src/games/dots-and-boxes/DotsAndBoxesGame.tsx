'use client';

// ============================================================
// Dots and Boxes — Game UI Component
// ============================================================

import { useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { GameComponentProps } from '@/games/types';
import type { DotsAndBoxesState, DotsAndBoxesAction } from './types';
import { boardLines, lineEnds, lineTapArea, type BoardLine } from './logic';

/** Player colors by seat */
const SEAT_COLORS = ['#60A5FA', '#F87171', '#FBBF24', '#34D399'];

/** Space around the outer dots, in box units */
const BOARD_MARGIN = 0.3;

/** Ignore more taps for this long, or until the server answers */
const TAP_LOCK_MS = 1000;

export default function DotsAndBoxesGame({
  gameState,
  myPlayerId,
  isMyTurn,
  isSpectator,
  sendAction,
}: GameComponentProps<DotsAndBoxesState, DotsAndBoxesAction>) {
  const { size, boxes, scores, currentTurn, players, seats, playerNames, lastMove } = gameState;

  const lines = boardLines(gameState);
  const linesDrawn = lines.filter((line) => line.owner !== null).length;
  const boxesLeft = boxes.filter((owner) => owner === null).length;
  const isGameOver = boxesLeft === 0;
  const canDraw = isMyTurn && !isSpectator && !isGameOver;

  const colorOf = (playerId: string) => SEAT_COLORS[seats.indexOf(playerId) % SEAT_COLORS.length];
  const nameOf = (playerId: string) => playerNames[playerId] ?? 'Unknown';

  // A double tap must not send a second line before the first one lands
  const lastTap = useRef<{ linesDrawn: number; at: number } | null>(null);
  const drawLine = (line: BoardLine, at: number) => {
    if (!canDraw || line.owner !== null) return;
    const last = lastTap.current;
    if (last && last.linesDrawn === linesDrawn && at - last.at < TAP_LOCK_MS) return;
    lastTap.current = { linesDrawn, at };
    sendAction({ type: 'draw_line', dir: line.dir, index: line.index });
  };

  const status = (() => {
    if (isGameOver) return 'All boxes claimed!';
    const goesAgain = lastMove?.playerId === currentTurn && lastMove.boxesClaimed > 0;
    if (canDraw) return goesAgain ? 'Box claimed! Go again' : 'Your turn: draw a line';
    return goesAgain
      ? `${nameOf(currentTurn)} claimed a box and goes again`
      : `Waiting for ${nameOf(currentTurn)}…`;
  })();

  const viewSize = size + BOARD_MARGIN * 2;

  return (
    <div className="flex w-full flex-col items-center gap-4 py-4 sm:gap-5 sm:py-6">
      {/* ── Scores ────────────────────────────────── */}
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
          canDraw ? 'bg-white/10' : 'bg-white/5 text-text-secondary',
        )}
        style={canDraw ? { color: colorOf(myPlayerId) } : undefined}
      >
        {status}
      </p>

      {/* ── Board: sized so the whole game fits in the window ── */}
      <svg
        viewBox={`${-BOARD_MARGIN} ${-BOARD_MARGIN} ${viewSize} ${viewSize}`}
        className="aspect-square w-full max-w-[clamp(18rem,calc(100dvh-17rem),36rem)] touch-manipulation select-none rounded-2xl border border-white/10 bg-surface"
        role="group"
        aria-label={`Board, ${size} by ${size} boxes`}
      >
        {/* Claimed boxes, with the owner's initial so color isn't the only cue */}
        {boxes.map((owner, index) => {
          if (owner === null) return null;
          const col = index % size;
          const row = Math.floor(index / size);
          return (
            <motion.g
              key={index}
              data-testid="claimed-box"
              className="pointer-events-none"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <rect x={col} y={row} width={1} height={1} fill={colorOf(owner)} fillOpacity={0.25} />
              <text
                x={col + 0.5}
                y={row + 0.5}
                fontSize={0.42}
                fontWeight={700}
                fill={colorOf(owner)}
                textAnchor="middle"
                dominantBaseline="central"
              >
                {Array.from(nameOf(owner))[0]?.toUpperCase()}
              </text>
            </motion.g>
          );
        })}

        {/* Lines: a wide tap area, and the line itself */}
        {lines.map((line) => {
          const { dir, index, owner } = line;
          const isLast = lastMove?.dir === dir && lastMove.index === index;
          const open = owner === null && canDraw;
          return (
            <g
              key={`${dir}${index}`}
              data-line={`${dir}${index}`}
              className={cn('group outline-none', open && 'cursor-pointer')}
              {...(open && {
                role: 'button',
                tabIndex: 0,
                'aria-label': `${dir === 'h' ? 'Horizontal' : 'Vertical'} line, row ${line.row + 1}, column ${line.col + 1}`,
                onClick: (e: React.MouseEvent) => drawLine(line, e.timeStamp),
                onKeyDown: (e: React.KeyboardEvent) => {
                  if (e.key !== 'Enter' && e.key !== ' ') return;
                  e.preventDefault();
                  drawLine(line, e.timeStamp);
                },
              })}
            >
              <polygon points={lineTapArea(line)} fill="transparent" />
              <line
                {...lineEnds(line)}
                strokeLinecap="round"
                strokeWidth={owner === null ? 0.05 : isLast ? 0.15 : 0.1}
                stroke={owner === null ? (open ? colorOf(myPlayerId) : 'white') : colorOf(owner)}
                className={cn(
                  'transition-[stroke-opacity,stroke-width] duration-150',
                  owner === null && !open && '[stroke-opacity:0.08]',
                  open &&
                    '[stroke-opacity:0.2] group-hover:[stroke-opacity:0.8] group-hover:[stroke-width:0.1] group-focus-visible:[stroke-opacity:1] group-focus-visible:[stroke-width:0.14]',
                )}
              />
            </g>
          );
        })}

        {/* Dots */}
        {Array.from({ length: (size + 1) ** 2 }, (_, i) => (
          <circle
            key={i}
            cx={i % (size + 1)}
            cy={Math.floor(i / (size + 1))}
            r={0.09}
            className="pointer-events-none fill-white"
          />
        ))}
      </svg>

      {/* ── Footer info ───────────────────────────── */}
      <p className="text-xs text-text-muted">
        {boxesLeft} {boxesLeft === 1 ? 'box' : 'boxes'} left
        {isSpectator && ' · Spectating'}
      </p>
    </div>
  );
}
