// ============================================================
// ArcadeKit — Crazy Eights Engine
// 2–6 players shed cards by matching the top card's suit or rank.
// Eights are wild. First to empty their hand wins the hand.
// ============================================================

import { randomInt } from 'node:crypto';
import { GameEngine } from '../GameEngine.js';
import type { PlayerInfo, GameStatus } from '../../../shared/messages.js';

// ── Types ───────────────────────────────────────────────────

const SUITS = ['S', 'H', 'C', 'D'] as const;
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

type Suit = (typeof SUITS)[number];
/** Rank then suit, e.g. "10H" or "QS" */
type Card = string;

type LastMove = {
  playerId: string;
  /** The draw pile ran out, so the discards were shuffled back in */
  reshuffled: boolean;
} & ({ type: 'play'; card: Card; suit: Suit } | { type: 'draw' } | { type: 'pass' });

interface CrazyEightsState {
  hands: Record<string, Card[]>;
  /** Next card to draw is last */
  drawPile: Card[];
  /** Top card is last */
  discardPile: Card[];
  /** The suit to match: the top card's, or the one named with an eight */
  suit: Suit;
  /** Player ID whose turn it is (drives isMyTurn in the client store) */
  currentTurn: string;
  /** The card the current player drew this turn, if any */
  drawnCard: Card | null;
  /** Passes in a row by players who had nothing to draw */
  stuckPasses: number;
  /** Turn order; players who leave are dropped */
  players: string[];
  playerNames: Record<string, string>;
  lastMove: LastMove | null;
}

type CrazyEightsAction =
  | { type: 'play'; card: Card; suit?: Suit }
  | { type: 'draw' }
  | { type: 'pass' };

// ── Helpers ─────────────────────────────────────────────────

const suitOf = (card: Card) => card.slice(-1) as Suit;
const rankOf = (card: Card) => card.slice(0, -1);
const isEight = (card: Card) => rankOf(card) === '8';

