'use client';

// ============================================================
// Ten Thousand — Game UI Component
// ============================================================

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { GameComponentProps } from '@/games/types';
import type { TenThousandState, TenThousandAction } from './types';
import { DICE_COUNT } from '../../../shared/tenThousand';
import { describeSelection, formatPoints, PIPS, SCORING_TABLE } from './logic';

/** Player colors by seat */
const SEAT_COLORS = ['#60A5FA', '#F87171', '#FBBF24', '#34D399', '#C084FC', '#FB923C'];

/** Ignore more taps for this long, or until the server answers */
const TAP_LOCK_MS = 1000;

/** After a bust, the next player's first roll waits this long so everyone sees it */
const BUST_PAUSE_MS = 1500;

const BUTTON =
  'flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-xl px-3 py-2 text-center text-sm font-bold transition-all active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 sm:text-base';

function DieFace({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden>
      <rect x="2" y="2" width="96" height="96" rx="20" fill="#F0F0F5" />
      {PIPS[value].map(([col, row]) => (
        <circle key={`${col}${row}`} cx={25 + col * 25} cy={25 + row * 25} r="9.5" fill="#12152A" />
      ))}
    </svg>
  );
}

/** Disabled for a moment after `pauseMs` starts; give it a new key to pause again. */
function FirstRollButton({ pauseMs, onRoll }: { pauseMs: number; onRoll: (at: number) => void }) {
  const [ready, setReady] = useState(pauseMs === 0);
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setReady(true), pauseMs);
    return () => clearTimeout(timer);
  }, [ready, pauseMs]);

  return (
    <button
      type="button"
      disabled={!ready}
      onClick={(e) => onRoll(e.timeStamp)}
      className={cn(BUTTON, 'bg-ember text-white hover:bg-ember/90')}
    >
      Roll {DICE_COUNT} dice
    </button>
  );
}

