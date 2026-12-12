// ============================================================
// ArcadeKit — Ad placements
// Each placement maps to an AdSense ad unit ID. The IDs come from
// AdSense (Ads → By ad unit) after the site is approved; until a
// placement has one, its AdSlot renders nothing in production.
// NEXT_PUBLIC_ vars are inlined at build time, so each is named
// literally here.
// ============================================================

export const ADSENSE_ID = process.env.NEXT_PUBLIC_ADSENSE_ID ?? "";

export const AD_SLOTS = {
  /** Under the game-over card, below Play Again / Back to Games */
  afterGame: process.env.NEXT_PUBLIC_ADSENSE_SLOT_AFTER_GAME ?? "",
  /** Bottom of the lobby, while players wait for a friend */
  lobby: process.env.NEXT_PUBLIC_ADSENSE_SLOT_LOBBY ?? "",
  /** Game, guide and tool pages */
  content: process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT ?? "",
} as const;

export type AdPlacement = keyof typeof AD_SLOTS;
