// ============================================================
// ArcadeKit — Game stats (server only)
// Saves the finished games the game server sends (signed; see
// shared/accountPass.ts and /api/internal/game-results) and reads
// records back for the game-over screen and the Account → Stats page.
// Only signed-in players get stats; guests appear by name only.
// ============================================================

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { gameResult, gameResultPlayer, user, userGameStats, type GameResultEntry } from "@/lib/db/schema";
import { getCatalogGame } from "@/lib/gameCatalog";
import type { GameOutcome, GameResultReport } from "../../shared/accountPass";

const OUTCOMES: GameOutcome[] = ["win", "loss", "draw"];
const MAX_PLAYERS = 8;

/** Check a report's shape (it's signed, but never trust a body's shape) */
export function parseReport(value: unknown): GameResultReport | null {
  if (!value || typeof value !== "object") return null;
  const r = value as Record<string, unknown>;
  if (typeof r.id !== "string" || r.id.length < 8 || r.id.length > 64) return null;
  if (typeof r.gameId !== "string" || !getCatalogGame(r.gameId)) return null;
  if (typeof r.roomCode !== "string" || r.roomCode.length > 8) return null;
  if (typeof r.startedAt !== "number" || typeof r.endedAt !== "number" || r.endedAt < r.startedAt) return null;
  if (r.endedBy !== "win" && r.endedBy !== "draw" && r.endedBy !== "opponent-left") return null;
  if (!Array.isArray(r.players) || r.players.length === 0 || r.players.length > MAX_PLAYERS) return null;
  for (const p of r.players as Record<string, unknown>[]) {
    if (!p || typeof p !== "object") return null;
    if (p.userId !== null && typeof p.userId !== "string") return null;
    if (typeof p.name !== "string" || p.name.length > 40) return null;
    if (!OUTCOMES.includes(p.outcome as GameOutcome)) return null;
    if (typeof p.place !== "number" || (p.score !== null && typeof p.score !== "number")) return null;
  }
  return value as GameResultReport;
}

/** Save a finished game and update each signed-in player's totals. Saving the same result twice does nothing. */
export async function recordGameResult(report: GameResultReport): Promise<"saved" | "duplicate"> {
  const startedAt = new Date(report.startedAt);
  const endedAt = new Date(report.endedAt);
  const players: GameResultEntry[] = report.players.map((p) => ({
    name: p.name,
    outcome: p.outcome,
    place: p.place,
    score: p.score,
    account: p.userId !== null,
  }));

  // One row per account (the game server already keeps an account to one seat)
  const seen = new Set<string>();
  const accounts = report.players.filter((p): p is typeof p & { userId: string } => {
    if (!p.userId || seen.has(p.userId)) return false;
    seen.add(p.userId);
    return true;
  });

  // Accounts deleted since the game started are skipped
  const existing = accounts.length
    ? new Set(
        (await db.select({ id: user.id }).from(user).where(inArray(user.id, accounts.map((a) => a.userId)))).map(
          (u) => u.id,
        ),
      )
    : new Set<string>();

  return db.transaction(async (tx) => {
    const inserted = await tx
      .insert(gameResult)
      .values({
        id: report.id,
        gameId: report.gameId,
        roomCode: report.roomCode,
        playerCount: report.players.length,
        endedBy: report.endedBy,
        players,
        startedAt,
        endedAt,
      })
      .onConflictDoNothing()
      .returning({ id: gameResult.id });
    if (inserted.length === 0) return "duplicate";

    for (const p of accounts) {
      if (!existing.has(p.userId)) continue;
      await tx.insert(gameResultPlayer).values({
        resultId: report.id,
        userId: p.userId,
        gameId: report.gameId,
        name: p.name,
        outcome: p.outcome,
        place: p.place,
        endedAt,
      });

      const win = p.outcome === "win" ? 1 : 0;
      await tx
        .insert(userGameStats)
        .values({
          userId: p.userId,
          gameId: report.gameId,
          played: 1,
          wins: win,
          losses: p.outcome === "loss" ? 1 : 0,
          draws: p.outcome === "draw" ? 1 : 0,
          currentStreak: win,
          bestStreak: win,
          lastPlayedAt: endedAt,
        })
        .onConflictDoUpdate({
          target: [userGameStats.userId, userGameStats.gameId],
          set: {
            played: sql`${userGameStats.played} + 1`,
            wins: sql`${userGameStats.wins} + excluded.wins`,
            losses: sql`${userGameStats.losses} + excluded.losses`,
            draws: sql`${userGameStats.draws} + excluded.draws`,
            currentStreak: sql`case when excluded.wins = 1 then ${userGameStats.currentStreak} + 1 else 0 end`,
            bestStreak: sql`greatest(${userGameStats.bestStreak}, case when excluded.wins = 1 then ${userGameStats.currentStreak} + 1 else 0 end)`,
            lastPlayedAt: sql`greatest(${userGameStats.lastPlayedAt}, excluded.last_played_at)`,
          },
        });
    }
    return "saved";
  });
}

// ------------------------------------------------------------
// Reading
// ------------------------------------------------------------

export interface HeadToHead {
  name: string;
  wins: number;
  losses: number;
  draws: number;
}

/** This account's record against each of the given accounts, in one game (or all games): finishing above them is a win, below a loss, level a draw */
async function headToHead(userId: string, opponentIds: string[] | null, gameId: string | null, limit = 50): Promise<
  (HeadToHead & { userId: string; played: number })[]
