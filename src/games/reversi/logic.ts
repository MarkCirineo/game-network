// ============================================================
// Reversi — Pure Board Helpers (no React / DOM deps)
// The server works out legal moves and flips; these only help
// the board describe and animate them.
// ============================================================

export const SIZE = 8;

/** Seconds between one ring of flips and the next */
const FLIP_STAGGER_S = 0.07;

/** A square's name, e.g. "D3": column letter, then row from the top. */
export function squareName(index: number): string {
  return `${'ABCDEFGH'[index % SIZE]}${Math.floor(index / SIZE) + 1}`;
}

/** How many discs a player has on the board. */
export function countDiscs(board: (string | null)[], playerId: string): number {
  return board.filter((owner) => owner === playerId).length;
}

/** Flips spread outward from the disc just played: how long this one waits, in seconds. */
export function flipDelay(index: number, playedIndex: number): number {
  const rows = Math.abs(Math.floor(index / SIZE) - Math.floor(playedIndex / SIZE));
  const cols = Math.abs((index % SIZE) - (playedIndex % SIZE));
  return Math.max(rows, cols) * FLIP_STAGGER_S;
}
