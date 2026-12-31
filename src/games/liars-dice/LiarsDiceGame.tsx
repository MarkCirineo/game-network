'use client';

// ============================================================
// Liar's Dice — Game UI Component
// ============================================================

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import type { GameComponentProps } from '@/games/types';
import type { LiarsDiceState, LiarsDiceAction } from './types';
import { countOfFace, diceInPlay, matchesFace } from './logic';
import { useTapGuard } from './useTapGuard';
import BidPicker from './BidPicker';
import Die from './Die';

/** The reveal can't be skipped for this long, so a stray tap doesn't hide it from everyone */
const REVEAL_MIN_MS = 2000;

function NextRoundButton({ label, onPress }: { label: string; onPress: () => void }) {
  const [ready, setReady] = useState(false);
  const guardTap = useTapGuard();
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), REVEAL_MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <button
      type="button"
      disabled={!ready}
      onClick={(e) => guardTap(e, onPress)}
      className="h-12 w-full max-w-sm cursor-pointer rounded-xl bg-ember font-bold text-white transition-all hover:bg-ember/90 disabled:cursor-default disabled:opacity-40"
    >
      {label}
    </button>
  );
}

export default function LiarsDiceGame({
  gameState,
  myPlayerId,
  isMyTurn,
  isSpectator,
  players: roomPlayers,
  sendAction,
}: GameComponentProps<LiarsDiceState, LiarsDiceAction>) {
  const { phase, round, wildOnes, dice, diceCounts, bids, reveal, rerollAfter, currentTurn, seats, players, playerNames } =
    gameState;

  const nameOf = (pid: string) => (pid === myPlayerId ? 'You' : (playerNames[pid] ?? 'Unknown'));
  const isAway = (pid: string) => roomPlayers.some((p) => p.id === pid && !p.isConnected);

  const withDice = seats.filter((pid) => diceCounts[pid] > 0);
  const isGameOver = withDice.length <= 1;
  const myDice = dice[myPlayerId] ?? [];
  const amIn = !isSpectator && diceCounts[myPlayerId] > 0;
  const canBid = isMyTurn && !isSpectator && phase === 'bidding';
  const currentBid = bids.at(-1);
  const shown = phase === 'reveal' ? reveal : null;

  const callSummary = reveal && (
    <>
      {nameOf(reveal.bid.playerId)} bid {countOfFace(reveal.bid.quantity, reveal.bid.face)}, and there{' '}
      {reveal.matching === 1 ? 'was' : 'were'} {reveal.matching}.{' '}
      <span className="font-semibold text-foreground">{nameOf(reveal.loserId)} lost a die.</span>
    </>
  );

  /** The small line under a player's dice */
  const noteFor = (pid: string): string => {
    if (!players.includes(pid)) return 'Left the game';
    if (shown) {
      const role = pid === shown.bid.playerId ? 'Bidder' : pid === shown.callerId ? 'Caller' : '';
      if (pid !== shown.loserId) return role;
      return `${role}: ${diceCounts[pid] === 0 ? 'out of dice' : 'lost a die'}`;
    }
    if (!(diceCounts[pid] > 0)) return 'Out';
    if (isAway(pid)) return 'Reconnecting…';
    if (phase === 'bidding' && pid === currentTurn) return pid === myPlayerId ? 'Your turn' : 'Thinking…';
    const lastBid = bids.findLast((bid) => bid.playerId === pid);
    return lastBid ? `Bid ${countOfFace(lastBid.quantity, lastBid.face)}` : '';
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-3 py-2 sm:gap-4 sm:py-4 lg:max-w-lg xl:max-w-2xl">
      {/* ── Players and their dice ─────────────────── */}
      <div className={cn('grid w-full grid-cols-2 gap-2', seats.length > 4 && 'sm:grid-cols-3')}>
        {seats.map((pid) => {
          const isCurrent = phase === 'bidding' && pid === currentTurn;
          const lostDie = shown?.loserId === pid;
          const shownDice = shown?.dice[pid];
          return (
            <div
              key={pid}
              data-testid="seat"
              className={cn(
                'flex min-w-0 flex-col gap-1 rounded-xl border px-3 py-2 transition-colors',
                isCurrent
                  ? 'border-ember bg-ember/10'
                  : lostDie
                    ? 'border-rose-500 bg-rose-500/10'
                    : 'border-white/5 bg-surface',
                !shownDice && !(diceCounts[pid] > 0) && 'opacity-50',
              )}
            >
              <div className="flex items-center justify-between gap-2 text-sm">
                <span className="truncate font-semibold">{nameOf(pid)}</span>
                <span className="shrink-0 text-xs text-text-secondary tabular-nums">
                  {diceCounts[pid]} {diceCounts[pid] === 1 ? 'die' : 'dice'}
                </span>
              </div>
              <div className="flex h-6 gap-1">
                {shownDice
                  ? shownDice.map((die, i) => (
                      <Die
                        key={i}
                        value={die}
                        match={matchesFace(die, shown.bid.face, wildOnes)}
                        className="h-6 w-6"
                      />
                    ))
                  : Array.from({ length: diceCounts[pid] }, (_, i) => <Die key={i} className="h-6 w-6" />)}
              </div>
              <p
                className={cn(
                  'h-4 truncate text-xs',
                  isCurrent ? 'font-semibold text-ember' : lostDie ? 'font-semibold text-rose-400' : 'text-text-secondary',
                )}
              >
                {noteFor(pid)}
              </p>
            </div>
          );
        })}
      </div>

      {/* ── The call's result ──────────────────────── */}
      {shown && (
        <motion.div
          key={`reveal-${round}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex w-full flex-col items-center gap-3 rounded-2xl border border-white/10 bg-surface p-4 text-center"
        >
          <div role="status" className="flex flex-col items-center gap-2">
            <p className="text-sm text-text-secondary">
              {nameOf(shown.callerId)} called {shown.bid.playerId === myPlayerId ? 'your' : `${nameOf(shown.bid.playerId)}'s`} bid
            </p>
            <div className="flex items-center gap-6">
              <div>
                <p className="flex items-center gap-2 text-3xl font-bold tabular-nums">
                  {shown.bid.quantity} × <Die value={shown.bid.face} className="h-9 w-9" />
                </p>
                <p className="mt-1 text-xs text-text-secondary">Bid</p>
              </div>
              <div>
                <p data-testid="matching" className="text-3xl leading-9 font-bold text-cyan tabular-nums">
                  {shown.matching}
                </p>
                <p className="mt-1 text-xs text-text-secondary">On the table</p>
              </div>
            </div>
            <p className="font-semibold">
              {shown.matching >= shown.bid.quantity ? 'The bid was good!' : 'The bid was too high!'}{' '}
              {nameOf(shown.loserId)} lost a die
              {diceCounts[shown.loserId] === 0 && (shown.loserId === myPlayerId ? ' and are out' : ' and is out')}.
            </p>
          </div>
          {isGameOver ? (
            <p className="text-lg font-bold text-ember">
              {withDice[0] === myPlayerId ? 'You win the game!' : `${nameOf(withDice[0])} wins the game!`}
            </p>
          ) : (
            <>
              {amIn ? (
                <NextRoundButton label="Next round" onPress={() => sendAction({ type: 'next_round', round })} />
              ) : (
                <p className="text-sm text-text-secondary">Waiting for a player to start the next round…</p>
              )}
              <p className="text-xs text-text-secondary">
                {currentTurn === myPlayerId ? 'You bid first' : `${nameOf(currentTurn)} bids first`} next round
              </p>
            </>
          )}
        </motion.div>
      )}

      {/* ── Everyone else left ─────────────────────── */}
      {phase === 'walkover' && (
        <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-white/10 bg-surface p-4 text-center">
          <p role="status" className="font-semibold">
            {withDice.length === 0
              ? 'Everyone with dice left the game.'
              : withDice[0] === myPlayerId
                ? 'Everyone else with dice left, so you win!'
                : `Everyone else with dice left, so ${nameOf(withDice[0])} wins!`}
          </p>
          {!isSpectator && (
            <NextRoundButton label="See the results" onPress={() => sendAction({ type: 'next_round', round })} />
          )}
        </div>
      )}

      {/* ── Bidding ────────────────────────────────── */}
      {phase === 'bidding' && (
        <>
          <div role="status" className="flex min-h-16 flex-col items-center justify-center gap-1 text-center">
            {currentBid ? (
              <>
                <motion.p
                  key={bids.length}
                  data-testid="current-bid"
                  initial={{ scale: 1.25 }}
                  animate={{ scale: 1 }}
                  className="flex items-center gap-2 text-3xl font-bold tabular-nums"
                >
                  {currentBid.quantity} × <Die value={currentBid.face} className="h-9 w-9" />
                </motion.p>
                <p className="text-sm text-text-secondary">
                  {currentBid.playerId === myPlayerId ? 'Your bid' : `${nameOf(currentBid.playerId)}'s bid`} ·{' '}
                  {diceInPlay(gameState)} dice in play
                </p>
              </>
            ) : (
              <>
                <p className="font-semibold">
                  {canBid ? 'You bid first' : `${nameOf(currentTurn)} ${currentTurn === myPlayerId ? 'bid' : 'bids'} first`} ·{' '}
                  {diceInPlay(gameState)} dice in play
                </p>
                {rerollAfter ? (
                  <p className="text-sm text-text-secondary">{nameOf(rerollAfter)} left, so everyone rolled again.</p>
                ) : (
                  callSummary && <p className="text-sm text-text-secondary">Last round: {callSummary}</p>
                )}
              </>
            )}
          </div>

          {amIn && (
            <div className="flex flex-col items-center gap-1.5">
              <div data-testid="my-dice" className="flex gap-2" role="group" aria-label="Your dice">
                {myDice.map((die, i) => (
                  <motion.span
                    key={`${round}-${i}`}
                    initial={{ rotate: -90, scale: 0.4 }}
                    animate={{ rotate: 0, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18, delay: i * 0.04 }}
                  >
                    <Die value={die} className="h-11 w-11 sm:h-13 sm:w-13" />
                  </motion.span>
                ))}
              </div>
              <p className="text-xs text-text-secondary">
                Your dice, hidden from everyone else{wildOnes && ' · 1s are wild'}
              </p>
            </div>
          )}

          {canBid ? (
            <BidPicker key={`${round}-${bids.length}-${rerollAfter}`} gameState={gameState} sendAction={sendAction} />
          ) : (
            <p className="text-center text-sm text-text-secondary">
              {isAway(currentTurn)
                ? `${nameOf(currentTurn)} lost connection. The game goes on without them if they aren't back within a minute.`
                : `Waiting for ${nameOf(currentTurn)}…`}
            </p>
          )}
        </>
      )}

      {/* ── Footer info ───────────────────────────── */}
      <p className="text-center text-xs text-text-secondary">
        Round {round} · Wild ones {wildOnes ? 'on' : 'off'}
        {isSpectator && ' · Spectating'}
        {!isSpectator && !amIn && !isGameOver && " · You're out, but you can keep watching"}
      </p>
    </div>
  );
}
