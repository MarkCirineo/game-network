// ============================================================
// Liar's Dice — Game-Specific Types
// ============================================================

export interface Bid {
  playerId: string;
  quantity: number;
  face: number;
}

/** A called bid and everything it revealed */
export interface Reveal {
  bid: Bid;
  callerId: string;
  /** Everyone's dice as they were when the bid was called */
  dice: Record<string, number[]>;
  /** Dice matching the bid, wild ones included */
  matching: number;
  loserId: string;
}

/** The state as the server sends it: other players' dice are left out */
export interface LiarsDiceState {
  /**
   * reveal: the call's result is up until someone starts the next round.
   * walkover: everyone else with dice left the room.
   */
  phase: 'bidding' | 'reveal' | 'walkover';
  round: number;
  startingDice: number;
  wildOnes: boolean;
  /** Only the viewer's own dice; empty for spectators and players who are out */
  dice: Record<string, number[]>;
  /** Dice each player has left; 0 is out */
  diceCounts: Record<string, number>;
  /** This round's bids, oldest first; the last one is the one to beat */
  bids: Bid[];
  /** The latest call; stays after the next round starts, as its recap */
  reveal: Reveal | null;
  /** Who left mid-round, so the dice were rolled again */
  rerollAfter: string | null;
  /** Whose turn it is; between rounds, who starts the next one */
  currentTurn: string;
  /** Everyone who started, in turn order */
  seats: string[];
  /** Players still in the room, with dice or not */
  players: string[];
  playerNames: Record<string, string>;
}

export type LiarsDiceAction =
  | { type: 'bid'; quantity: number; face: number }
  | { type: 'call_liar' }
  | { type: 'next_round'; round: number };
