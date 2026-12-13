// ============================================================
// ArcadeKit — Cats Board (Rule Out)
// 24 cartoon cats: six coats, four cats each. AI-generated art
// owned by the site author (prompts in scripts/packs/cats.json).
// Tags describe what each picture actually shows: "fluffy" means
// long fur, "bow" includes Domino's bow tie, and "collar" counts
// every collar, with or without a bell.
// ============================================================

import type { Board } from "./types.js";

function cat(id: string, name: string, tags: string[]) {
  return { id, name, image: `/boards/cats/${id}.webp`, tags };
}

export const catsBoard: Board = {
  id: "cats",
  name: "Cats",
  cards: [
    cat("marmalade", "Marmalade", ["coat-orange", "stripes", "eyes-green", "collar", "bell"]),
    cat("pumpkin", "Pumpkin", ["coat-orange", "stripes", "fluffy", "eyes-yellow", "toy"]),
    cat("tango", "Tango", ["coat-orange", "stripes", "eyes-green", "glasses"]),
    cat("nacho", "Nacho", ["coat-orange", "eyes-yellow", "hat"]),
    cat("smokey", "Smokey", ["coat-gray", "stripes", "eyes-green", "collar"]),
    cat("misty", "Misty", ["coat-gray", "fluffy", "eyes-blue", "bow"]),
    cat("pebble", "Pebble", ["coat-gray", "stripes", "eyes-yellow", "toy"]),
    cat("earl", "Earl", ["coat-gray", "stripes", "fluffy", "eyes-green", "glasses"]),
    cat("shadow", "Shadow", ["coat-black", "eyes-yellow", "collar", "bell"]),
    cat("midnight", "Midnight", ["coat-black", "eyes-green", "bow"]),
    cat("licorice", "Licorice", ["coat-black", "eyes-yellow", "hat"]),
    cat("onyx", "Onyx", ["coat-black", "fluffy", "eyes-blue", "toy"]),
    cat("snowball", "Snowball", ["coat-white", "fluffy", "eyes-blue", "hat"]),
    cat("pearl", "Pearl", ["coat-white", "eyes-blue", "collar", "bell"]),
    cat("marshmallow", "Marshmallow", ["coat-white", "fluffy", "eyes-yellow", "toy"]),
    cat("cotton", "Cotton", ["coat-white", "eyes-green", "glasses"]),
    cat("domino", "Domino", ["coat-tuxedo", "eyes-green", "bow"]),
    cat("socks", "Socks", ["coat-tuxedo", "fluffy", "eyes-yellow", "toy"]),
    cat("jazz", "Jazz", ["coat-tuxedo", "eyes-green", "hat"]),
    cat("tux", "Tux", ["coat-tuxedo", "eyes-blue", "collar", "bell"]),
    cat("patches", "Patches", ["coat-calico", "eyes-green", "collar"]),
    cat("clementine", "Clementine", ["coat-calico", "fluffy", "eyes-yellow", "bow"]),
    cat("muffin", "Muffin", ["coat-calico", "eyes-blue", "toy"]),
    cat("tilly", "Tilly", ["coat-calico", "fluffy", "eyes-green", "glasses"]),
  ],
  questions: [
    { text: "Does it have stripes?", tag: "stripes" },
    { text: "Does it have long, fluffy fur?", tag: "fluffy" },
    { text: "Does it have blue eyes?", tag: "eyes-blue" },
    { text: "Does it have green eyes?", tag: "eyes-green" },
    { text: "Does it have yellow eyes?", tag: "eyes-yellow" },
    { text: "Is it wearing a collar?", tag: "collar" },
    { text: "Does it have a bell?", tag: "bell" },
    { text: "Is it holding a toy?", tag: "toy" },
    { text: "Is it wearing a hat?", tag: "hat" },
    { text: "Is it wearing glasses?", tag: "glasses" },
    { text: "Is it wearing a bow or bow tie?", tag: "bow" },
    { text: "Is it orange?", tag: "coat-orange" },
    { text: "Is it gray?", tag: "coat-gray" },
    { text: "Is it all black?", tag: "coat-black" },
    { text: "Is it all white?", tag: "coat-white" },
    { text: "Is it black with a white chest?", tag: "coat-tuxedo" },
    { text: "Is it calico (orange, black and white patches)?", tag: "coat-calico" },
  ],
};
