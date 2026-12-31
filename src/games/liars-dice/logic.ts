// ============================================================
// Liar's Dice — Pure Bidding Helpers (no React / DOM deps)
// ============================================================

import type { LiarsDiceState } from './types';

const FACE_NAMES = ['', 'one', 'two', 'three', 'four', 'five', 'six'];

/** e.g. "1 six" or "4 sixes" */
export function countOfFace(quantity: number, face: number): string {
  if (quantity === 1) return `1 ${FACE_NAMES[face]}`;
  return `${quantity} ${FACE_NAMES[face]}${face === 6 ? 'es' : 's'}`;
}

export function diceInPlay({ diceCounts }: LiarsDiceState): number {
  return Object.values(diceCounts).reduce((sum, count) => sum + count, 0);
}

/** Whether a die counts toward a bid on this face. */
export function matchesFace(die: number, face: number, wildOnes: boolean): boolean {
  return die === face || (wildOnes && die === 1);
}

/** Faces you can bid on: 1s are wild (so not biddable) unless that's off. */
export function biddableFaces(wildOnes: boolean): number[] {
  return wildOnes ? [2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6];
}

/** The fewest dice of this face that beats the current bid. */
export function lowestQuantity({ bids }: LiarsDiceState, face: number): number {
  const current = bids.at(-1);
  if (!current) return 1;
  return face > current.face ? current.quantity : current.quantity + 1;
}

/** The lowest legal bid, or null when the current one can't be raised. */
export function lowestBid(state: LiarsDiceState): { quantity: number; face: number } | null {
  const options = biddableFaces(state.wildOnes)
    .map((face) => ({ face, quantity: lowestQuantity(state, face) }))
    .filter(({ quantity }) => quantity <= diceInPlay(state));
  if (options.length === 0) return null;
  // Faces run low to high, so the first with the fewest dice is the lowest
  return options.reduce((best, option) => (option.quantity < best.quantity ? option : best));
}
