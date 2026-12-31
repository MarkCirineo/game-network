// ============================================================
// ArcadeKit — How to Play Guide: Crazy Eights
// ============================================================

import type { GameGuide } from "./types";

export const crazyEightsGuide: GameGuide = {
  gameId: "crazy-eights",
  gameName: "Crazy Eights",
  emoji: "🃏",
  accentColor: "#E11D48",

  metaTitle: "How to Play Crazy Eights: Rules, Strategy & Variations",
  metaDescription:
    "Learn Crazy Eights: how many cards to deal, what you can play, how wild eights work, what happens when the deck runs out, and tips for winning more hands.",
  keywords: [
    "how to play crazy eights",
    "crazy eights rules",
    "crazy eights card game",
    "crazy eights strategy",
    "crazy eights how many cards",
    "crazy eights online with friends",
  ],

  updated: "2026-12-30",
  heroTagline: "Match the suit, match the rank, or play an eight and change everything.",
  totalTimeMinutes: 5,

  intro: [
    "Crazy Eights is a card game about getting rid of your hand. On your turn you play one card that matches the top card's suit or rank. Eights are wild: play one whenever you like and name the suit everyone has to follow.",
    "You can teach it in a minute, and it works with a standard deck of cards. The luck of the deal matters, but so does when you use your eights, which suits you hold on to, and how closely you watch the other players' card counts.",
  ],

  history: [
    "Crazy Eights belongs to a large family of card games where you match the last card played and try to run out of cards first. Games in the same family include Switch and Mau-Mau.",
    "There is no single official rulebook. Families and schools pass down their own versions, so it's normal to meet someone who plays it a little differently. The rules below are the simple version we use on ArcadeKit, and the most common extras are listed under variations.",
  ],

  rules: {
    intro: "This is the version you play on ArcadeKit, with one standard 52-card deck and no jokers:",
    steps: [
      {
        name: "Deal the cards",
        text: "With 2 players, deal 7 cards each. With 3 to 6 players, deal 5 each. The rest of the deck goes face down as the draw pile, and one card is turned face up to start the discard pile. The starting card is never an eight.",
      },
      {
        name: "Match the suit or the rank",
        text: "On your turn, play one card that has the same suit or the same rank as the top card. On the 9 of Hearts, for example, you can play any heart or any other nine.",
      },
      {
        name: "Use an eight at any time",
        text: "An eight can be played on any card. When you play one, name a suit. The next player has to play a card of that suit or another eight.",
      },
      {
        name: "Draw one card if you need to",
        text: "If you can't play, or don't want to, draw one card. You can play the card you just drew if it fits. If not, pass, and the next player goes.",
      },
      {
        name: "Reshuffle when the pile runs out",
        text: "When the draw pile is empty, the top discard stays where it is and the rest of the discards are shuffled to make a new draw pile. If there is still nothing to draw, you may pass.",
      },
      {
        name: "Empty your hand to win",
        text: "The first player with no cards left wins. If there is nothing left to draw and everyone passes in turn, the player with the fewest cards wins, and equal hands are a draw.",
      },
    ],
  },

  strategy: {
    intro: "You can't control the deal, but these habits help you win more often:",
    tips: [
      {
        name: "Save your eights",
        text: "An eight is the only card you can always play. If you have another card that fits, play that first and keep the eight for a turn when nothing else works.",
      },
      {
        name: "Don't save them too long",
        text: "The game can end quickly once someone is down to a card or two. If a player is about to go out, use an eight to move to a suit you think they don't have.",
      },
      {
        name: "Name the suit you hold most of",
        text: "When you play an eight, look at the rest of your hand first. Naming your longest suit makes it more likely that you can play again next turn.",
      },
      {
        name: "Notice what makes people draw",
        text: "When a player draws on hearts, they probably had no hearts. Remember that suit. It's the one to go back to when that player is close to winning.",
      },
      {
        name: "Change suit with a matching rank",
        text: "If you hold two cards of the same rank, one can take you from a suit you're short of to one you have plenty of. That does part of an eight's job without spending an eight.",
      },
      {
        name: "Keep your last cards flexible",
        text: "Two cards of different suits and ranks give you more ways to play than two of the same suit. An eight as your last card is the best of all, because it can always be played.",
      },
    ],
  },

  variations: {
    intro: "ArcadeKit keeps to the simple rules, but these house rules are popular at the table. Agree on them before you deal:",
    items: [
      {
        name: "Draw until you can play",
        text: "Instead of drawing one card, keep drawing until you get a card you can play. Hands grow faster and games last longer.",
      },
      {
        name: "Action cards",
        text: "Some ranks get special powers. A common set is: a two makes the next player draw two cards, a queen skips the next player, and an ace reverses the direction of play.",
      },
      {
        name: "Announce your last card",
        text: "Say so out loud when you're down to one card. If someone catches you before you do, you draw a penalty card. On ArcadeKit everyone gets the warning automatically.",
      },
      {
        name: "Play for points",
        text: "Play several hands. The winner of each scores the cards left in everyone else's hands: 50 for an eight, 10 for a face card, 1 for an ace, and face value for the rest. The first to reach an agreed total wins.",
      },
    ],
  },

  faq: [
    {
      question: "How many cards do you deal in Crazy Eights?",
      answer:
        "Deal 7 cards each with 2 players and 5 each with 3 or more. Some people deal other amounts, but this is the usual rule and the one ArcadeKit uses.",
    },
    {
      question: "Can you play an eight on anything?",
      answer:
        "Yes. An eight can be played on any suit and any rank, including another eight. You then name the suit that has to be followed, and it can be any of the four.",
    },
    {
      question: "Can you win with an eight as your last card?",
      answer:
        "Yes. Playing your last card wins, whatever it is. Since nobody has to follow it, you don't need to name a suit.",
    },
    {
      question: "Do you have to play if you can?",
      answer:
        "No. On ArcadeKit you can draw a card even if you have one that fits, for example to save an eight. But after drawing you can only play the card you drew, or pass.",
    },
    {
      question: "What happens when the draw pile runs out?",
      answer:
        "All the discards except the top card are shuffled into a new draw pile. If every other card is in someone's hand, there is nothing to draw, so you may pass. The game ends if everyone does that in turn.",
    },
    {
      question: "How many people can play Crazy Eights?",
      answer:
        "On ArcadeKit, 2 to 6 people can play in the same room, each on their own device. With real cards, larger groups often shuffle two decks together.",
    },
    {
      question: "Can other players see my cards?",
      answer:
        "No. Other players and spectators only see how many cards you have. Your cards are sent to your own device and nobody else's.",
    },
  ],

  gear: {
    intro: "To play away from a screen, all you need is one deck of cards:",
    items: [
      {
        name: "Standard deck of playing cards",
        blurb: "One 52-card deck is enough for up to 6 players. Take out the jokers.",
        searchQuery: "standard playing cards deck",
      },
      {
        name: "Large print playing cards",
        blurb: "Bigger numbers and suits are easier to read across a table and in low light.",
        searchQuery: "large print playing cards",
      },
      {
        name: "Playing card holders",
        blurb: "Useful for small hands, or when your hand of cards gets too big to hold.",
        searchQuery: "playing card holder for kids",
      },
    ],
  },
};
