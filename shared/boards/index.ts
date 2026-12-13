// ============================================================
// ArcadeKit — Built-in Boards (Rule Out)
// Which boards a host may pick is decided in packs.ts.
// ============================================================

import type { Board } from "./types.js";
import { classicBoard } from "./classic.js";
import { monsterMashBoard } from "./monsterMash.js";
import { dogsBoard } from "./dogs.js";
import { fantasyBoard } from "./fantasy.js";
import { christmasBoard } from "./christmas.js";
import { catsBoard } from "./cats.js";
import { winterFriendsBoard } from "./winterFriends.js";

export type { Board, BoardCard, SuggestedQuestion } from "./types.js";

export const DEFAULT_BOARD_ID = "classic";

const boards: Record<string, Board> = {
  [classicBoard.id]: classicBoard,
  [monsterMashBoard.id]: monsterMashBoard,
  [dogsBoard.id]: dogsBoard,
  [fantasyBoard.id]: fantasyBoard,
  [christmasBoard.id]: christmasBoard,
  [catsBoard.id]: catsBoard,
  [winterFriendsBoard.id]: winterFriendsBoard,
};

/** Look up a built-in board, falling back to the default. */
export function getBoard(id: unknown): Board {
  return (typeof id === "string" && boards[id]) || boards[DEFAULT_BOARD_ID];
}
