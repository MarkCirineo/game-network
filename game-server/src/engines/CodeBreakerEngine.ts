// ============================================================
// ArcadeKit — Code Breaker Engine
// 2 players each set a secret color code, then both guess at the
// other's at the same time, round by round. Cracking it in an
// earlier round than your opponent wins.
// ============================================================

import { GameEngine } from '../GameEngine.js';
import type { PlayerInfo, GameStatus } from '../../../shared/messages.js';
import type { GameOptionSchema } from '../../../shared/gameOptions.js';

// ── Types ───────────────────────────────────────────────────

/** Colors to choose from, for each code length we offer */
const COLOR_COUNTS: Record<number, number> = { 4: 6, 5: 8 };
const DEFAULT_LENGTH = 4;
const MAX_ROUNDS = 10;

/** Color numbers, from 0 to colorCount - 1; repeats are allowed */
type Code = number[];

interface Hint {
  /** Right color in the right place */
  exact: number;
  /** Right color in the wrong place */
  misplaced: number;
}

interface CodeBreakerState {
  phase: 'setup' | 'guessing' | 'finished';
  codeLength: number;
  colorCount: number;
  maxRounds: number;
  /** Current round (1-based) */
  round: number;
  players: string[];
  playerNames: Record<string, string>;
  /** Each player's own secret code, for the other to crack */
  codes: Record<string, Code | null>;
  /** This round's guesses, held until both are in */
  pending: Record<string, Code | null>;
  /** Each player's past guesses, oldest first */
  history: Record<string, ({ guess: Code } & Hint)[]>;
  /** Who cracked the other's code: both, if they did it in the same round */
  crackedBy: string[];
}

interface CodeBreakerAction {
  type: 'set_code' | 'guess';
  code: Code;
}

// ── Helpers ─────────────────────────────────────────────────

/**
 * Compare a guess with a code. Each color in the code is matched at
 * most once, so extra copies of a color in the guess earn nothing.
 */
export function getHint(code: Code, guess: Code): Hint {
  const exact = code.filter((color, i) => guess[i] === color).length;
  const count = (colors: Code, color: number) => colors.filter((c) => c === color).length;
  const matched = [...new Set(code)].reduce(
    (sum, color) => sum + Math.min(count(code, color), count(guess, color)),
    0,
  );
  return { exact, misplaced: matched - exact };
}

/** Build a record with one entry per player */
function perPlayer<T>(playerIds: string[], value: (playerId: string) => T): Record<string, T> {
  return Object.fromEntries(playerIds.map((pid) => [pid, value(pid)]));
}

// ── Engine ──────────────────────────────────────────────────

export class CodeBreakerEngine extends GameEngine {
  readonly name = 'Code Breaker';
  readonly minPlayers = 2;
  readonly maxPlayers = 2;

  getDefaultOptions(): Record<string, unknown> {
    return { codeLength: DEFAULT_LENGTH };
  }

  getOptionsSchema(): GameOptionSchema[] {
    return [
      {
        key: 'codeLength',
        label: 'Code Length',
        type: 'select',
        options: [
          { label: '4 colors (from 6)', value: 4 },
          { label: '5 colors (from 8, harder)', value: 5 },
        ],
        default: DEFAULT_LENGTH,
      },
    ];
  }

  createInitialState(players: PlayerInfo[], options?: Record<string, unknown>): CodeBreakerState {
    // Options come from the client: only accept lengths we offer
    const codeLength = options?.codeLength === 5 ? 5 : DEFAULT_LENGTH;
    const playerIds = players.map((p) => p.id);

    return {
      phase: 'setup',
      codeLength,
      colorCount: COLOR_COUNTS[codeLength],
      maxRounds: MAX_ROUNDS,
      round: 1,
      players: playerIds,
      playerNames: Object.fromEntries(players.map((p) => [p.id, p.name])),
      codes: perPlayer(playerIds, () => null),
      pending: perPlayer(playerIds, () => null),
      history: perPlayer(playerIds, () => []),
      crackedBy: [],
    };
  }

