
import React, { useState } from 'react';
import { Card, Rank, Suit } from '../types';
import { RANKS, SUITS, getSuitIcon } from '../constants';
import PokerCard from './PokerCard';

interface SimulatorProps {
  onAnalyze: (hand: Card[]) => void;
}

const Simulator: React.FC<SimulatorProps> = ({ onAnalyze }) => {
  const [selectedHand, setSelectedHand] = useState<(Card | null)[]>([null, null, null, null, null]);
  const [activeSlot, setActiveSlot] = useState<number>(0);

  const addCard = (rank: Rank, suit: Suit) => {
    const newCard: Card = { rank, suit, id: `${rank}-${suit}` };
    const hand = [...selectedHand];
    
    // Check if card is already in hand
    if (hand.some(c => c?.id === newCard.id)) return;

    hand[activeSlot] = newCard;
    setSelectedHand(hand);
    setActiveSlot((activeSlot + 1) % 5);
  };

  const clearSlot = (index: number) => {
    const hand = [...selectedHand];
    hand[index] = null;
    setSelectedHand(hand);
    setActiveSlot(index);
  };

  const isValidHand = selectedHand.every(c => c !== null);

  return (
    <div className="space-y-8 bg-slate-900/50 p-6 rounded-3xl border border-slate-800 shadow-inner">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-slate-200">Hand Constructor</h2>
        <p className="text-slate-400 text-sm mt-1">Select 5 unique cards to analyze strategy</p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 py-4">
        {selectedHand.map((card, i) => (
          <div key={i} className="relative group">
            <PokerCard 
              card={card} 
              onClick={() => setActiveSlot(i)}
              held={activeSlot === i}
              disabled={false}
            />
            {card && (
              <button 
                onClick={() => clearSlot(i)}
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
              >
                ×
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 bg-slate-800/50 p-6 rounded-2xl">
        <div className="space-y-4">
           <h3 className="text-slate-400 font-semibold text-xs uppercase tracking-widest">Select Suit</h3>
           <div className="flex gap-4">
             {SUITS.map(s => (
               <div key={s} className="flex-1 flex flex-col items-center gap-2">
                 <div className="flex flex-wrap gap-2 justify-center">
                   {RANKS.map(r => {
                     const isSelected = selectedHand.some(c => c?.id === `${r}-${s}`);
                     return (
                       <button
                         key={`${r}-${s}`}
                         disabled={isSelected}
                         onClick={() => addCard(r, s)}
                         className={`
                           w-8 h-10 md:w-10 md:h-12 rounded flex flex-col items-center justify-center text-xs font-bold transition-all
                           ${isSelected ? 'bg-slate-700 text-slate-500 opacity-50' : 'bg-white text-slate-900 hover:scale-110 active:scale-95'}
                         `}
                       >
                         <span>{r}</span>
                         <span className="text-[10px]">{getSuitIcon(s)}</span>
                       </button>
                     );
                   })}
                 </div>
               </div>
             ))}
           </div>
        </div>
      </div>

      <div className="flex justify-center">
        <button
          disabled={!isValidHand}
          onClick={() => onAnalyze(selectedHand as Card[])}
          className={`
            px-8 py-3 rounded-xl font-bold text-lg shadow-xl transition-all
            ${isValidHand 
              ? 'bg-blue-600 hover:bg-blue-500 text-white hover:scale-105' 
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'}
          `}
        >
          Analyze This Hand
        </button>
      </div>
    </div>
  );
};

export default Simulator;
