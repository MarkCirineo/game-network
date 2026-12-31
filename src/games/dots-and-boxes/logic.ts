// ============================================================
// Dots and Boxes — Pure Board Geometry (no React / DOM deps)
// Coordinates are in units of one box: dot (0, 0) is top left.
// ============================================================

import type { DotsAndBoxesState, LineDir } from './types';

export interface BoardLine {
  dir: LineDir;
  index: number;
  /** The dot the line starts from (its left or top end) */
  row: number;
  col: number;
  /** Who drew it, or null while it's open */
  owner: string | null;
}

/** Every line on the board, drawn or not. */
export function boardLines({ size, hLines, vLines }: DotsAndBoxesState): BoardLine[] {
  return [
    ...hLines.map((owner, index) => ({
      dir: 'h' as const,
      index,
      row: Math.floor(index / size),
      col: index % size,
      owner,
    })),
    ...vLines.map((owner, index) => ({
      dir: 'v' as const,
      index,
      row: Math.floor(index / (size + 1)),
      col: index % (size + 1),
      owner,
    })),
  ];
}

/** The line's two ends. */
export function lineEnds({ dir, row, col }: BoardLine) {
  return dir === 'h'
    ? { x1: col, y1: row, x2: col + 1, y2: row }
    : { x1: col, y1: row, x2: col, y2: row + 1 };
}

/**
 * The line's tap area: the diamond of points closer to it than to any
 * other line. Together they cover the board, so a tap always lands on
 * the line nearest to it.
 */
export function lineTapArea(line: BoardLine): string {
  const { row, col } = line;
  return line.dir === 'h'
    ? `${col},${row} ${col + 0.5},${row - 0.5} ${col + 1},${row} ${col + 0.5},${row + 0.5}`
    : `${col},${row} ${col + 0.5},${row + 0.5} ${col},${row + 1} ${col - 0.5},${row + 0.5}`;
}
