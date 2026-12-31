// ============================================================
// ArcadeKit — How to Play Guide: Memory Match
// ============================================================

import type { GameGuide } from "./types";

export const memoryMatchGuide: GameGuide = {
  gameId: "memory-match",
  gameName: "Memory Match",
  emoji: "🧠",
  accentColor: "#EC4899",

  metaTitle: "How to Play Memory Match: Rules, Tips & Winning Strategy",
  metaDescription:
    "Learn Memory Match, the card-matching game also called Concentration or Pairs: full rules, memory tips, which card to flip first, and 3–4 player advice.",
  keywords: [
    "how to play memory match",
    "memory card game rules",
    "concentration card game rules",
    "matching pairs game strategy",
    "how to win at memory game",
    "memory game online with friends",
  ],

  updated: "2026-12-30",
  heroTagline: "Two flips a turn. The hard part is remembering everyone else's.",
  totalTimeMinutes: 5,

  intro: [
    "Memory Match starts with a grid of face-down cards, where every picture appears exactly twice. On your turn you flip two cards. If they match, you keep the pair and go again. If they don't, they are turned back over and the next player has a go. Most pairs wins.",
    "It looks like a game of luck, and the first few turns are. After that, almost every card that gets flipped is information for the whole table, and the player who pays attention on other people's turns usually comes out ahead.",
  ],

  history: [
    "The game goes by many names, including Concentration, Pairs, and Pelmanism. It is often played with a standard deck of playing cards spread face down on a table, matching cards of the same rank.",
    "Picture versions with two copies of each image are popular with children, because there is nothing to read and no numbers to know. The rules are the same whatever is on the cards.",
  ],

  rules: {
    intro: "There is very little to learn:",
    steps: [
      {
        name: "Set up the board",
        text: "Shuffle the cards and lay them face down in a grid. On ArcadeKit you can play with 12, 20, or 30 cards and 2 to 4 players. The cards are shuffled for you, and nobody can see a face-down card.",
      },
      {
        name: "Flip two cards",
        text: "On your turn, flip one card, look at it, then flip a second one. Everyone sees both cards.",
      },
      {
        name: "Keep a matching pair",
        text: "If the two cards show the same picture, the pair is yours. On ArcadeKit it stays on the board, marked with your color and initial.",
      },
      {
        name: "Go again after a match",
        text: "Finding a pair gives you another turn. You keep going until you flip two cards that don't match.",
      },
      {
        name: "Pass the turn on a miss",
        text: "If the cards don't match, your turn is over. On ArcadeKit both cards stay face up until the next player flips a card, so everyone gets a good look.",
      },
      {
        name: "Count the pairs",
        text: "The game ends when every pair has been found. The player with the most pairs wins. If players tie for the most, it's a draw.",
      },
    ],
  },

  strategy: {
    intro: "A good memory helps, but so does choosing the right card to flip:",
    tips: [
      {
        name: "Flip a new card first",
        text: "Start your turn with a card nobody has seen, unless you already know a full pair. If you have seen its match, you can go straight to it. If you flip a card you already know first, you have used up a flip and learned nothing.",
      },
      {
        name: "Watch every turn, not just yours",
        text: "Most of the cards you see in a game are flipped by other players. Keep looking at the board while you wait.",
      },
      {
        name: "Remember places, not just pictures",
        text: "Tie each picture to a spot: frog in the corner, pizza below it. Saying the picture and its place quietly to yourself helps it stick. The cards never move, so a place you learn stays useful all game.",
      },
      {
        name: "Focus on a few cards",
        text: "Trying to remember everything often means remembering nothing. Hold on to three or four cards you are sure of, and add more once those are matched.",
      },
      {
        name: "Think about what you show",
        text: "If your first card is new and you don't know its match, your second flip will probably miss. Flipping another new card might get lucky, but it also shows the next player one more card. Flipping one everybody has already seen gives nothing away.",
      },
      {
        name: "Take known pairs before exploring",
        text: "If you know where a pair is, take it at the start of your turn. If you explore first and miss, the next player may take it instead.",
      },
    ],
  },

  variations: {
    intro: "Change the board or the rules to suit who is playing:",
    items: [
      {
        name: "Smaller or bigger boards",
        text: "Twelve cards makes a quick game that suits young children. Thirty cards is a real test, because there are 15 pictures to keep track of.",
      },
      {
        name: "Three or four players",
        text: "More players means more cards revealed between your turns, so there is more to remember and a known pair is less likely to wait for you. ArcadeKit supports up to four.",
      },
      {
        name: "One turn each",
        text: "At a table, try playing without the extra turn after a match. It stops one player from running away with the game.",
      },
      {
        name: "Match rank and color",
        text: "With a standard deck, only count a pair if both cards have the same rank and color, such as the two red sevens. Each card then has exactly one match.",
      },
    ],
  },

  faq: [
    {
      question: "Do you get another turn if you find a match?",
      answer:
        "Yes. In the usual rules, and on ArcadeKit, a match gives you another turn, and you keep going until you miss.",
    },
    {
      question: "How long do the cards stay face up after a miss?",
      answer:
        "On ArcadeKit they stay up until the next player flips a card, and that player has to wait about a second before they can. That gives everyone time to see both cards.",
    },
    {
      question: "How many people can play Memory Match?",
      answer:
        "On ArcadeKit, 2 to 4 people can play in the same room, each on their own device. Around a table you can play with more, but the wait between turns gets longer.",
    },
    {
      question: "Can Memory Match end in a draw?",
      answer:
        "Yes, when players tie for the most pairs. With two players that can happen on the 12-card and 20-card boards, which have an even number of pairs. The 30-card board has 15 pairs, so a full two-player game always has a winner.",
    },
    {
      question: "What are the odds of finding a pair by luck?",
      answer:
        "On the first turn, once you have flipped one card, exactly one of the others matches it. That is a 1 in 11 chance with 12 cards, 1 in 19 with 20 cards, and 1 in 29 with 30 cards.",
    },
    {
      question: "Is Memory Match the same as Concentration?",
      answer:
        "Yes, it is the same idea under a different name. Concentration is often played with a standard deck of cards, while picture versions use two copies of each image.",
    },
  ],

  gear: {
    intro: "To play away from a screen, any set of matching cards will do:",
    items: [
      {
        name: "Picture matching card set",
        blurb: "Sturdy cards with two of each picture. Good for younger children and quick to set up.",
        searchQuery: "picture matching memory card game",
      },
      {
        name: "Standard deck of playing cards",
        blurb: "Lay some or all of the deck face down and match cards by rank.",
        searchQuery: "standard deck playing cards",
      },
    ],
  },
};
