// ============================================================
// ArcadeKit — Pack Pass API
// POST /api/packs/pass — { board, roomCode } → { pass }
// The host's browser asks for a pass right before starting a Rule
// Out game on a pack that needs an account or a purchase. The game
// server only starts the game with a valid pass (shared/packPass.ts).
// Free packs need no pass. A locked paid pack gets a one-game trial
// pass if this device hasn't had its free game on it (lib/trials.ts).
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { ownedPackIds, packStatus } from "@/lib/packs";
import { getPack } from "../../../../../shared/boards/packs";
import { claimTrial, clientIp, deviceIdFor, setDeviceCookie } from "@/lib/trials";
import { createPackPass } from "../../../../../shared/packPass";
import { isCompleteRoomCode } from "../../../../../shared/roomCode";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  let body: { board?: unknown; roomCode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const pack = getPack(body.board);
  const roomCode = typeof body.roomCode === "string" ? body.roomCode.toUpperCase() : "";
  if (!pack || !isCompleteRoomCode(roomCode)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const session = await auth.api.getSession({ headers: request.headers });
  if (!session && pack.access === "account") {
    return NextResponse.json(
      { error: `Sign in to play the ${pack.name} pack.`, status: "sign-in" },
      { status: 401, headers: noStore },
    );
  }

  try {
    const owned = session ? await ownedPackIds(session.user.id) : new Set<string>();
    const status = packStatus(pack, session !== null, owned);
    if (status === "unlocked") {
      return NextResponse.json({ pass: createPackPass(pack.id, roomCode) }, { headers: noStore });
    }

    // Locked paid pack: this device's one free game, if it has it left
    if (status === "buy" && pack.access === "paid") {
      const device = deviceIdFor(request);
      const claim = await claimTrial(device.id, pack.id, clientIp(request), roomCode);
      let response: NextResponse;
      if (claim === "ok") {
        response = NextResponse.json(
          { pass: createPackPass(pack.id, roomCode, { trial: true }), trial: true },
          { headers: noStore },
        );
      } else {
        const error =
          claim === "used"
            ? `You've had your free game on ${pack.name}. Unlock it to keep playing.`
            : `Free games are used up on this network for today. Unlock ${pack.name} to play it.`;
        response = NextResponse.json({ error, status }, { status: 403, headers: noStore });
      }
      if (device.isNew) setDeviceCookie(response, device.id);
      return response;
    }

    return NextResponse.json(
      { error: `Unlock the ${pack.name} pack to play it.`, status },
      { status: 403, headers: noStore },
    );
  } catch (error) {
    console.error("[packs/pass]", error);
    return NextResponse.json({ error: "Couldn't start the pack. Try again in a moment." }, { status: 500 });
  }
}
