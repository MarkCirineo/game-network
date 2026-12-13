// ============================================================
// ArcadeKit — Winter Friends Board (Rule Out)
// 24 winter characters: penguins, polar bears, seals, moose, snow
// hares and people, four of each. AI-generated art owned by the
// site author (prompts in scripts/packs/winter-friends.json).
// Tags describe what each picture actually shows: "holding" means
// something in hand (cocoa or a snowball), and "hood" is a coat
// hood worn up.
// ============================================================

import type { Board } from "./types.js";

function card(id: string, name: string, tags: string[]) {
  return { id, name, image: `/boards/winter-friends/${id}.webp`, tags };
}

export const winterFriendsBoard: Board = {
  id: "winter-friends",
  name: "Winter Friends",
  cards: [
    card("pip", "Pip", ["penguin", "hat", "scarf"]),
    card("dash", "Dash", ["penguin", "goggles", "scarf"]),
    card("puddle", "Puddle", ["penguin", "earmuffs", "mittens", "holding", "snowball"]),
    card("sleet", "Sleet", ["penguin", "holding", "cocoa"]),
    card("glacier", "Glacier", ["polar-bear", "hat", "goggles"]),
    card("polo", "Polo", ["polar-bear", "scarf", "mittens", "holding", "cocoa"]),
    card("tundra", "Tundra", ["polar-bear", "hood", "scarf"]),
    card("icicle", "Icicle", ["polar-bear", "earmuffs"]),
    card("splash", "Splash", ["seal", "hat", "holding", "snowball"]),
    card("bubbles", "Bubbles", ["seal", "scarf", "earmuffs"]),
    card("nori", "Nori", ["seal", "goggles"]),
    card("marbles", "Marbles", ["seal", "hat", "scarf"]),
    card("moss", "Moss", ["moose", "scarf"]),
    card("chester", "Chester", ["moose", "goggles", "scarf"]),
    card("birch", "Birch", ["moose", "mittens", "holding", "cocoa"]),
    card("timber", "Timber", ["moose", "earmuffs", "mittens", "holding", "snowball"]),
    card("flake", "Flake", ["hare", "scarf", "mittens", "holding", "cocoa"]),
    card("thistle", "Thistle", ["hare", "goggles"]),
    card("snowy", "Snowy", ["hare", "hood"]),
    card("dew", "Dew", ["hare", "hat", "holding", "snowball"]),
    card("ivy", "Ivy", ["person", "hood", "mittens", "holding", "cocoa"]),
    card("leo", "Leo", ["person", "hat", "goggles", "scarf"]),
    card("rosa", "Rosa", ["person", "earmuffs", "scarf"]),
    card("arlo", "Arlo", ["person", "hood", "scarf"]),
  ],
  questions: [
    { text: "Is it a person?", tag: "person" },
    { text: "Is it a penguin?", tag: "penguin" },
    { text: "Is it a polar bear?", tag: "polar-bear" },
    { text: "Is it a seal?", tag: "seal" },
    { text: "Is it a moose?", tag: "moose" },
    { text: "Is it a snow hare?", tag: "hare" },
    { text: "Is it wearing a hat?", tag: "hat" },
    { text: "Is its hood up?", tag: "hood" },
    { text: "Is it wearing a scarf?", tag: "scarf" },
    { text: "Is it wearing earmuffs?", tag: "earmuffs" },
    { text: "Does it have ski goggles?", tag: "goggles" },
    { text: "Is it wearing mittens?", tag: "mittens" },
    { text: "Is it holding something?", tag: "holding" },
    { text: "Is it holding hot cocoa?", tag: "cocoa" },
    { text: "Is it holding a snowball?", tag: "snowball" },
  ],
};
