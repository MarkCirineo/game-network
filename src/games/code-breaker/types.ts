// ============================================================
// Code Breaker — Game-Specific Types
// ============================================================

/** Color numbers (see COLORS in logic.ts); repeats are allowed */
export type Code = number[];

export interface Hint {
  /** Right color in the right place */
  exact: number;
  /** Right color in the wrong place */
  misplaced: number;
}

/** The game as one viewer sees it: the server hides everything secret */
export interface CodeBreakerState {
  phase: 'setup' | 'guessing' | 'finished';
  codeLength: number;
  colorCount: number;
  maxRounds: number;
  /** Current round (1-based) */
  round: number;
  players: string[];
  playerNames: Record<string, string>;
  /** The viewer's own code; the other is null until the game ends */
  codes: Record<string, Code | null>;
  /** The viewer's own guess this round; always null for the other player */
  pending: Record<string, Code | null>;
  /** Past rounds, oldest first; the other player's guesses are null */
  history: Record<string, ({ guess: Code | null } & Hint)[]>;
  /** Who has set their code, or guessed this round */
  ready: Record<string, boolean>;
  /** Who cracked the other's code: both, if they did it in the same round */
  crackedBy: string[];
}

export interface CodeBreakerAction {
  type: 'set_code' | 'guess';
  code: Code;
}
