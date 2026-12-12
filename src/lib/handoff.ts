// ============================================================
// ArcadeKit — Arrivals from a partner site
// A partner site (playguesswho.net) can send both players of a
// finished game into a fresh room together:
//   /room/ABCD?utm_source=…#handoff=1&name=Alice
// The name rides in the #fragment so it never reaches a server log
// or analytics. The room page reads it once, joins with that name,
// then strips the fragment from the address bar.
// ============================================================

export interface Handoff {
  /** Name the player already uses on the partner site */
  name: string | null;
}

const MAX_NAME = 20;

export function readHandoff(): Handoff | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.hash.slice(1));
  if (params.get("handoff") !== "1") return null;
  const name = (params.get("name") ?? "").trim().slice(0, MAX_NAME);
  return { name: name || null };
}

/** Remove the handoff fragment so a copied link doesn't carry the name */
export function clearHandoffFromUrl(): void {
  if (typeof window === "undefined" || !window.location.hash) return;
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", pathname + search);
}
