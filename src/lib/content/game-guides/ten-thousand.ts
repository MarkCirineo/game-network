// ============================================================
// ArcadeKit — How to Play Guide: Ten Thousand
// ============================================================

import type { GameGuide } from "./types";

export const tenThousandGuide: GameGuide = {
  gameId: "ten-thousand",
  gameName: "Ten Thousand",
  emoji: "🎲",
  accentColor: "#D946EF",

  metaTitle: "How to Play Ten Thousand: Dice Rules, Scoring & Strategy",
  metaDescription:
    "Learn the dice game Ten Thousand: full rules, a complete scoring chart, the odds of busting with every number of dice, and when to bank your points.",
  keywords: [
    "how to play ten thousand dice game",
    "ten thousand dice game rules",
    "10000 dice game scoring",
    "ten thousand dice strategy",
    "push your luck dice game",
    "ten thousand dice game online with friends",
  ],

  updated: "2026-12-30",
  heroTagline: "Six dice, one question: stop now, or roll again?",
  totalTimeMinutes: 15,

  intro: [
    "Ten Thousand is a push-your-luck dice game. You roll six dice, set aside the ones that score, and then decide: bank what you have, or roll the rest for more. If a roll scores nothing, you lose everything you built up that turn.",
    "The rules take a couple of minutes to learn, and the scoring chart is short. The fun is in the decision. Everyone at the table knows you should have stopped at 600, and everyone watches you roll anyway.",
  ],

  history: [
    "Ten Thousand is a folk game, passed on by players rather than published by one company. It's named after its traditional target score, and it is very similar to Farkle.",
    "Because it spread by word of mouth, there is no single official rulebook. Scoring charts differ from one table to the next, especially for four or more of a kind, so it's worth agreeing on the chart before you roll. This page covers the rules used on ArcadeKit.",
  ],

  rules: {
    intro: "You need six dice and at least two players:",
    steps: [
      {
        name: "Agree on a target",
        text: "The classic target is 10,000 points. On ArcadeKit the host can also choose 5,000 or a quick 3,000. From 2 to 6 people can play.",
      },
      {
        name: "Roll all six dice",
        text: "On your turn, roll six dice and look for ones that score. A single 1 is worth 100 and a single 5 is worth 50. Other numbers need a combination.",
      },
      {
        name: "Set aside dice that score",
        text: "After every roll you must set aside at least one scoring die. You don't have to take all of them, but every die you set aside has to count toward the score.",
      },
      {
        name: "Know the combinations",
        text: "Three 1s score 1,000. Three of any other number score 100 times that number, so three 4s are worth 400. Four of a kind scores 1,000, five of a kind 2,000, and six of a kind 3,000. A straight from 1 to 6 scores 1,500, and so do three pairs. A combination has to come from one roll: dice you set aside earlier don't count toward it.",
      },
      {
        name: "Bank or roll again",
        text: "Bank to add the turn's points to your total and pass the dice. Or roll the dice you have left and try to add more.",
      },
      {
        name: "Watch out for a bust",
        text: "If a roll has no scoring dice at all, you bust. You lose the points from this turn, and play passes on. Points you banked on earlier turns are safe.",
      },
      {
        name: "Use hot dice",
        text: "If you set aside all six dice, you have hot dice: you can roll all six again and keep adding to the same turn. You can also bank instead.",
      },
      {
        name: "Play the last round",
        text: "When someone banks enough to reach the target, everyone else gets one last turn. Then the highest score wins, even if it belongs to someone who caught up at the end. A tie for first is a draw.",
      },
    ],
  },

  strategy: {
    intro: "You can't control the dice, but you can control how many you roll and what you risk:",
    tips: [
      {
        name: "Learn the odds of busting",
        text: "With these scoring rules, the chance that a roll scores nothing is about 2% with six dice, 8% with five, 16% with four, 28% with three, 44% with two, and 67% with one. The risk climbs quickly once you are down to three.",
      },
      {
        name: "Take fewer dice to keep more",
        text: "You don't have to set aside everything that scores. If your first roll gives you two 5s, setting aside just one leaves five dice to roll instead of four. You give up 50 points and cut your chance of busting from about 16% to 8%.",
      },
      {
        name: "Let the points decide",
        text: "Rolling two dice with 100 points at stake risks very little. The same roll with 1,500 at stake busts 44% of the time and usually adds only 50 or 100 points. The more you have, the better banking looks.",
      },
      {
        name: "Think twice before stopping on hot dice",
        text: "With all six dice back in your hand, you'll bust only about 2% of the time. Unless the points you already have win you the game, one more roll is usually worth it.",
      },
      {
        name: "Look at the scoreboard",
        text: "If you are well ahead, bank small, steady turns. If someone is about to reach the target, a careful 300 may not help you, so take more risk before the last round starts.",
      },
      {
        name: "Go for it on your last turn",
        text: "In the last round, second place is worth no more than last. Once someone has reached the target, there is no reason to bank a total that doesn't at least tie the leader.",
      },
    ],
  },

  variations: {
    intro: "House rules are part of this game. These are common ones to try at a real table:",
    items: [
      {
        name: "Minimum to get on the board",
        text: "Your first bank has to be worth at least a set amount, such as 500 points. Until then, you have to keep rolling. ArcadeKit doesn't use a minimum.",
      },
      {
        name: "Three busts in a row",
        text: "Bust on three turns in a row and you lose points from your total, often 1,000. It makes a cautious turn more tempting after two bad ones.",
      },
      {
        name: "Doubling of a kind",
        text: "Instead of flat scores, each extra matching die doubles the value of three of a kind. Three 4s are 400, four are 800, five are 1,600, and six are 3,200.",
      },
      {
        name: "Shorter or longer games",
        text: "Change the target to suit your time. 3,000 points makes a quick game, and 10,000 gives everyone time to recover from a bad start.",
      },
    ],
  },

  faq: [
    {
      question: "What scores in Ten Thousand?",
      answer:
        "Single 1s (100) and single 5s (50), three or more of a kind, a straight from 1 to 6 (1,500), and three pairs (1,500). A 2, 3, 4, or 6 on its own scores nothing.",
    },
    {
      question: "Do you have to set aside every scoring die?",
      answer:
        "No, just one or more after each roll. Leaving a scoring die behind means you have more dice for the next roll, but you give up its points for now.",
    },
    {
      question: "Can you add to three of a kind on a later roll?",
      answer:
        "Not in these rules. If you set aside three 4s and then roll another 4, that 4 scores nothing on its own. Combinations only count within a single roll.",
    },
    {
      question: "What are four 1s worth?",
      answer:
        "On ArcadeKit they are worth 1,100: three 1s for 1,000 and a single 1 for 100. That beats the 1,000 for four of a kind, and dice are always scored by their best combination.",
    },
    {
      question: "Does four of a kind and a pair count as three pairs?",
      answer:
        "Yes, on ArcadeKit it does, so 2-2-2-2-3-3 scores 1,500. Some groups don't allow it, so check first when you play in person.",
    },
    {
      question: "How many people can play Ten Thousand?",
      answer:
        "Two or more. ArcadeKit supports 2 to 6 players in a room, each on their own device. With more players you wait longer between turns, so a lower target helps.",
    },
    {
      question: "What happens if someone passes the target?",
      answer:
        "Everyone else gets exactly one more turn to beat them. You don't need to hit the target exactly, and the highest total at the end wins.",
    },
  ],

  gear: {
    intro: "To play in person you need six dice and something to write on:",
    items: [
      {
        name: "Set of six-sided dice",
        blurb: "Any six matching dice will do. Larger ones are easier to read across a table.",
        searchQuery: "standard six sided dice set",
      },
      {
        name: "Dice tray",
        blurb: "Keeps the dice on the table and the noise down.",
        searchQuery: "dice rolling tray",
      },
      {
        name: "Dice cup",
        blurb: "A simple way to shake and roll all six at once.",
        searchQuery: "leather dice cup",
      },
    ],
  },
};
