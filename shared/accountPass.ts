// ============================================================
// ArcadeKit — Account passes and game results (server only)
// The game server can't see accounts, so the site vouches for a
// signed-in player: right before joining a room, the browser gets a
// signed account pass for that room and hands it to the game server.
// When a game with account players ends, the game server sends the
// result back to the site, signed the same way.
//
// Both use PACK_PASS_SECRET (shared/packPass.ts), each with its own
// purpose so one can never stand in for another, or for a pack pass.
// ============================================================

import { createHmac, timingSafeEqual } from "node:crypto";
import { secret } from "./packPass.js";

/** Long enough to cover a whole evening in one room (rejoins reuse it) */
export const ACCOUNT_PASS_TTL_MS = 12 * 60 * 60 * 1000;

/** Results older than this are refused (the signature can't be replayed later) */
export const RESULT_MAX_AGE_MS = 5 * 60 * 1000;

export interface PassAccount {
  userId: string;
  username: string;
}

interface AccountPassPayload {
  /** Purpose */
  p: "acct";
  /** User id */
  u: string;
  /** Username, as shown */
  n: string;
  /** Room code */
  r: string;
  /** Expiry, ms since epoch */
  e: number;
}

function sign(data: string, key: string, purpose: string): string {
  return createHmac("sha256", `${key}:${purpose}`).update(data).digest("base64url");
}

function sameSignature(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Sign a pass saying this account is joining this room. Throws when the secret is missing in production. */
export function createAccountPass(
  account: PassAccount,
  roomCode: string,
  now = Date.now(),
): string {
  const key = secret();
  if (!key) throw new Error("PACK_PASS_SECRET is not set");
  const payload: AccountPassPayload = {
    p: "acct",
    u: account.userId,
    n: account.username,
    r: roomCode.toUpperCase(),
    e: now + ACCOUNT_PASS_TTL_MS,
  };
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data, key, "account")}`;
}

/** The account a pass vouches for, or null unless it is genuine, unexpired and for this room */
export function checkAccountPass(pass: unknown, roomCode: string, now = Date.now()): PassAccount | null {
  const key = secret();
  if (!key || typeof pass !== "string" || pass.length > 1024) return null;

  const [data, signature, extra] = pass.split(".");
  if (!data || !signature || extra !== undefined) return null;
  if (!sameSignature(sign(data, key, "account"), signature)) return null;

  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as AccountPassPayload;
    if (payload.p !== "acct" || payload.r !== roomCode.toUpperCase() || payload.e <= now) return null;
    if (typeof payload.u !== "string" || !payload.u || typeof payload.n !== "string") return null;
    return { userId: payload.u, username: payload.n };
  } catch {
    return null;
  }
}

// ------------------------------------------------------------
// Game results (game server → site)
// ------------------------------------------------------------

export type GameOutcome = "win" | "loss" | "draw";

export interface GameResultPlayer {
  /** Account, when the player joined with a valid account pass */
  userId: string | null;
  name: string;
  outcome: GameOutcome;
  /** 1 for first place; ties share a place (from scores, else from the outcome) */
  place: number;
  score: number | null;
}

export interface GameResultReport {
  /** Made by the game server; also sent to players with game_over */
  id: string;
  gameId: string;
  roomCode: string;
  startedAt: number;
  endedAt: number;
  endedBy: "win" | "draw" | "opponent-left";
  players: GameResultPlayer[];
}

/** Header the game server sends its signature in */
export const RESULT_SIGNATURE_HEADER = "x-arcadekit-signature";

/** Sign a results body (the exact JSON text that is sent). Null when the secret is missing. */
export function signResultBody(body: string): string | null {
  const key = secret();
  return key ? sign(body, key, "results") : null;
}

/** True when the signature matches the body */
export function verifyResultBody(body: string, signature: string | null): boolean {
  const key = secret();
  if (!key || !signature) return false;
  return sameSignature(sign(body, key, "results"), signature);
}