  validateAction(state: unknown, action: unknown, playerId: string): boolean {
    const s = state as CodeBreakerState;
    const a = action as Partial<CodeBreakerAction> | null;

    if (!s.players.includes(playerId)) return false;

    if (a?.type === 'set_code') {
      if (s.phase !== 'setup' || s.codes[playerId] !== null) return false;
    } else if (a?.type === 'guess') {
      if (s.phase !== 'guessing' || s.pending[playerId] !== null) return false;
    } else {
      return false;
    }

    return (
      Array.isArray(a.code) &&
      a.code.length === s.codeLength &&
      a.code.every((color) => Number.isInteger(color) && color >= 0 && color < s.colorCount)
    );
  }

  applyAction(state: unknown, action: unknown, playerId: string): CodeBreakerState {
    const s = state as CodeBreakerState;
    const { type, code } = action as CodeBreakerAction;

    if (type === 'set_code') {
      const codes = { ...s.codes, [playerId]: [...code] };
      const bothSet = s.players.every((pid) => codes[pid] !== null);
      return { ...s, codes, phase: bothSet ? 'guessing' : 'setup' };
    }

    const pending = { ...s.pending, [playerId]: [...code] };
    if (s.players.some((pid) => pending[pid] === null)) return { ...s, pending };
    return this.finishRound(s, pending as Record<string, Code>);
  }

  getGameStatus(state: unknown): GameStatus {
    const s = state as CodeBreakerState;
    if (s.phase !== 'finished') return { isOver: false };

    if (s.crackedBy.length === 1) {
      const winnerId = s.crackedBy[0];
      return {
        isOver: true,
        winnerId,
        reason: `${s.playerNames[winnerId] ?? 'Unknown'} cracked the code in round ${s.round}!`,
      };
    }
    return {
      isOver: true,
      winnerId: null, // null signals a draw
      reason:
        s.crackedBy.length > 1
          ? `Both codes were cracked in round ${s.round}!`
          : `Neither code was cracked in ${s.maxRounds} rounds.`,
    };
  }

  /**
   * CRITICAL: a player may only see their own code and guesses until the
   * game ends, when both codes are revealed. The opponent's guesses stay
   * hidden: only their hints, and whether they're ready, are shown.
   * Spectators match no player, so they see neither code and no guesses.
   */
  getPlayerView(state: unknown, playerId: string): unknown {
    const s = state as CodeBreakerState;
    const { codes, pending, history, ...shared } = s;
    const isOwn = (pid: string) => pid === playerId;
    const current = s.phase === 'setup' ? codes : pending;

    return {
      ...shared,
      codes: perPlayer(s.players, (pid) => (isOwn(pid) || s.phase === 'finished' ? codes[pid] : null)),
      pending: perPlayer(s.players, (pid) => (isOwn(pid) ? pending[pid] : null)),
      history: perPlayer(s.players, (pid) =>
        history[pid].map((entry) => (isOwn(pid) ? entry : { ...entry, guess: null })),
      ),
      ready: perPlayer(s.players, (pid) => current[pid] !== null),
    };
  }

  /** The room ends the game when either player leaves; this reveals the codes. */
  handlePlayerRemoved(state: unknown): unknown {
    return { ...(state as CodeBreakerState), phase: 'finished' };
  }

  /** Both guesses are in: score them, then end the game or start the next round. */
  private finishRound(s: CodeBreakerState, guesses: Record<string, Code>): CodeBreakerState {
    const results = perPlayer(s.players, (pid) => {
      const opponentId = s.players.find((other) => other !== pid)!;
      return { guess: guesses[pid], ...getHint(s.codes[opponentId]!, guesses[pid]) };
    });
    const crackedBy = s.players.filter((pid) => results[pid].exact === s.codeLength);
    const isOver = crackedBy.length > 0 || s.round >= s.maxRounds;

    return {
      ...s,
      phase: isOver ? 'finished' : 'guessing',
      round: isOver ? s.round : s.round + 1,
      pending: perPlayer(s.players, () => null),
      history: perPlayer(s.players, (pid) => [...s.history[pid], results[pid]]),
      crackedBy,
    };
  }
}
