// ============================================================
// ArcadeKit — Board Packs (Rule Out)
// Every board a host can pick, and who can pick it:
//   free     — anyone, no account
//   account  — any signed-in host (free with an account)
//   paid     — hosts who bought the pack
// A seasonal pack is free with an account until its freeUntil time,
// then paid for everyone (no grants: the date is shown from the start).
// A pack with availableFrom stays hidden until then: it isn't listed,
// can't be hosted and can't be bought, so it can ship ahead of time.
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
  /** Hidden everywhere until this ISO time (lets a pack ship early) */
  availableFrom?: string;
}

// Prices aren't final: change them here before launch. Stripe adds
// tax at checkout where it applies.
const PACK_PRICE_CENTS = 299;

/**
 * Bundles are priced by how many packs they add: the first costs the
 * single-pack price, each extra one $1.50 more, and every pack together
 * never costs more than $9.99 however many packs there are.
 *   2 → $4.49, 3 → $5.99, 4 → $7.49, 5 → $8.99, 6+ → $9.99
 * (A future pick-your-own bundle can reuse bundlePriceForCount.)
 */
const BUNDLE_EXTRA_PACK_CENTS = 150;
const BUNDLE_MAX_CENTS = 999;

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

const ALL_PACKS: readonly BoardPack[] = [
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
  // Appears when Christmas turns paid (Jan 7, 2027, US Eastern); free
  // with an account through Feb 28, then paid
  seasonalPack({
    id: "winter-friends",
    name: "Winter Friends",
    emoji: "❄️",
    tagline: "Penguins, polar bears, moose and friends bundled up for the snow.",
    priceCents: PACK_PRICE_CENTS,
    availableFrom: "2027-01-07T05:00:00Z",
    freeUntil: "2027-03-01T05:00:00Z",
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
    id: "cats",
    name: "Cats",
    emoji: "🐱",
    tagline: "Tabbies, tuxedos and calicos. Spot the right cat.",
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

/** Whether a pack is out yet (see availableFrom) */
function isReleased(pack: BoardPack): boolean {
  return !pack.availableFrom || Date.now() >= Date.parse(pack.availableFrom);
}

/**
 * Every pack that's out right now, in display order. Worked out on
 * each call, so a pack appears at its availableFrom time with no deploy.
 */
export function boardPacks(): BoardPack[] {
  return ALL_PACKS.filter(isReleased);
}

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
  return boardPacks().filter((p) => isOwnable(p) && !owned.has(p.id));
}

export function getPack(id: unknown): BoardPack | undefined {
  if (typeof id !== "string") return undefined;
  const pack = ALL_PACKS.find((p) => p.id === id);
  return pack && isReleased(pack) ? pack : undefined;
}

/** What a bundle of this many paid packs costs (see the table above) */
export function bundlePriceForCount(count: number): number {
  return Math.min(PACK_PRICE_CENTS + BUNDLE_EXTRA_PACK_CENTS * (count - 1), BUNDLE_MAX_CENTS);
}

/**
 * What "every pack" costs this buyer: priced by how many paid packs
 * they don't own yet (granted packs count as owned), never more than
 * buying them separately. Seasonal packs that are free right now come
 * along at no extra cost. Null when fewer than two are left (then it's
 * just that pack).
 */
export function bundlePriceCents(owned: ReadonlySet<string>): number | null {
  const missing = boardPacks().filter((p) => p.access === "paid" && !owned.has(p.id));
  if (missing.length < 2) return null;
  const separately = missing.reduce((sum, p) => sum + (p.priceCents ?? 0), 0);
  return Math.min(separately, bundlePriceForCount(missing.length));
}

/** "$2.99" */
export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
