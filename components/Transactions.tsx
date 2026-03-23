
import React, { useState, useMemo } from 'react';
import { 
  History, Search, ChevronRight, ShoppingBag, CreditCard
} from 'lucide-react';
import { Transaction } from '../types';

interface TransactionsProps {
  transactions: Transaction[];
}

const Transactions: React.FC<TransactionsProps> = ({ transactions }) => {
  const [filter, setFilter] = useState<'all' | 'sale' | 'expense' | 'credit_repayment'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const typeMatch = filter === 'all' ? true : t.type === filter;
      const searchMatch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.amount.toString().includes(searchTerm);
      return typeMatch && searchMatch;
    });
  }, [transactions, filter, searchTerm]);

  const stats = useMemo(() => {
    const sales = transactions.filter(t => t.type === 'sale').reduce((acc, t) => acc + t.amount, 0);
    const expenses = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    return { sales, expenses, balance: sales - expenses };
  }, [transactions]);

  return (
    <div className="space-y-12 pb-40 animate-in fade-in duration-700 max-w-7xl mx-auto">
      {/* Stats Board */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[48px] shadow-3xl space-y-2">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Flux Entrant Total</p>
            <p className="text-4xl font-black italic text-green-500 tracking-tighter">{stats.sales.toLocaleString()} F</p>
         </div>
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[48px] shadow-3xl space-y-2">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Flux Sortant Total</p>
            <p className="text-4xl font-black italic text-red-500 tracking-tighter">{stats.expenses.toLocaleString()} F</p>
         </div>
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[48px] shadow-3xl space-y-2">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Résultat Net IVOIRCOMPTA</p>
            <p className="text-4xl font-black italic text-white tracking-tighter">{stats.balance.toLocaleString()} F</p>
         </div>
      </div>

      {/* Control Bar */}
      <div className="flex flex-col lg:flex-row gap-6 items-center justify-between bg-slate-900/50 p-6 rounded-[40px] border border-slate-800/50">
         <div className="flex gap-4">
            {(['all', 'sale', 'expense'] as const).map(f => (
               <button key={f} onClick={() => setFilter(f)} className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${filter === f ? 'ivoir-gradient text-white shadow-xl' : 'text-slate-500 hover:text-white bg-slate-900 border border-slate-800'}`}>
                  {f === 'all' ? 'Tous les flux' : f === 'sale' ? 'Ventes' : 'Dépenses'}
               </button>
            ))}
         </div>
         <div className="relative flex-1 w-full lg:max-w-md">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-600" />
            <input type="text" placeholder="Chercher transaction..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-16 py-4 font-bold text-white outline-none focus:border-yellow-600 shadow-inner" />
         </div>
      </div>

      {/* Transaction List */}
      <div className="space-y-4">
         {filtered.length === 0 ? (
           <div className="py-40 text-center opacity-20"><History className="w-24 h-24 mx-auto mb-6" /><p className="text-2xl font-black uppercase italic">Aucune transaction trouvée</p></div>
         ) : filtered.map(t => (
           <div key={t.id} className="group p-8 bg-slate-900 border border-slate-800 rounded-[32px] hover:border-slate-600 transition-all flex flex-col sm:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-yellow-600/0 group-hover:bg-yellow-600/5 transition-all pointer-events-none" />
              <div className="flex items-center gap-8 relative z-10 w-full sm:w-auto">
                 <div className={`w-20 h-20 rounded-3xl flex items-center justify-center shadow-inner ${t.type === 'sale' ? 'bg-green-600/10 text-green-500' : 'bg-red-600/10 text-red-500'}`}>
                    {t.type === 'sale' ? <ShoppingBag className="w-10 h-10" /> : <CreditCard className="w-10 h-10" />}
                 </div>
                 <div className="space-y-2">
                    <p className="text-2xl font-black italic text-white uppercase tracking-tighter leading-none">{t.description}</p>
                    <div className="flex items-center flex-wrap gap-4 text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">
                       <span>{new Date(t.date).toLocaleDateString()} à {new Date(t.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                       <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                       <span className="text-yellow-600">{t.category}</span>
                       <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                       <span className="text-slate-600">PAR {t.staffName || 'Système'}</span>
                       {t.paymentMethod && (
                         <>
                           <span className="w-1.5 h-1.5 bg-slate-800 rounded-full" />
                           <span className="text-blue-500 px-2 py-0.5 bg-blue-500/10 rounded-md border border-blue-500/20">{t.paymentMethod}</span>
                         </>
                       )}
                    </div>
                 </div>
              </div>
              <div className="flex items-center gap-12 relative z-10 w-full sm:w-auto justify-between sm:justify-end">
                 <div className="text-right">
                    <p className={`text-4xl font-black italic tracking-tighter ${t.type === 'sale' ? 'text-green-500' : 'text-red-500'}`}>{t.type === 'sale' ? '+' : '-'} {t.amount.toLocaleString()} <span className="text-xl not-italic opacity-30">F</span></p>
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.4em] mt-1">ID: #IVOIR-{t.id.substr(0,8)}</p>
                 </div>
                 <ChevronRight className="w-8 h-8 text-slate-800 group-hover:text-yellow-600 transition-all" />
              </div>
           </div>
         ))}
      </div>
    </div>
  );
};

export default Transactions;
