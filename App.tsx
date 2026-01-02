
import React, { useState, useEffect, useCallback } from 'react';
import { Card, GameState, HandRank, StrategyAdvice } from './types';
import { createDeck, evaluateHand, getBestHoldAdvice } from './services/pokerEngine';
// Added getSuitIcon to the imports
import { PAY_TABLE, getSuitIcon } from './constants';
import PokerCard from './components/PokerCard';
import ChatInterface from './components/ChatInterface';
import Simulator from './components/Simulator';

const INITIAL_CREDITS = 1000;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    hand: [],
    heldIndices: [false, false, false, false, false],
    deck: [],
    credits: INITIAL_CREDITS,
    bet: 5,
    phase: 'deal'
  });

  const [mode, setMode] = useState<'play' | 'simulate'>('play');
  const [advice, setAdvice] = useState<StrategyAdvice[]>([]);

  // Calculate advice whenever hand changes
  useEffect(() => {
    if (gameState.hand.length === 5) {
      setAdvice(getBestHoldAdvice(gameState.hand));
    }
  }, [gameState.hand]);

  const handleDeal = useCallback(() => {
    if (gameState.credits < gameState.bet) {
      alert("Not enough credits!");
      return;
    }

    const deck = createDeck();
    const hand = deck.slice(0, 5);
    const remainingDeck = deck.slice(5);

    setGameState(prev => ({
      ...prev,
      hand,
      deck: remainingDeck,
      heldIndices: [false, false, false, false, false],
      phase: 'draw',
      credits: prev.credits - prev.bet,
      lastResult: undefined,
      lastPayout: undefined
    }));
  }, [gameState.credits, gameState.bet]);

  const handleDraw = useCallback(() => {
    let currentDeck = [...gameState.deck];
    const newHand = [...gameState.hand];

    gameState.heldIndices.forEach((held, i) => {
      if (!held) {
        newHand[i] = currentDeck.pop()!;
      }
    });

    const result = evaluateHand(newHand);
    const payoutInfo = PAY_TABLE.find(p => p.rank === result);
    const winAmount = (payoutInfo?.payout || 0) * gameState.bet;

    setGameState(prev => ({
      ...prev,
      hand: newHand,
      deck: currentDeck,
      phase: 'result',
      lastResult: result || undefined,
      lastPayout: winAmount,
      credits: prev.credits + winAmount
    }));
  }, [gameState]);

  const toggleHold = (index: number) => {
    if (gameState.phase !== 'draw') return;
    const newHolds = [...gameState.heldIndices];
    newHolds[index] = !newHolds[index];
    setGameState(prev => ({ ...prev, heldIndices: newHolds }));
  };

  const handleSimulateAnalysis = (hand: Card[]) => {
    setGameState(prev => ({
      ...prev,
      hand: hand,
      heldIndices: [false, false, false, false, false],
      phase: 'draw'
    }));
  };

  const applyAdvice = (indices: number[]) => {
    const newHolds = [false, false, false, false, false];
    indices.forEach(idx => newHolds[idx] = true);
    setGameState(prev => ({ ...prev, heldIndices: newHolds }));
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-slate-950 text-slate-100 p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-7xl flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
        <div className="flex items-center gap-4">
          <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-900/40">
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-white"><path d="M7 19H4.8c-.44 0-.8-.36-.8-.8V4.8c0-.44.36-.8.8-.8H19.2c.44 0 .8.36.8.8v2.2M7 19c.44 0 .8.36.8.8v2.2M7 19h12.2c.44 0 .8-.36.8-.8V7m-13 12h12.2c.44 0 .8-.36.8-.8V7"/><path d="M14 10h4"/><path d="M14 14h4"/><path d="M14 18h4"/><path d="M7 10h4"/><path d="M7 14h4"/><path d="M7 18h4"/></svg>
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-black bg-gradient-to-r from-yellow-400 via-white to-yellow-600 bg-clip-text text-transparent italic tracking-tight">
              POKER MASTER
            </h1>
            <p className="text-blue-500 text-xs font-bold tracking-[0.3em] uppercase">The Ultimate Trainer</p>
          </div>
        </div>
        
        <div className="flex gap-2 bg-slate-900 p-1.5 rounded-2xl border border-slate-800">
           <button 
             onClick={() => setMode('play')}
             className={`px-6 py-2.5 rounded-xl font-black text-sm transition-all flex items-center gap-2 ${mode === 'play' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M14.5 21a4.5 4.5 0 0 1-4.5-4.5V12a1 1 0 0 1 1-1h3.707l2-2h.793a1 1 0 0 1 1 1v7.5a4.5 4.5 0 0 1-4.5 4.5z"/><path d="M4.5 13A4.5 4.5 0 0 1 9 8.5V4a1 1 0 0 1 1-1h3.707l2 2h.793a1 1 0 0 1 1 1v3.5a4.5 4.5 0 0 1-4.5 4.5z"/></svg>
             PLAY GAME
           </button>
           <button 
             onClick={() => setMode('simulate')}
             className={`px-6 py-2.5 rounded-xl font-black text-sm transition-all flex items-center gap-2 ${mode === 'simulate' ? 'bg-blue-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
           >
             <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>
             SIMULATOR
           </button>
        </div>
      </header>

      <main className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Pay Table & Gameplay */}
        <div className="lg:col-span-8 space-y-10">
          
          {/* Classic Pay Table Grid */}
          <div className="bg-slate-900 rounded-3xl border-2 border-slate-800 overflow-hidden shadow-2xl">
            <div className="bg-slate-800/50 p-4 border-b border-slate-800 flex justify-between items-center">
              <span className="font-black text-slate-400 text-xs tracking-widest uppercase">Pay Table - 9/6 Jacks or Better</span>
              <div className="flex items-center gap-2">
                <span className="text-yellow-500 text-xs font-bold">COINS BET:</span>
                <span className="bg-yellow-500 text-slate-950 font-black px-2 py-0.5 rounded text-sm">{gameState.bet}</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-800">
              {PAY_TABLE.map((item, idx) => (
                <div 
                  key={idx} 
                  className={`flex justify-between items-center p-4 transition-all duration-300 ${gameState.lastResult === item.rank ? 'bg-blue-600 text-white font-bold scale-105 z-10 shadow-2xl ring-2 ring-white/20' : 'bg-slate-900 text-slate-400'}`}
                >
                  <span className="text-sm font-bold truncate pr-2 uppercase tracking-tighter">{item.rank}</span>
                  <span className={`text-lg font-black mono ${gameState.lastResult === item.rank ? 'text-white' : 'text-yellow-500'}`}>
                    {item.payout * gameState.bet}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {mode === 'play' ? (
            <div className="space-y-12">
              {/* Cards Area */}
              <div className="relative group">
                <div className="absolute -inset-10 bg-blue-500/5 blur-3xl rounded-full opacity-50 group-hover:opacity-100 transition-opacity"></div>
                <div className="flex justify-center gap-3 md:gap-5 relative">
                  {gameState.hand.length > 0 ? (
                    gameState.hand.map((card, i) => (
                      <PokerCard 
                        key={i} 
                        card={card} 
                        held={gameState.heldIndices[i]} 
                        onClick={() => toggleHold(i)}
                        disabled={gameState.phase !== 'draw'}
                      />
                    ))
                  ) : (
                    [0, 1, 2, 3, 4].map((_, i) => <PokerCard key={i} card={null} />)
                  )}
                  
                  {/* Result Message */}
                  {gameState.phase === 'result' && gameState.lastResult && (
                    <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex flex-col items-center animate-in fade-in slide-in-from-bottom-4">
                       <span className={`text-4xl md:text-5xl font-black drop-shadow-2xl italic tracking-tighter ${gameState.lastPayout! > 0 ? 'text-yellow-400' : 'text-slate-700'}`}>
                         {gameState.lastResult === HandRank.HIGH_CARD ? 'NO PAIR' : gameState.lastResult}
                       </span>
                       {gameState.lastPayout! > 0 && (
                         <span className="bg-yellow-500 text-slate-950 px-4 py-1 rounded-full font-black text-sm mt-2 shadow-xl">
                           WON {gameState.lastPayout} CREDITS
                         </span>
                       )}
                    </div>
                  )}
                </div>
              </div>

              {/* Console / Controls */}
              <div className="bg-slate-900 p-8 rounded-[3rem] border-2 border-slate-800 shadow-2xl flex flex-col items-center gap-8">
                <div className="flex items-center justify-between w-full max-w-xl">
                   <div className="space-y-1">
                     <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] text-center">Your Credits</p>
                     <p className="text-4xl font-black text-blue-500 mono tracking-tighter">${gameState.credits}</p>
                   </div>
                   
                   <div className="h-12 w-px bg-slate-800"></div>

                   <div className="space-y-1">
                     <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] text-center">Bet Amount</p>
                     <div className="flex items-center gap-4">
                        <button 
                          disabled={gameState.phase !== 'deal' || gameState.bet <= 1}
                          onClick={() => setGameState(prev => ({ ...prev, bet: prev.bet - 1 }))}
                          className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-slate-700 disabled:opacity-30 transition-all active:scale-90"
                        ><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12h14"/></svg></button>
                        <p className="text-4xl font-black text-yellow-500 mono tracking-tighter">{gameState.bet}</p>
                        <button 
                          disabled={gameState.phase !== 'deal' || gameState.bet >= 5}
                          onClick={() => setGameState(prev => ({ ...prev, bet: prev.bet + 1 }))}
                          className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center hover:bg-slate-700 disabled:opacity-30 transition-all active:scale-90"
                        ><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M12 5v14M5 12h14"/></svg></button>
                     </div>
                   </div>
                </div>

                <div className="w-full max-w-md">
                   {gameState.phase === 'deal' || gameState.phase === 'result' ? (
                     <button 
                       onClick={handleDeal}
                       className="w-full py-6 bg-blue-600 hover:bg-blue-500 text-white font-black text-2xl rounded-2xl shadow-[0_15px_40px_rgba(37,99,235,0.4)] transition-all hover:scale-[1.02] active:scale-95 border-b-8 border-blue-800"
                     >
                       DEAL HAND
                     </button>
                   ) : (
                     <button 
                       onClick={handleDraw}
                       className="w-full py-6 bg-green-600 hover:bg-green-500 text-white font-black text-2xl rounded-2xl shadow-[0_15px_40px_rgba(22,163,74,0.4)] transition-all hover:scale-[1.02] active:scale-95 border-b-8 border-green-800"
                     >
                       DRAW CARDS
                     </button>
                   )}
                </div>
              </div>
            </div>
          ) : (
            <Simulator onAnalyze={handleSimulateAnalysis} />
          )}

          {/* Expanded Advice Section */}
          <div className="bg-slate-900 border-2 border-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-500/10 rounded-xl flex items-center justify-center border border-yellow-500/20">
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-yellow-500"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
                </div>
                <h3 className="text-2xl font-black italic tracking-tight">STRATEGY ENGINE</h3>
              </div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Multiple Strategies Found</span>
            </div>
            
            {gameState.hand.length === 5 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {advice.map((adv, idx) => (
                  <div 
                    key={idx} 
                    className="group bg-slate-800/30 p-5 rounded-2xl border border-slate-800 hover:border-blue-500/30 transition-all flex flex-col gap-4"
                  >
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest ${
                          adv.strategyName === 'Optimal' ? 'bg-blue-600 text-white' : 
                          adv.strategyName === 'Aggressive' ? 'bg-red-600 text-white' : 
                          'bg-slate-700 text-slate-300'
                        }`}>
                          {adv.strategyName}
                        </span>
                        <h4 className="font-bold text-slate-100 text-lg leading-tight">{adv.description}</h4>
                      </div>
                    </div>
                    
                    <div className="bg-slate-950/50 p-3 rounded-xl border border-slate-800/50">
                      <p className="text-xs text-slate-500 font-bold uppercase mb-1">Hold Indices</p>
                      <div className="flex gap-1.5">
                        {adv.holdIndices.length === 0 ? (
                          <span className="text-sm font-bold text-red-400">DISCARD ALL</span>
                        ) : adv.holdIndices.map(i => (
                          <span key={i} className="bg-blue-500/10 text-blue-400 px-2 py-1 rounded text-xs font-black border border-blue-500/20">
                            {/* Fixed the reference error by using imported getSuitIcon */}
                            {gameState.hand[i].rank}{getSuitIcon(gameState.hand[i].suit)}
                          </span>
                        ))}
                      </div>
                    </div>

                    {gameState.phase === 'draw' && (
                      <button 
                        onClick={() => applyAdvice(adv.holdIndices)}
                        className="w-full bg-slate-800 group-hover:bg-blue-600 text-slate-300 group-hover:text-white font-bold py-2.5 rounded-xl text-sm transition-all"
                      >
                        Apply Strategy
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-slate-600 border-2 border-dashed border-slate-800 rounded-2xl">
                <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" className="mb-4 opacity-20"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
                <p className="font-bold">Deal a hand to generate strategy comparisons.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: AI Chat */}
        <div className="lg:col-span-4 h-[600px] lg:h-[900px] sticky top-8">
          <ChatInterface 
            currentHand={gameState.hand} 
            currentRank={evaluateHand(gameState.hand)} 
          />
        </div>

      </main>

      <footer className="w-full max-w-7xl mt-16 pt-12 border-t border-slate-900 pb-20 text-center">
        <div className="flex flex-col md:flex-row justify-between items-center gap-8">
           <div className="text-left space-y-2">
             <h4 className="font-black text-slate-400 text-sm tracking-widest uppercase">Video Poker Engine v2.0</h4>
             <p className="text-slate-600 text-xs max-w-sm">
               Strategy is computed using real-time hand evaluation and matched against 9/6 Jacks or Better payout structures.
             </p>
           </div>
           
           <div className="flex gap-12">
             <div className="flex flex-col items-center">
               <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-1">Return to Player</span>
               <span className="text-2xl font-black text-slate-400">99.54%</span>
             </div>
             <div className="flex flex-col items-center">
               <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest mb-1">Machine Mode</span>
               <span className="text-2xl font-black text-slate-400 italic">Full Pay</span>
             </div>
           </div>

           <div className="flex items-center gap-2 px-4 py-2 bg-slate-900 rounded-xl border border-slate-800">
             <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
             <span className="text-xs font-bold text-slate-400">AI MENTOR ONLINE</span>
           </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
