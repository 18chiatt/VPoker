import { shuffle } from "lodash";

export const RANK = {
  Ace: 1,
  Two: 2,
  Three: 3,
  Four: 4,
  Five: 5,
  Six: 6,
  Seven: 7,
  Eight: 8,
  Nine: 9,
  Ten: 10,
  Jack: 11,
  Queen: 12,
  King: 13,
};

export type Rank = keyof typeof RANK;

const SUIT = {
  Hearts: 1,
  Clubs: 2,
  Spades: 3,
  Diamonds: 4,
};

export type Suit = keyof typeof SUIT;

export interface Card {
  suit: Suit;
  rank: Rank;
  type: "Card";
}

export const FACEDOWN_CARD = {
  type: "Facedown",
} satisfies FaceDownCard;

export type DisplayCard = Card | FaceDownCard;

type FaceDownCard = {
  type: "Facedown";
};

export interface Hand {
  active: Card[];
  deck: Card[];
  kept: Card[];
  drew: boolean;
}

const BASE_DECK: Card[] = [];
const ranks = Object.keys(RANK) as Rank[];
const suits = Object.keys(SUIT) as Suit[];

for (const suit of suits) {
  for (const rank of ranks) {
    BASE_DECK.push({ suit, rank, type: "Card" });
  }
}

export function createHand(): Hand {
  const deck = shuffle(BASE_DECK);
  // const active = deck.slice(0, 5)
  return { deck: deck.slice(5), active: [], kept: [], drew: false };
}

export function deal(hand: Hand) {
  const dealt = hand.deck.slice(0, 5);
  return {
    ...hand,
    active: dealt,
    deck: hand.deck.slice(5),
  };
}

export function draw(hand: Hand) {
  const drawDeck = [...hand.deck];
  const newActive: Card[] = [];
  for (const card of hand.active) {
    if (hand.kept.includes(card)) {
      newActive.push(card);
    } else {
      newActive.push(drawDeck.pop()!);
    }
  }
  return {
    ...hand,
    active: newActive,
    deck: drawDeck,
    drew: true,
  };
}

export function toggleHold(card: Card, hand: Hand): Hand {
  console.log("toggling", card, hand);
  const isIncludedAlready = hand.kept.includes(card);
  console.log("is included", isIncludedAlready);
  const newKept = isIncludedAlready
    ? hand.kept.filter((c) => c !== card)
    : [...hand.kept, card];
  return {
    ...hand,
    kept: newKept,
  };
}

type Lookup = {
  countOfRank: (rank: Rank) => number;
};

export function makeHandLookup(active: Card[]): Lookup {
  const counts = new Array(13).fill(0);
  for (const card of active) {
    counts[RANK[card.rank] - 1] += 1;
  }

  return {
    countOfRank: (rank: Rank) => {
      return counts[RANK[rank] - 1];
    },
  };
}

export const RESULTS = {
  ROYAL: {
    name: "Royal Flush!",
    payout: 250,
  },
  STRAIGHT_FLUSH: {
    name: "Straight Flush",
    payout: 50,
  },
  FOUR_OF_A_KIND: {
    name: "4 of a kind",
    payout: 25,
  },
  FULL_HOUSE: {
    name: "Full House",
    payout: 8,
  },
  FLUSH: {
    name: "Flush",
    payout: 5,
  },
  STRAIGHT: {
    name: "Straight",
    payout: 4,
  },
  THREE_OF_A_KIND: {
    name: "3 of a kind",
    payout: 3,
  },
  TWO_PAIR: {
    name: "2 pair",
    payout: 2,
  },
  JACKS_OR_BETTER: {
    name: "Jacks or Better",
    payout: 1,
  },
  LOSS: {
    name: "Total Loss",
    payout: 0,
  },
} as const;

export function identifyHand(active: Card[]) {
  const lookup = makeHandLookup(active);
  const handIsStraight = isStraight(active);
  const handIsFlush = isFlush(active);
  if (isRoyalFlush(active)) {
    return RESULTS.ROYAL;
  }

  if (isStraightFlush(handIsStraight, handIsFlush)) {
    return RESULTS.STRAIGHT_FLUSH;
  }
  const pairings = findPairings(active, lookup);
  if (pairings.quads) {
    return RESULTS.FOUR_OF_A_KIND;
  }
  if (pairings.trips && (pairings.jackOrBetterPair || pairings.pairs)) {
    return RESULTS.FULL_HOUSE;
  }

  if (handIsFlush) {
    return RESULTS.FLUSH;
  }
  if (handIsStraight) {
    return RESULTS.STRAIGHT;
  }
  if (pairings.trips) {
    return RESULTS.THREE_OF_A_KIND;
  }
  const pairCount = pairings.jackOrBetterPair + pairings.pairs;
  if (pairCount == 2) {
    return RESULTS.TWO_PAIR;
  }
  if (pairings.jackOrBetterPair) {
    return RESULTS.JACKS_OR_BETTER;
  }
  return RESULTS.LOSS;
}

function findPairings(active: Card[], lookup: Lookup) {
  const found = {
    pairs: 0,
    jackOrBetterPair: 0,
    trips: false,
    quads: false,
  };
  const searched = new Array(13).fill(false);
  for (const card of active) {
    if (searched[RANK[card.rank]]) {
      continue;
    }
    searched[RANK[card.rank]] = true;
    const count = lookup.countOfRank(card.rank);
    if (count === 1) {
      continue;
    }
    if (count === 2) {
      // am I jacks or better?
      const isJacksOrBetter = RANK[card.rank] >= RANK.Jack;
      if (isJacksOrBetter) {
        found.jackOrBetterPair += 1;
      } else {
        found.pairs += 1;
      }
      continue;
    }
    if (count === 3) {
      found.trips = true;
      continue;
    }
    if (count === 4) {
      found.quads = true;
    }
  }
  return found;
}

function isStraight(active: Card[]) {
  const sorted = active
    .toSorted((a, b) => RANK[a.rank] - RANK[b.rank])
    .map((c) => RANK[c.rank]);
  if (
    sorted[0] === RANK.Ace &&
    sorted[4] === RANK.King &&
    sorted[3] === RANK.Queen &&
    sorted[2] === RANK.Jack
  ) {
    return true;
  }

  return sorted.every(
    (curr, index) => index === 0 || curr === sorted[index - 1] + 1,
  );
}

function isFlush(active: Card[]) {
  return active.every((card) => card.suit === active[0].suit);
}

function isRoyalFlush(active: Card[]) {
  console.log(
    active,
    active.map((c) => RANK[c.rank]),
    active.map(
      (card) =>
        card.suit === active[0].suit &&
        (RANK[card.rank] > RANK.Nine || card.rank === "Ace"),
    ),
  );
  return active.every(
    (card) =>
      card.suit === active[0].suit &&
      (RANK[card.rank] > RANK.Nine || card.rank === "Ace"),
  );
}

function isStraightFlush(handIsStraight: boolean, handIsFlush: boolean) {
  return handIsStraight && handIsFlush;
}
