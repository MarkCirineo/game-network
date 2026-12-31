// ============================================================
// Liar's Dice — One Die (face up, or hidden when it has no value)
// ============================================================

import { cn } from '@/lib/utils';

/** Which spots of the 3×3 grid (row by row) each face fills */
const PIPS: Record<number, number[]> = {
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

interface DieProps {
  /** Omit for a hidden die */
  value?: number;
  /** After a call: whether this die counts toward the bid */
  match?: boolean;
  className?: string;
}

export default function Die({ value, match, className }: DieProps) {
  const label = value === undefined ? 'Hidden die' : `${value}${match ? ', counts' : ''}`;
  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      data-die={value ?? 'hidden'}
      data-match={match}
      className={cn('shrink-0', match === false && 'opacity-35', className)}
    >
      <rect
        x={5}
        y={5}
        width={90}
        height={90}
        rx={20}
        strokeWidth={match ? 10 : 4}
        className={
          value === undefined
            ? 'fill-white/10 stroke-white/20'
            : match
              ? 'fill-white stroke-cyan'
              : 'fill-white stroke-white'
        }
      />
      {value === undefined ? (
        <text x={50} y={52} fontSize={52} fontWeight={700} textAnchor="middle" dominantBaseline="central" className="fill-white/40">
          ?
        </text>
      ) : (
        PIPS[value].map((spot) => (
          <circle key={spot} cx={27 + (spot % 3) * 23} cy={27 + Math.floor(spot / 3) * 23} r={9.5} className="fill-midnight" />
        ))
      )}
    </svg>
  );
}
