// ============================================================
// ArcadeKit — Your stats (/account/stats)
// A signed-in player's record in every multiplayer game: totals,
// streaks, records against the friends they play most, and recent
// games. Private: only the account itself sees it.
// ============================================================

import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ArrowLeft, CalendarDays, Flame } from "lucide-react";
import { auth } from "@/lib/auth";
import { accountStats } from "@/lib/stats";
import { DAILY_GAME_NAME } from "@/lib/daily/config";

export const metadata: Metadata = {
  title: "Your Stats",
  robots: { index: false, follow: false },
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/5 bg-surface p-5">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text-secondary">{title}</h2>
      {children}
    </section>
  );
}

function winRate(wins: number, played: number): string {
  return played === 0 ? "–" : `${Math.round((wins / played) * 100)}%`;
}

function record(wins: number, losses: number, draws: number): string {
  return draws > 0 ? `${wins}–${losses}–${draws}` : `${wins}–${losses}`;
}

const OUTCOME_LABEL = { win: "Won", loss: "Lost", draw: "Draw" } as const;
const OUTCOME_CLASS = { win: "text-cyan", loss: "text-text-secondary", draw: "text-amber" } as const;

function timeAgo(date: Date, now: number): string {
  const minutes = Math.round((now - date.getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export default async function StatsPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/sign-in?next=/account/stats");
  if (!session.user.username) redirect("/welcome?next=/account/stats");

  const stats = await accountStats(session.user.id);
  const { totals } = stats;
  // Request time, for "5 min ago" (a server component renders once per request)
  // eslint-disable-next-line react-hooks/purity
  const now = Date.now();

  return (
    <div className="px-4 py-8 md:py-14">
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <Link
          href="/account"
          className="inline-flex items-center gap-1.5 self-start text-sm text-text-secondary hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Account
        </Link>
        <h1 className="font-heading text-2xl font-bold">Your stats</h1>

        {totals.played === 0 ? (
          <Section title="No games yet">
            <p className="text-sm text-text-secondary">
              Play any multiplayer game while signed in and your wins, streaks and records against friends show up
              here. Games count once they finish.
            </p>
            <Link href="/games" className="mt-3 inline-block text-sm font-medium text-ember hover:text-ember/80">
              Pick a game →
            </Link>
          </Section>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Games", value: totals.played },
                { label: "Wins", value: totals.wins },
                { label: "Win rate", value: winRate(totals.wins, totals.played) },
                { label: "Best streak", value: Math.max(...stats.games.map((g) => g.bestStreak)) },
              ].map((tile) => (
                <div key={tile.label} className="rounded-2xl border border-white/5 bg-surface p-4">
                  <p className="text-xs uppercase tracking-wider text-text-secondary">{tile.label}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums">{tile.value}</p>
                </div>
              ))}
            </div>

            <Section title="By game">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-text-secondary">
                      <th className="pb-2 font-medium">Game</th>
                      <th className="pb-2 pl-3 text-right font-medium">Played</th>
                      <th className="pb-2 pl-3 text-right font-medium">W–L{stats.games.some((g) => g.draws) ? "–D" : ""}</th>
                      <th className="hidden pb-2 pl-3 text-right font-medium sm:table-cell">Win rate</th>
                      <th className="pb-2 pl-3 text-right font-medium">Streak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.games.map((g) => (
                      <tr key={g.gameId} className="border-t border-white/5">
                        <td className="py-2">
                          <Link href={`/games/${g.gameId}`} className="hover:text-ember">
                            <span aria-hidden="true">{g.emoji}</span> {g.name}
                          </Link>
                        </td>
                        <td className="py-2 pl-3 text-right tabular-nums">{g.played}</td>
                        <td className="py-2 pl-3 text-right tabular-nums">{record(g.wins, g.losses, g.draws)}</td>
                        <td className="hidden py-2 pl-3 text-right tabular-nums sm:table-cell">{winRate(g.wins, g.played)}</td>
                        <td className="whitespace-nowrap py-2 pl-3 text-right tabular-nums">
                          {g.currentStreak >= 2 ? (
                            <span className="inline-flex items-center gap-0.5 text-amber">
                              <Flame className="h-3.5 w-3.5" />
                              {g.currentStreak}
                            </span>
                          ) : (
                            g.currentStreak
                          )}
                          <span className="text-text-muted"> / best {g.bestStreak}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Section>

            {stats.opponents.length > 0 && (
              <Section title="Against friends">
                <ul className="flex flex-col gap-2 text-sm">
                  {stats.opponents.map((o) => (
                    <li key={o.name} className="flex items-center justify-between gap-3">
                      <span className="truncate font-medium">{o.name}</span>
                      <span className="shrink-0 tabular-nums text-text-secondary">
                        <span
                          className={
                            o.wins > o.losses ? "text-cyan" : o.wins < o.losses ? "text-text-secondary" : "text-amber"
                          }
                        >
                          {record(o.wins, o.losses, o.draws)}
                        </span>{" "}
                        · {o.played} {o.played === 1 ? "game" : "games"}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-text-secondary">
                  Only friends signed in to their own account are counted.
                </p>
              </Section>
            )}

            <Section title="Recent games">
              <ul className="flex flex-col gap-2 text-sm">
                {stats.recent.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate">
                      <span aria-hidden="true">{r.emoji}</span> {r.name}
                      {r.others.length > 0 && <span className="text-text-secondary"> vs {r.others.join(", ")}</span>}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className={`font-semibold ${OUTCOME_CLASS[r.outcome]}`}>{OUTCOME_LABEL[r.outcome]}</span>
                      <span className="text-xs text-text-muted">{timeAgo(r.endedAt, now)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Section>
          </>
        )}

        <Link
          href="/daily"
          className="inline-flex items-center gap-1.5 self-start text-sm text-text-secondary hover:text-foreground"
        >
          <CalendarDays className="h-4 w-4" />
          Play today&apos;s {DAILY_GAME_NAME} →
        </Link>
      </div>
    </div>
  );
}