function ScoringTable() {
  return (
    <>
      <dl className="grid grid-cols-2 gap-x-6 text-sm xl:grid-cols-1">
        {SCORING_TABLE.map(({ label, points }) => (
          <div key={label} className="flex justify-between gap-2 border-b border-white/5 py-1.5">
            <dt className="text-text-secondary">{label}</dt>
            <dd className="font-semibold tabular-nums">{points}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-text-secondary">
        Combinations only count within one roll. Four of a kind with a pair counts as three pairs.
      </p>
    </>
  );
}

export default function TenThousandGame({
  gameState,
  myPlayerId,
  isMyTurn,
  isSpectator,
  sendAction,
}: GameComponentProps<TenThousandState, TenThousandAction>) {
  const { target, phase, step, dice, setAside, turnPoints, lastTurn, lastRound } = gameState;
  const { scores, currentTurn, players, seats, playerNames } = gameState;

  const isPlaying = phase === 'roll' || phase === 'pick';
  const canAct = isMyTurn && !isSpectator && isPlaying;

  const colorOf = (playerId: string) => SEAT_COLORS[seats.indexOf(playerId) % SEAT_COLORS.length];
  const nameOf = (playerId: string) => playerNames[playerId] ?? 'Unknown';

  // Picked dice belong to one roll: they reset when the next one lands
  const [picked, setPicked] = useState<{ step: number; keep: number[] }>({ step, keep: [] });
  const keep = picked.step === step ? picked.keep : [];
  const toggleDie = (index: number) => {
    if (!canAct) return;
    setPicked({ step, keep: keep.includes(index) ? keep.filter((i) => i !== index) : [...keep, index] });
  };

  const selection = describeSelection(keep.map((i) => dice[i]));
  const diceLeft = dice.length - keep.length;
  const isHot = selection.valid && diceLeft === 0;

  // A double tap must not send a second action before the first one lands
  const lastTap = useRef<{ step: number; at: number } | null>(null);
  const act = (type: 'roll' | 'bank', at: number) => {
    const last = lastTap.current;
    if (last && last.step === step && at - last.at < TAP_LOCK_MS) return;
    lastTap.current = { step, at };
    sendAction({ type, step, keep });
  };

  const topScore = Math.max(...players.map((pid) => scores[pid] ?? 0));
  const leader = players.find((pid) => scores[pid] === topScore) ?? players[0];

  const status = (() => {
    if (phase === 'over') return 'That was the last turn!';
    if (phase === 'settle') return 'No turns left!';
    if (lastRound) {
      const toBeat = `${leader === myPlayerId ? 'your' : `${nameOf(leader)}'s`} ${formatPoints(topScore)}`;
      return canAct ? `Your last turn: beat ${toBeat}` : `${nameOf(currentTurn)}'s last turn to beat ${toBeat}`;
    }
    if (canAct) return phase === 'roll' ? 'Your turn: roll the dice' : 'Set dice aside, then roll or bank';
    return phase === 'roll' ? `Waiting for ${nameOf(currentTurn)} to roll…` : `${nameOf(currentTurn)} is choosing…`;
  })();

  const lastTurnText = (() => {
    if (!lastTurn) return null;
    const who = lastTurn.playerId === myPlayerId ? 'You' : nameOf(lastTurn.playerId);
    const points = formatPoints(lastTurn.points);
    if (lastTurn.outcome === 'bank') return `${who} banked ${points}`;
    if (lastTurn.outcome === 'left') return `${who} left the game`;
    return lastTurn.points > 0 ? `${who} busted and lost ${points} points` : `${who} busted on the first roll`;
  })();
  const showsBust = phase !== 'pick' && lastTurn?.outcome === 'bust';

  return (
    <div className="relative mx-auto flex w-full max-w-md flex-col items-center gap-3 py-2 sm:gap-4 sm:py-4">
      {/* ── Scores ────────────────────────────────── */}
      <div className="grid w-full grid-cols-2 gap-1.5 sm:gap-2">
        {players.map((pid) => {
          const isCurrent = pid === currentTurn && isPlaying;
          return (
            <div
              key={pid}
              data-testid="score"
              aria-current={isCurrent || undefined}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium ring-1 transition-colors',
                isCurrent ? 'bg-white/10 text-text-primary' : 'bg-white/5 text-text-secondary',
              )}
              style={{ '--tw-ring-color': isCurrent ? colorOf(pid) : 'transparent' } as React.CSSProperties}
            >
              <span className="h-3 w-3 shrink-0 rounded-sm" style={{ backgroundColor: colorOf(pid) }} />
              <span className="truncate">{pid === myPlayerId ? 'You' : nameOf(pid)}</span>
              <span className="ml-auto font-bold tabular-nums">{formatPoints(scores[pid] ?? 0)}</span>
            </div>
          );
        })}
      </div>

      {/* ── Status ────────────────────────────────── */}
      <p
        role="status"
        className={cn(
          'max-w-full rounded-2xl px-4 py-1.5 text-center text-sm font-semibold sm:text-base',
          canAct ? 'bg-white/10' : 'bg-white/5 text-text-secondary',
        )}
        style={canAct ? { color: colorOf(myPlayerId) } : undefined}
      >
        {status}
      </p>

      {/* ── Table ─────────────────────────────────── */}
      <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-white/10 bg-surface p-4">
        <div className="flex w-full items-baseline justify-between text-sm text-text-secondary">
          <span>
            This turn{' '}
            <strong data-testid="turn-points" className="ml-1 text-xl tabular-nums text-text-primary">
              {formatPoints(turnPoints)}
            </strong>
          </span>
          <span>First to {formatPoints(target)}</span>
        </div>

        <div className="flex min-h-44 w-full flex-col items-center justify-center gap-3 sm:min-h-52">
          {phase === 'pick' ? (
            <div className="grid grid-cols-3 gap-3 sm:gap-4" role="group" aria-label="Dice rolled">
              {dice.map((value, i) => {
                const isPicked = keep.includes(i);
                return (
                  <motion.button
                    key={`${step}-${i}`}
                    type="button"
                    data-die={value}
                    disabled={!canAct}
                    aria-label={`Die showing ${value}`}
                    aria-pressed={isPicked}
                    onClick={() => toggleDie(i)}
                    initial={{ opacity: 0, rotate: -120, scale: 0.6 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: i * 0.04 }}
                    className={cn(
                      'relative h-[4.5rem] w-[4.5rem] touch-manipulation rounded-2xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-white sm:h-20 sm:w-20',
                      canAct && 'cursor-pointer',
                      isPicked && 'ring-4 ring-ember',
                    )}
                  >
                    <DieFace value={value} />
                    {isPicked && (
                      <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-ember text-white">
                        <Check className="h-4 w-4" strokeWidth={3} />
                      </span>
                    )}
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <>
              {showsBust && (
                <motion.div
                  key={step}
                  data-testid="bust"
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                  className="flex flex-col items-center gap-3"
                >
                  <p className="text-2xl font-black text-red-400">BUST!</p>
                  <div className="flex gap-2" role="img" aria-label={`Rolled ${lastTurn.dice.join(', ')}`}>
                    {lastTurn.dice.map((value, i) => (
                      <span key={i} className="h-10 w-10 opacity-60">
                        <DieFace value={value} />
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
              <p className="text-center text-sm text-text-secondary">
                {lastTurnText ?? `${currentTurn === myPlayerId ? 'You go' : `${nameOf(currentTurn)} goes`} first`}
              </p>
            </>
          )}
        </div>

        {/* Dice set aside earlier this turn */}
        <div className="flex min-h-7 flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-text-secondary">
          {setAside.length > 0 && 'Set aside'}
          {setAside.map((group, i) => (
            <span
              key={i}
              data-testid="set-aside"
              className="flex gap-1"
              role="img"
              aria-label={`Set aside ${group.join(', ')}`}
            >
              {group.map((value, j) => (
                <span key={j} className="h-7 w-7">
                  <DieFace value={value} />
                </span>
              ))}
            </span>
          ))}
          {phase === 'pick' && setAside.length === 0 && turnPoints > 0 && 'Hot dice! Rolled all six again'}
        </div>
      </div>

      {/* ── Controls ──────────────────────────────── */}
      {canAct && phase === 'roll' && (
        <div className="flex w-full">
          <FirstRollButton
            key={step}
            pauseMs={showsBust ? BUST_PAUSE_MS : 0}
            onRoll={(at) => act('roll', at)}
          />
        </div>
      )}
      {canAct && phase === 'pick' && (
        <div className="flex w-full flex-col gap-2">
          <p
            data-testid="selection"
            aria-live="polite"
            className={cn(
              'text-center text-sm font-semibold',
              selection.valid ? 'text-cyan' : keep.length > 0 ? 'text-red-400' : 'text-text-secondary',
            )}
          >
            {selection.text}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!selection.valid}
              onClick={(e) => act('roll', e.timeStamp)}
              className={cn(BUTTON, 'bg-ember text-white enabled:hover:bg-ember/90')}
            >
              {isHot
                ? `Hot dice! Roll all ${DICE_COUNT}`
                : selection.valid
                  ? `Roll ${diceLeft} more`
                  : 'Roll again'}
            </button>
            <button
              type="button"
              disabled={!selection.valid}
              onClick={(e) => act('bank', e.timeStamp)}
              className={cn(BUTTON, 'bg-white/10 text-text-primary ring-1 ring-white/20 enabled:hover:bg-white/20')}
            >
              {selection.valid ? `Bank ${formatPoints(turnPoints + selection.points)}` : 'Bank'}
            </button>
          </div>
        </div>
      )}
      {phase === 'settle' && !isSpectator && (
        <div className="flex w-full">
          <button
            type="button"
            onClick={() => sendAction({ type: 'finish' })}
            className={cn(BUTTON, 'bg-ember text-white hover:bg-ember/90')}
          >
            See the final result
          </button>
        </div>
      )}
      {phase === 'pick' && lastTurnText && (
        <p className="text-xs text-text-secondary">Previous turn: {lastTurnText}</p>
      )}
      {isSpectator && <p className="text-xs text-text-secondary">Spectating</p>}

      {/* ── Scoring reference: folded on small screens, beside the game on large ones ── */}
      <details className="w-full rounded-xl border border-white/10 bg-white/5 px-4 xl:hidden">
        <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold">
          <span className="mr-2" aria-hidden>
            📋
          </span>
          What scores?
        </summary>
        <div className="pb-4">
          <ScoringTable />
        </div>
      </details>
      <aside className="absolute left-full top-4 ml-10 hidden w-64 rounded-2xl border border-white/10 bg-surface p-4 xl:block">
        <h2 className="mb-2 text-sm font-semibold">What scores</h2>
        <ScoringTable />
      </aside>
    </div>
  );
}
