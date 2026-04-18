import { describe, expect, test } from "vitest";
import {
  identifyHand,
  makeHandLookup,
  RANK,
  RESULTS,
  type Card,
  type Rank,
  type Suit,
} from "./deck";

describe("lookup to be correct", () => {
  test("Recognizes quads", () => {
    const active: Card[] = [
      { rank: "Ace", suit: "Clubs", type: "Card" },
      { rank: "Ace", suit: "Diamonds", type: "Card" },
      { rank: "Ace", suit: "Spades", type: "Card" },
      { rank: "Ace", suit: "Hearts", type: "Card" },
      { rank: "Two", suit: "Clubs", type: "Card" },
    ];
    const lookup = makeHandLookup(active);
    expect(lookup.countOfRank("Ace")).toBe(4);
    for (const rank of rankExcept("Ace", "Two")) {
      expect(lookup.countOfRank(rank)).toBe(0);
    }
  });

  test("regonizes trips", () => {
    const active: Card[] = [
      { rank: "Ace", suit: "Clubs", type: "Card" },
      { rank: "Ace", suit: "Diamonds", type: "Card" },
      { rank: "Ace", suit: "Spades", type: "Card" },
      { rank: "Two", suit: "Hearts", type: "Card" },
      { rank: "Two", suit: "Clubs", type: "Card" },
    ];
    const lookup = makeHandLookup(active);
    expect(lookup.countOfRank("Ace")).toBe(3);
    expect(lookup.countOfRank("Two")).toBe(2);
    for (const rank of rankExcept("Ace", "Two")) {
      expect(lookup.countOfRank(rank)).toBe(0);
    }
  });

  test("regonizes Pairs", () => {
    const active: Card[] = [
      { rank: "Ace", suit: "Clubs", type: "Card" },
      { rank: "Ace", suit: "Diamonds", type: "Card" },
      { rank: "Three", suit: "Spades", type: "Card" },
      { rank: "Two", suit: "Hearts", type: "Card" },
      { rank: "Two", suit: "Clubs", type: "Card" },
    ];
    const lookup = makeHandLookup(active);
    expect(lookup.countOfRank("Ace")).toBe(2);
    expect(lookup.countOfRank("Two")).toBe(2);
    expect(lookup.countOfRank("Three")).toBe(1);
    for (const rank of rankExcept("Ace", "Two", "Three")) {
      expect(lookup.countOfRank(rank)).toBe(0);
    }
  });
});

describe("findHandValue", () => {
  test("identifies royal flush", () => {
    const active: Card[] = [
      { rank: "Ace", suit: "Clubs", type: "Card" },
      { rank: "King", suit: "Clubs", type: "Card" },
      { rank: "Queen", suit: "Clubs", type: "Card" },
      { rank: "Jack", suit: "Clubs", type: "Card" },
      { rank: "Ten", suit: "Clubs", type: "Card" },
    ];
    const result = identifyHand(active);
    expect(result).toBe(RESULTS.ROYAL);
  });

  test("identifies Straight flush", () => {
    for (const suit of suits()) {
      const active: Card[] = [
        { rank: "Ace", suit, type: "Card" },
        { rank: "Two", suit, type: "Card" },
        { rank: "Three", suit, type: "Card" },
        { rank: "Four", suit, type: "Card" },
        { rank: "Five", suit, type: "Card" },
      ];
      const result = identifyHand(active);
      expect(result).toBe(RESULTS.STRAIGHT_FLUSH);
    }
  });

  test("identifies quads", () => {
    for (const rank of ranks()) {
      const active: Card[] = [
        { rank: rank, suit: "Clubs", type: "Card" },
        { rank: rank, suit: "Diamonds", type: "Card" },
        { rank: rank, suit: "Hearts", type: "Card" },
        { rank: rank, suit: "Spades", type: "Card" },
        { rank: otherRank(rank), suit: "Hearts", type: "Card" },
      ];
      const result = identifyHand(active);
      expect(result).toBe(RESULTS.FOUR_OF_A_KIND);
    }
  });

  test("identifies full house", () => {
    for (const rank of ranks()) {
      const active: Card[] = [
        { rank: rank, suit: "Clubs", type: "Card" },
        { rank: rank, suit: "Diamonds", type: "Card" },
        { rank: rank, suit: "Hearts", type: "Card" },
        { rank: otherRank(rank), suit: "Spades", type: "Card" },
        { rank: otherRank(rank), suit: "Hearts", type: "Card" },
      ];
      const result = identifyHand(active);
      expect(result).toBe(RESULTS.FULL_HOUSE);
    }
  });

  test("identifies tRIPS", () => {
    for (const rank of ranks()) {
      const active: Card[] = [
        { rank: rank, suit: "Clubs", type: "Card" },
        { rank: rank, suit: "Diamonds", type: "Card" },
        { rank: rank, suit: "Hearts", type: "Card" },
        { rank: otherOtherRank(rank), suit: "Spades", type: "Card" },
        { rank: otherRank(rank), suit: "Hearts", type: "Card" },
      ];
      const result = identifyHand(active);
      expect(result).toBe(RESULTS.THREE_OF_A_KIND);
    }
  });

  test("identifies Two Pair", () => {
    for (const rank of ranks()) {
      const active: Card[] = [
        { rank: rank, suit: "Clubs", type: "Card" },
        { rank: rank, suit: "Diamonds", type: "Card" },
        { rank: otherOtherRank(rank), suit: "Hearts", type: "Card" },
        { rank: otherRank(rank), suit: "Spades", type: "Card" },
        { rank: otherRank(rank), suit: "Hearts", type: "Card" },
      ];
      const result = identifyHand(active);
      expect(result).toBe(RESULTS.TWO_PAIR);
    }
  });

  test("identifies JacksOrBetter", () => {
    const active: Card[] = [
      { rank: "Jack", suit: "Clubs", type: "Card" },
      { rank: "Jack", suit: "Diamonds", type: "Card" },
      { rank: "Two", suit: "Hearts", type: "Card" },
      { rank: "Three", suit: "Spades", type: "Card" },
      { rank: "Four", suit: "Hearts", type: "Card" },
    ];
    const result = identifyHand(active);
    expect(result).toBe(RESULTS.JACKS_OR_BETTER);
  });

  test("identifies Loss", () => {
    const active: Card[] = [
      { rank: "King", suit: "Clubs", type: "Card" },
      { rank: "Jack", suit: "Diamonds", type: "Card" },
      { rank: "Two", suit: "Hearts", type: "Card" },
      { rank: "Three", suit: "Spades", type: "Card" },
      { rank: "Four", suit: "Hearts", type: "Card" },
    ];
    const result = identifyHand(active);
    expect(result).toBe(RESULTS.LOSS);
  });
});

function otherRank(rank: Rank): Rank {
  if (rank === "Ace") {
    return "King";
  }
  return "Ace";
}

function otherOtherRank(rank: Rank): Rank {
  if (rank === "Three") {
    return "Two";
  }
  return "Three";
}

function suits() {
  return ["Diamonds", "Hearts", "Spades", "Clubs"] satisfies Suit[];
}

function ranks() {
  return Object.keys(RANK) as Rank[];
}

function rankExcept(...args: Rank[]) {
  return (Object.keys(RANK) as Rank[]).filter(
    (curr: Rank) => !args.includes(curr),
  );
}
