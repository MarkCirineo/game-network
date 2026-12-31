// ============================================================
// ArcadeKit — How to Play Guide: Liar's Dice
// ============================================================

import type { GameGuide } from "./types";

export const liarsDiceGuide: GameGuide = {
  gameId: "liars-dice",
  gameName: "Liar's Dice",
  emoji: "🤥",
  accentColor: "#E11D48",

  metaTitle: "How to Play Liar's Dice: Rules, Wild Ones, Odds & Bluffing Tips",
  metaDescription:
    "Learn Liar's Dice: how bidding works, when to call \"Liar!\", what wild ones change, the simple odds behind every bid, and tips for 2 to 6 players.",
  keywords: [
    "how to play liar's dice",
    "liar's dice rules",
    "liar's dice wild ones",
    "liar's dice strategy",
    "liar's dice odds",
    "liar's dice online with friends",
  ],

  updated: "2026-12-30",
  heroTagline: "A little math, a lot of nerve, and one good poker face.",
  totalTimeMinutes: 10,

  intro: [
    "In Liar's Dice, everyone rolls in secret and then takes turns making claims about all the dice on the table, including the ones they can't see. Each claim has to be bigger than the last. Sooner or later someone doesn't believe it, calls \"Liar!\", and all the dice are shown.",
    "Whoever was wrong loses a die. Lose them all and you're out. You never know everything, but you always know something, and the fun is in working out how much of what the others say is true.",
  ],

  history: [
    "Liar's Dice is a traditional game played in many parts of the world, and the rules change from place to place. In parts of South America a close relative is known as Dudo, which is Spanish for \"I doubt\".",
    "Boxed versions have been sold too. One of them, published in Germany as Bluff, won the Spiel des Jahres (the German Game of the Year award) in 1993. Many people also know the game from the 2006 film Pirates of the Caribbean: Dead Man's Chest, where it is played for years of service aboard a ship.",
  ],

  rules: {
    intro: "A round only takes a minute or two. Here is how it goes on ArcadeKit:",
    steps: [
      {
        name: "Roll in secret",
        text: "Everyone starts with the same number of dice: 5 each, or 3 for a quick game. At the start of each round all dice are rolled, and you see only your own.",
      },
      {
        name: "Make a bid",
        text: "The first player bids how many dice of one face there are across all players. \"4 fives\" means you think there are at least four 5s on the whole table, not just in your own hand.",
      },
      {
        name: "Raise it or call it",
        text: "The next player either makes a higher bid or calls \"Liar!\" A higher bid has more dice of any face, or the same number of dice and a higher face. After 4 fives you could bid 4 sixes or 5 twos, but not 4 threes. A bid can't be for more dice than there are in play.",
      },
      {
        name: "Show the dice",
        text: "When someone calls, all dice are shown and counted. If there are at least as many as the bid said, the bid was good and the caller loses a die. If there are fewer, the bidder loses a die.",
      },
      {
        name: "Start the next round",
        text: "Everyone rolls again, and whoever just lost a die bids first. If that was their last die, they're out, and the next player still in bids first.",
      },
      {
        name: "Be the last one with dice",
        text: "Everyone can see how many dice each player has left. The game goes on until only one player has any, and that player wins.",
      },
    ],
  },

  strategy: {
    intro: "You can play on instinct, but a few simple ideas make a big difference:",
    tips: [
      {
        name: "Know the average",
        text: "With wild ones on, each die you can't see has a 1 in 3 chance of matching any face from 2 to 6. So expect about a third of the hidden dice to match, and add the ones in your hand. With 12 hidden dice and two 5s of your own, about six 5s in total is average.",
      },
      {
        name: "Without wild ones, halve it",
        text: "With wild ones off, each hidden die matches only 1 time in 6. The same 12 hidden dice give you about two of any face, so bids should stay much lower.",
      },
      {
        name: "Bid what you have, mostly",
        text: "Truthful bids are safer, and they earn you some trust. The best time for a bluff is after you've been caught telling the truth a few times.",
      },
      {
        name: "Listen to the bids",
        text: "If two players keep raising the same face, they probably both have some. Count that before you call. If someone suddenly switches to a new face, they may just be escaping.",
      },
      {
        name: "Leave the next player stuck",
        text: "You don't have to be right, only not called. A bid that is a little above average puts the next player in a tough spot: raising is risky, and so is calling.",
      },
      {
        name: "Take care when dice are few",
        text: "When you're down to one or two dice, you know less than everyone else. Call or raise early, while the bids are still low, instead of being the one left with an impossible choice.",
      },
    ],
  },

  variations: {
    intro: "Almost every group plays it slightly differently. The first two are options on ArcadeKit, and the rest work with real dice:",
    items: [
      {
        name: "Wild ones on or off",
        text: "With wild ones on, every 1 counts as whatever face was bid, and nobody bids on 1s. Turn it off for a simpler game where a 1 is just a 1 and you can bid on it.",
      },
      {
        name: "Three dice each",
        text: "Starting with 3 dice makes for a shorter game with less information, so there's more guessing and more bluffing.",
      },
      {
        name: "Spot on",
        text: "Add a third choice: say the bid is exactly right. If it is, you win back a die or everyone else loses one, depending on your house rules.",
      },
      {
        name: "Lose the difference",
        text: "Instead of one die, the loser drops as many dice as the bid was off by. Games end much faster, and wild bids get very expensive.",
      },
    ],
  },

  faq: [
    {
      question: "Do your own dice count toward the bid?",
      answer:
        "Yes. A bid is about all the dice on the table, yours included. That's why the dice in your hand are your best clue.",
    },
    {
      question: "What happens if there are more dice than the bid said?",
      answer:
        "The bid is still good. A bid means \"at least this many\", so if someone bids 4 fives and there are six, the player who called loses a die.",
    },
    {
      question: "Can you bid a lower face?",
      answer:
        "Yes, as long as you raise the number of dice. After 3 sixes, 4 twos is a legal bid.",
    },
    {
      question: "What do wild ones do?",
      answer:
        "With wild ones on, each 1 counts as the face that was bid. If the bid is 4 fives and the table has three 5s and two 1s, that counts as five, so the bid is good. You can't bid on 1s themselves.",
    },
    {
      question: "How many people can play Liar's Dice?",
      answer:
        "ArcadeKit supports 2 to 6 players in one room, each on their own device. With 3 or more there's more to read into the bids, and with 2 the game is quick and tense.",
    },
    {
      question: "Who goes first after a round?",
      answer:
        "The player who lost a die bids first. If they're out of the game, the next player who still has dice does.",
    },
    {
      question: "Can other players see my dice?",
      answer:
        "Not until a bid is called. On ArcadeKit your dice are only sent to your own screen, and players who are watching can't see them either.",
    },
  ],

  gear: {
    intro: "To play around a real table, everyone needs five dice and something to hide them under:",
    items: [
      {
        name: "Dice cups with dice",
        blurb: "A set with a cup and five dice per player is all you need, and the cup hides your roll.",
        searchQuery: "liars dice set with cups",
      },
      {
        name: "Bulk six-sided dice",
        blurb: "Six players with five dice each takes 30 dice. Any cup from the kitchen will do the hiding.",
        searchQuery: "bulk six sided dice 16mm",
      },
    ],
  },
};
