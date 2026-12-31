// ============================================================
// Memory Match — Game-Specific Types
// ============================================================

/** The board as the server sends it: face-down cards have no face */
export interface MemoryMatchState {
  /** Each card's face, or null while it's face down */
  faces: (string | null)[];
  /** Who matched each card, or null while it's still in play */
  owners: (string | null)[];
  /** The card the current player has flipped so far this turn */
  firstCard: number | null;
  /** The last two cards flipped, until the next flip (a mismatch stays face up until then) */
  lastPair: { cards: [number, number]; playerId: string; matched: boolean } | null;
  /** Pairs each player has */
  scores: Record<string, number>;
  /** Player ID whose turn it is */
  currentTurn: string;
  /** Turn order; players who leave are dropped */
  players: string[];
  /** Everyone who started, in order — fixes each player's color */
  seats: string[];
  playerNames: Record<string, string>;
}

export interface MemoryMatchAction {
  type: 'flip';
  index: number;
}
