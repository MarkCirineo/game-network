// ============================================================
// ArcadeKit — Account Pass API
// POST /api/rooms/account-pass — { roomCode } → { pass }
// A signed-in player's browser asks for a pass right before joining
// a room and hands it to the game server, which then knows the
// account (for stats and the verified badge). Guests get no pass and
// join as before. See shared/accountPass.ts.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createAccountPass } from "../../../../../shared/accountPass";
import { isCompleteRoomCode } from "../../../../../shared/roomCode";

const noStore = { "Cache-Control": "no-store" };

export async function POST(request: NextRequest) {
  let body: { roomCode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const roomCode = typeof body.roomCode === "string" ? body.roomCode.toUpperCase() : "";
  if (!isCompleteRoomCode(roomCode)) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const session = await auth.api.getSession({ headers: request.headers });
  const username = session?.user.displayUsername || session?.user.username;
  if (!session || !username) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401, headers: noStore });
  }

  try {
    const pass = createAccountPass({ userId: session.user.id, username }, roomCode);
    return NextResponse.json({ pass }, { headers: noStore });
  } catch (err) {
    console.error("[account-pass]", err);
    return NextResponse.json({ error: "Couldn't sign the pass." }, { status: 500, headers: noStore });
  }
}
