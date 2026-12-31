// ============================================================
// Crazy Eights — Pure Card Helpers (no React / DOM deps)
// ============================================================

import type { Card, CrazyEightsState, Suit } from './types';

/** Alternating colors, so neighboring suits in a sorted hand look different */
export const SUITS: Suit[] = ['S', 'H', 'C', 'D'];

export const SUIT_NAMES: Record<Suit, string> = {
  S: 'Spades',
  H: 'Hearts',
  C: 'Clubs',
  D: 'Diamonds',
};

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_NAMES: Record<string, string> = { A: 'Ace', J: 'Jack', Q: 'Queen', K: 'King' };

export const suitOf = (card: Card) => card.slice(-1) as Suit;
export const rankOf = (card: Card) => card.slice(0, -1);
export const isEight = (card: Card) => rankOf(card) === '8';
export const isRedSuit = (suit: Suit) => suit === 'H' || suit === 'D';

/** e.g. "Queen of Spades" */
export function cardName(card: Card): string {
  const rank = rankOf(card);
  return `${RANK_NAMES[rank] ?? rank} of ${SUIT_NAMES[suitOf(card)]}`;
}

/** By suit, then rank, with the wild eights at the end. */
export function sortHand(hand: Card[]): Card[] {
  const position = (card: Card) =>
    (isEight(card) ? 100 : 0) + SUITS.indexOf(suitOf(card)) * RANKS.length + RANKS.indexOf(rankOf(card));
  return [...hand].sort((a, b) => position(a) - position(b));
}

/** Whether the viewer may play this card, if it's their turn. */
export function isPlayable(
  { topCard, suit, drawnCard }: Pick<CrazyEightsState, 'topCard' | 'suit' | 'drawnCard'>,
  card: Card,
): boolean {
  // After drawing, only the drawn card may be played
  if (drawnCard !== null && card !== drawnCard) return false;
  return isEight(card) || suitOf(card) === suit || rankOf(card) === rankOf(topCard);
}
