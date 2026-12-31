// ============================================================
// Reversi — Game-Specific Types
// ============================================================

export interface ReversiState {
  /** 64 squares, row by row from the top left: player ID or null */
  board: (string | null)[];
  /** Player ID whose turn it is */
  currentTurn: string;
  /** [0] = dark (goes first), [1] = light */
  players: [string, string];
  playerNames: Record<string, string>;
  /** Squares the current player can play; empty once the game is over */
  legalMoves: number[];
  lastMove: { index: number; playerId: string; flipped: number[] } | null;
  /** Who was just skipped because they had no legal move */
  skippedPlayer: string | null;
}

export interface ReversiAction {
  type: 'place_disc';
  index: number;
}
