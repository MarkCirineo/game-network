// ============================================================
// ArcadeKit — Ten Thousand scoring
// Shared so the score the player sees while picking dice is the
// score the game server gives them.
// ============================================================

export const DICE_COUNT = 6;

const STRAIGHT_POINTS = 1500;
const THREE_PAIRS_POINTS = 1500;

/** Points for four, five, and six of a kind, whatever the number */
const OF_A_KIND_POINTS: Record<number, number> = { 4: 1000, 5: 2000, 6: 3000 };

export interface DiceScore {
  points: number;
  /** Faces that add nothing; a selection with any can't be set aside */
  unusedFaces: number[];
}

/** Best points for `count` dice of one face, or 0 if they can't all score. */
function sameFacePoints(face: number, count: number): number {
  const single = face === 1 ? 100 : face === 5 ? 50 : 0;
  if (count < 3) return single * count;

  const triple = face === 1 ? 1000 : face * 100;
  if (count === 3) return triple;
  // Four 1s are worth more as three 1s and a single 1
  return Math.max(OF_A_KIND_POINTS[count], single > 0 ? triple + single * (count - 3) : 0);
}

/** Score dice from one roll by their best combination. */
export function scoreDice(dice: number[]): DiceScore {
  const counts = [1, 2, 3, 4, 5, 6].map((face) => dice.filter((die) => die === face).length);

  let points = 0;
  const unusedFaces: number[] = [];
  counts.forEach((count, i) => {
    if (count === 0) return;
    const facePoints = sameFacePoints(i + 1, count);
    if (facePoints === 0) unusedFaces.push(i + 1);
    points += facePoints;
  });

  // Combinations that use all six dice. Four of a kind and a pair is
  // also three pairs.
  if (dice.length === DICE_COUNT) {
    const wholeRoll = counts.every((count) => count === 1)
      ? STRAIGHT_POINTS
      : counts.every((count) => count % 2 === 0)
        ? THREE_PAIRS_POINTS
        : 0;
    if (wholeRoll > 0 && (unusedFaces.length > 0 || wholeRoll > points)) {
      return { points: wholeRoll, unusedFaces: [] };
    }
  }

  return { points, unusedFaces };
}

/** Whether these dice can be set aside: at least one, and all of them score. */
export function canSetAside(dice: number[]): boolean {
  return dice.length > 0 && scoreDice(dice).unusedFaces.length === 0;
}

/** Whether a roll has nothing to set aside. */
export function isBust(dice: number[]): boolean {
  return scoreDice(dice).points === 0;
}