function shuffle(cards: Card[]): Card[] {
  const shuffled = [...cards];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Shuffle the discards, except the top card, into an empty draw pile.
 * Done as soon as the pile runs out, so an empty draw pile always
 * means there is nothing left to draw.
 */
function refillDrawPile(drawPile: Card[], discardPile: Card[]) {
  if (drawPile.length > 0 || discardPile.length <= 1) {
    return { drawPile, discardPile, reshuffled: false };
  }
  return {
    drawPile: shuffle(discardPile.slice(0, -1)),
    discardPile: discardPile.slice(-1),
    reshuffled: true,
  };
}

// ── Engine ──────────────────────────────────────────────────

export class CrazyEightsEngine extends GameEngine {
  readonly name = 'Crazy Eights';
  readonly minPlayers = 2;
  readonly maxPlayers = 6;

  createInitialState(players: PlayerInfo[]): CrazyEightsState {
    const deck = shuffle(SUITS.flatMap((suit) => RANKS.map((rank) => rank + suit)));

    const handSize = players.length === 2 ? 7 : 5;
    const hands: Record<string, Card[]> = {};
    const playerNames: Record<string, string> = {};
    for (const player of players) {
      hands[player.id] = deck.splice(0, handSize);
      playerNames[player.id] = player.name;
    }

    // The starter can't be an eight; any eights above it stay in the pile
    const [starter] = deck.splice(
      deck.findIndex((card) => !isEight(card)),
      1,
    );

    return {
      hands,
      drawPile: deck,
      discardPile: [starter],
      suit: suitOf(starter),
      currentTurn: players[0].id,
      drawnCard: null,
      stuckPasses: 0,
      players: players.map((p) => p.id),
      playerNames,
      lastMove: null,
    };
  }

  validateAction(state: unknown, action: unknown, playerId: string): boolean {
    const s = state as CrazyEightsState;
    const a = action as { type?: unknown; card?: unknown; suit?: unknown } | null;

    if (s.currentTurn !== playerId) return false;

    switch (a?.type) {
      case 'play': {
        const card = s.hands[playerId].find((c) => c === a.card);
        if (!card) return false;
        // After drawing, only the drawn card may be played
        if (s.drawnCard !== null && card !== s.drawnCard) return false;
        if (isEight(card)) return SUITS.some((suit) => suit === a.suit);
        const topCard = s.discardPile[s.discardPile.length - 1];
        return suitOf(card) === s.suit || rankOf(card) === rankOf(topCard);
      }
      case 'draw':
        return s.drawnCard === null && s.drawPile.length > 0;
      case 'pass':
        return s.drawnCard !== null || s.drawPile.length === 0;
      default:
        return false;
    }
  }

  applyAction(state: unknown, action: unknown, playerId: string): CrazyEightsState {
    const s = state as CrazyEightsState;
    const a = action as CrazyEightsAction;

    if (a.type === 'play') {
      const suit = isEight(a.card) ? a.suit! : suitOf(a.card);
      const { reshuffled, ...piles } = refillDrawPile(s.drawPile, [...s.discardPile, a.card]);
      return {
        ...s,
        ...piles,
        hands: { ...s.hands, [playerId]: s.hands[playerId].filter((card) => card !== a.card) },
        suit,
        currentTurn: this.playerAfter(s, playerId),
        drawnCard: null,
        stuckPasses: 0,
        lastMove: { type: 'play', playerId, card: a.card, suit, reshuffled },
      };
    }

    if (a.type === 'draw') {
      const drawnCard = s.drawPile[s.drawPile.length - 1];
      const { reshuffled, ...piles } = refillDrawPile(s.drawPile.slice(0, -1), s.discardPile);
      return {
        ...s,
        ...piles,
        hands: { ...s.hands, [playerId]: [...s.hands[playerId], drawnCard] },
        drawnCard,
        stuckPasses: 0,
        lastMove: { type: 'draw', playerId, reshuffled },
      };
    }

    return {
      ...s,
      currentTurn: this.playerAfter(s, playerId),
      drawnCard: null,
      // Passing after a draw doesn't count: they could only play that card
      stuckPasses: s.drawnCard === null ? s.stuckPasses + 1 : 0,
      lastMove: { type: 'pass', playerId, reshuffled: false },
    };
  }

  getGameStatus(state: unknown): GameStatus {
    const s = state as CrazyEightsState;
    const isOut = s.players.some((pid) => s.hands[pid].length === 0);
    const isBlocked = s.stuckPasses >= s.players.length;
    if (!isOut && !isBlocked) return { isOver: false };

    // Each card left costs a point, so the fewest cards ranks highest
    const scores: Record<string, number> = {};
    for (const pid of s.players) scores[pid] = 0 - s.hands[pid].length;

    const fewest = Math.min(...s.players.map((pid) => s.hands[pid].length));
    const leaders = s.players.filter((pid) => s.hands[pid].length === fewest);
    const winnerId = leaders.length === 1 ? leaders[0] : null; // null signals a draw
    const winnerName = winnerId ? (s.playerNames[winnerId] ?? 'Unknown') : null;
    const cardCount = `${fewest} card${fewest !== 1 ? 's' : ''}`;

    let reason: string;
    if (isOut) reason = `${winnerName} played their last card!`;
    else if (winnerName) reason = `Everyone was stuck. ${winnerName} had the fewest cards, with ${cardCount} left.`;
    else reason = `Everyone was stuck, with a tie at ${cardCount} left.`;

    return { isOver: true, winnerId, scores, reason };
  }

  /** Players see their own hand; everything else hidden is a count. */
  getPlayerView(state: unknown, playerId: string): unknown {
    const s = state as CrazyEightsState;
    return {
      hand: s.players.includes(playerId) ? s.hands[playerId] : [],
      drawnCard: s.currentTurn === playerId ? s.drawnCard : null,
      hasDrawn: s.drawnCard !== null,
      cardCounts: Object.fromEntries(s.players.map((pid) => [pid, s.hands[pid].length])),
      drawCount: s.drawPile.length,
      topCard: s.discardPile[s.discardPile.length - 1],
      suit: s.suit,
      currentTurn: s.currentTurn,
      isOver: this.getGameStatus(s).isOver,
      players: s.players,
      playerNames: s.playerNames,
      lastMove: s.lastMove,
    };
  }

  /**
   * Drop a removed player from the turn order so the game can't wait
   * on them, and shuffle their cards into the draw pile. That leaves
   * something to draw, so nobody is stuck anymore.
   */
  handlePlayerRemoved(state: unknown, playerId: string): unknown {
    const s = state as CrazyEightsState;
    if (!s.players.includes(playerId) || s.players.length <= 1) return s;

    const { [playerId]: returned, ...hands } = s.hands;
    const wasTheirTurn = s.currentTurn === playerId;

    return {
      ...s,
      hands,
      drawPile: shuffle([...s.drawPile, ...returned]),
      players: s.players.filter((pid) => pid !== playerId),
      currentTurn: wasTheirTurn ? this.playerAfter(s, playerId) : s.currentTurn,
      drawnCard: wasTheirTurn ? null : s.drawnCard,
      stuckPasses: 0,
    };
  }

  private playerAfter(s: CrazyEightsState, playerId: string): string {
    return s.players[(s.players.indexOf(playerId) + 1) % s.players.length];
  }
}
