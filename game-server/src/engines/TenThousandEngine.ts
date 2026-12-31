// ============================================================
// ArcadeKit — Ten Thousand Engine
// 2–6 players roll six dice, set aside the ones that score, and
// choose between banking the turn's points and rolling the rest.
// Reaching the target gives everyone else one last turn.
// ============================================================

import { randomInt } from 'node:crypto';
import { GameEngine } from '../GameEngine.js';
import { canSetAside, DICE_COUNT, isBust, scoreDice } from '../../../shared/tenThousand.js';
import type { PlayerInfo, GameStatus } from '../../../shared/messages.js';
import type { GameOptionSchema } from '../../../shared/gameOptions.js';

// ── Types ───────────────────────────────────────────────────

const TARGETS = [3000, 5000, 10000];
const DEFAULT_TARGET = 5000;

/**
 * roll:   the current player is about to make their turn's first roll
 * pick:   dice are on the table; set some aside, then roll or bank
 * settle: the last player with a turn to come left, so nobody has a
 *         move to end the game with; any player can finish it
 * over:   the game has ended
 */
type Phase = 'roll' | 'pick' | 'settle' | 'over';

interface TurnResult {
  playerId: string;
  outcome: 'bank' | 'bust' | 'left';
  /** Points banked, or lost by busting or leaving */
  points: number;
  /** The roll that busted */
  dice: number[];
}

interface TenThousandState {
  target: number;
  phase: Phase;
  /** Goes up with every roll and turn, so a late or repeated action can't hit the next roll */
  step: number;
  /** The roll on the table */
  dice: number[];
  /** Dice set aside this turn, one group per roll; cleared by hot dice */
  setAside: number[][];
  /** Points at stake this turn */
  turnPoints: number;
  /** How the previous turn ended */
  lastTurn: TurnResult | null;
  /** Once someone reaches the target: who still has a last turn, in order */
  lastRound: string[] | null;
  scores: Record<string, number>;
  /** Player ID whose turn it is (drives isMyTurn in the client store) */
  currentTurn: string;
  /** Turn order; players who leave are dropped */
  players: string[];
  /** Everyone who started, in order — fixes each player's color */
  seats: string[];
  playerNames: Record<string, string>;
}

type TenThousandAction =
  /** `keep`: positions in `dice` to set aside first (empty for a turn's first roll) */
  | { type: 'roll' | 'bank'; step: number; keep: number[] }
  | { type: 'finish' };

// ── Engine ──────────────────────────────────────────────────

export class TenThousandEngine extends GameEngine {
  readonly name = 'Ten Thousand';
  readonly minPlayers = 2;
  readonly maxPlayers = 6;

  getDefaultOptions(): Record<string, unknown> {
    return { target: DEFAULT_TARGET };
  }

  getOptionsSchema(): GameOptionSchema[] {
    return [
      {
        key: 'target',
        label: 'Target Score',
        type: 'select',
        options: [
          { label: '3,000 (quick)', value: 3000 },
          { label: '5,000 (standard)', value: 5000 },
          { label: '10,000 (classic)', value: 10000 },
        ],
        default: DEFAULT_TARGET,
      },
    ];
  }

  createInitialState(players: PlayerInfo[], options?: Record<string, unknown>): TenThousandState {
    // Options come from the client: only accept targets we offer
    const requested = Number(options?.target);
    const target = TARGETS.includes(requested) ? requested : DEFAULT_TARGET;

    const scores: Record<string, number> = {};
    const playerNames: Record<string, string> = {};
    for (const player of players) {
      scores[player.id] = 0;
      playerNames[player.id] = player.name;
    }
    const playerIds = players.map((p) => p.id);

    return {
      target,
      phase: 'roll',
      step: 0,
      dice: [],
      setAside: [],
      turnPoints: 0,
      lastTurn: null,
      lastRound: null,
      scores,
      currentTurn: playerIds[0],
      players: playerIds,
      seats: playerIds,
      playerNames,
    };
  }

  validateAction(state: unknown, action: unknown, playerId: string): boolean {
    const s = state as TenThousandState;
    const a = action as { type?: unknown; step?: unknown; keep?: unknown } | null;

    if (a?.type === 'finish') return s.phase === 'settle' && s.players.includes(playerId);
    if (a?.type !== 'roll' && a?.type !== 'bank') return false;
    if (s.currentTurn !== playerId || a.step !== s.step) return false;

    const { keep } = a;
    if (!Array.isArray(keep)) return false;
    if (s.phase === 'roll') return a.type === 'roll' && keep.length === 0;
    if (s.phase !== 'pick') return false;

    if (new Set(keep).size !== keep.length) return false;
    if (!keep.every((i) => Number.isInteger(i) && i >= 0 && i < s.dice.length)) return false;
    return canSetAside(keep.map((i) => s.dice[i]));
  }

