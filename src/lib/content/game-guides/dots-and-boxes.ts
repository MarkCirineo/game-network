// ============================================================
// ArcadeKit — How to Play Guide: Dots and Boxes
// ============================================================

import type { GameGuide } from "./types";

export const dotsAndBoxesGuide: GameGuide = {
  gameId: "dots-and-boxes",
  gameName: "Dots and Boxes",
  emoji: "🟦",
  accentColor: "#6366F1",

  metaTitle: "How to Play Dots and Boxes: Rules, Chains & Winning Strategy",
  metaDescription:
    "Learn Dots and Boxes: the full rules, how chains decide the game, the double-cross trick that beats most players, and tips for 3 and 4 players.",
  keywords: [
    "how to play dots and boxes",
    "dots and boxes rules",
    "dots and boxes strategy",
    "dots and boxes long chain rule",
    "dots and boxes double cross",
    "dots and boxes online with friends",
  ],

  updated: "2026-12-22",
  heroTagline: "Easy to learn on the back of a napkin, and much deeper than it looks.",
  totalTimeMinutes: 6,

  intro: [
    "Dots and Boxes starts with an empty grid of dots. Players take turns joining two neighboring dots with a line. Whoever draws the fourth side of a box claims it and goes again. When the grid is full, the most boxes wins.",
    "Most people play it as a waiting game: avoid drawing the third side of any box, and hope someone else has to first. That works until you meet a player who knows about chains. Then you find out that the real game is about who is forced to open the first big one.",
  ],

  history: [
    "The French mathematician Édouard Lucas, who also invented the Tower of Hanoi puzzle, described the game in the 1890s under the name “la pipopipette”. It has since picked up many other names, including Boxes, Squares, and Dots.",
    "Mathematician Elwyn Berlekamp studied the game for decades and wrote a whole book about it, The Dots and Boxes Game: Sophisticated Child's Play, published in 2000. His work showed that a game many of us learned at school has real theory behind it.",
  ],

  rules: {
    intro: "You can explain the whole game in under a minute:",
    steps: [
      {
        name: "Set up the grid",
        text: "Pick a grid size. On ArcadeKit you can play 4×4, 5×5, or 6×6 boxes with 2 to 4 players. A 5×5 grid has 36 dots and 60 lines to draw.",
      },
      {
        name: "Draw one line on your turn",
        text: "Join two dots that are next to each other, either horizontally or vertically. Diagonal lines are not allowed, and you cannot skip your turn.",
      },
      {
        name: "Close a box to claim it",
        text: "If your line is the fourth side of a box, the box is yours and you score a point. It doesn't matter who drew the other three sides. One line can close two boxes at once.",
      },
      {
        name: "Go again after claiming",
        text: "Every time you claim a box, you must draw another line. This is how one turn can sweep up a long row of boxes.",
      },
      {
        name: "Count the boxes",
        text: "The game ends when every box is claimed. The player with the most boxes wins. If players tie for the most, it's a draw.",
      },
    ],
  },

  strategy: {
    intro: "These ideas are in the order you should learn them. The first two beat beginners, and the rest beat almost everyone else:",
    tips: [
      {
        name: "Don't draw the third side",
        text: "A box with three sides is a free point for the next player. Early on, look at both boxes next to a line before you draw it, and keep every box at two sides or fewer.",
      },
      {
        name: "Give away the smallest chain",
        text: "Eventually there are no safe lines left, and the boxes form chains: connected boxes that all fall once one is opened. When you have to open one, open the shortest.",
      },
      {
        name: "Learn the double-cross",
        text: "When your opponent opens a long chain, don't take all of it. Take all but the last two boxes, then draw the far line that leaves those two joined as a pair. Your opponent can take both with one line, but then has to move again and open the next chain for you. You give up two boxes to win many more.",
      },
      {
        name: "Count the long chains",
        text: "A long chain has three or more boxes. In a two-player game, the player who is not forced to open the first long chain usually wins. So near the end of the safe moves, count the long chains forming and try to add or remove one to change who runs out of safe lines first.",
      },
      {
        name: "Watch out for loops",
        text: "Sometimes a chain joins back on itself, like a 2×2 block. To keep control in a loop you have to leave four boxes, not two, so only do it when the chains still to come are worth more.",
      },
    ],
  },

  variations: {
    intro: "Once the standard game feels familiar, try one of these:",
    items: [
      {
        name: "Three or four players",
        text: "The rules stay the same, but planning chains is much harder because you can't control who moves next. ArcadeKit supports up to four players.",
      },
      {
        name: "Bigger or smaller grids",
        text: "A 4×4 grid is good for a quick game. A 6×6 grid gives longer chains and bigger swings at the end.",
      },
      {
        name: "Lowest score wins",
        text: "Play with the goal reversed: the player with the fewest boxes wins. Now you want to push boxes onto everyone else.",
      },
      {
        name: "Triangles",
        text: "On paper, draw the dots in a triangular pattern and claim triangles instead of boxes. They need only three sides, so safe moves run out faster.",
      },
    ],
  },

  faq: [
    {
      question: "Do you have to take another turn after completing a box?",
      answer:
        "Yes. After claiming a box you must draw another line, even if it helps your opponent. The only exception is when the grid is full and the game is over.",
    },
    {
      question: "Do you have to complete a box if you can?",
      answer:
        "No. You can draw any open line you like. Leaving two boxes behind on purpose is the key to the double-cross, one of the strongest moves in the game.",
    },
    {
      question: "How many people can play Dots and Boxes?",
      answer:
        "The classic game is for two, but it works well with three or four. On ArcadeKit, 2 to 4 people can play in the same room, each on their own device.",
    },
    {
      question: "Can Dots and Boxes end in a draw?",
      answer:
        "Yes, when players tie for the most boxes. With two players that can only happen on a grid with an even number of boxes, such as 4×4 or 6×6. A two-player 5×5 game has 25 boxes, so someone always wins.",
    },
    {
      question: "Is it better to go first or second?",
      answer:
        "For most players it makes little difference. What matters is who has to open the first long chain, and both players can influence that during the game.",
    },
    {
      question: "What age is Dots and Boxes good for?",
      answer:
        "Children can usually play from around age 6. It teaches counting, planning ahead, and patience, and there is nothing to read.",
    },
  ],

  gear: {
    intro: "All you really need is a pen and paper, but these make it easier to play away from a screen:",
    items: [
      {
        name: "Dots and Boxes game pad",
        blurb: "A pad of pre-printed grids, handy for car rides, restaurants, and waiting rooms.",
        searchQuery: "dots and boxes game pad paper",
      },
      {
        name: "The Dots and Boxes Game by Elwyn Berlekamp",
        blurb: "The classic book on the theory of the game, with plenty of puzzles to work through.",
        searchQuery: "Dots and Boxes Game Sophisticated Child's Play Berlekamp",
      },
    ],
  },
};
