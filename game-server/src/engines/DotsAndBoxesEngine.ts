// ============================================================
// ArcadeKit — Dots and Boxes Engine
// 2–4 players take turns joining dots. Closing a box claims it and
// earns another turn; most boxes once the grid is full wins.
// ============================================================

import { GameEngine } from '../GameEngine.js';
import type { PlayerInfo, GameStatus } from '../../../shared/messages.js';
import type { GameOptionSchema } from '../../../shared/gameOptions.js';

// ── Types ───────────────────────────────────────────────────

/** Boxes per side */
const SIZES = [4, 5, 6];
const DEFAULT_SIZE = 5;

type LineDir = 'h' | 'v';

interface DotsAndBoxesState {
  /** Boxes per side; there are size + 1 dots per side */
  size: number;
  /** Who drew each horizontal line: (size + 1) rows of size, row by row */
  hLines: (string | null)[];
  /** Who drew each vertical line: size rows of (size + 1), row by row */
  vLines: (string | null)[];
  /** Who claimed each box, row by row */
  boxes: (string | null)[];
  scores: Record<string, number>;
  /** Player ID whose turn it is (drives isMyTurn in the client store) */
  currentTurn: string;
  /** Turn order; players who leave are dropped */
  players: string[];
  /** Everyone who started, in order — fixes each player's color */
  seats: string[];
  playerNames: Record<string, string>;
  lastMove: { dir: LineDir; index: number; playerId: string; boxesClaimed: number } | null;
}

interface DrawLineAction {
  type: 'draw_line';
  dir: LineDir;
  index: number;
}

// ── Helpers ─────────────────────────────────────────────────

/** The one or two boxes on either side of a line. */
function boxesBesideLine(size: number, dir: LineDir, index: number): number[] {
  const boxes: number[] = [];
  if (dir === 'h') {
    const row = Math.floor(index / size);
    const col = index % size;
    if (row > 0) boxes.push((row - 1) * size + col);
    if (row < size) boxes.push(row * size + col);
  } else {
    const row = Math.floor(index / (size + 1));
    const col = index % (size + 1);
    if (col > 0) boxes.push(row * size + col - 1);
    if (col < size) boxes.push(row * size + col);
  }
  return boxes;
}

/** Whether all four sides of a box have been drawn. */
function isBoxClosed(
  size: number,
  hLines: (string | null)[],
  vLines: (string | null)[],
  box: number,
): boolean {
  const row = Math.floor(box / size);
  const col = box % size;
  const left = row * (size + 1) + col;
  return (
    hLines[box] !== null &&
    hLines[box + size] !== null &&
    vLines[left] !== null &&
    vLines[left + 1] !== null
  );
}

// ── Engine ──────────────────────────────────────────────────

export class DotsAndBoxesEngine extends GameEngine {
  readonly name = 'Dots and Boxes';
  readonly minPlayers = 2;
  readonly maxPlayers = 4;

  getDefaultOptions(): Record<string, unknown> {
    return { size: DEFAULT_SIZE };
  }

  getOptionsSchema(): GameOptionSchema[] {
    return [
      {
        key: 'size',
        label: 'Grid Size',
        type: 'select',
        options: [
          { label: '4 × 4 (quick)', value: 4 },
          { label: '5 × 5 (classic)', value: 5 },
          { label: '6 × 6 (long)', value: 6 },
        ],
        default: DEFAULT_SIZE,
      },
    ];
  }

  createInitialState(players: PlayerInfo[], options?: Record<string, unknown>): DotsAndBoxesState {
    // Options come from the client: only accept sizes we offer
    const requested = Number(options?.size);
    const size = SIZES.includes(requested) ? requested : DEFAULT_SIZE;

    const scores: Record<string, number> = {};
    const playerNames: Record<string, string> = {};
    for (const player of players) {
      scores[player.id] = 0;
      playerNames[player.id] = player.name;
    }
    const playerIds = players.map((p) => p.id);
    const lineCount = size * (size + 1);

    return {
      size,
      hLines: Array<string | null>(lineCount).fill(null),
      vLines: Array<string | null>(lineCount).fill(null),
      boxes: Array<string | null>(size * size).fill(null),
      scores,
      currentTurn: playerIds[0],
      players: playerIds,
      seats: playerIds,
      playerNames,
      lastMove: null,
    };
  }

  validateAction(state: unknown, action: unknown, playerId: string): boolean {
    const s = state as DotsAndBoxesState;
    const a = action as Partial<DrawLineAction> | null;

    if (a?.type !== 'draw_line') return false;
    if (s.currentTurn !== playerId) return false;
    if (a.dir !== 'h' && a.dir !== 'v') return false;
    if (typeof a.index !== 'number' || !Number.isInteger(a.index)) return false;

    // Undefined when the index is off the board, so this also checks range
    const lines = a.dir === 'h' ? s.hLines : s.vLines;
    return lines[a.index] === null;
  }

  applyAction(state: unknown, action: unknown, playerId: string): DotsAndBoxesState {
    const s = state as DotsAndBoxesState;
    const { dir, index } = action as DrawLineAction;

    const hLines = [...s.hLines];
    const vLines = [...s.vLines];
    (dir === 'h' ? hLines : vLines)[index] = playerId;

    const closed = boxesBesideLine(s.size, dir, index).filter((box) =>
      isBoxClosed(s.size, hLines, vLines, box),
    );
    const boxes = [...s.boxes];
    for (const box of closed) boxes[box] = playerId;

    return {
      ...s,
      hLines,
      vLines,
      boxes,
      scores: { ...s.scores, [playerId]: (s.scores[playerId] ?? 0) + closed.length },
      // Closing a box earns another turn
      currentTurn: closed.length > 0 ? playerId : this.playerAfter(s, playerId),
      lastMove: { dir, index, playerId, boxesClaimed: closed.length },
    };
  }

  getGameStatus(state: unknown): GameStatus {
    const s = state as DotsAndBoxesState;
    if (s.boxes.some((owner) => owner === null)) return { isOver: false };

    const topScore = Math.max(...Object.values(s.scores));
    const leaders = s.players.filter((pid) => s.scores[pid] === topScore);
    const boxCount = `${topScore} box${topScore !== 1 ? 'es' : ''}`;

    if (leaders.length === 1) {
      return {
        isOver: true,
        winnerId: leaders[0],
        scores: s.scores,
        reason: `${s.playerNames[leaders[0]] ?? 'Unknown'} wins with ${boxCount}!`,
      };
    }
    return {
      isOver: true,
      winnerId: null, // null signals a draw
      scores: s.scores,
      reason: `It's a tie at ${boxCount} each!`,
    };
  }

  /**
   * Drop a removed player from the turn order so the game can't wait
   * on them. Their boxes stay on the board, but they no longer have a
   * score, so they can't win.
   */
  handlePlayerRemoved(state: unknown, playerId: string): unknown {
    const s = state as DotsAndBoxesState;
    if (!s.players.includes(playerId) || s.players.length <= 1) return s;

    const scores = { ...s.scores };
    delete scores[playerId];

    return {
      ...s,
      players: s.players.filter((pid) => pid !== playerId),
      currentTurn: s.currentTurn === playerId ? this.playerAfter(s, playerId) : s.currentTurn,
      scores,
    };
  }

  private playerAfter(s: DotsAndBoxesState, playerId: string): string {
    return s.players[(s.players.indexOf(playerId) + 1) % s.players.length];
  }
}
