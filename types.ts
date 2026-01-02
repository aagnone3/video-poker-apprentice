
export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank = '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K' | 'A';

export interface Card {
  suit: Suit;
  rank: Rank;
  id: string;
}

export enum HandRank {
  HIGH_CARD = 'High Card',
  PAIR_JACKS_OR_BETTER = 'Jacks or Better',
  TWO_PAIR = 'Two Pair',
  THREE_OF_A_KIND = '3 of a Kind',
  STRAIGHT = 'Straight',
  FLUSH = 'Flush',
  FULL_HOUSE = 'Full House',
  FOUR_OF_A_KIND = '4 of a Kind',
  STRAIGHT_FLUSH = 'Straight Flush',
  ROYAL_FLUSH = 'Royal Flush'
}

export interface PayoutInfo {
  rank: HandRank;
  payout: number;
}

export interface StrategyAdvice {
  strategyName: string;
  holdIndices: number[];
  expectedValue?: number;
  description: string;
}

export interface GameState {
  hand: Card[];
  heldIndices: boolean[];
  deck: Card[];
  credits: number;
  bet: number;
  phase: 'deal' | 'draw' | 'result';
  lastResult?: HandRank;
  lastPayout?: number;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}
