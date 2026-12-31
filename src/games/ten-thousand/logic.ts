// ============================================================
// Ten Thousand — Pure Display Logic (no React / DOM deps)
// Scoring itself is shared with the game server.
// ============================================================

import { scoreDice } from '../../../shared/tenThousand';

/** The scoring reference, also shown while playing */
export const SCORING_TABLE: { label: string; points: string }[] = [
  { label: 'Single 1', points: '100' },
  { label: 'Single 5', points: '50' },
  { label: 'Three 1s', points: '1,000' },
  { label: 'Three 2s', points: '200' },
  { label: 'Three 3s', points: '300' },
  { label: 'Three 4s', points: '400' },
  { label: 'Three 5s', points: '500' },
  { label: 'Three 6s', points: '600' },
  { label: 'Four of a kind', points: '1,000' },
  { label: 'Five of a kind', points: '2,000' },
  { label: 'Six of a kind', points: '3,000' },
  { label: 'Straight 1–6', points: '1,500' },
  { label: 'Three pairs', points: '1,500' },
];

/** Where the pips go on each face, on a 3 × 3 grid */
export const PIPS: Record<number, [col: number, row: number][]> = {
  1: [[1, 1]],
  2: [[0, 0], [2, 2]],
  3: [[0, 0], [1, 1], [2, 2]],
  4: [[0, 0], [2, 0], [0, 2], [2, 2]],
  5: [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
  6: [[0, 0], [2, 0], [0, 1], [2, 1], [0, 2], [2, 2]],
};

export function formatPoints(points: number): string {
  return points.toLocaleString('en-US');
}

/** What the picked dice are worth, or why they can't be set aside. */
export function describeSelection(selected: number[]): { valid: boolean; points: number; text: string } {
  if (selected.length === 0) {
    return { valid: false, points: 0, text: 'Tap the scoring dice you want to set aside' };
  }

  const { points, unusedFaces } = scoreDice(selected);
  if (unusedFaces.length === 0) {
    return { valid: true, points, text: `Selected: ${formatPoints(points)}` };
  }

  const face = unusedFaces[0];
  const count = selected.filter((die) => die === face).length;
  return {
    valid: false,
    points: 0,
    text:
      count === 1
        ? `The ${face} doesn't score: you need three ${face}s`
        : `Two ${face}s don't score: you need three`,
  };
}
