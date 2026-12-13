// ============================================================
// ArcadeKit — Christmas Board (Rule Out)
// 24 cozy Christmas characters, 4 of each kind: elves, snow people,
// reindeer, gingerbread, people and winter animals. AI-generated art
// owned by the site author (spec in scripts/packs/christmas.json).
// Tags describe what each picture actually shows: reindeer count as
// animals, Clover's Santa hat hangs off an antler but is still a hat,
// and Sprout's holly and Nutmeg's icing bow aren't hats.
// ============================================================

import type { Board } from "./types.js";

function card(id: string, name: string, tags: string[]) {
  return { id, name, image: `/boards/christmas/${id}.webp`, tags };
}

export const christmasBoard: Board = {
  id: "christmas",
  name: "Christmas",
  cards: [
    card("tinsel", "Tinsel", ["elf", "hat", "holding", "bell"]),
    card("jingle", "Jingle", ["elf", "hat", "hat-red", "glasses"]),
    card("sprout", "Sprout", ["elf", "scarf", "holding"]),
    card("twinkle", "Twinkle", ["elf", "earmuffs", "bell"]),
    card("flurry", "Flurry", ["snow", "hat", "hat-red", "scarf"]),
    card("chilly", "Chilly", ["snow", "scarf", "earmuffs"]),
    card("bliz", "Bliz", ["snow", "glasses", "holding"]),
    card("snowdrop", "Snowdrop", ["snow", "hat", "bell"]),
    card("juniper", "Juniper", ["reindeer", "animal", "scarf"]),
    card("pinecone", "Pinecone", ["reindeer", "animal", "glasses", "earmuffs"]),
    card("clover", "Clover", ["reindeer", "animal", "hat", "hat-red"]),
    card("acorn", "Acorn", ["reindeer", "animal", "bell"]),
    card("snap", "Snap", ["gingerbread", "holding"]),
    card("crumb", "Crumb", ["gingerbread", "hat", "hat-red", "glasses"]),
    card("nutmeg", "Nutmeg", ["gingerbread", "scarf", "earmuffs"]),
    card("sugar", "Sugar", ["gingerbread", "holding", "bell"]),
    card("nick", "Nick", ["person", "hat", "hat-red", "holding"]),
    card("holly", "Holly", ["person", "glasses", "holding"]),
    card("carol", "Carol", ["person", "scarf", "earmuffs", "holding"]),
    card("noel", "Noel", ["person", "hat", "scarf", "holding"]),
    card("waddles", "Waddles", ["animal", "hat", "scarf"]),
    card("frost", "Frost", ["animal", "earmuffs"]),
    card("fern", "Fern", ["animal", "scarf", "bell"]),
    card("hoot", "Hoot", ["animal", "hat", "hat-red", "glasses"]),
  ],
  questions: [
    { text: "Is it an elf?", tag: "elf" },
    { text: "Is it made of snow?", tag: "snow" },
    { text: "Is it a reindeer?", tag: "reindeer" },
    { text: "Is it a gingerbread cookie?", tag: "gingerbread" },
    { text: "Is it a person?", tag: "person" },
    { text: "Is it an animal?", tag: "animal" },
    { text: "Is it wearing a hat?", tag: "hat" },
    { text: "Is it wearing a red hat?", tag: "hat-red" },
    { text: "Is it wearing a scarf?", tag: "scarf" },
    { text: "Is it wearing glasses?", tag: "glasses" },
    { text: "Is it wearing earmuffs?", tag: "earmuffs" },
    { text: "Is it holding something?", tag: "holding" },
    { text: "Does it have a jingle bell?", tag: "bell" },
  ],
};
