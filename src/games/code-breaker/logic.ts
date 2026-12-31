// ============================================================
// Code Breaker — Colors and Pure Helpers (no React / DOM deps)
// ============================================================

import type { Code, CodeBreakerState } from './types';

export interface CodeColor {
  name: string;
  hex: string;
  /** Symbol on the peg, so color isn't the only cue */
  symbol: string;
  /** The symbol's shape, as an SVG path in a 24 × 24 box */
  path: string;
}

/** Code numbers index into this list; four-color games use the first six */
export const COLORS: CodeColor[] = [
  { name: 'Red', hex: '#F87171', symbol: 'circle', path: 'M12 6a6 6 0 1 0 0 12a6 6 0 1 0 0-12Z' },
  { name: 'Yellow', hex: '#FDE047', symbol: 'triangle', path: 'M12 5L19 17.5H5Z' },
  { name: 'Green', hex: '#4ADE80', symbol: 'square', path: 'M6.5 6.5h11v11h-11Z' },
  { name: 'Blue', hex: '#60A5FA', symbol: 'diamond', path: 'M12 4L18.5 12L12 20L5.5 12Z' },
  { name: 'Purple', hex: '#C084FC', symbol: 'plus', path: 'M10 5h4v5h5v4h-5v5h-4v-5H5v-4h5Z' },
  {
    name: 'White',
    hex: '#F1F5F9',
    symbol: 'star',
    path: 'M12 4l2.3 5.1l5.6.6l-4.2 3.7l1.2 5.5L12 16.1l-4.9 2.8l1.2-5.5L4.1 9.7l5.6-.6Z',
  },
  { name: 'Orange', hex: '#FB923C', symbol: 'bars', path: 'M6 6h12v3.5H6ZM6 14.5h12V18H6Z' },
  {
    name: 'Pink',
    hex: '#F9A8D4',
    symbol: 'heart',
    path: 'M12 18.5C3.5 13 5 6.5 8.8 6.5c1.6 0 2.6 1 3.2 2c.6-1 1.6-2 3.2-2c3.8 0 5.3 6.5-3.2 12Z',
  },
];

export function randomCode(length: number, colorCount: number): Code {
  return Array.from({ length }, () => Math.floor(Math.random() * colorCount));
}

/** A code in words, for screen readers */
export function describeCode(code: Code): string {
  return code.map((color) => COLORS[color].name).join(', ');
}

/** Players in display order: the viewer first, or seat order for spectators */
export function displayOrder({ players }: CodeBreakerState, viewerId: string): string[] {
  return [...players].sort((a, b) => Number(b === viewerId) - Number(a === viewerId));
}
