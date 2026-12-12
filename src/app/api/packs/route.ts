// ============================================================
// ArcadeKit — Rule Out Packs API
// GET /api/packs — every board pack with this viewer's status
//     (unlocked / sign-in / buy) and whether this device still has
//     its free game on it. Works signed out. Gives the browser its
//     device id cookie (used for free trials) if it has none.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { packsFor } from "@/lib/packs";
import { deviceIdFor, setDeviceCookie, usedTrialPackIds } from "@/lib/trials";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({ headers: request.headers });
  const device = deviceIdFor(request);
  try {
    const usedTrials = device.isNew ? new Set<string>() : await usedTrialPackIds(device.id);
    const response = NextResponse.json(
      { signedIn: session !== null, packs: await packsFor(session?.user.id ?? null, usedTrials) },
      { headers: { "Cache-Control": "no-store" } },
    );
    if (device.isNew) setDeviceCookie(response, device.id);
    return response;
  } catch (error) {
    console.error("[packs]", error);
    return NextResponse.json({ error: "Couldn't load packs. Try again in a moment." }, { status: 500 });
  }
}
