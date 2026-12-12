// ============================================================
// ArcadeKit — Abstract Game Engine Interface
// Stateless game logic: pure functions operating on state objects.
// Each concrete engine (TicTacToe, RPS, etc.) implements this.
// ============================================================

import type { PlayerInfo, GameStatus } from '../../shared/messages.js';
import type { GameOptionSchema } from '../../shared/gameOptions.js';

/**
 * Abstract base class for game engines.
 *
 * Engines are stateless — they receive state, compute results, and
 * return new state. All mutation happens through applyAction, which
 * returns a fresh state object.
 */
export abstract class GameEngine {
  /** Human-readable engine name (for logging) */
  abstract readonly name: string;

  /** Minimum players required to start */
  abstract readonly minPlayers: number;

  /** Maximum players supported */
  abstract readonly maxPlayers: number;

  /** Define available options for this game */
  getDefaultOptions(): Record<string, unknown> {
    return {};
  }

  /** Schema describing available options for the lobby UI */
  getOptionsSchema(): GameOptionSchema[] {
    return [];
  }

  /**
   * The host's options that are safe to show everyone and to report to
   * analytics: only keys and values this game defines, since options
   * arrive from the client. By default that's the options schema;
   * engines with options outside the schema (e.g. Rule Out's board)
   * add their own.
   */
  describeOptions(options: Record<string, unknown>): Record<string, string | number> {
    const described: Record<string, string | number> = {};
    for (const schema of this.getOptionsSchema()) {
      const value = options[schema.key];
      if (schema.type === 'select') {
        const known = schema.options?.some((o) => o.value === value);
        if (known && (typeof value === 'string' || typeof value === 'number')) {
          described[schema.key] = value;
        }
      } else if (typeof value === 'number' && Number.isFinite(value)) {
        described[schema.key] = value;
      }
    }
    return described;
  }

  /**
   * Optional: check the host's options before a game starts, for
   * options that need permission (e.g. Rule Out's packs). Returns the
   * options to keep, with anything only needed for the check (such
   * as a pack pass) removed, or a message telling the host why the
   * game can't start. Rematches reuse the kept options unchecked.
   *
   * @param options  - Engine defaults merged with the host's choices
   * @param roomCode - The room the game is starting in
   */
  checkStartOptions(
    options: Record<string, unknown>,
    _roomCode: string,
  ): { ok: true; options: Record<string, unknown> } | { ok: false; message: string } {
    return { ok: true, options };
  }

  /**
   * Optional: whether a rematch may reuse these kept options. When not,
   * a rematch sends the room back to the lobby instead (e.g. after a
   * one-game free trial of a Rule Out pack).
   */
  allowsRematch(_options: Record<string, unknown>): boolean {
    return true;
  }

  /**
   * Create the initial game state for a new round.
   * @param players - Array of players participating in this round
   * @param options - Optional game configuration from the lobby
   * @returns The initial game state (shape is engine-specific)
   */
  abstract createInitialState(players: PlayerInfo[], options?: Record<string, unknown>): unknown;

  /**
   * Validate whether an action is legal given the current state.
   * This should NOT mutate state — it is a pure predicate.
   *
   * @param state    - Current game state
   * @param action   - The action the player wants to perform
   * @param playerId - ID of the player attempting the action
   * @returns true if the action is valid, false otherwise
   */
  abstract validateAction(state: unknown, action: unknown, playerId: string): boolean;

  /**
   * Apply a validated action to produce the next game state.
   * Callers should validate first via validateAction().
   *
   * @param state    - Current game state
   * @param action   - The validated action to apply
   * @param playerId - ID of the acting player
   * @returns New game state (must not mutate the input)
   */
  abstract applyAction(state: unknown, action: unknown, playerId: string): unknown;

  /**
   * Inspect the current state to determine if the game is over.
   *
   * @param state - Current game state
   * @returns GameStatus indicating win/draw/ongoing status
   */
  abstract getGameStatus(state: unknown): GameStatus;

  /**
   * Optional: return a sanitized view of the state for a specific player.
   * Useful for games with hidden information (e.g., hiding opponent's hand).
   * Default implementation returns the full state (no hiding).
   *
   * @param state    - Full game state
   * @param playerId - The player requesting the view
   * @returns The state as this player should see it
   */
  getPlayerView(state: unknown, _playerId: string): unknown {
    return state;
  }

  /**
   * Optional: react to a player being permanently removed mid-game
   * (disconnect grace window expired). Engines with a turn rotation
   * MUST override this to drop the player, or the game can stall
   * waiting on a ghost turn. Games that end on removal via the
   * min-player check (all 2-player games) can use the default.
   *
   * @param state    - Current game state
   * @param playerId - The removed player's ID
   * @returns New game state with the player accounted for
   */
  handlePlayerRemoved(state: unknown, _playerId: string): unknown {
    return state;
  }
}
