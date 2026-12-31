// ============================================================
// ArcadeKit — Liar's Dice Engine
// 2–6 players roll in secret and bid on how many dice of one face
// there are across the table. Call a bid and the loser drops a die;
// the last player with dice wins.
// ============================================================

import { randomInt } from 'node:crypto';
import { GameEngine } from '../GameEngine.js';
import type { PlayerInfo, GameStatus } from '../../../shared/messages.js';
import type { GameOptionSchema } from '../../../shared/gameOptions.js';

// ── Types ───────────────────────────────────────────────────

const STARTING_DICE = [3, 5];
const DEFAULT_STARTING_DICE = 5;

interface Bid {
  playerId: string;
  quantity: number;
  face: number;
}

/** A called bid and everything it revealed */
interface Reveal {
  bid: Bid;
  callerId: string;
  /** Everyone's dice as they were when the bid was called */
  dice: Record<string, number[]>;
  /** Dice matching the bid, wild ones included */
  matching: number;
  loserId: string;
}

interface LiarsDiceState {
  /**
   * bidding: dice are secret and the current player bids or calls.
   * reveal: the call's result is up until someone starts the next round.
   * walkover: everyone else with dice left the room, so the game is
   * decided and ends as soon as anyone continues.
   */
  phase: 'bidding' | 'reveal' | 'walkover';
  round: number;
  startingDice: number;
  wildOnes: boolean;
  /** SECRET — each player's roll (getPlayerView keeps only the viewer's) */
  dice: Record<string, number[]>;
  /** Dice each player has left; 0 is out */
  diceCounts: Record<string, number>;
  /** This round's bids, oldest first; the last one is the one to beat */
  bids: Bid[];
  /** The latest call; stays after the next round starts, as its recap */
  reveal: Reveal | null;
  /** Who left mid-round, so the dice were rolled again; cleared by the next call */
  rerollAfter: string | null;
  /** Whose turn it is; between rounds, who starts the next one */
  currentTurn: string;
  /** Everyone who started, in turn order (players who are out or gone are skipped) */
  seats: string[];
  /** Players still in the room, with dice or not */
  players: string[];
  /** Players in the order they ran out of dice or left with some */
  finishOrder: string[];
  /** Players who left while they still had dice (they don't get a score) */
  forfeited: string[];
  playerNames: Record<string, string>;
}

type LiarsDiceAction =
  | { type: 'bid'; quantity: number; face: number }
  | { type: 'call_liar' }
  | { type: 'next_round'; round: number };

// ── Helpers ─────────────────────────────────────────────────

/** Roll fresh dice for everyone still in, sorted so they're easy to read. */
function rollAll(diceCounts: Record<string, number>): Record<string, number[]> {
  const dice: Record<string, number[]> = {};
  for (const [playerId, count] of Object.entries(diceCounts)) {
    if (count > 0) dice[playerId] = Array.from({ length: count }, () => randomInt(1, 7)).sort();
  }
  return dice;
}

function diceInPlay(s: LiarsDiceState): number {
  return Object.values(s.diceCounts).reduce((sum, count) => sum + count, 0);
}

function playersWithDice(s: LiarsDiceState): string[] {
  return s.seats.filter((pid) => s.diceCounts[pid] > 0);
}

/** The next player in turn order who still has dice. */
function nextWithDice(s: LiarsDiceState, playerId: string): string {
  const seat = s.seats.indexOf(playerId);
  for (let step = 1; step <= s.seats.length; step++) {
    const pid = s.seats[(seat + step) % s.seats.length];
    if (s.diceCounts[pid] > 0) return pid;
  }
  return playerId;
}

// ── Engine ──────────────────────────────────────────────────

export class LiarsDiceEngine extends GameEngine {
  readonly name = "Liar's Dice";
  readonly minPlayers = 2;
  readonly maxPlayers = 6;

  getDefaultOptions(): Record<string, unknown> {
    return { startingDice: DEFAULT_STARTING_DICE, wildOnes: 'on' };
  }

