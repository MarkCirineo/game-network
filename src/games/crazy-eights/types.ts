// ============================================================
// Crazy Eights — Game-Specific Types
// ============================================================

/** Spades, hearts, clubs, diamonds */
export type Suit = 'S' | 'H' | 'C' | 'D';

/** Rank then suit, e.g. "10H" or "QS" */
export type Card = string;

export type LastMove = {
  playerId: string;
  /** The draw pile ran out, so the discards were shuffled back in */
  reshuffled: boolean;
} & ({ type: 'play'; card: Card; suit: Suit } | { type: 'draw' } | { type: 'pass' });

/** What the server sends each player: other hands are only counts */
export interface CrazyEightsState {
  /** The viewer's own cards (empty for spectators) */
  hand: Card[];
  /** The card the viewer drew this turn, if any */
  drawnCard: Card | null;
  /** Whether the current player has drawn this turn */
  hasDrawn: boolean;
  cardCounts: Record<string, number>;
  /** 0 means there is nothing left to draw, discards included */
  drawCount: number;
  topCard: Card;
  /** The suit to match: the top card's, or the one named with an eight */
  suit: Suit;
  /** Player ID whose turn it is */
  currentTurn: string;
  isOver: boolean;
  /** Turn order; players who leave are dropped */
  players: string[];
  playerNames: Record<string, string>;
  lastMove: LastMove | null;
}

export type CrazyEightsAction =
  | { type: 'play'; card: Card; suit?: Suit }
  | { type: 'draw' }
  | { type: 'pass' };
