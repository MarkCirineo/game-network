// ============================================================
// ArcadeKit — Memory Match Engine
// 2–4 players take turns flipping two face-down cards. A pair is
// kept and earns another turn; most pairs wins.
// ============================================================

import { randomInt } from 'node:crypto';
import { GameEngine } from '../GameEngine.js';
import type { PlayerInfo, GameStatus } from '../../../shared/messages.js';
import type { GameOptionSchema } from '../../../shared/gameOptions.js';

// ── Types ───────────────────────────────────────────────────

const CARD_COUNTS = [12, 20, 30];
const DEFAULT_CARD_COUNT = 20;

/** Faces to deal from (at least 15), chosen to be easy to tell apart */
const FACES = [
  '🍌', '🐸', '🐙', '🚗', '🌵', '🦋', '👻', '🍕', '⭐',
  '🌈', '🎸', '🚀', '🐼', '🍇', '🍄', '🐳', '🎃',
];

interface MemoryMatchState {
  /** Every card's face. Secret: getPlayerView only sends the visible ones */
  deck: string[];
  /** Who matched each card, or null while it's still in play */
  owners: (string | null)[];
  /** The card the current player has flipped so far this turn */
  firstCard: number | null;
  /**
   * The last two cards flipped, until the next flip. When they don't
   * match they stay face up until then, so everyone gets to see them.
   */
  lastPair: { cards: [number, number]; playerId: string; matched: boolean } | null;
  /** Pairs each player has */
  scores: Record<string, number>;
  /** Player ID whose turn it is (drives isMyTurn in the client store) */
  currentTurn: string;
  /** Turn order; players who leave are dropped */
  players: string[];
  /** Everyone who started, in order — fixes each player's color */
  seats: string[];
  playerNames: Record<string, string>;
}

interface FlipAction {
  type: 'flip';
  index: number;
}

// ── Helpers ─────────────────────────────────────────────────

/** A shuffled copy (Fisher–Yates). */
function shuffle<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// ── Engine ──────────────────────────────────────────────────

export class MemoryMatchEngine extends GameEngine {
  readonly name = 'Memory Match';
  readonly minPlayers = 2;
  readonly maxPlayers = 4;

  getDefaultOptions(): Record<string, unknown> {
    return { cards: DEFAULT_CARD_COUNT };
  }

  getOptionsSchema(): GameOptionSchema[] {
    return [
      {
        key: 'cards',
        label: 'Board Size',
        type: 'select',
        options: [
          { label: '12 cards (quick)', value: 12 },
          { label: '20 cards (classic)', value: 20 },
          { label: '30 cards (long)', value: 30 },
        ],
        default: DEFAULT_CARD_COUNT,
      },
    ];
  }

  createInitialState(players: PlayerInfo[], options?: Record<string, unknown>): MemoryMatchState {
    // Options come from the client: only accept sizes we offer
    const requested = Number(options?.cards);
    const cardCount = CARD_COUNTS.includes(requested) ? requested : DEFAULT_CARD_COUNT;

    const faces = shuffle(FACES).slice(0, cardCount / 2);
    const scores: Record<string, number> = {};
    const playerNames: Record<string, string> = {};
    for (const player of players) {
      scores[player.id] = 0;
      playerNames[player.id] = player.name;
    }
    const playerIds = players.map((p) => p.id);

    return {
      deck: shuffle([...faces, ...faces]),
      owners: Array<string | null>(cardCount).fill(null),
      firstCard: null,
      lastPair: null,
      scores,
      currentTurn: playerIds[0],
      players: playerIds,
      seats: playerIds,
      playerNames,
    };
  }

  validateAction(state: unknown, action: unknown, playerId: string): boolean {
    const s = state as MemoryMatchState;
    const a = action as Partial<FlipAction> | null;

    if (a?.type !== 'flip') return false;
    if (s.currentTurn !== playerId) return false;
    if (typeof a.index !== 'number' || !Number.isInteger(a.index)) return false;

    // Undefined when the index is off the board, so this also checks range.
    // A mismatch still showing can be flipped: it's turned back over first.
    return s.owners[a.index] === null && a.index !== s.firstCard;
  }

  applyAction(state: unknown, action: unknown, playerId: string): MemoryMatchState {
    const s = state as MemoryMatchState;
    const { index } = action as FlipAction;

    if (s.firstCard === null) return { ...s, firstCard: index, lastPair: null };

    const cards: [number, number] = [s.firstCard, index];
    const matched = s.deck[s.firstCard] === s.deck[index];
    const turnOver = { ...s, firstCard: null, lastPair: { cards, playerId, matched } };
    if (!matched) return { ...turnOver, currentTurn: this.playerAfter(s, playerId) };

    // A match earns another turn
    return {
      ...turnOver,
      owners: s.owners.map((owner, i) => (cards.includes(i) ? playerId : owner)),
      scores: { ...s.scores, [playerId]: (s.scores[playerId] ?? 0) + 1 },
    };
  }

  getGameStatus(state: unknown): GameStatus {
    const s = state as MemoryMatchState;
    if (s.owners.some((owner) => owner === null)) return { isOver: false };

    const topScore = Math.max(...Object.values(s.scores));
    const leaders = s.players.filter((pid) => s.scores[pid] === topScore);
    const pairCount = `${topScore} pair${topScore !== 1 ? 's' : ''}`;

    if (leaders.length === 1) {
      return {
        isOver: true,
        winnerId: leaders[0],
        scores: s.scores,
        reason: `${s.playerNames[leaders[0]] ?? 'Unknown'} wins with ${pairCount}!`,
      };
    }
    return {
      isOver: true,
      winnerId: null, // null signals a draw
      scores: s.scores,
      reason: `It's a tie at ${pairCount} each!`,
    };
  }

  /** Everyone sees the same board: only face-up cards have a face. */
  getPlayerView(state: unknown): unknown {
    const { deck, ...visible } = state as MemoryMatchState;
    const { owners, firstCard, lastPair } = visible;
    return {
      ...visible,
      faces: deck.map((face, i) =>
        owners[i] !== null || i === firstCard || lastPair?.cards.includes(i) ? face : null,
      ),
    };
  }

  /**
   * Drop a removed player from the turn order so the game can't wait
   * on them. If they had flipped one card, it's turned back over. Their
   * pairs stay on the board, but they no longer have a score, so they
   * can't win.
   */
  handlePlayerRemoved(state: unknown, playerId: string): unknown {
    const s = state as MemoryMatchState;
    if (!s.players.includes(playerId) || s.players.length <= 1) return s;

    const scores = { ...s.scores };
    delete scores[playerId];
    const wasTheirTurn = s.currentTurn === playerId;

    return {
      ...s,
      players: s.players.filter((pid) => pid !== playerId),
      currentTurn: wasTheirTurn ? this.playerAfter(s, playerId) : s.currentTurn,
      firstCard: wasTheirTurn ? null : s.firstCard,
      scores,
    };
  }

  private playerAfter(s: MemoryMatchState, playerId: string): string {
    return s.players[(s.players.indexOf(playerId) + 1) % s.players.length];
  }
}
