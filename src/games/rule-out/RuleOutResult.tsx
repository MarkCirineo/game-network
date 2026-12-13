'use client';

// ============================================================
// Rule Out — Game Over Reveal
// Shown on the game-over screen: both secret cards side by side,
// then, after a game on a paid pack, a nudge to keep playing it:
// the host of a free trial game is asked to unlock the pack, and
// guests are invited to host it themselves (their first game is free).
// ============================================================

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import type { GameResultProps } from '@/games/types';
import { useGameStore } from '@/lib/stores/gameStore';
import type { RuleOutState } from './types';
import { cardById } from './logic';
import { PACKS_PATH } from './packs';
import { formatPrice, getPack } from '../../../shared/boards/packs';

/** Counts a finished free game once, as the first step of the trial funnel */
function TrialEndTracker({ pack }: { pack: string }) {
  const sent = useRef(false);
  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    trackEvent('pack-trial-end', { pack });
  }, [pack]);
  return null;
}

function PackNudge({ s, isHost, isSpectator }: { s: RuleOutState; isHost: boolean; isSpectator: boolean }) {
  const pack = getPack(s.board.id);
  if (!pack || pack.access !== 'paid' || isSpectator) return null;
  const href = `${PACKS_PATH}#${pack.id}`;

  if (isHost && s.trial) {
    return (
      <div className="w-full rounded-xl border border-ember/30 bg-ember/10 p-3 text-center">
        <TrialEndTracker pack={pack.id} />
        <p className="text-sm text-foreground">
          That was your free game on {pack.emoji} <span className="font-semibold">{pack.name}</span>.
        </p>
        <Link
          href={`${PACKS_PATH}?buy=${pack.id}&from=trial-end#${pack.id}`}
          target="_blank"
          prefetch={false}
          data-umami-event="trial-unlock"
          data-umami-event-pack={pack.id}
          className="mt-2 inline-flex items-center justify-center rounded-lg bg-ember px-4 py-2 text-sm font-semibold text-white hover:bg-ember/90"
        >
          Unlock {pack.name}
          {pack.priceCents ? ` for ${formatPrice(pack.priceCents)}` : ''}
        </Link>
        <p className="mt-2 text-xs text-text-muted">
          Play Again takes you both back to the lobby to pick a board.
        </p>
      </div>
    );
  }

  if (!isHost) {
    return (
      <Link
        href={href}
        target="_blank"
        data-umami-event="guest-host-pack"
        data-umami-event-pack={pack.id}
        className="block w-full rounded-xl border border-white/10 bg-elevated/50 p-3 text-center text-sm text-text-secondary transition-colors hover:border-white/20"
      >
        Liked {pack.emoji} {pack.name}?{' '}
        <span className="font-semibold text-ember">Host it yourself: your first game is free →</span>
      </Link>
    );
  }

  return null;
}

export default function RuleOutResult({
  gameState,
  myPlayerId,
  isSpectator,
}: GameResultProps<RuleOutState>) {
  const hostId = useGameStore((st) => st.hostId);
  const s = gameState;
  if (!s?.result) return null;

  // Viewer's own card first; spectators see player order
  const order = s.players.includes(myPlayerId)
    ? [myPlayerId, s.players.find((p) => p !== myPlayerId)!]
    : [...s.players];

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="grid w-full grid-cols-2 gap-3">
        {order.map((pid) => {
          const card = cardById(s, s.secrets[pid]);
          const label = pid === myPlayerId ? 'Your card' : `${s.playerNames[pid] ?? 'Their'}'s card`;
          return (
            <div
              key={pid}
              className="flex flex-col items-center rounded-xl border border-white/5 bg-elevated/50 p-3"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-text-secondary">
                {label}
              </p>
              {card && (
                <>
                  <div className="relative mt-2 aspect-square w-full max-w-28 overflow-hidden rounded-lg">
                    <Image src={card.image} alt="" fill sizes="112px" className="object-cover" />
                  </div>
                  <p className="mt-2 text-sm font-bold">{card.name}</p>
                </>
              )}
            </div>
          );
        })}
      </div>
      <PackNudge s={s} isHost={myPlayerId === hostId} isSpectator={isSpectator} />
    </div>
  );
}
