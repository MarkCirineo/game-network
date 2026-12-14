// ============================================================
// ArcadeKit — Game-over record line
// Signed-in players see their record after each game: against the
// other signed-in players, and their win streak or totals in this
// game. Guests get one line inviting them to sign in to keep theirs.
// The result reaches the site from the game server, so it may arrive
// a moment after the game-over screen: the lookup retries briefly.
// ============================================================

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, Flame } from "lucide-react";
import type { ResultSummary } from "@/lib/stats";

interface GameRecordProps {
  resultId: string | undefined;
  signedIn: boolean;
  gameName: string;
}

/** Retry delays while the game server's result is on its way */
const RETRY_DELAYS_MS = [400, 1000, 2000, 4000];

function useResultSummary(resultId: string | undefined, enabled: boolean): ResultSummary | null {
  const [loaded, setLoaded] = useState<{ id: string; summary: ResultSummary } | null>(null);

  useEffect(() => {
    if (!enabled || !resultId) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const attempt = async (n: number) => {
      try {
        const res = await fetch(`/api/stats/result/${encodeURIComponent(resultId)}`, { cache: "no-store" });
        if (cancelled) return;
        if (res.ok) {
          setLoaded({ id: resultId, summary: (await res.json()) as ResultSummary });
          return;
        }
        if (res.status !== 404) return;
      } catch {
        if (cancelled) return;
      }
      if (n < RETRY_DELAYS_MS.length) timer = setTimeout(() => void attempt(n + 1), RETRY_DELAYS_MS[n]);
    };
    void attempt(0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [resultId, enabled]);

  return loaded && loaded.id === resultId ? loaded.summary : null;
}

function headToHeadText(name: string, wins: number, losses: number, draws: number): string {
  const drawText = draws > 0 ? ` (${draws} ${draws === 1 ? "draw" : "draws"})` : "";
  if (wins === losses) return `You're tied ${wins}–${losses} with ${name}${drawText}`;
  return `You're ${wins}–${losses} against ${name}${drawText}`;
}

export function GameRecord({ resultId, signedIn, gameName }: GameRecordProps) {
  const summary = useResultSummary(resultId, signedIn);

  if (!signedIn) {
    const next = typeof window === "undefined" ? "/" : window.location.pathname;
    return (
      <Link
        href={`/sign-in?next=${encodeURIComponent(next)}`}
        data-umami-event="game-record-sign-in"
        className="inline-flex items-center gap-1.5 text-sm text-text-secondary transition-colors hover:text-foreground"
      >
        <BarChart3 className="h-4 w-4" />
        Sign in to keep your record and win streaks →
      </Link>
    );
  }

  if (!summary) return null;

  const { record, opponents } = summary;
  const streak = record.currentStreak;
  const newBest = streak >= 2 && streak === record.bestStreak;

  return (
    <div className="flex w-full flex-col items-center gap-1.5 rounded-lg border border-white/5 bg-elevated/50 px-4 py-3 text-center text-sm">
      {opponents.slice(0, 3).map((o) => (
        <p key={o.name} className="font-semibold text-foreground">
          {headToHeadText(o.name, o.wins, o.losses, o.draws)}
        </p>
      ))}
      {streak >= 2 ? (
        <p className="inline-flex items-center gap-1 text-amber">
          <Flame className="h-4 w-4" />
          {streak} wins in a row{newBest ? ", your best yet" : ""}
        </p>
      ) : (
        <p className="text-text-secondary">
          Your {gameName} record: {record.wins} {record.wins === 1 ? "win" : "wins"}, {record.losses}{" "}
          {record.losses === 1 ? "loss" : "losses"}
          {record.draws > 0 ? `, ${record.draws} ${record.draws === 1 ? "draw" : "draws"}` : ""}
        </p>
      )}
      <Link
        href="/account/stats"
        data-umami-event="game-record-stats"
        className="text-xs text-text-muted transition-colors hover:text-foreground"
      >
        All your stats →
      </Link>
    </div>
  );
}
