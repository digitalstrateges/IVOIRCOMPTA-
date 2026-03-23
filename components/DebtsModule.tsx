
import React, { useState, useMemo } from 'react';
import { 
  CreditCard, Search, Plus, User, CheckCircle2, X, MessageCircle, Calendar, AlertCircle, History
} from 'lucide-react';
import { Debt } from '../types';

interface DebtsModuleProps {
  debts: Debt[];
  onAddDebt: (d: any) => void;
  onPayDebt: (id: string, amount: number) => void;
}

const DebtsModule: React.FC<DebtsModuleProps> = ({ debts, onAddDebt, onPayDebt }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [payModal, setPayModal] = useState<Debt | null>(null);
  const [payAmount, setPayAmount] = useState('');
  
  const [newDebt, setNewDebt] = useState({ customerName: '', amount: '', description: '', dueDate: '', contact: '' });

  const filtered = useMemo(() => 
    debts.filter(d => d.customerName.toLowerCase().includes(searchTerm.toLowerCase())),
    [debts, searchTerm]
  );

  const openWhatsAppReminder = (debt: Debt) => {
    // We assume the contact is stored in description or we can just prompt for it if not available.
    // For a real app, we'd add 'contact' to the Debt interface.
    // Here we just create the message.
    const message = `Bonjour ${debt.customerName}, ceci est un rappel amical concernant votre facture de ${debt.remainingAmount.toLocaleString()} F CFA chez IVOIRCOMPTA. Merci de régulariser votre situation.`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/?text=${encodedMessage}`, '_blank');
  };

  const totalOutstanding = debts.reduce((acc, d) => acc + (d.status === 'pending' ? d.remainingAmount : 0), 0);

  const [now] = useState(() => Date.now());

  const getDebtAging = (date: string) => {
    const days = Math.floor((now - new Date(date).getTime()) / (1000 * 60 * 60 * 24));
    if (days > 30) return { label: 'CRITIQUE (+30j)', color: 'text-red-500', bg: 'bg-red-500/10' };
    if (days > 15) return { label: 'ALERTE (+15j)', color: 'text-orange-500', bg: 'bg-orange-500/10' };
    return { label: 'RÉCENT', color: 'text-green-500', bg: 'bg-green-500/10' };
  };

  return (
    <div className="space-y-12 pb-40 max-w-7xl mx-auto animate-in fade-in duration-700">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
         <div className="p-12 bg-slate-900 border border-slate-800 rounded-[64px] shadow-3xl flex justify-between items-center relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-red-600/10 rounded-full blur-3xl" />
            <div className="space-y-2">
               <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">Encours Clients Total</p>
               <h2 className="text-6xl font-black italic text-red-500 tracking-tighter">{totalOutstanding.toLocaleString()} F</h2>
            </div>
            <div className="w-20 h-20 bg-red-600/10 rounded-full flex items-center justify-center text-red-500"><CreditCard className="w-10 h-10" /></div>
         </div>
         <div className="p-12 bg-slate-900 border border-slate-800 rounded-[64px] shadow-3xl flex flex-col justify-center">
            <button onClick={() => setShowAddModal(true)} className="w-full py-8 ivoir-gradient text-white rounded-[32px] font-black uppercase text-sm tracking-widest shadow-4xl hover:scale-105 transition-all flex items-center justify-center gap-6">
               <Plus className="w-7 h-7" /> Enregistrer Nouveau Crédit
            </button>
         </div>
      </div>

      <div className="relative">
        <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-500" />
        <input 
          type="text"
          placeholder="Rechercher un client..."
          className="w-full bg-slate-900 border border-slate-800 rounded-[32px] pl-20 py-8 font-black text-white outline-none focus:border-yellow-500 shadow-2xl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filtered.map(d => (
          <div key={d.id} className={`p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-8 relative overflow-hidden transition-all ${d.status === 'paid' ? 'opacity-40 grayscale' : 'hover:border-red-500/40'}`}>
             <div className="flex justify-between items-start">
                <div className="flex items-center gap-5">
                   <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-yellow-500 shadow-inner"><User className="w-8 h-8" /></div>
                   <div>
                      <h3 className="text-2xl font-black italic text-white uppercase tracking-tighter">{d.customerName}</h3>
                      <div className="flex items-center gap-3 mt-1">
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{new Date(d.date).toLocaleDateString()}</p>
                         {d.status === 'pending' && (() => {
                           const aging = getDebtAging(d.date);
                           return (
                             <div className={`px-2 py-0.5 rounded-full ${aging.bg} ${aging.color} text-[7px] font-black tracking-widest flex items-center gap-1`}>
                               <AlertCircle className="w-2 h-2" /> {aging.label}
                             </div>
                           );
                         })()}
                      </div>
                   </div>
                </div>
                {d.status === 'paid' ? <CheckCircle2 className="w-8 h-8 text-green-500" /> : <div className="w-4 h-4 bg-red-500 rounded-full animate-pulse shadow-[0_0_15px_rgba(239,68,68,0.5)]" />}
             </div>

             <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-slate-800/50 pb-6">
                   <div>
                      <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mb-1">Solde Restant</p>
                      <p className="text-4xl font-black text-white italic">{d.remainingAmount.toLocaleString()} F</p>
                   </div>
                   <div className="text-right">
                      <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mb-1">Initial</p>
                      <p className="text-sm font-black text-slate-500">{d.amount.toLocaleString()} F</p>
                   </div>
                </div>
                {d.dueDate && (
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                    <Calendar className="w-3 h-3 text-yellow-600" /> Échéance: {new Date(d.dueDate).toLocaleDateString()}
                  </div>
                )}
                <p className="text-xs text-slate-400 font-medium italic truncate">"{d.description}"</p>
             </div>

             {d.status !== 'paid' && (
               <div className="flex gap-4">
                  <button onClick={() => setPayModal(d)} className="flex-1 py-5 bg-yellow-600/10 border border-yellow-500/20 text-yellow-500 rounded-[28px] font-black uppercase text-[10px] tracking-widest hover:bg-yellow-600 hover:text-white transition-all">Rembourser</button>
                  <button onClick={() => openWhatsAppReminder(d)} className="p-5 bg-green-600/10 border border-green-500/20 text-green-500 rounded-[28px] hover:bg-green-600 hover:text-white transition-all" title="Rappel WhatsApp">
                    <MessageCircle className="w-5 h-5" />
                  </button>
               </div>
             )}
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[12000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="bg-slate-900 w-full max-w-lg rounded-[72px] p-16 border border-slate-800 shadow-4xl space-y-12">
              <div className="flex justify-between items-center text-white">
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter">Nouveau Crédit</h3>
                 <button onClick={() => setShowAddModal(false)} className="p-5 bg-slate-800 rounded-full text-slate-500"><X className="w-8 h-8" /></button>
              </div>
              <div className="space-y-8">
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Nom du Client</label><input type="text" value={newDebt.customerName} onChange={e => setNewDebt({...newDebt, customerName: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-white text-xl outline-none focus:border-red-500" /></div>
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Montant (F)</label><input type="number" value={newDebt.amount} onChange={e => setNewDebt({...newDebt, amount: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-red-500 text-4xl outline-none" /></div>
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Date d'échéance (Optionnel)</label><input type="date" value={newDebt.dueDate} onChange={e => setNewDebt({...newDebt, dueDate: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-white outline-none" style={{colorScheme: 'dark'}} /></div>
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Motif du Crédit</label><textarea value={newDebt.description} onChange={e => setNewDebt({...newDebt, description: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-medium text-white outline-none h-32" /></div>
                 <button onClick={() => { onAddDebt({ ...newDebt, amount: Number(newDebt.amount) }); setShowAddModal(false); setNewDebt({ customerName: '', amount: '', description: '', dueDate: '', contact: '' }); }} className="w-full py-10 ivoir-gradient text-white rounded-[40px] font-black uppercase text-sm tracking-widest shadow-4xl active:scale-95 transition-all">Valider le Crédit Client</button>
              </div>
           </div>
        </div>
      )}

      {payModal && (
        <div className="fixed inset-0 z-[12000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in duration-300">
           <div className="bg-slate-900 w-full max-w-lg rounded-[72px] p-16 border border-slate-800 shadow-4xl space-y-12">
              <div className="flex justify-between items-center text-white">
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter">Encaissement</h3>
                 <button onClick={() => setPayModal(null)} className="p-5 bg-slate-800 rounded-full text-slate-500"><X className="w-8 h-8" /></button>
              </div>
              <div className="text-center space-y-4">
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">Solde pour {payModal.customerName}</p>
                 <p className="text-6xl font-black text-yellow-500 italic tracking-tighter">{payModal.remainingAmount.toLocaleString()} F</p>
              </div>
              <div className="space-y-8">
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Montant Versé</label><input type="number" value={payAmount} onChange={e => setPayAmount(e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-10 font-black text-green-500 text-5xl text-center outline-none focus:border-green-500" /></div>
                 <button onClick={() => { onPayDebt(payModal.id, Number(payAmount)); setPayModal(null); setPayAmount(''); }} className="w-full py-10 bg-green-600 text-white rounded-[40px] font-black uppercase text-sm tracking-widest shadow-4xl active:scale-95 transition-all">Confirmer le Paiement</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default DebtsModule;
