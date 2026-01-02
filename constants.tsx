
import React from 'react';
import { Suit, Rank, HandRank, PayoutInfo } from './types';

export const RANKS: Rank[] = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];

export const PAY_TABLE: PayoutInfo[] = [
  { rank: HandRank.ROYAL_FLUSH, payout: 250 },
  { rank: HandRank.STRAIGHT_FLUSH, payout: 50 },
  { rank: HandRank.FOUR_OF_A_KIND, payout: 25 },
  { rank: HandRank.FULL_HOUSE, payout: 9 },
  { rank: HandRank.FLUSH, payout: 6 },
  { rank: HandRank.STRAIGHT, payout: 4 },
  { rank: HandRank.THREE_OF_A_KIND, payout: 3 },
  { rank: HandRank.TWO_PAIR, payout: 2 },
  { rank: HandRank.PAIR_JACKS_OR_BETTER, payout: 1 },
];

export const getSuitIcon = (suit: Suit) => {
  switch (suit) {
    case 'hearts': return <span className="text-red-500">♥</span>;
    case 'diamonds': return <span className="text-red-500">♦</span>;
    case 'clubs': return <span className="text-slate-200">♣</span>;
    case 'spades': return <span className="text-slate-200">♠</span>;
  }
};

export const getRankValue = (rank: Rank): number => {
  if (rank === 'A') return 14;
  if (rank === 'K') return 13;
  if (rank === 'Q') return 12;
  if (rank === 'J') return 11;
  return parseInt(rank);
};