  getOptionsSchema(): GameOptionSchema[] {
    return [
      {
        key: 'startingDice',
        label: 'Dice Each',
        type: 'select',
        options: [
          { label: '3 dice (quick)', value: 3 },
          { label: '5 dice (classic)', value: 5 },
        ],
        default: DEFAULT_STARTING_DICE,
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
    ];
  }

  createInitialState(players: PlayerInfo[], options?: Record<string, unknown>): LiarsDiceState {
    // Options come from the client: only accept values we offer
    const requested = Number(options?.startingDice);
    const startingDice = STARTING_DICE.includes(requested) ? requested : DEFAULT_STARTING_DICE;

    const diceCounts: Record<string, number> = {};
    const playerNames: Record<string, string> = {};
    for (const player of players) {
      diceCounts[player.id] = startingDice;
      playerNames[player.id] = player.name;
    }
    const playerIds = players.map((p) => p.id);

    return {
      phase: 'bidding',
      round: 1,
      startingDice,
      wildOnes: options?.wildOnes !== 'off',
      dice: rollAll(diceCounts),
      diceCounts,
      bids: [],
      reveal: null,
      rerollAfter: null,
      currentTurn: playerIds[0],
      seats: playerIds,
      players: playerIds,
      finishOrder: [],
      forfeited: [],
      playerNames,
    };
  }

  validateAction(state: unknown, action: unknown, playerId: string): boolean {
    const s = state as LiarsDiceState;
    const a = action as Partial<{ type: unknown; quantity: unknown; face: unknown; round: unknown }> | null;
    if (!s.players.includes(playerId)) return false;

    if (a?.type === 'next_round') {
      if (typeof a.round !== 'number' || !Number.isInteger(a.round) || a.round < 1) return false;
      // Someone else pressed first: allowed, and changes nothing
      if (a.round < s.round) return true;
      if (a.round !== s.round) return false;
      if (s.phase === 'walkover') return true;
      return s.phase === 'reveal' && s.diceCounts[playerId] > 0;
    }

    if (s.phase !== 'bidding' || s.currentTurn !== playerId) return false;
    const current = s.bids.at(-1);

    if (a?.type === 'call_liar') return current !== undefined;

    if (a?.type === 'bid') {
      const { quantity, face } = a;
      if (typeof quantity !== 'number' || !Number.isInteger(quantity)) return false;
      if (typeof face !== 'number' || !Number.isInteger(face)) return false;
      if (face < (s.wildOnes ? 2 : 1) || face > 6) return false;
      if (quantity < 1 || quantity > diceInPlay(s)) return false;
      return (
        !current ||
        quantity > current.quantity ||
        (quantity === current.quantity && face > current.face)
      );
    }

    return false;
  }

  applyAction(state: unknown, action: unknown, playerId: string): LiarsDiceState {
    const s = state as LiarsDiceState;
    const a = action as LiarsDiceAction;

    switch (a.type) {
      case 'bid':
        return {
          ...s,
          bids: [...s.bids, { playerId, quantity: a.quantity, face: a.face }],
          currentTurn: nextWithDice(s, playerId),
        };
      case 'call_liar':
        return this.revealDice(s, playerId);
      case 'next_round':
        if (s.phase !== 'reveal' || a.round !== s.round) return s;
        return this.startRound(s);
    }
  }

  getGameStatus(state: unknown): GameStatus {
    const s = state as LiarsDiceState;
    const withDice = playersWithDice(s);
    if (withDice.length > 1) return { isOver: false };

    // If even the last player with dice left, the best finisher still here wins
    const winnerId = withDice[0] ?? s.finishOrder.filter((pid) => s.players.includes(pid)).at(-1) ?? null;

    // A score is how many players someone outlasted, so stats rank
    // everyone by when they went out. Leaving with dice left scores nothing.
    const scores: Record<string, number> = {};
    [...s.finishOrder, ...withDice].forEach((pid, outlasted) => {
      if (!s.forfeited.includes(pid)) scores[pid] = outlasted;
    });

    const name = winnerId ? (s.playerNames[winnerId] ?? 'Unknown') : null;
    return {
      isOver: true,
      winnerId,
      scores,
      reason: `${name ? `${name} is the last one standing! ` : ''}Scores show how many players each person outlasted.`,
    };
  }

  /** Everyone sees only their own dice until a call puts them all in `reveal`. */
  getPlayerView(state: unknown, playerId: string): unknown {
    const s = state as LiarsDiceState;
    return { ...s, dice: s.dice[playerId] ? { [playerId]: s.dice[playerId] } : {} };
  }

  /**
   * Drop a removed player so the game can't wait on them. Their dice
   * leave play, which could make the current bid impossible, so a round
   * in progress is rolled again; nobody loses a die for it.
   */
  handlePlayerRemoved(state: unknown, playerId: string): unknown {
    const s = state as LiarsDiceState;
    if (!s.players.includes(playerId)) return s;

    const left = { ...s, players: s.players.filter((pid) => pid !== playerId) };
    if (!(s.diceCounts[playerId] > 0)) return left;

    const next: LiarsDiceState = {
      ...left,
      diceCounts: { ...s.diceCounts, [playerId]: 0 },
      finishOrder: [...s.finishOrder, playerId],
      forfeited: [...s.forfeited, playerId],
    };
    if (s.currentTurn === playerId) next.currentTurn = nextWithDice(next, playerId);

    if (playersWithDice(next).length <= 1) return { ...next, phase: 'walkover', bids: [] };
    // Between rounds there's nothing to redo: the reveal just stays up
    if (s.phase !== 'bidding') return next;
    return { ...next, dice: rollAll(next.diceCounts), bids: [], rerollAfter: playerId };
  }

  private revealDice(s: LiarsDiceState, callerId: string): LiarsDiceState {
    const bid = s.bids[s.bids.length - 1];
    const matching = Object.values(s.dice)
      .flat()
      .filter((die) => die === bid.face || (s.wildOnes && die === 1)).length;
    const loserId = matching >= bid.quantity ? callerId : bid.playerId;

    const next: LiarsDiceState = {
      ...s,
      phase: 'reveal',
      diceCounts: { ...s.diceCounts, [loserId]: s.diceCounts[loserId] - 1 },
      reveal: { bid, callerId, dice: s.dice, matching, loserId },
      rerollAfter: null,
    };
    // Whoever lost the die starts the next round, if they're still in
    if (next.diceCounts[loserId] > 0) return { ...next, currentTurn: loserId };
    return { ...next, currentTurn: nextWithDice(next, loserId), finishOrder: [...s.finishOrder, loserId] };
  }

  private startRound(s: LiarsDiceState): LiarsDiceState {
    return { ...s, phase: 'bidding', round: s.round + 1, dice: rollAll(s.diceCounts), bids: [] };
  }
}
