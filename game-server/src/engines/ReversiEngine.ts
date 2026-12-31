// ============================================================
// ArcadeKit — Reversi Engine
// Two players place discs on an 8×8 board, flipping every line of
// opposing discs they trap. A player with no move is skipped; when
// neither can move, most discs wins.
// ============================================================

import { GameEngine } from '../GameEngine.js';
import type { PlayerInfo, GameStatus } from '../../../shared/messages.js';

// ── Types ───────────────────────────────────────────────────

const SIZE = 8;

/** [row, column] steps for the eight directions */
const DIRECTIONS = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1], [0, 1],
  [1, -1], [1, 0], [1, 1],
];

type Board = (string | null)[];

interface ReversiState {
  /** 64 squares, row by row from the top left: player ID or null */
  board: Board;
  /** Player ID whose turn it is (drives isMyTurn in the client store) */
  currentTurn: string;
  /** [0] = dark (goes first), [1] = light */
  players: [string, string];
  playerNames: Record<string, string>;
  /** Squares the current player can play; empty once the game is over */
  legalMoves: number[];
  lastMove: { index: number; playerId: string; flipped: number[] } | null;
  /** Who was just skipped because they had no legal move */
  skippedPlayer: string | null;
}

interface PlaceDiscAction {
  type: 'place_disc';
  index: number;
}

// ── Helpers ─────────────────────────────────────────────────

/** The opposing discs a player would flip by playing a square; none means the move is illegal. */
function flipsFor(board: Board, index: number, playerId: string): number[] {
  if (board[index] !== null) return [];

  const flips: number[] = [];
  for (const [rowStep, colStep] of DIRECTIONS) {
    const line: number[] = [];
    let row = Math.floor(index / SIZE) + rowStep;
    let col = (index % SIZE) + colStep;
    while (row >= 0 && row < SIZE && col >= 0 && col < SIZE) {
      const square = row * SIZE + col;
      const owner = board[square];
      if (owner === null) break;
      if (owner === playerId) {
        // One of our own discs at the far end: everything between is trapped
        flips.push(...line);
        break;
      }
      line.push(square);
      row += rowStep;
      col += colStep;
    }
  }
  return flips;
}

function legalMovesFor(board: Board, playerId: string): number[] {
  return board.flatMap((_, index) => (flipsFor(board, index, playerId).length > 0 ? [index] : []));
}

// ── Engine ──────────────────────────────────────────────────

export class ReversiEngine extends GameEngine {
  readonly name = 'Reversi';
  readonly minPlayers = 2;
  readonly maxPlayers = 2;

  createInitialState(players: PlayerInfo[]): ReversiState {
    const [dark, light] = players;

    const board: Board = Array<string | null>(SIZE * SIZE).fill(null);
    board[27] = board[36] = light.id;
    board[28] = board[35] = dark.id;

    return {
      board,
      currentTurn: dark.id,
      players: [dark.id, light.id],
      playerNames: { [dark.id]: dark.name, [light.id]: light.name },
      legalMoves: legalMovesFor(board, dark.id),
      lastMove: null,
      skippedPlayer: null,
    };
  }

  validateAction(state: unknown, action: unknown, playerId: string): boolean {
    const s = state as ReversiState;
    const a = action as Partial<PlaceDiscAction> | null;

    if (a?.type !== 'place_disc') return false;
    if (s.currentTurn !== playerId) return false;
    // Only whole numbers on the board are ever in the list
    return typeof a.index === 'number' && s.legalMoves.includes(a.index);
  }

  applyAction(state: unknown, action: unknown, playerId: string): ReversiState {
    const s = state as ReversiState;
    const { index } = action as PlaceDiscAction;

    const flipped = flipsFor(s.board, index, playerId);
    const board = [...s.board];
    for (const square of [index, ...flipped]) board[square] = playerId;

    const opponent = s.players[0] === playerId ? s.players[1] : s.players[0];
    let currentTurn = opponent;
    let legalMoves = legalMovesFor(board, opponent);
    let skippedPlayer: string | null = null;

    if (legalMoves.length === 0) {
      // The opponent is stuck: play again, unless we're stuck too (game over)
      currentTurn = playerId;
      legalMoves = legalMovesFor(board, playerId);
      if (legalMoves.length > 0) skippedPlayer = opponent;
    }

    return {
      ...s,
      board,
      currentTurn,
      legalMoves,
      lastMove: { index, playerId, flipped },
      skippedPlayer,
    };
  }

  getGameStatus(state: unknown): GameStatus {
    const s = state as ReversiState;
    if (s.legalMoves.length > 0) return { isOver: false };

    const [dark, light] = s.players;
    const scores = {
      [dark]: s.board.filter((owner) => owner === dark).length,
      [light]: s.board.filter((owner) => owner === light).length,
    };

    if (scores[dark] === scores[light]) {
      return {
        isOver: true,
        winnerId: null, // null signals a draw
        scores,
        reason: `${scores[dark]} discs each!`,
      };
    }
    const [winner, loser] = scores[dark] > scores[light] ? [dark, light] : [light, dark];
    return {
      isOver: true,
      winnerId: winner,
      scores,
      reason: `${s.playerNames[winner] ?? 'Unknown'} wins ${scores[winner]} to ${scores[loser]}!`,
    };
  }
}
