// ============================================================
// Ten Thousand — Game-Specific Types
// ============================================================

export interface TurnResult {
  playerId: string;
  outcome: 'bank' | 'bust' | 'left';
  /** Points banked, or lost by busting or leaving */
  points: number;
  /** The roll that busted */
  dice: number[];
}

export interface TenThousandState {
  target: number;
  /**
   * roll: the current player is about to make their turn's first roll.
   * pick: dice are on the table to choose from.
   * settle: the last player with a turn to come left; anyone can finish the game.
   */
  phase: 'roll' | 'pick' | 'settle' | 'over';
  /** Goes up with every roll and turn; sent back with each action */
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
  /** Player ID whose turn it is */
  currentTurn: string;
  /** Turn order; players who leave are dropped */
  players: string[];
  /** Everyone who started, in order — fixes each player's color */
  seats: string[];
  playerNames: Record<string, string>;
}

export type TenThousandAction =
  /** `keep`: positions in `dice` to set aside first (empty for a turn's first roll) */
  | { type: 'roll' | 'bank'; step: number; keep: number[] }
  | { type: 'finish' };
