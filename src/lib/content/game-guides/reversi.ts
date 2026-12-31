// ============================================================
// ArcadeKit — How to Play Guide: Reversi
// ============================================================

import type { GameGuide } from "./types";

export const reversiGuide: GameGuide = {
  gameId: "reversi",
  gameName: "Reversi",
  emoji: "⚪",
  accentColor: "#65A30D",

  metaTitle: "How to Play Reversi: Rules, Corners & Winning Strategy",
  metaDescription:
    "Learn Reversi: how flipping works, what happens when you can't move, why corners matter, and why having fewer discs early on is often a good sign.",
  keywords: [
    "how to play reversi",
    "reversi rules",
    "reversi strategy",
    "reversi corners",
    "reversi no legal move",
    "reversi online with friends",
  ],

  updated: "2026-12-30",
  heroTagline: "Every disc can change sides, so the lead is never safe until the end.",
  totalTimeMinutes: 10,

  intro: [
    "Reversi is played on an 8×8 board with discs that are dark on one side and light on the other. On your turn you place a disc so that a line of your opponent's discs is trapped between two of yours, and every trapped disc flips to your color. When neither player can move, the most discs wins.",
    "The natural way to play is to flip as many discs as possible every turn. Against someone who knows the game, that usually loses. The discs that count are the ones that can't be flipped back, and the player with more choices tends to get them.",
  ],

  history: [
    "Reversi appeared in England in the 1880s. Two Londoners, Lewis Waterman and John W. Mollett, each claimed to have invented it, and each accused the other of copying.",
    "The version most people know today, with four discs already in the center, was popularized in Japan in the 1970s by Goro Hasegawa, who sold it under the trademarked name Othello.",
  ],

  rules: {
    intro: "There is really only one rule to learn, and the rest follows from it:",
    steps: [
      {
        name: "Set up the center",
        text: "The game starts with four discs in the middle of the board, two dark and two light, with matching colors on the diagonals. Dark moves first. On ArcadeKit the board is set up for you, and the first player in the room plays dark.",
      },
      {
        name: "Trap at least one disc",
        text: "Place your disc on an empty square so that one or more opposing discs sit in an unbroken straight line between it and another disc of yours. The line can run across, down, or diagonally. If a square traps nothing, you can't play there.",
      },
      {
        name: "Flip everything you trapped",
        text: "All the trapped discs turn to your color. One move can trap discs in several directions at once, and all of them flip. You can't choose to leave some behind.",
      },
      {
        name: "Skip if you can't move",
        text: "If you have no legal move, your turn is skipped and your opponent plays again. You can't skip by choice: if you have a legal move, you have to make one.",
      },
      {
        name: "Count the discs",
        text: "The game ends when neither player can move. Usually the board is full, but it can happen sooner. The player with the most discs wins, and equal counts are a draw.",
      },
    ],
  },

  strategy: {
    intro: "Beginners count discs. These ideas are what stronger players look at instead:",
    tips: [
      {
        name: "Take the corners",
        text: "A disc in a corner can never be flipped, because no line runs through it to the other side. It also protects the discs of yours that build out from it along the edges. If you can take a corner, you almost always should.",
      },
      {
        name: "Stay off the squares next to an empty corner",
        text: "Playing beside an empty corner often gives your opponent the disc they need to take it. The square diagonally next to the corner is the most dangerous. Avoid it until the corner is taken or you have no better move.",
      },
      {
        name: "Keep your choices open",
        text: "Before you move, look at how many legal moves your opponent will have afterward. If you keep that number low, they eventually have to play a bad square, such as one that gives you a corner.",
      },
      {
        name: "Flip fewer discs early",
        text: "Every disc you own on the outside of the group gives your opponent something to trap. Early on, quiet moves that flip one or two discs in the middle are usually better than big ones. Being behind on discs halfway through is often fine.",
      },
      {
        name: "Try to move last in each area",
        text: "Near the end, the empty squares split into small regions. Discs placed last can't be flipped back, so try to make the final move in each region. With an odd number of empty squares in a region, whoever plays there first can often play there last.",
      },
    ],
  },

  variations: {
    intro: "Once you know the standard game, try one of these:",
    items: [
      {
        name: "Open center",
        text: "Start with an empty board. The players take turns filling the four center squares with their own discs, then play on as usual.",
      },
      {
        name: "Fewest discs wins",
        text: "Play by the same rules with the goal reversed. Now you want to be the one getting flipped, and corners become a problem.",
      },
      {
        name: "Smaller or bigger boards",
        text: "A 6×6 board makes a quick game that is good for learning. A 10×10 board gives a longer one with more room to plan.",
      },
      {
        name: "Corner head start",
        text: "When one player is much stronger, let the other start with a disc already in one or more corners.",
      },
    ],
  },

  faq: [
    {
      question: "What happens if you can't move in Reversi?",
      answer:
        "Your turn is skipped and your opponent moves again. You get your turn back as soon as you have a legal move. If neither player can move, the game is over. On ArcadeKit skipping is automatic, and both players see a message.",
    },
    {
      question: "Can you skip your turn on purpose?",
      answer: "No. If you have at least one legal move, you must play one, even if every option is bad.",
    },
    {
      question: "Do flipped discs flip other discs?",
      answer:
        "No. Only lines that include the disc you just placed count. If a flipped disc happens to trap others, nothing more happens.",
    },
    {
      question: "Can the game end before the board is full?",
      answer:
        "Yes. It ends as soon as neither player has a legal move, even with empty squares left. That includes the case where one player has no discs left at all.",
    },
    {
      question: "Can Reversi end in a draw?",
      answer: "Yes. If both players have the same number of discs at the end, such as 32 each, it's a draw.",
    },
    {
      question: "How long does a game of Reversi take?",
      answer:
        "Usually 5 to 15 minutes. There are only 60 empty squares at the start, so a game never lasts more than 60 moves.",
    },
  ],

  gear: {
    intro: "The physical game is easy to find, and turning the discs over by hand is half the fun:",
    items: [
      {
        name: "Reversi board game",
        blurb: "A standard 8×8 board with 64 two-sided discs.",
        searchQuery: "reversi board game",
      },
      {
        name: "Magnetic travel Reversi",
        blurb: "A folding board with magnetic discs that stay put in a car or on a plane.",
        searchQuery: "magnetic travel reversi game",
      },
    ],
  },
};