  applyAction(state: unknown, action: unknown, playerId: string): TenThousandState {
    const s = state as TenThousandState;
    const a = action as TenThousandAction;
    if (a.type === 'finish') return { ...s, phase: 'over' };

    const kept = a.keep.map((i) => s.dice[i]);
    const turnPoints = s.turnPoints + scoreDice(kept).points;

    if (a.type === 'bank') {
      const scores = { ...s.scores, [playerId]: s.scores[playerId] + turnPoints };
      return this.endTurn({ ...s, scores }, { playerId, outcome: 'bank', points: turnPoints, dice: [] });
    }

    // All six set aside is hot dice: roll all of them again
    const diceLeft = s.phase === 'roll' ? DICE_COUNT : s.dice.length - kept.length;
    const isHot = diceLeft === 0;
    const dice = this.rollDice(isHot ? DICE_COUNT : diceLeft);

    if (isBust(dice)) {
      return this.endTurn(s, { playerId, outcome: 'bust', points: turnPoints, dice });
    }
    return {
      ...s,
      phase: 'pick',
      step: s.step + 1,
      dice,
      setAside: isHot || kept.length === 0 ? [] : [...s.setAside, kept],
      turnPoints,
    };
  }

  getGameStatus(state: unknown): GameStatus {
    const s = state as TenThousandState;
    if (s.phase !== 'over') return { isOver: false };

    const topScore = Math.max(...s.players.map((pid) => s.scores[pid]));
    const leaders = s.players.filter((pid) => s.scores[pid] === topScore);
    const points = `${topScore.toLocaleString('en-US')} points`;

    if (leaders.length === 1) {
      return {
        isOver: true,
        winnerId: leaders[0],
        scores: s.scores,
        reason: `${s.playerNames[leaders[0]] ?? 'Unknown'} wins with ${points}!`,
      };
    }
    return {
      isOver: true,
      winnerId: null, // null signals a draw
      scores: s.scores,
      reason: `It's a tie at ${points} each!`,
    };
  }

  /**
   * Drop a removed player and their score. If it was their turn, play
   * moves on. If they were the only one who had reached the target, the
   * last round is called off and the game carries on.
   */
  handlePlayerRemoved(state: unknown, playerId: string): unknown {
    const s = state as TenThousandState;
    if (!s.players.includes(playerId) || s.players.length <= 1) return s;

    const scores = { ...s.scores };
    delete scores[playerId];
    const targetReached = Object.values(scores).some((score) => score >= s.target);
    const lastRound = targetReached && s.lastRound ? s.lastRound.filter((pid) => pid !== playerId) : null;

    const isPlaying = s.phase === 'roll' || s.phase === 'pick';
    const next =
      isPlaying && s.currentTurn === playerId
        ? this.endTurn(
            { ...s, scores, lastRound },
            { playerId, outcome: 'left', points: s.turnPoints, dice: [] },
          )
        : { ...s, scores, lastRound };

    return {
      ...next,
      // The room only checks for game over after an action, so someone has to make one
      phase: isPlaying && next.phase === 'over' ? 'settle' : next.phase,
      players: s.players.filter((pid) => pid !== playerId),
    };
  }

  /** Roll dice; tests override this to choose them. */
  protected rollDice(count: number): number[] {
    return Array.from({ length: count }, () => randomInt(1, 7));
  }

  /** Clear the table for the next player, or end the game after the last turn. */
  private endTurn(s: TenThousandState, lastTurn: TurnResult): TenThousandState {
    const { playerId } = lastTurn;
    const seat = s.players.indexOf(playerId);
    const others = [...s.players.slice(seat + 1), ...s.players.slice(0, seat)];

    const lastRound = s.lastRound
      ? s.lastRound.filter((pid) => pid !== playerId)
      : s.scores[playerId] >= s.target
        ? others
        : null;
    const next = lastRound ? lastRound[0] : others[0];

    return {
      ...s,
      phase: next ? 'roll' : 'over',
      step: s.step + 1,
      dice: [],
      setAside: [],
      turnPoints: 0,
      lastTurn,
      lastRound,
      currentTurn: next ?? playerId,
    };
  }
}
