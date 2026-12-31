'use client';

// ============================================================
// Crazy Eights — Game UI Component
// ============================================================

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { GameComponentProps, GameResultProps } from '@/games/types';
import type { Card, CrazyEightsAction, CrazyEightsState, Suit } from './types';
import { SUITS, SUIT_NAMES, cardName, isEight, isPlayable, sortHand, suitOf } from './logic';
import { CardBack, CardFace, SuitIcon, suitColor } from './PlayingCard';

/** Ignore more taps for this long, or until the server answers */
const TAP_LOCK_MS = 1000;

/** Bigger hands get smaller cards, down to a comfortable tap size */
const LARGE_HAND = 10;

const PILE_CARD_SIZE = 'h-24 w-[4.25rem] text-3xl sm:h-28 sm:w-20 sm:text-4xl';

export default function CrazyEightsGame({
  gameState,
  myPlayerId,
  isMyTurn,
  isSpectator,
  sendAction,
}: GameComponentProps<CrazyEightsState, CrazyEightsAction>) {
  const { hand, drawnCard, hasDrawn, cardCounts, drawCount, topCard, suit } = gameState;
  const { currentTurn, isOver, players, playerNames, lastMove } = gameState;

  const canAct = isMyTurn && !isSpectator && !isOver;
  const canDraw = canAct && !hasDrawn && drawCount > 0;
  const canPass = canAct && (hasDrawn || drawCount === 0);
  const playable = canAct ? hand.filter((card) => isPlayable(gameState, card)) : [];

  const nameOf = (playerId: string) => (playerId === myPlayerId ? 'You' : (playerNames[playerId] ?? 'Unknown'));

  // An eight waits here until its suit is picked; it's dropped if the turn moves on
  const [chosenEight, setChosenEight] = useState<Card | null>(null);
  const eightToName = chosenEight && playable.includes(chosenEight) ? chosenEight : null;

  // A double tap must not act twice before the server answers
  const lastTap = useRef<{ state: CrazyEightsState; at: number } | null>(null);
  const act = (action: CrazyEightsAction, at: number) => {
    const last = lastTap.current;
    if (last && last.state === gameState && at - last.at < TAP_LOCK_MS) return;
    lastTap.current = { state: gameState, at };
    setChosenEight(null);
    sendAction(action);
  };

  const playCard = (card: Card, at: number) => {
    if (!isEight(card)) act({ type: 'play', card }, at);
    // Nobody has to follow the last card, so don't ask for a suit
    else if (hand.length === 1) act({ type: 'play', card, suit: suitOf(card) }, at);
    else setChosenEight(card === eightToName ? null : card);
  };

  const status = (() => {
    if (isOver) return players.some((pid) => cardCounts[pid] === 0) ? 'Out of cards!' : 'Everyone is stuck!';
    if (!canAct) return `Waiting for ${nameOf(currentTurn)}…`;
    if (eightToName) return 'Name the next suit';
    if (drawnCard) {
      return playable.length > 0
        ? `You drew the ${cardName(drawnCard)}: play it or pass`
        : `You drew the ${cardName(drawnCard)}. It doesn't fit, so pass`;
    }
    if (drawCount === 0) return playable.length > 0 ? 'Your turn: play a card or pass' : 'Nothing to draw, so pass';
    return playable.length > 0 ? 'Your turn: play a card or draw' : 'Your turn: no match, so draw a card';
  })();

  const lastMoveText = (() => {
    if (!lastMove) return 'Match the suit or rank, or play an eight';
    const who = nameOf(lastMove.playerId);
    const reshuffled = lastMove.reshuffled ? '. Discards shuffled into the draw pile' : '';
    if (lastMove.type === 'draw') return `${who} drew a card${reshuffled}`;
    if (lastMove.type === 'pass') return `${who} passed`;
    const named = isEight(lastMove.card) && !isOver ? ` and named ${SUIT_NAMES[lastMove.suit]}` : '';
    return `${who} played the ${cardName(lastMove.card)}${named}${reshuffled}`;
  })();

  const oneCardLeft = isOver ? [] : players.filter((pid) => cardCounts[pid] === 1);

  return (
    <div className="mx-auto flex w-full max-w-lg flex-col items-center gap-3 py-2 sm:gap-4 sm:py-4 xl:max-w-2xl">
      {/* ── Players, in turn order ────────────────── */}
      <ol className="flex flex-wrap items-center justify-center gap-2">
        {players.map((pid) => {
          const isCurrent = pid === currentTurn && !isOver;
          const count = cardCounts[pid];
          return (
            <li
              key={pid}
              data-testid="player"
              aria-current={isCurrent || undefined}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition-colors',
                isCurrent
                  ? 'bg-white/10 text-text-primary ring-[var(--game-accent)]'
                  : 'bg-white/5 text-text-secondary ring-transparent',
              )}
            >
              {isCurrent && <span aria-hidden>▸</span>}
              <span className="max-w-[90px] truncate">{nameOf(pid)}</span>
              <span className="h-4 w-3 rounded-[3px] border border-white/70 bg-rose-700" aria-hidden />
              <span className="font-bold tabular-nums">
                {count}
                <span className="sr-only"> {count === 1 ? 'card' : 'cards'}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {/* ── One-card warning ──────────────────────── */}
      {oneCardLeft.length > 0 && (
        <motion.p
          key={oneCardLeft.join()}
          role="alert"
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="rounded-lg bg-amber/15 px-3 py-1.5 text-center text-sm font-bold text-amber ring-1 ring-amber/40"
        >
          ⚠️ One card left: {oneCardLeft.map(nameOf).join(', ')}
        </motion.p>
      )}

      {/* ── Table ─────────────────────────────────── */}
      <div className="flex items-start justify-center gap-4 rounded-2xl border border-white/10 bg-surface px-4 py-3 sm:gap-8 sm:px-8 sm:py-4">
        <button
          type="button"
          onClick={(e) => act({ type: 'draw' }, e.timeStamp)}
          disabled={!canDraw}
          aria-label={`Draw a card, ${drawCount} in the pile`}
          className="group flex touch-manipulation flex-col items-center gap-1.5 rounded-lg enabled:cursor-pointer"
        >
          {drawCount > 0 ? (
            <CardBack
              className={cn(
                PILE_CARD_SIZE,
                'transition',
                canDraw && 'ring-2 ring-white ring-offset-2 ring-offset-surface group-hover:-translate-y-1',
              )}
            />
          ) : (
            <span
              className={cn(
                PILE_CARD_SIZE,
                'flex items-center justify-center rounded-lg border-2 border-dashed border-white/20 !text-xs text-text-secondary',
              )}
            >
              Empty
            </span>
          )}
          <span className={cn('text-xs font-semibold', canDraw ? 'text-white' : 'text-text-secondary')}>
            Draw ({drawCount})
          </span>
        </button>

        <div className="flex flex-col items-center gap-1.5">
          <motion.div
            key={topCard}
            data-testid="top-card"
            role="img"
            aria-label={`Top card: ${cardName(topCard)}`}
            initial={{ opacity: 0, y: 16, rotate: -8 }}
            animate={{ opacity: 1, y: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 350, damping: 24 }}
          >
            <CardFace card={topCard} className={PILE_CARD_SIZE} />
          </motion.div>
          <span className="text-xs font-semibold text-text-secondary">Top card</span>
        </div>

        {/* The suit in play, which an eight can change */}
        <div data-testid="suit" className="flex flex-col items-center gap-1.5">
          <motion.div
            key={`${topCard}${suit}`}
            initial={isEight(topCard) ? { scale: 1.3 } : false}
            animate={{ scale: 1 }}
            className={cn(
              'flex h-24 w-[4.75rem] flex-col items-center justify-center gap-1.5 rounded-lg bg-white/90 sm:h-28 sm:w-24',
              suitColor(suit),
              isEight(topCard) && 'ring-4 ring-amber',
            )}
          >
            <SuitIcon suit={suit} className="h-10 w-10 sm:h-12 sm:w-12" />
            <span className="text-xs font-bold sm:text-sm">{SUIT_NAMES[suit]}</span>
          </motion.div>
          <span className={cn('text-xs font-semibold', isEight(topCard) ? 'text-amber' : 'text-text-secondary')}>
            {isEight(topCard) ? 'Named suit' : 'Suit'}
          </span>
        </div>
      </div>

      {/* ── Status ────────────────────────────────── */}
      <div className="flex max-w-full flex-col items-center gap-1 text-center">
        <p
          role="status"
          className={cn(
            'max-w-full rounded-2xl px-4 py-1.5 text-sm font-semibold xl:text-base',
            canAct ? 'bg-[var(--game-accent)] text-white' : 'bg-white/5 text-text-secondary',
          )}
        >
          {status}
        </p>
        <p data-testid="last-move" className="text-xs text-text-secondary">
          {lastMoveText}
        </p>
      </div>

      {/* ── Your hand ─────────────────────────────── */}
      {isSpectator ? (
        <p className="text-xs text-text-secondary">Spectating: hands stay hidden</p>
      ) : (
        <>
          {eightToName ? (
            <div role="group" aria-label="Name a suit" className="flex flex-wrap justify-center gap-2">
              {SUITS.map((option: Suit) => (
                <button
                  key={option}
                  type="button"
                  onClick={(e) => act({ type: 'play', card: eightToName, suit: option }, e.timeStamp)}
                  className={cn(
                    'flex h-14 w-[4.75rem] cursor-pointer touch-manipulation flex-col items-center justify-center gap-0.5 rounded-lg bg-white text-xs font-bold transition hover:-translate-y-0.5 hover:ring-4 hover:ring-amber',
                    suitColor(option),
                  )}
                >
                  <SuitIcon suit={option} className="h-6 w-6" />
                  {SUIT_NAMES[option]}
                </button>
              ))}
              <p className="w-full text-center text-xs text-text-secondary">Tap the eight again to cancel</p>
            </div>
          ) : (
            canPass && (
              <button
                type="button"
                onClick={(e) => act({ type: 'pass' }, e.timeStamp)}
                className="h-11 min-w-32 cursor-pointer touch-manipulation rounded-lg bg-white/10 px-6 text-sm font-semibold text-text-primary ring-1 ring-white/30 transition hover:bg-white/20"
              >
                Pass
              </button>
            )
          )}

          <ul aria-label="Your hand" className="flex flex-wrap justify-center gap-x-1 gap-y-2.5 pt-1.5 sm:gap-x-2">
            {sortHand(hand).map((card) => {
              const canPlay = playable.includes(card);
              return (
                <li key={card}>
                  <button
                    type="button"
                    disabled={!canPlay}
                    onClick={(e) => playCard(card, e.timeStamp)}
                    aria-label={`${cardName(card)}${canPlay ? ', playable' : ''}`}
                    aria-pressed={card === eightToName || undefined}
                    className={cn(
                      'relative block touch-manipulation rounded-lg transition',
                      canPlay && '-translate-y-1.5 cursor-pointer ring-2 ring-cyan sm:ring-[3px] hover:-translate-y-2.5',
                      canAct && !canPlay && 'opacity-60',
                      card === eightToName && 'ring-amber',
                    )}
                  >
                    <CardFace
                      card={card}
                      className={
                        hand.length > LARGE_HAND
                          ? 'h-[3.75rem] w-11 text-xl sm:h-[4.5rem] sm:w-[3.25rem] sm:text-2xl'
                          : 'h-20 w-14 text-2xl sm:h-24 sm:w-16 sm:text-3xl'
                      }
                    />
                    {card === drawnCard && (
                      <span className="absolute inset-x-0 -bottom-1.5 mx-auto w-fit rounded-full bg-amber px-1.5 text-[10px] font-bold leading-4 text-slate-900">
                        New
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

/** Game-over note: the scores are penalties, not points won */
export function CrazyEightsResult({ gameState }: GameResultProps<CrazyEightsState>) {
  // No scores when the game ended because everyone else left
  if (!gameState.isOver) return null;
  return (
    <p className="text-center text-sm text-text-secondary">Everyone loses a point for each card left in their hand.</p>
  );
}
