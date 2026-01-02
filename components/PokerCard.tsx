
import React from 'react';
import { Card } from '../types';
import { getSuitIcon } from '../constants';

interface PokerCardProps {
  card: Card | null;
  held?: boolean;
  onClick?: () => void;
  disabled?: boolean;
}

const PokerCard: React.FC<PokerCardProps> = ({ card, held, onClick, disabled }) => {
  if (!card) {
    return (
      <div className="w-24 h-36 md:w-32 md:h-48 bg-slate-900 rounded-2xl border-2 border-slate-800 flex items-center justify-center animate-pulse">
        <div className="w-12 h-20 bg-slate-800 rounded-lg opacity-40"></div>
      </div>
    );
  }

  const isRed = card.suit === 'hearts' || card.suit === 'diamonds';

  return (
    <div 
      onClick={!disabled ? onClick : undefined}
      className={`
        poker-card relative w-24 h-36 md:w-32 md:h-48 rounded-2xl border-4 
        ${held 
          ? 'bg-yellow-50 border-yellow-400 scale-105 shadow-[0_0_30px_rgba(234,179,8,0.4)] ring-4 ring-yellow-400/20' 
          : 'bg-white border-slate-200 shadow-xl'} 
        flex flex-col p-3 select-none cursor-pointer overflow-hidden transition-all duration-300
        ${disabled ? 'cursor-default opacity-90' : 'hover:z-10'}
      `}
    >
      <div className="flex justify-between items-start">
        <div className="flex flex-col items-center">
          <div className={`text-xl md:text-3xl font-black leading-none ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
            {card.rank}
          </div>
          <div className="text-xl md:text-2xl -mt-1">
            {getSuitIcon(card.suit)}
          </div>
        </div>
      </div>

      <div className="flex-grow flex items-center justify-center text-5xl md:text-7xl opacity-10 select-none">
        {getSuitIcon(card.suit)}
      </div>

      <div className="flex justify-end items-end rotate-180">
         <div className="flex flex-col items-center">
          <div className={`text-xl md:text-3xl font-black leading-none ${isRed ? 'text-red-600' : 'text-slate-900'}`}>
            {card.rank}
          </div>
          <div className="text-xl md:text-2xl -mt-1">
            {getSuitIcon(card.suit)}
          </div>
        </div>
      </div>

      {held && (
        <div className="absolute top-2 right-2">
          <div className="bg-yellow-400 text-slate-950 font-black text-[10px] px-1.5 py-0.5 rounded shadow-sm">
            HELD
          </div>
        </div>
      )}
      
      {held && (
        <div className="absolute inset-0 border-4 border-yellow-400/50 rounded-2xl animate-pulse pointer-events-none"></div>
      )}
    </div>
  );
};

export default PokerCard;
