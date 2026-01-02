
import { Card, HandRank, Rank, Suit, StrategyAdvice } from '../types';
import { PAY_TABLE, getRankValue } from '../constants';

export const createDeck = (): Card[] => {
  const suits: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
  const ranks: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
  const deck: Card[] = [];
  suits.forEach(suit => {
    ranks.forEach(rank => {
      deck.push({ suit, rank, id: `${rank}-${suit}` });
    });
  });
  return deck.sort(() => Math.random() - 0.5);
};

export const evaluateHand = (hand: Card[]): HandRank | null => {
  if (hand.length !== 5) return null;

  const counts: Record<string, number> = {};
  const suitCounts: Record<string, number> = {};
  const values = hand.map(c => getRankValue(c.rank)).sort((a, b) => a - b);

  hand.forEach(c => {
    counts[c.rank] = (counts[c.rank] || 0) + 1;
    suitCounts[c.suit] = (suitCounts[c.suit] || 0) + 1;
  });

  const isFlush = Object.values(suitCounts).some(v => v === 5);
  
  // Straight detection including A-low
  let isStraight = false;
  const uniqueValues = Array.from(new Set(values));
  if (uniqueValues.length === 5) {
    if (values[4] - values[0] === 4) isStraight = true;
    // A-2-3-4-5
    if (values[4] === 14 && values[0] === 2 && values[1] === 3 && values[2] === 4 && values[3] === 5) isStraight = true;
  }

  const countValues = Object.values(counts).sort((a, b) => b - a);

  if (isFlush && isStraight) {
    return values[4] === 14 && values[0] === 10 ? HandRank.ROYAL_FLUSH : HandRank.STRAIGHT_FLUSH;
  }
  if (countValues[0] === 4) return HandRank.FOUR_OF_A_KIND;
  if (countValues[0] === 3 && countValues[1] === 2) return HandRank.FULL_HOUSE;
  if (isFlush) return HandRank.FLUSH;
  if (isStraight) return HandRank.STRAIGHT;
  if (countValues[0] === 3) return HandRank.THREE_OF_A_KIND;
  if (countValues[0] === 2 && countValues[1] === 2) return HandRank.TWO_PAIR;
  
  if (countValues[0] === 2) {
    const pairRank = Object.keys(counts).find(r => counts[r] === 2);
    if (pairRank && ['J', 'Q', 'K', 'A'].includes(pairRank)) {
      return HandRank.PAIR_JACKS_OR_BETTER;
    }
  }

  return HandRank.HIGH_CARD;
};

// Advanced Strategy Logic for "Jacks or Better"
export const getBestHoldAdvice = (hand: Card[]): StrategyAdvice[] => {
  const currentRank = evaluateHand(hand);
  const advices: StrategyAdvice[] = [];

  // Helper to find indices
  const getIndicesByRank = (rank: string) => hand.map((c, i) => c.rank === rank ? i : -1).filter(i => i !== -1);
  const getHighCardIndices = () => hand.map((c, i) => ['J', 'Q', 'K', 'A'].includes(c.rank) ? i : -1).filter(i => i !== -1);

  // 1. OPTIMAL STRATEGY (Simplified version of professional charts)
  let optimal: StrategyAdvice | null = null;
  
  if (currentRank && [HandRank.ROYAL_FLUSH, HandRank.STRAIGHT_FLUSH, HandRank.FOUR_OF_A_KIND, HandRank.FULL_HOUSE, HandRank.FLUSH, HandRank.STRAIGHT].includes(currentRank)) {
    optimal = { strategyName: "Optimal", holdIndices: [0, 1, 2, 3, 4], description: "Hold the winning pat hand." };
  } else {
    // Check for 4 to Royal
    const suitCounts: Record<string, number[]> = {};
    hand.forEach((c, i) => { if (!suitCounts[c.suit]) suitCounts[c.suit] = []; suitCounts[c.suit].push(i); });
    for (const suit in suitCounts) {
      const indices = suitCounts[suit];
      const royalRanks = ['10', 'J', 'Q', 'K', 'A'];
      const matches = indices.filter(idx => royalRanks.includes(hand[idx].rank));
      if (matches.length === 4) optimal = { strategyName: "Optimal", holdIndices: matches, description: "4 to a Royal Flush." };
    }

    if (!optimal && currentRank === HandRank.THREE_OF_A_KIND) {
      const counts: Record<string, number> = {};
      hand.forEach(c => counts[c.rank] = (counts[c.rank] || 0) + 1);
      const tripleRank = Object.keys(counts).find(r => counts[r] === 3);
      optimal = { strategyName: "Optimal", holdIndices: getIndicesByRank(tripleRank!), description: "Three of a kind." };
    }

    if (!optimal && currentRank === HandRank.TWO_PAIR) {
      const counts: Record<string, number> = {};
      hand.forEach(c => counts[c.rank] = (counts[c.rank] || 0) + 1);
      const indices = hand.map((c, i) => counts[c.rank] === 2 ? i : -1).filter(i => i !== -1);
      optimal = { strategyName: "Optimal", holdIndices: indices, description: "Two Pair." };
    }

    if (!optimal) {
      const counts: Record<string, number> = {};
      hand.forEach(c => counts[c.rank] = (counts[c.rank] || 0) + 1);
      const pairRank = Object.keys(counts).find(r => counts[r] === 2);
      if (pairRank) optimal = { strategyName: "Optimal", holdIndices: getIndicesByRank(pairRank), description: "Hold the pair." };
    }

    if (!optimal) {
      const highCards = getHighCardIndices();
      if (highCards.length > 0) optimal = { strategyName: "Optimal", holdIndices: highCards, description: "Hold high cards." };
    }
  }

  if (optimal) advices.push(optimal);

  // 2. AGGRESSIVE (Jackpot Hunting)
  // Always looks for Royal or Straight Flush even if it breaks small wins
  let aggressive: StrategyAdvice | null = null;
  const suitCounts: Record<string, number[]> = {};
  hand.forEach((c, i) => { if (!suitCounts[c.suit]) suitCounts[c.suit] = []; suitCounts[c.suit].push(i); });
  for (const suit in suitCounts) {
    const indices = suitCounts[suit];
    if (indices.length >= 3) {
      const royalRanks = ['10', 'J', 'Q', 'K', 'A'];
      const matches = indices.filter(idx => royalRanks.includes(hand[idx].rank));
      if (matches.length >= 3) {
        aggressive = { strategyName: "Aggressive", holdIndices: matches, description: `${matches.length} to a Royal Flush. Go big!` };
        break;
      }
    }
  }
  if (aggressive) advices.push(aggressive);

  // 3. CONSERVATIVE (Simple)
  // Focus on guaranteed returns
  if (currentRank && currentRank !== HandRank.HIGH_CARD) {
    advices.push({
      strategyName: "Conservative",
      holdIndices: [0, 1, 2, 3, 4],
      description: "A bird in the hand is worth two in the bush. Hold current win."
    });
  } else {
    advices.push({
        strategyName: "Conservative",
        holdIndices: getHighCardIndices(),
        description: "Hold any J or better to try and break even."
    });
  }

  // Fallback
  if (advices.length === 0) {
    advices.push({ strategyName: "Basic", holdIndices: [], description: "Redeal everything." });
  }

  return advices;
};
