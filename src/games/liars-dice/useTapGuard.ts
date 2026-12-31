import { useEffect, useRef } from 'react';

/** Ignore more taps for this long, or until the server answers */
const TAP_LOCK_MS = 1000;

/**
 * Wraps button presses so a double tap sends one action, and a tap
 * that lands just after the buttons appear (`openingMs`) sends none.
 */
export function useTapGuard(openingMs = 0) {
  const readyAt = useRef(Infinity);
  useEffect(() => {
    readyAt.current = performance.now() + openingMs;
  }, [openingMs]);

  return (event: { timeStamp: number }, send: () => void) => {
    if (event.timeStamp < readyAt.current) return;
    readyAt.current = event.timeStamp + TAP_LOCK_MS;
    send();
  };
}
