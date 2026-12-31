// ============================================================
// Crazy Eights — Card Faces (plain HTML and SVG)
// ============================================================

import { cn } from '@/lib/utils';
import type { Card, Suit } from './types';
import { isRedSuit, rankOf, suitOf } from './logic';

/** Drawn as paths, since some phones turn suit characters into emoji */
const SUIT_PATHS: Record<Suit, string> = {
  S: 'M12 2C9 7 3 10 3 15a4.5 4.5 0 0 0 7.8 3C10.6 20 9.8 21.2 8.5 22h7c-1.3-.8-2.1-2-2.3-4A4.5 4.5 0 0 0 21 15c0-5-6-8-9-13Z',
  H: 'M12 21.5C6 17 2 13.2 2 8.5A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 10 2.5c0 4.7-4 8.5-10 13Z',
  C: 'M12 2a4.6 4.6 0 0 0-4 6.9 4.7 4.7 0 1 0 2.9 8C10.7 19.5 9.9 21 8.5 22h7c-1.4-1-2.2-2.5-2.4-5.1a4.7 4.7 0 1 0 2.9-8A4.6 4.6 0 0 0 12 2Z',
  D: 'M12 1.5 20 12l-8 10.5L4 12Z',
};

export function SuitIcon({ suit, className }: { suit: Suit; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d={SUIT_PATHS[suit]} />
    </svg>
  );
}

/** Text color for a suit on a white card */
export const suitColor = (suit: Suit) => (isRedSuit(suit) ? 'text-red-600' : 'text-slate-900');

/** Rank above suit, big enough to read on the smallest cards. The caller sets the size. */
export function CardFace({ card, className }: { card: Card; className?: string }) {
  const suit = suitOf(card);
  return (
    <span
      data-card={card}
      className={cn(
        'flex flex-col items-center justify-center gap-[6%] rounded-lg border border-slate-300 bg-white shadow-md',
        suitColor(suit),
        className,
      )}
    >
      <span className="font-bold leading-none tracking-tighter">{rankOf(card)}</span>
      <SuitIcon suit={suit} className="h-[1em] w-[1em]" />
    </span>
  );
}

export function CardBack({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'block rounded-lg border-4 border-white bg-rose-700 shadow-md',
        'bg-[repeating-linear-gradient(45deg,transparent_0_5px,rgba(255,255,255,0.18)_5px_7px)]',
        className,
      )}
    />
  );
}