> {
  if (opponentIds && opponentIds.length === 0) return [];
  const rows = await db.execute<{
    user_id: string;
    name: string | null;
    wins: number;
    losses: number;
    draws: number;
    played: number;
  }>(sql`
    select o.user_id,
           coalesce(u.display_username, u.username) as name,
           count(*) filter (where me.place < o.place)::int as wins,
           count(*) filter (where me.place > o.place)::int as losses,
           count(*) filter (where me.place = o.place)::int as draws,
           count(*)::int as played
      from ${gameResultPlayer} me
      join ${gameResultPlayer} o on o.result_id = me.result_id and o.user_id <> me.user_id
      join ${user} u on u.id = o.user_id
     where me.user_id = ${userId}
       ${gameId ? sql`and me.game_id = ${gameId}` : sql``}
       ${opponentIds ? sql`and o.user_id in (${sql.join(opponentIds.map((id) => sql`${id}`), sql`, `)})` : sql``}
     group by o.user_id, u.display_username, u.username
     order by played desc
     limit ${limit}
  `);
  return rows.rows.map((r) => ({
    userId: r.user_id,
    name: r.name ?? "Player",
    wins: r.wins,
    losses: r.losses,
    draws: r.draws,
    played: r.played,
  }));
}

export interface ResultSummary {
  gameId: string;
  outcome: GameOutcome;
  /** This account's totals in this game, including this result */
  record: { played: number; wins: number; losses: number; draws: number; currentStreak: number; bestStreak: number };
  /** Against the other signed-in players in this game */
  opponents: HeadToHead[];
}

/** What the game-over screen shows a signed-in player: null until the result is saved, or if they weren't in it */
export async function resultSummary(resultId: string, userId: string): Promise<ResultSummary | null> {
  const [mine] = await db
    .select()
    .from(gameResultPlayer)
    .where(and(eq(gameResultPlayer.resultId, resultId), eq(gameResultPlayer.userId, userId)))
    .limit(1);
  if (!mine) return null;

  const [stats] = await db
    .select()
    .from(userGameStats)
    .where(and(eq(userGameStats.userId, userId), eq(userGameStats.gameId, mine.gameId)))
    .limit(1);
  const others = await db
    .select({ userId: gameResultPlayer.userId })
    .from(gameResultPlayer)
    .where(eq(gameResultPlayer.resultId, resultId));
  const opponentIds = others.map((o) => o.userId).filter((id) => id !== userId);

  return {
    gameId: mine.gameId,
    outcome: mine.outcome,
    record: {
      played: stats?.played ?? 1,
      wins: stats?.wins ?? 0,
      losses: stats?.losses ?? 0,
      draws: stats?.draws ?? 0,
      currentStreak: stats?.currentStreak ?? 0,
      bestStreak: stats?.bestStreak ?? 0,
    },
    opponents: (await headToHead(userId, opponentIds, mine.gameId)).map(({ name, wins, losses, draws }) => ({
      name,
      wins,
      losses,
      draws,
    })),
  };
}

export interface GameStatsRow {
  gameId: string;
  name: string;
  emoji: string;
  played: number;
  wins: number;
  losses: number;
  draws: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedAt: Date;
}

export interface RecentGame {
  id: string;
  gameId: string;
  name: string;
  emoji: string;
  outcome: GameOutcome;
  /** The other players' names (guests included) */
  others: string[];
  endedAt: Date;
}

export interface AccountStats {
  games: GameStatsRow[];
  totals: { played: number; wins: number; losses: number; draws: number };
  opponents: (HeadToHead & { played: number })[];
  recent: RecentGame[];
}

/** Everything the Account → Stats page shows */
export async function accountStats(userId: string): Promise<AccountStats> {
  const rows = await db
    .select()
    .from(userGameStats)
    .where(eq(userGameStats.userId, userId))
    .orderBy(desc(userGameStats.played));

  const games: GameStatsRow[] = rows.map((r) => {
    const game = getCatalogGame(r.gameId);
    return {
      gameId: r.gameId,
      name: game?.name ?? r.gameId,
      emoji: game?.emoji ?? "🎮",
      played: r.played,
      wins: r.wins,
      losses: r.losses,
      draws: r.draws,
      currentStreak: r.currentStreak,
      bestStreak: r.bestStreak,
      lastPlayedAt: r.lastPlayedAt,
    };
  });

  const totals = games.reduce(
    (sum, g) => ({
      played: sum.played + g.played,
      wins: sum.wins + g.wins,
      losses: sum.losses + g.losses,
      draws: sum.draws + g.draws,
    }),
    { played: 0, wins: 0, losses: 0, draws: 0 },
  );

  const recentRows = await db
    .select({
      id: gameResult.id,
      gameId: gameResult.gameId,
      players: gameResult.players,
      outcome: gameResultPlayer.outcome,
      endedAt: gameResult.endedAt,
      myName: gameResultPlayer.name,
    })
    .from(gameResultPlayer)
    .innerJoin(gameResult, eq(gameResult.id, gameResultPlayer.resultId))
    .where(eq(gameResultPlayer.userId, userId))
    .orderBy(desc(gameResultPlayer.endedAt))
    .limit(10);

  const recent: RecentGame[] = recentRows.map((r) => {
    const game = getCatalogGame(r.gameId);
    // Everyone but this player's own seat (names are unique in a room)
    const others = r.players.filter((p) => p.name !== r.myName).map((p) => p.name);
    return {
      id: r.id,
      gameId: r.gameId,
      name: game?.name ?? r.gameId,
      emoji: game?.emoji ?? "🎮",
      outcome: r.outcome,
      others,
      endedAt: r.endedAt,
    };
  });

  const opponents = (await headToHead(userId, null, null, 8)).map(({ name, wins, losses, draws, played }) => ({
    name,
    wins,
    losses,
    draws,
    played,
  }));

  return { games, totals, opponents, recent };
}
