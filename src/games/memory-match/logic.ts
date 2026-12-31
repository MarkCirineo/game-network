// ============================================================
// Memory Match — Pure Board Logic (no React / DOM deps)
// ============================================================

import type { MemoryMatchState } from './types';

/**
 * Cards per row. The same on every screen, so a card never moves when a
 * phone is turned and players can say "third row, second card".
 */
export function boardColumns(cardCount: number): number {
  return cardCount >= 30 ? 5 : 4;
}

/** The two cards left face up by a wrong guess, or null. */
export function mismatchedCards({ lastPair }: MemoryMatchState): [number, number] | null {
  return lastPair && !lastPair.matched ? lastPair.cards : null;
}

/** Pairs still on the board. */
export function pairsLeft({ owners }: MemoryMatchState): number {
  return owners.filter((owner) => owner === null).length / 2;
}

/** What's happening, in the words of the person looking at the board. */
export function statusText(state: MemoryMatchState, isMyTurn: boolean): string {
  const { currentTurn, firstCard, lastPair, playerNames } = state;
  const name = playerNames[currentTurn] ?? 'Unknown';

  if (pairsLeft(state) === 0) return 'All pairs found!';
  if (firstCard !== null) return isMyTurn ? 'Now find its match' : `${name} is picking a second card…`;
  if (lastPair?.matched && lastPair.playerId === currentTurn) {
    return isMyTurn ? 'A match! Go again' : `${name} found a match and goes again`;
  }
  if (lastPair && !lastPair.matched) return isMyTurn ? 'No match. Your turn!' : `No match. ${name}’s turn`;
  return isMyTurn ? 'Your turn: flip two cards' : `Waiting for ${name}…`;
}
