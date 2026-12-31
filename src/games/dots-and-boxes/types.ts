// ============================================================
// Dots and Boxes — Game-Specific Types
// ============================================================

export type LineDir = 'h' | 'v';

export interface DotsAndBoxesState {
  /** Boxes per side; there are size + 1 dots per side */
  size: number;
  /** Who drew each horizontal line: (size + 1) rows of size, row by row */
  hLines: (string | null)[];
  /** Who drew each vertical line: size rows of (size + 1), row by row */
  vLines: (string | null)[];
  /** Who claimed each box, row by row */
  boxes: (string | null)[];
  scores: Record<string, number>;
  /** Player ID whose turn it is */
  currentTurn: string;
  /** Turn order; players who leave are dropped */
  players: string[];
  /** Everyone who started, in order — fixes each player's color */
  seats: string[];
  playerNames: Record<string, string>;
  lastMove: { dir: LineDir; index: number; playerId: string; boxesClaimed: number } | null;
}

export interface DotsAndBoxesAction {
  type: 'draw_line';
  dir: LineDir;
  index: number;
}
