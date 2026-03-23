import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BrainCircuit, Loader2, AlertTriangle, Zap, CheckCircle } from 'lucide-react';
import { analyzeBusinessState, OrchestratorAction, getOrchestratorInsight } from '../src/services/orchestratorService';
import { Transaction, Product, Debt, Customer } from '../types';

interface OrchestratorConsoleProps {
  transactions: Transaction[];
  products: Product[];
  debts: Debt[];
  customers: Customer[];
  user: any;
}

export const OrchestratorConsole: React.FC<OrchestratorConsoleProps> = ({ 
  transactions, products, debts, customers, user 
}) => {
  const [actions, setActions] = useState<OrchestratorAction[]>([]);
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const run = async () => {
      setLoading(true);
      const newActions = await analyzeBusinessState(transactions, products, debts, customers);
      const newInsight = await getOrchestratorInsight({ user });
      if (isMounted) {
        setActions(newActions);
        setInsight(newInsight);
        setLoading(false);
      }
    };
    run();
    return () => { isMounted = false; };
  }, [transactions, products, debts, customers, user]);

  return (
    <div className="bg-slate-900/50 border border-white/5 rounded-[32px] p-8 shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <BrainCircuit className="w-8 h-8 text-yellow-600 animate-pulse" />
          <h3 className="text-xl font-black italic text-white uppercase tracking-tighter">Super AI Orchestrator</h3>
        </div>
        <button onClick={refreshOrchestration} disabled={loading} className="p-3 bg-slate-800 rounded-full hover:bg-slate-700 transition-all">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 text-yellow-600" />}
        </button>
      </div>

      <div className="space-y-4">
        {actions.length === 0 ? (
          <div className="flex items-center gap-4 text-green-500 bg-green-500/10 p-6 rounded-[24px]">
            <CheckCircle className="w-6 h-6" />
            <p className="text-sm font-black uppercase tracking-widest">Production optimale. Aucun échec détecté.</p>
          </div>
        ) : (
          actions.map(action => (
            <div key={action.id} className={`p-6 rounded-[24px] border ${action.priority === 'high' ? 'bg-red-600/10 border-red-500/20' : 'bg-slate-800/50 border-white/5'}`}>
              <div className="flex items-center gap-4 mb-2">
                {action.priority === 'high' ? <AlertTriangle className="w-5 h-5 text-red-500" /> : <Zap className="w-5 h-5 text-yellow-600" />}
                <p className="text-sm font-black text-white uppercase">{action.title}</p>
              </div>
              <p className="text-xs text-slate-400">{action.description}</p>
            </div>
          ))
        )}
      </div>

      {insight && (
        <div className="mt-8 p-6 bg-slate-950 rounded-[24px] border border-white/5">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Insight Stratégique</p>
          <p className="text-sm text-slate-300 leading-relaxed">{insight}</p>
        </div>
      )}
    </div>
  );
};
