// ============================================================
// ArcadeKit — Game Results (game server → site)
// POST /api/internal/game-results — a finished game with signed-in
// players, signed by the game server (shared/accountPass.ts). Saved
// for those players' stats (src/lib/stats.ts). Anything unsigned,
// stale or malformed is refused with a 4xx, which the game server
// doesn't retry.
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { parseReport, recordGameResult } from "@/lib/stats";
import {
  RESULT_MAX_AGE_MS,
  RESULT_SIGNATURE_HEADER,
  verifyResultBody,
} from "../../../../../shared/accountPass";

const MAX_BODY_BYTES = 16_000;

export async function POST(request: NextRequest) {
  const body = await request.text();
  if (body.length > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Too large." }, { status: 413 });
  }
  if (!verifyResultBody(body, request.headers.get(RESULT_SIGNATURE_HEADER))) {
    return NextResponse.json({ error: "Bad signature." }, { status: 401 });
  }

  let report;
  try {
    report = parseReport(JSON.parse(body));
  } catch {
    report = null;
  }
  if (!report) {
    return NextResponse.json({ error: "Invalid result." }, { status: 400 });
  }
  if (Math.abs(Date.now() - report.endedAt) > RESULT_MAX_AGE_MS) {
    return NextResponse.json({ error: "Stale result." }, { status: 400 });
  }

  try {
    const saved = await recordGameResult(report);
    return NextResponse.json({ ok: true, saved });
  } catch (err) {
    console.error("[game-results] Couldn't save result", report.id, err);
    return NextResponse.json({ error: "Couldn't save." }, { status: 500 });
  }
}
