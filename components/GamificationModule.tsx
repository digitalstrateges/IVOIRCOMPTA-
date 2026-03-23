import React from 'react';
import { Trophy, Star, Target } from 'lucide-react';
import { Transaction } from '../types';

interface GamificationModuleProps {
  transactions: Transaction[];
}

export const GamificationModule: React.FC<GamificationModuleProps> = ({ transactions }) => {
  const todaySales = transactions.filter(t => t.type === 'sale' && new Date(t.date).toDateString() === new Date().toDateString());
  const totalToday = todaySales.reduce((acc, t) => acc + t.amount, 0);
  const goal = 100000;
  const progress = Math.min((totalToday / goal) * 100, 100);

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-[32px] p-8 shadow-2xl">
      <div className="flex items-center gap-4 mb-6">
        <Trophy className="w-8 h-8 text-yellow-500" />
        <h3 className="text-xl font-black italic text-white uppercase tracking-tighter">Objectif du Jour</h3>
      </div>
      
      <div className="mb-4">
        <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-400 mb-2">
          <span>Progression</span>
          <span>{progress.toFixed(0)}%</span>
        </div>
        <div className="w-full h-4 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-yellow-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>
      
      <div className="flex gap-4">
        <div className="flex-1 bg-slate-800/50 p-4 rounded-[20px] text-center">
          <Star className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
          <p className="text-xs font-black text-slate-400 uppercase">Points</p>
          <p className="text-xl font-black text-white">{Math.floor(totalToday / 1000)}</p>
        </div>
        <div className="flex-1 bg-slate-800/50 p-4 rounded-[20px] text-center">
          <Target className="w-6 h-6 text-blue-500 mx-auto mb-2" />
          <p className="text-xs font-black text-slate-400 uppercase">Ventes</p>
          <p className="text-xl font-black text-white">{todaySales.length}</p>
        </div>
      </div>
    </div>
  );
};
