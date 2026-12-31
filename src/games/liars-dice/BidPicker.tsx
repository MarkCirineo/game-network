'use client';

// ============================================================
// Liar's Dice — Bid Picker
// Starts at the lowest legal bid and only ever offers legal ones.
// Give it a new key for each turn, so it starts over.
// ============================================================

import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { LiarsDiceState, LiarsDiceAction } from './types';
import { biddableFaces, countOfFace, diceInPlay, lowestBid, lowestQuantity } from './logic';
import { useTapGuard } from './useTapGuard';
import Die from './Die';

/** Ignore taps meant for whatever was on screen just before the picker */
const OPENING_GUARD_MS = 400;

const stepButton =
  'flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl bg-white/10 transition-colors hover:bg-white/15 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-white/10';

interface BidPickerProps {
  gameState: LiarsDiceState;
  sendAction: (action: LiarsDiceAction) => void;
}

export default function BidPicker({ gameState, sendAction }: BidPickerProps) {
  const [bid, setBid] = useState(() => lowestBid(gameState));
  const guardTap = useTapGuard(OPENING_GUARD_MS);
  const total = diceInPlay(gameState);

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      {bid ? (
        <>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Fewer dice"
              className={stepButton}
              disabled={bid.quantity <= lowestQuantity(gameState, bid.face)}
              onClick={() => setBid({ ...bid, quantity: bid.quantity - 1 })}
            >
              <Minus className="h-5 w-5" />
            </button>
            <span data-testid="bid-quantity" className="w-14 text-center text-3xl font-bold tabular-nums">
              {bid.quantity}
            </span>
            <button
              type="button"
              aria-label="More dice"
              className={stepButton}
              disabled={bid.quantity >= total}
              onClick={() => setBid({ ...bid, quantity: bid.quantity + 1 })}
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>

          <div className="flex justify-center gap-1.5" role="group" aria-label="Face to bid on">
            {biddableFaces(gameState.wildOnes).map((face) => {
              const lowest = lowestQuantity(gameState, face);
              const selected = face === bid.face;
              return (
                <button
                  key={face}
                  type="button"
                  aria-label={countOfFace(2, face).slice(2)}
                  aria-pressed={selected}
                  disabled={lowest > total}
                  // A lower face needs more dice than the current bid, so raise those too
                  onClick={() => setBid({ face, quantity: Math.max(bid.quantity, lowest) })}
                  className={cn(
                    'flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl transition-all disabled:cursor-default disabled:opacity-25',
                    selected ? 'bg-ember ring-2 ring-ember' : 'bg-white/5 hover:bg-white/15',
                  )}
                >
                  <Die value={face} className="h-8 w-8" />
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <p className="text-center text-sm text-text-secondary">The bid can&apos;t go any higher, so you have to call it.</p>
      )}

      <div className="flex w-full gap-2">
        {gameState.bids.length > 0 && (
          <button
            type="button"
            onClick={(e) => guardTap(e, () => sendAction({ type: 'call_liar' }))}
            className="h-12 flex-1 cursor-pointer rounded-xl bg-rose-600 font-bold text-white transition-colors hover:bg-rose-500"
          >
            Liar!
          </button>
        )}
        {bid && (
          <button
            type="button"
            onClick={(e) => guardTap(e, () => sendAction({ type: 'bid', ...bid }))}
            className="h-12 flex-1 cursor-pointer rounded-xl bg-ember font-bold text-white transition-colors hover:bg-ember/90"
          >
            Bid {countOfFace(bid.quantity, bid.face)}
          </button>
        )}
      </div>
    </div>
  );
}
