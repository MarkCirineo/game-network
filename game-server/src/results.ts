// ============================================================
// ArcadeKit — Game results for stats
// When a game with signed-in players ends, the room sends the
// result to the site (signed with the shared secret), which saves
// it for those players' stats. Guests' games aren't sent. Sending
// never delays the game: it's fire-and-forget with one retry, and a
// result that can't be delivered is only logged.
// ============================================================

import {
  RESULT_SIGNATURE_HEADER,
  signResultBody,
  type GameOutcome,
  type GameResultPlayer,
  type GameResultReport,
  type PassAccount,
} from '../../shared/accountPass.js';
import type { GameStatus } from '../../shared/messages.js';

/** A game someone left counts only once it has run this long (a quick "wrong room" exit counts for nothing) */
export const MIN_ABANDONED_GAME_MS = 30_000;

/** Who was in a game when it started (some may leave before it ends) */
export interface GameParticipant {
  playerId: string;
  name: string;
  account: PassAccount | null;
}

const RETRY_DELAY_MS = 2_000;

function siteUrl(): string | null {
  const url = process.env.SITE_INTERNAL_URL;
  if (url) return url.replace(/\/$/, '');
  // Local dev: the site runs next to the game server
  return process.env.NODE_ENV === 'production' ? null : 'http://127.0.0.1:3000';
}

/**
 * Each participant's outcome and place. A draw is a draw for everyone;
 * otherwise the winner wins and everyone else (including anyone who
 * left) loses. Places come from scores when the game keeps them.
 */
export function resultPlayers(participants: GameParticipant[], status: GameStatus): GameResultPlayer[] {
  const scores = status.scores ?? null;
  return participants.map((p) => {
    const outcome: GameOutcome =
      status.winnerId == null ? 'draw' : p.playerId === status.winnerId ? 'win' : 'loss';
    const score = scores && typeof scores[p.playerId] === 'number' ? scores[p.playerId] : null;
    let place: number;
    if (scores && score !== null) {
      place = 1 + Object.values(scores).filter((other) => other > score).length;
    } else if (scores) {
      place = participants.length; // left before the end
    } else {
      place = outcome === 'loss' ? 2 : 1;
    }
    return { userId: p.account?.userId ?? null, name: p.name, outcome, place, score };
  });
}

/**
 * Should this game count for stats at all? A game someone left counts
 * only if it had run long enough when they left (`leftAt`: they
 * disconnected then; the game ended after the reconnect window).
 */
export function countsForStats(report: Omit<GameResultReport, 'id'>, leftAt?: number): boolean {
  if (!report.players.some((p) => p.userId !== null)) return false;
  if (report.endedBy === 'opponent-left') {
    const left = Math.min(leftAt ?? report.endedAt, report.endedAt);
    if (left - report.startedAt < MIN_ABANDONED_GAME_MS) return false;
  }
  return true;
}

/** Send a finished game to the site; never throws */
export function reportGameResult(report: GameResultReport): void {
  const base = siteUrl();
  if (!base) {
    console.warn('[results] SITE_INTERNAL_URL is not set; result not saved');
    return;
  }
  const body = JSON.stringify(report);
  const signature = signResultBody(body);
  if (!signature) {
    console.warn('[results] PACK_PASS_SECRET is not set; result not saved');
    return;
  }

  const send = async (attempt: number): Promise<void> => {
    try {
      const res = await fetch(`${base}/api/internal/game-results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', [RESULT_SIGNATURE_HEADER]: signature },
        body,
        signal: AbortSignal.timeout(5_000),
      });
      if (res.ok) return;
      // A refused result won't be accepted on a retry either
      if (res.status >= 400 && res.status < 500) {
        console.warn(`[results] Site refused result ${report.id}: ${res.status}`);
        return;
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      if (attempt === 0) {
        setTimeout(() => void send(1), RETRY_DELAY_MS);
      } else {
        console.error(`[results] Couldn't save result ${report.id}:`, err);
      }
    }
  };
  void send(0);
}
