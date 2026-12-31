// ============================================================
// ArcadeKit — How to Play Guide: Code Breaker
// ============================================================

import type { GameGuide } from "./types";

export const codeBreakerGuide: GameGuide = {
  gameId: "code-breaker",
  gameName: "Code Breaker",
  emoji: "🔐",
  accentColor: "#D946EF",

  metaTitle: "How to Play Code Breaker: Rules, Hints & Winning Strategy",
  metaDescription:
    "Learn Code Breaker, the two-player color code game: the full rules, how hints work when colors repeat, good opening guesses, and how to narrow down the code.",
  keywords: [
    "how to play code breaker",
    "code breaker game rules",
    "color code guessing game",
    "code breaking game strategy",
    "code breaker best first guess",
    "code breaker online two player",
  ],

  updated: "2026-12-30",
  heroTagline: "Two secret codes, ten rounds, and every guess tells you something.",
  totalTimeMinutes: 8,

  intro: [
    "In Code Breaker, you and your opponent each hide a short code made of colors. Then you both try to work out the other's. After every guess you learn two numbers: how many colors are in the right place, and how many are in the code but in the wrong place.",
    "The first few guesses feel like luck. After that it's logic: each hint rules out a lot of codes, and the player who chooses guesses that rule out the most usually gets there first.",
  ],

  history: [
    "Guessing a hidden code from two kinds of hint is an old pencil-and-paper idea. In Bulls and Cows, players guess a secret number: a “bull” is a right digit in the right place, and a “cow” is a right digit in the wrong place. The best-known version with colored pegs is the board game Mastermind, from the 1970s.",
    "In 1977 the computer scientist Donald Knuth published a method that always finds a code of four colors, chosen from six, in five guesses or fewer.",
  ],

  rules: {
    intro: "Both players do the same thing at the same time, so nobody waits for a turn:",
    steps: [
      {
        name: "Pick a code length",
        text: "The host chooses codes of 4 colors with 6 to choose from, or 5 colors with 8 to choose from. The second is much harder.",
      },
      {
        name: "Set your secret code",
        text: "Choose your colors in order, or tap Random. You can use the same color more than once. Once you lock your code in, you can't change it.",
      },
      {
        name: "Guess at the same time",
        text: "Each round, both players enter a guess for the other's code. Nothing is shown until both guesses are in.",
      },
      {
        name: "Read your hints",
        text: "The check mark counts colors that are right and in the right place. The arrows count colors that are in the code but in a different place. You aren't told which colors they are. You also see your opponent's hints, but not what they guessed.",
      },
      {
        name: "Crack the code first",
        text: "If only one of you cracks the code in a round, that player wins. If you both do it in the same round, or nobody has after 10 rounds, it's a draw. Both codes are shown at the end.",
      },
    ],
  },

  strategy: {
    intro: "Good guesses are the ones you learn the most from. These habits help:",
    tips: [
      {
        name: "Open with two pairs",
        text: "With four colors, a first guess like red, red, blue, blue is a strong start. It tests two colors at once, and it also starts to tell you whether they repeat.",
      },
      {
        name: "Add the two numbers together",
        text: "The total of both hints tells you how many of your colors belong in the code, wherever they go. If the total is the full length of the code, you have every color, and only the order is left.",
      },
      {
        name: "Enjoy a zero",
        text: "A guess with no matches at all feels bad, but it's one of the best hints you can get. Every color in it is gone for good.",
      },
      {
        name: "Make guesses that could be right",
        text: "Before you guess, check it against each earlier round: if this were the code, would you have got those hints? If not, it can't be the answer.",
      },
      {
        name: "Move colors, don't just swap them out",
        text: "When a hint says a color is in the wrong place, try it somewhere new in your next guess. You test its position and a new color in the same round.",
      },
      {
        name: "Watch your opponent's hints",
        text: "If they are one color away, they may finish next round. That's the time to guess a code that could be right, instead of one that only gathers information.",
      },
    ],
  },

  variations: {
    intro: "Once four colors feels comfortable, try one of these:",
    items: [
      {
        name: "Five colors",
        text: "Pick the longer code in the lobby. With 8 colors to choose from there are 32,768 possible codes, compared with 1,296 in the standard game.",
      },
      {
        name: "No repeats",
        text: "Agree that every color in a code must be different. There are fewer codes to search, so games are quicker.",
      },
      {
        name: "Repeats required",
        text: "Agree that every code must use at least one color twice. It's good practice for reading the trickiest hints.",
      },
      {
        name: "Numbers on paper",
        text: "Away from a screen, use four different digits instead of colors and score each other's guesses by hand.",
      },
    ],
  },

  faq: [
    {
      question: "How do hints work when a color repeats?",
      answer:
        "Each color in the code can only be matched once. Say the code is red, red, blue, green and you guess red, blue, red, red. The first red is in the right place. One more red and the blue are in the wrong place. Your last red gets nothing, because the code only has two reds. The hint is 1 right and 2 misplaced.",
    },
    {
      question: "Do the hints tell me which colors are right?",
      answer:
        "No. You only get the two numbers. Working out which colors they belong to is the game.",
    },
    {
      question: "Can my opponent see my guesses?",
      answer:
        "No. They see your hints, so they know how close you are, but not the colors you guessed. They can also see whether you've guessed yet this round.",
    },
    {
      question: "Can a code use the same color more than once?",
      answer:
        "Yes. A code can even be a single color all the way through. That's easier to crack than it looks, though, because one guess with that color gives away how many there are.",
    },
    {
      question: "Can Code Breaker end in a draw?",
      answer:
        "Yes. It's a draw if you both crack the code in the same round, or if neither of you has after 10 rounds.",
    },
    {
      question: "Can I play if I have trouble telling colors apart?",
      answer:
        "Yes. Every color on ArcadeKit has its own symbol, such as a circle, triangle, or star, so you can play by shape alone.",
    },
  ],

  gear: {
    intro: "The idea works just as well on a table. These are good places to start:",
    items: [
      {
        name: "Code-breaking board game",
        blurb: "A peg board for two, where one player sets the code and the other cracks it.",
        searchQuery: "code breaking peg board game two player",
      },
      {
        name: "Logic puzzle book",
        blurb: "More practice at ruling things out, one clue at a time.",
        searchQuery: "logic deduction puzzle book",
      },
    ],
  },
};
