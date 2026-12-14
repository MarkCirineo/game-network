// ============================================================
// ArcadeKit — Game-over record
// GET /api/stats/result/:resultId → the signed-in player's record
// after that game (their totals and head-to-heads). 404 until the
// game server's result arrives, so the game-over screen retries.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { resultSummary } from "@/lib/stats";

const noStore = { "Cache-Control": "no-store" };

interface Props {
  params: Promise<{ resultId: string }>;
}

export async function GET(request: NextRequest, { params }: Props) {
  const { resultId } = await params;
  if (!resultId || resultId.length > 64) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400, headers: noStore });
  }
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401, headers: noStore });
  }
  const summary = await resultSummary(resultId, session.user.id);
  if (!summary) {
    return NextResponse.json({ error: "Not found." }, { status: 404, headers: noStore });
  }
  return NextResponse.json(summary, { headers: noStore });
}
