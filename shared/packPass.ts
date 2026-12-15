// ============================================================
// ArcadeKit — Pack Passes (server only: uses node:crypto)
// The game server can't see accounts, so the site vouches for the
// host: when a host starts a Rule Out game on a pack that needs an
// account or a purchase, the site checks the account and signs a
// short-lived pass for that board in that room. The game server
// checks the signature before starting the game.
//
// A trial pass (t: 1) lets a host play one free game on a paid pack
// they don't own; the game server won't rematch on it.
//
// Format: base64url(JSON payload) + "." + base64url(HMAC-SHA256)
// Both sides read PACK_PASS_SECRET. Outside production a fixed dev
// secret is used when it's missing, so local servers need no setup.
// ============================================================

import { createHmac, timingSafeEqual } from "node:crypto";

/** How long a pass stays valid (the host's browser asks for one right before starting) */
export const PACK_PASS_TTL_MS = 10 * 60 * 1000;

const DEV_SECRET = "arcadekit-dev-pack-pass-secret";

interface PackPassPayload {
  /** Board id */
  b: string;
  /** Room code */
  r: string;
  /** Expiry, ms since epoch */
  e: number;
  /** 1 for a one-game free trial */
  t?: 1;
}

/** The signing secret shared by the site and the game server (null when missing in production) */
export function secret(): string | null {
  const value = process.env.PACK_PASS_SECRET;
  if (value) return value;
  return process.env.NODE_ENV === "production" ? null : DEV_SECRET;
}

function sign(data: string, key: string): string {
  return createHmac("sha256", key).update(data).digest("base64url");
}

/**
 * Sign a pass for one board in one room (a one-game trial when `trial`).
 * Throws when the secret is missing in production.
 */
export function createPackPass(
  boardId: string,
  roomCode: string,
  { trial = false, now = Date.now() }: { trial?: boolean; now?: number } = {},
): string {
  const key = secret();
  if (!key) throw new Error("PACK_PASS_SECRET is not set");
  const payload: PackPassPayload = { b: boardId, r: roomCode.toUpperCase(), e: now + PACK_PASS_TTL_MS };
  if (trial) payload.t = 1;
  const data = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${data}.${sign(data, key)}`;
}

/**
 * Check a pass: null unless it is genuine, unexpired, and for this board
 * in this room; otherwise whether it is a one-game trial.
 */
export function checkPackPass(
  pass: unknown,
  boardId: string,
  roomCode: string,
  now = Date.now(),
): { trial: boolean } | null {
  const key = secret();
  if (!key || typeof pass !== "string" || pass.length > 512) return null;

  const [data, signature, extra] = pass.split(".");
  if (!data || !signature || extra !== undefined) return null;

  const expected = Buffer.from(sign(data, key));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  try {
    const payload = JSON.parse(Buffer.from(data, "base64url").toString()) as PackPassPayload;
    if (payload.b !== boardId || payload.r !== roomCode.toUpperCase() || payload.e <= now) return null;
    return { trial: payload.t === 1 };
  } catch {
    return null;
  }
}

/** True when the pass is genuine, unexpired, and for this board in this room. */
export function verifyPackPass(pass: unknown, boardId: string, roomCode: string, now = Date.now()): boolean {
  return checkPackPass(pass, boardId, roomCode, now) !== null;
}

/**
 * Keyed hash (same secret as passes) for values we only need to compare,
 * never read back, such as a visitor's IP address for the trial cap.
 */
export function keyedHash(value: string): string {
  const key = secret();
  if (!key) throw new Error("PACK_PASS_SECRET is not set");
  return createHmac("sha256", `${key}:hash`).update(value).digest("base64url");
}
