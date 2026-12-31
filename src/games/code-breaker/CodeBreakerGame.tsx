'use client';

// ============================================================
// Code Breaker — Game UI Component
// ============================================================

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeftRight, Check, Shield, Shuffle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GameComponentProps } from '@/games/types';
import type { Code, CodeBreakerAction, CodeBreakerState, Hint } from './types';
import { COLORS, displayOrder, randomCode } from './logic';
import { CodePegs, Peg } from './Pegs';
import CodeBreakerResult from './CodeBreakerResult';

/** Ignore more submits for this long, or until the server answers */
const SUBMIT_LOCK_MS = 1000;

const SECONDARY_BUTTON =
  'flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 text-sm font-medium transition-colors hover:bg-white/10 disabled:pointer-events-none disabled:opacity-40';

// ── Code picker ─────────────────────────────────────────────

/** Fill the slots by tapping colors; tap a filled slot to empty it. */
function CodePicker({
  length,
  colorCount,
  submitLabel,
  allowRandom,
  onSubmit,
}: {
  length: number;
  colorCount: number;
  submitLabel: string;
  allowRandom: boolean;
  onSubmit: (code: Code) => void;
}) {
  const [slots, setSlots] = useState<(number | null)[]>(() => Array(length).fill(null));
  const lastSubmit = useRef(-SUBMIT_LOCK_MS);

  const nextEmpty = slots.indexOf(null);
  const isFull = nextEmpty === -1;
  const isEmpty = slots.every((color) => color === null);

  const setSlot = (index: number, color: number | null) =>
    setSlots((current) => current.map((old, i) => (i === index ? color : old)));

  const submit = (at: number) => {
    if (!isFull || at - lastSubmit.current < SUBMIT_LOCK_MS) return;
    lastSubmit.current = at;
    onSubmit(slots as Code);
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex gap-2" role="group" aria-label="Your picks">
        {slots.map((color, i) => (
          <button
            key={i}
            type="button"
            data-testid="slot"
            onClick={() => setSlot(i, null)}
            disabled={color === null}
            aria-label={
              color === null ? `Place ${i + 1}, empty` : `Place ${i + 1}, ${COLORS[color].name}. Remove`
            }
            className={cn('rounded-full', i === nextEmpty && 'ring-2 ring-white/60')}
          >
            <Peg color={color} className="size-12" />
          </button>
        ))}
      </div>

      {/* Six colors fit on one row; eight take two rows of four */}
      <div
        className={cn('grid gap-2', colorCount > 6 ? 'grid-cols-4 gap-x-4' : 'grid-cols-6')}
        role="group"
        aria-label="Colors"
      >
        {COLORS.slice(0, colorCount).map((color, i) => (
          <button
            key={color.name}
            type="button"
            data-testid="color"
            onClick={() => setSlot(nextEmpty, i)}
            disabled={isFull}
            aria-label={`${color.name} ${color.symbol}`}
            className="rounded-full transition-transform hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
          >
            <Peg color={i} className="size-11" />
          </button>
        ))}
      </div>

      <div className="flex w-full max-w-xs gap-2">
        {allowRandom && (
          <button
            type="button"
            onClick={() => setSlots(randomCode(length, colorCount))}
            className={SECONDARY_BUTTON}
          >
            <Shuffle className="size-4" aria-hidden />
            Random
          </button>
        )}
        <button
          type="button"
          onClick={() => setSlots(Array(length).fill(null))}
          disabled={isEmpty}
          className={SECONDARY_BUTTON}
        >
          Clear
        </button>
        <button
          type="button"
          onClick={(e) => submit(e.timeStamp)}
          disabled={!isFull}
          className="min-h-11 flex-1 rounded-lg bg-ember px-4 text-sm font-semibold text-white transition-colors hover:bg-ember/90 disabled:pointer-events-none disabled:opacity-40"
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
}

// ── Hints ───────────────────────────────────────────────────

/** Right place (check) and wrong place (arrows) counts, told apart by icon as well as color */
function HintCounts({ hint }: { hint: Hint }) {
  return (
    <span
      role="img"
      aria-label={`${hint.exact} in the right place, ${hint.misplaced} in the wrong place`}
      className="inline-flex gap-1 text-sm font-bold tabular-nums"
    >
      <span className="flex items-center gap-0.5 rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-emerald-300">
        <Check className="size-3.5" strokeWidth={3} aria-hidden />
        {hint.exact}
      </span>
      <span className="flex items-center gap-0.5 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-amber-300">
        <ArrowLeftRight className="size-3.5" strokeWidth={3} aria-hidden />
        {hint.misplaced}
      </span>
    </span>
  );
}

// ── Main Game Component ─────────────────────────────────────

export default function CodeBreakerGame({
  gameState,
  myPlayerId,
  isSpectator,
  sendAction,
}: GameComponentProps<CodeBreakerState, CodeBreakerAction>) {
  const { phase, codeLength, colorCount, maxRounds, round, playerNames, codes, pending, history, ready, crackedBy } =
    gameState;

  // Spectators see both players the same way: hints only
  const order = displayOrder(gameState, myPlayerId);
  const [, opponentId] = order;
  const nameOf = (playerId: string) =>
    playerId === myPlayerId && !isSpectator ? 'You' : (playerNames[playerId] ?? 'Unknown');

  const isSetup = phase === 'setup';
  const canAct = !isSpectator && phase !== 'finished' && !ready[myPlayerId];
  const myCode = codes[myPlayerId] ?? null;
  const myGuess = pending[myPlayerId] ?? null;
  // Newest first, so the latest hints stay next to the controls
  const rounds = history[order[0]].map((_, i) => i).reverse();

  const status = (() => {
    if (phase === 'finished') {
      if (crackedBy.length > 1) return 'Both codes cracked!';
      if (crackedBy.length === 1) return `${nameOf(crackedBy[0])} cracked the code!`;
      return rounds.length === maxRounds ? 'Out of rounds!' : 'Game over';
    }
    if (isSpectator) return isSetup ? 'Players are setting their codes…' : 'Players are guessing…';
    if (!canAct) return `Waiting for ${nameOf(opponentId)}…`;
    return isSetup ? 'Set your secret code' : `Crack ${nameOf(opponentId)}'s code`;
  })();

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 py-2 sm:py-4 xl:max-w-2xl">
      {/* ── Round, status, who's ready ────────────── */}
      <div className="flex w-full flex-col items-center gap-2">
        <p className="text-xs font-medium text-text-secondary">
          {isSetup ? `${codeLength} colors, repeats allowed` : `Round ${round} of ${maxRounds}`}
          {isSpectator && ' · Spectating'}
        </p>
        <p
          role="status"
          className={cn(
            'max-w-full truncate rounded-full px-4 py-1.5 text-sm font-semibold xl:text-base',
            canAct ? 'bg-white/10 text-text-primary' : 'bg-white/5 text-text-secondary',
          )}
        >
          {status}
        </p>
        {phase !== 'finished' && (
          <div className="flex max-w-full gap-2 text-xs">
            {order.map((pid) => (
              <span
                key={pid}
                data-testid="ready"
                className={cn(
                  'flex min-w-0 items-center gap-1 rounded-full px-2.5 py-1',
                  ready[pid] ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/5 text-text-secondary',
                )}
              >
                {ready[pid] && <Check className="size-3 shrink-0" strokeWidth={3} aria-hidden />}
                <span className="truncate">{nameOf(pid)}:</span>
                <span className="shrink-0">{ready[pid] ? 'ready' : isSetup ? 'choosing' : 'guessing'}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div
        className={cn(
          'flex w-full flex-col items-center gap-4',
          rounds.length > 0 &&
            (!isSpectator || phase === 'finished') &&
            'xl:grid xl:grid-cols-[19rem_1fr] xl:items-start xl:gap-5',
        )}
      >
        {/* ── Controls ──────────────────────────────── */}
        <div className="flex w-full flex-col items-center gap-4">
          {canAct && (
            <CodePicker
              // Start empty again each round
              key={`${phase}-${round}`}
              length={codeLength}
              colorCount={colorCount}
              submitLabel={isSetup ? 'Lock in code' : 'Guess'}
              allowRandom={isSetup}
              onSubmit={(code) => sendAction({ type: isSetup ? 'set_code' : 'guess', code })}
            />
          )}
          {!canAct && myGuess && (
            // As tall as the picker, so the rounds below don't jump
            <div
              className={cn(
                'flex flex-col items-center justify-center gap-2',
                colorCount > 6 ? 'min-h-55' : 'min-h-42',
              )}
            >
              <p className="text-xs text-text-secondary">Your guess is locked in</p>
              <CodePegs code={myGuess} className="size-10" />
            </div>
          )}
          {phase === 'finished' ? (
            <CodeBreakerResult gameState={gameState} myPlayerId={isSpectator ? '' : myPlayerId} />
          ) : (
            myCode && (
              <div className="flex items-center gap-2 rounded-full bg-white/5 px-3 py-1.5 text-xs text-text-secondary">
                <Shield className="size-3.5" aria-hidden />
                Your code
                <CodePegs code={myCode} className="size-5" />
              </div>
            )
          )}
        </div>

        {/* ── Past rounds ───────────────────────────── */}
        {rounds.length > 0 && (
          <div className="w-full">
            <table className="w-full table-fixed overflow-hidden rounded-xl bg-surface text-sm">
              <thead>
                <tr className="text-left text-xs text-text-secondary">
                  <th className="w-7 py-2 pl-2 font-medium">
                    <span className="sr-only">Round</span>#
                  </th>
                  {order.map((pid) => (
                    <th
                      key={pid}
                      className={cn(
                        'truncate px-1.5 py-2 font-medium',
                        !isSpectator && pid === opponentId && 'w-22',
                      )}
                    >
                      {nameOf(pid)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rounds.map((i) => (
                  <motion.tr
                    key={i}
                    data-testid="round"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className={cn('border-t border-white/5', i === rounds[0] && 'bg-white/5')}
                  >
                    <td className="py-1.5 pl-2 text-xs tabular-nums text-text-secondary">{i + 1}</td>
                    {order.map((pid) => {
                      const entry = history[pid][i];
                      return (
                        <td key={pid} className="px-1.5 py-1.5">
                          <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
                            {entry.guess && (
                              <CodePegs
                                code={entry.guess}
                                className={codeLength > 4 ? 'size-5' : 'size-6'}
                              />
                            )}
                            <HintCounts hint={entry} />
                          </span>
                        </td>
                      );
                    })}
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── What the hints mean ───────────────────── */}
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-text-secondary">
        <span className="flex items-center gap-1">
          <Check className="size-3.5 text-emerald-300" strokeWidth={3} aria-hidden />
          Right color, right place
        </span>
        <span className="flex items-center gap-1">
          <ArrowLeftRight className="size-3.5 text-amber-300" strokeWidth={3} aria-hidden />
          Right color, wrong place
        </span>
      </div>
    </div>
  );
}
