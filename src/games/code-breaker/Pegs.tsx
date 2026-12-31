// ============================================================
// Code Breaker — Pegs: one color with its symbol, or a whole code
// ============================================================

import { cn } from '@/lib/utils';
import type { Code } from './types';
import { COLORS, describeCode } from './logic';

/** One peg; an empty dashed ring when there's no color. Size it with className. */
export function Peg({ color, className }: { color: number | null; className?: string }) {
  if (color === null) {
    return (
      <span aria-hidden className={cn('block rounded-full border-2 border-dashed border-white/25', className)} />
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden data-color={color} className={cn('block shrink-0', className)}>
      <circle cx={12} cy={12} r={12} fill={COLORS[color].hex} />
      <path d={COLORS[color].path} fill="#0B0D17" fillOpacity={0.8} />
    </svg>
  );
}

export function CodePegs({ code, className }: { code: Code; className?: string }) {
  return (
    <span role="img" aria-label={describeCode(code)} className="flex items-center gap-1">
      {code.map((color, i) => (
        <Peg key={i} color={color} className={className} />
      ))}
    </span>
  );
}
