// ============================================================
// ArcadeKit — Free trials of paid Rule Out packs (server only)
// A host can play one free game on each paid pack, no account needed.
// "Host" means this device: a random id in an httpOnly cookie. Clearing
// cookies gives a new id, so each network (a keyed hash of the IP; the
// address itself is never stored) can start only a few trials a day.
// The game server gets a signed trial pass, so the page can't fake one,
// and won't rematch on it (see shared/packPass.ts).
// ============================================================

import { randomUUID } from "node:crypto";
import { and, eq, gt, sql } from "drizzle-orm";
import type { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { packTrial } from "@/lib/db/schema";
import { keyedHash } from "../../shared/packPass";

export const DEVICE_COOKIE = "ak_device";
const DEVICE_COOKIE_MAX_AGE = 60 * 60 * 24 * 400; // ~13 months, the browser maximum

/** Trials one network can start in a day, across all packs */
export const TRIALS_PER_NETWORK_PER_DAY = 5;

const DEVICE_ID = /^[0-9a-f-]{36}$/;

/** This browser's device id, if it has a valid one */
export function readDeviceId(value: string | undefined): string | null {
  return value && DEVICE_ID.test(value) ? value : null;
}

/** The request's device id, minting one when missing (set it with setDeviceCookie) */
export function deviceIdFor(request: NextRequest): { id: string; isNew: boolean } {
  const existing = readDeviceId(request.cookies.get(DEVICE_COOKIE)?.value);
  return existing ? { id: existing, isNew: false } : { id: randomUUID(), isNew: true };
}

export function setDeviceCookie(response: NextResponse, id: string): void {
  response.cookies.set(DEVICE_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DEVICE_COOKIE_MAX_AGE,
  });
}

/**
 * The visitor's IP. The site sits behind Cloudflare, so nginx's
 * X-Real-IP is a Cloudflare edge address shared by many visitors;
 * CF-Connecting-IP is the visitor's own. Local dev has neither.
 */
export function clientIp(request: NextRequest): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "unknown"
  );
}

/** Pack ids this device has already used its free game on */
export async function usedTrialPackIds(deviceId: string | null): Promise<Set<string>> {
  if (!deviceId) return new Set();
  const rows = await db
    .select({ packId: packTrial.packId })
    .from(packTrial)
    .where(eq(packTrial.deviceId, deviceId));
  return new Set(rows.map((r) => r.packId));
}

export type TrialClaim = "ok" | "used" | "network-limit";

/**
 * Use this device's free game on a pack (call right before signing a
 * trial pass). The (device, pack) primary key makes two clicks at once
 * claim it only once.
 */
export async function claimTrial(
  deviceId: string,
  packId: string,
  ip: string,
  roomCode: string,
): Promise<TrialClaim> {
  const ipHash = keyedHash(ip);
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(packTrial)
    .where(and(eq(packTrial.ipHash, ipHash), gt(packTrial.startedAt, sql`now() - interval '1 day'`)));
  if (count >= TRIALS_PER_NETWORK_PER_DAY) return "network-limit";

  const inserted = await db
    .insert(packTrial)
    .values({ deviceId, packId, ipHash, roomCode })
    .onConflictDoNothing()
    .returning({ packId: packTrial.packId });
  return inserted.length > 0 ? "ok" : "used";
}
