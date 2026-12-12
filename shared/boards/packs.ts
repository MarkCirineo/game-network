// ============================================================
// ArcadeKit — Board Packs (Rule Out)
// Every board a host can pick, and who can pick it:
//   free     — anyone, no account
//   account  — any signed-in host (free with an account)
//   paid     — hosts who bought the pack
// A seasonal pack is free with an account until its freeUntil time,
// then paid for everyone (no grants: the date is shown from the start).
// Only the host needs access: everyone who joins the room plays
// on the host's board, with or without an account.
// A pack's id is its board id.
// ============================================================

export type PackAccess = "free" | "account" | "paid";

export interface BoardPack {
  /** Board id (also the id stored with purchases, so never change it) */
  id: string;
  name: string;
  emoji: string;
  /** One line shown on the pack card */
  tagline: string;
  /** Who can host it right now (a seasonal pack's changes on its own) */
  readonly access: PackAccess;
  /** Price in US cents when bought on its own (paid packs only) */
  priceCents?: number;
  /** Seasonal packs: free with an account until this ISO time, then paid */
  freeUntil?: string;
}

// Prices aren't final: change them here before launch. Stripe adds
// tax at checkout where it applies.
const PACK_PRICE_CENTS = 299;

/** All paid packs together (only covers packs that exist when bought) */
export const PACK_BUNDLE_PRICE_CENTS = 499;

/** The bundle never costs less than this, however many packs are owned */
const MIN_BUNDLE_PRICE_CENTS = 99;

/**
 * A pack that's free with an account until `freeUntil`, then paid.
 * `access` is a getter, so it's worked out each time it's read and
 * the switch happens without a deploy or restart (servers and
 * browsers each use their own clock; the pack pass is what counts).
 */
function seasonalPack(pack: Omit<BoardPack, "access"> & { freeUntil: string }): BoardPack {
  const until = Date.parse(pack.freeUntil);
  return {
    ...pack,
    get access(): PackAccess {
      return Date.now() < until ? "account" : "paid";
    },
  };
}

/** "Jan 6": the last day a seasonal pack is free (US Eastern), or null */
export function freeUntilLabel(pack: BoardPack): string | null {
  if (!pack.freeUntil || pack.access !== "account") return null;
  return new Date(Date.parse(pack.freeUntil) - 1).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "America/New_York",
  });
}

export const BOARD_PACKS: readonly BoardPack[] = [
  {
    id: "classic",
    name: "Classic",
    emoji: "🙂",
    tagline: "24 everyday faces. Always free.",
    access: "free",
  },
  // Free with an account through Jan 6, 2027 (US Eastern), then paid
  seasonalPack({
    id: "christmas",
    name: "Christmas",
    emoji: "🎄",
    tagline: "Elves, snowmen, reindeer and gingerbread.",
    priceCents: PACK_PRICE_CENTS,
    freeUntil: "2027-01-07T05:00:00Z",
  }),
  // Was free with an account until Dec 2026; accounts from then keep it
  // (drizzle/0005_grant_monster_mash.sql)
  {
    id: "monster-mash",
    name: "Monster Mash",
    emoji: "🎃",
    tagline: "Friendly monsters with fangs, horns and extra eyes.",
    access: "paid",
    priceCents: PACK_PRICE_CENTS,
  },
  {
    id: "dogs",
    name: "Dogs",
    emoji: "🐶",
    tagline: "Floppy ears, spots and collars. Find the good dog.",
    access: "paid",
    priceCents: PACK_PRICE_CENTS,
  },
  {
    id: "fantasy",
    name: "Fantasy",
    emoji: "🧙",
    tagline: "Wizards, knights and elves from a far-off realm.",
    access: "paid",
    priceCents: PACK_PRICE_CENTS,
  },
];

/**
 * Packs an account can own: paid packs, and seasonal packs (a bundle
 * bought while one is free includes it, so it stays after its free
 * time ends).
 */
export function isOwnable(pack: BoardPack): boolean {
  return pack.access === "paid" || Boolean(pack.freeUntil);
}

/** What a bundle checkout gives this buyer: every ownable pack they don't have */
export function bundleContents(owned: ReadonlySet<string>): BoardPack[] {
  return BOARD_PACKS.filter((p) => isOwnable(p) && !owned.has(p.id));
}

export function getPack(id: unknown): BoardPack | undefined {
  return typeof id === "string" ? BOARD_PACKS.find((p) => p.id === id) : undefined;
}

/**
 * What "all packs" costs someone who already owns some of them: the
 * bundle price minus what the owned packs cost on their own, but never
 * more than buying the missing ones separately. Null when nothing is
 * missing, or only one pack is (then it's just that pack).
 */
export function bundlePriceCents(owned: ReadonlySet<string>): number | null {
  const paid = BOARD_PACKS.filter((p) => p.access === "paid");
  const missing = paid.filter((p) => !owned.has(p.id));
  if (missing.length < 2) return null;
  const total = (packs: BoardPack[]) => packs.reduce((sum, p) => sum + (p.priceCents ?? 0), 0);
  const ownedValue = total(paid.filter((p) => owned.has(p.id)));
  const separately = total(missing);
  return Math.min(separately, Math.max(PACK_BUNDLE_PRICE_CENTS - ownedValue, MIN_BUNDLE_PRICE_CENTS));
}

/** "$2.99" */
export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
