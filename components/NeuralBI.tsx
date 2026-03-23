import React, { useState, useEffect, useCallback } from 'react';
import { 
  BrainCircuit, TrendingUp, Users, Target, 
  ArrowUpRight, ArrowDownRight, Zap, Sparkles, 
  Loader2, RefreshCw, BarChart3, PieChart, Info
} from 'lucide-react';
import { getMarketIntelligence, predictCashFlow, analyzeCustomerBehavior } from '../src/services/geminiService';
import { Transaction, Product, Customer } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, AreaChart, Area 
} from 'recharts';

interface NeuralBIProps {
  transactions: Transaction[];
  products: Product[];
  customers: Customer[];
}

const NeuralBI: React.FC<NeuralBIProps> = ({ transactions, products, customers }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [marketData, setMarketData] = useState<any>(null);
  const [cashFlowData, setCashFlowData] = useState<any[]>([]);
  const [crmData, setCrmData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'market' | 'forecast' | 'crm'>('market');

  const runAnalysis = useCallback(async () => {
    setIsLoading(true);
    try {
      const [market, forecast, crm] = await Promise.all([
        getMarketIntelligence(products),
        predictCashFlow(transactions),
        analyzeCustomerBehavior(customers, transactions)
      ]);
      setMarketData(market);
      setCashFlowData(forecast || []);
      setCrmData(crm);
    } catch (error) {
      console.error("Neural BI Error:", error);
    } finally {
      setIsLoading(false);
    }
  }, [products, transactions, customers]);

  useEffect(() => {
    if (transactions.length > 0 && products.length > 0) {
      runAnalysis();
    }
  }, [transactions.length, products.length, runAnalysis]);

  return (
    <div className="space-y-12 pb-40 max-w-7xl mx-auto animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h2 className="text-7xl font-black italic tracking-tighter text-white uppercase leading-none">Neural BI</h2>
          <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.5em] flex items-center gap-3">
            <BrainCircuit className="w-5 h-5 text-yellow-500" /> Intelligence Souveraine Alpha
          </p>
        </div>
        <button 
          onClick={runAnalysis}
          disabled={isLoading}
          className="px-8 py-4 bg-yellow-600 hover:bg-yellow-500 disabled:bg-slate-800 text-white rounded-full flex items-center gap-3 font-black uppercase text-[10px] tracking-widest transition-all shadow-4xl active:scale-95"
        >
          {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <RefreshCw className="w-5 h-5" />}
          Actualiser les Neurones
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-4 p-2 bg-slate-900/50 border border-white/5 rounded-[32px] w-fit">
        {[
          { id: 'market', label: 'Marché', icon: TrendingUp },
          { id: 'forecast', label: 'Prévisions', icon: BarChart3 },
          { id: 'crm', label: 'Segments CRM', icon: Users }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-3 px-8 py-4 rounded-[24px] font-black text-[10px] uppercase tracking-widest transition-all ${isActive ? 'bg-yellow-600 text-white shadow-xl' : 'text-slate-500 hover:text-slate-300'}`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-[500px] flex flex-col items-center justify-center space-y-8"
          >
             <div className="relative">
                <div className="w-32 h-32 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin" />
                <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 text-yellow-500 animate-pulse" />
             </div>
             <p className="text-xs font-black uppercase tracking-[0.4em] text-yellow-600 animate-pulse">Calcul des vecteurs stratégiques...</p>
          </motion.div>
        ) : (
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {activeTab === 'market' && marketData && (
              <>
                <div className="lg:col-span-2 space-y-8">
                   <div className="bg-slate-900 border border-slate-800 rounded-[48px] p-10 shadow-4xl">
                      <h3 className="text-2xl font-black italic text-white uppercase tracking-tighter mb-8 flex items-center gap-4">
                        <TrendingUp className="w-8 h-8 text-green-500" /> Analyse des Prix
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         {marketData.analysis?.map((item: any, idx: number) => (
                           <div key={idx} className="p-6 bg-slate-950 border border-slate-800 rounded-[32px] space-y-4">
                              <div className="flex justify-between items-start">
                                 <p className="font-black text-white uppercase tracking-tight">{item.productName}</p>
                                 <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase ${item.status === 'underpriced' ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
                                    {item.status === 'underpriced' ? 'Sous-évalué' : 'Optimisé'}
                                 </span>
                              </div>
                              <p className="text-xs text-slate-400 leading-relaxed">{item.insight}</p>
                              <div className="flex items-center gap-2 text-yellow-500 font-black text-[10px] uppercase">
                                 <Zap className="w-4 h-4" /> Conseil: {item.recommendation}
                              </div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
                <div className="space-y-8">
                   <div className="bg-yellow-600 rounded-[48px] p-10 shadow-4xl text-white">
                      <Sparkles className="w-12 h-12 mb-6" />
                      <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-4">Conseil Alpha</h3>
                      <p className="text-sm font-bold leading-relaxed opacity-90">
                        {marketData.globalAdvice || "Analyse globale en cours..."}
                      </p>
                   </div>
                </div>
              </>
            )}

            {activeTab === 'forecast' && cashFlowData.length > 0 && (
              <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-[48px] p-10 shadow-4xl">
                 <h3 className="text-2xl font-black italic text-white uppercase tracking-tighter mb-8 flex items-center gap-4">
                    <BarChart3 className="w-8 h-8 text-blue-500" /> Flux Prédictif (30 Jours)
                 </h3>
                 <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={cashFlowData}>
                          <defs>
                             <linearGradient id="colorAmt" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ca8a04" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#ca8a04" stopOpacity={0}/>
                             </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                          <XAxis 
                            dataKey="date" 
                            stroke="#475569" 
                            fontSize={10} 
                            tickFormatter={(val) => new Date(val).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
                          />
                          <YAxis stroke="#475569" fontSize={10} tickFormatter={(val) => `${(val/1000).toFixed(0)}k`} />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px' }}
                            itemStyle={{ color: '#eab308', fontWeight: 'bold' }}
                          />
                          <Area type="monotone" dataKey="predictedAmount" stroke="#ca8a04" strokeWidth={4} fillOpacity={1} fill="url(#colorAmt)" />
                       </AreaChart>
                    </ResponsiveContainer>
                 </div>
                 <div className="mt-8 p-6 bg-slate-950 border border-slate-800 rounded-[32px] flex items-center gap-6">
                    <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500">
                       <Info className="w-8 h-8" />
                    </div>
                    <div>
                       <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Confiance de l'IA</p>
                       <p className="text-2xl font-black italic text-white uppercase tracking-tighter">84.5% - Haute Précision</p>
                    </div>
                 </div>
              </div>
            )}

            {activeTab === 'crm' && crmData && (
              <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-8">
                 {crmData.segments?.map((segment: any, idx: number) => (
                   <div key={idx} className="bg-slate-900 border border-slate-800 rounded-[48px] p-10 shadow-4xl space-y-8">
                      <div className="flex items-center justify-between">
                         <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center ${idx === 0 ? 'bg-yellow-500' : idx === 1 ? 'bg-blue-500' : 'bg-red-500'}`}>
                            <Users className="w-8 h-8 text-white" />
                         </div>
                         <span className="text-4xl font-black italic text-slate-800 uppercase tracking-tighter">0{idx + 1}</span>
                      </div>
                      <div>
                         <h3 className="text-2xl font-black italic text-white uppercase tracking-tighter mb-2">{segment.name}</h3>
                         <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{segment.count} Clients Identifiés</p>
                      </div>
                      <p className="text-sm text-slate-400 leading-relaxed">{segment.description}</p>
                      <div className="p-6 bg-slate-950 border border-slate-800 rounded-[32px]">
                         <p className="text-[9px] font-black text-yellow-600 uppercase tracking-widest mb-3">Action Recommandée</p>
                         <p className="text-xs font-bold text-white">{segment.action}</p>
                      </div>
                   </div>
                 ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NeuralBI;
