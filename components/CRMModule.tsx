
import React, { useState, useMemo } from 'react';
import { Users, Search, Plus, Phone, Mail, Star, Calendar, Trash2, Edit3, X, UserPlus, Heart, TrendingUp, Award, Shield } from 'lucide-react';
import { Customer } from '../types';

interface CRMModuleProps {
  customers: Customer[];
  onAddCustomer: (c: any) => void;
  onDeleteCustomer: (id: string) => void;
}

const CRMModule: React.FC<CRMModuleProps> = ({ customers, onAddCustomer, onDeleteCustomer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newC, setNewC] = useState({ name: '', phone: '', email: '', notes: '' });

  const filteredCustomers = useMemo(() => 
    customers.filter(c => c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.phone.includes(searchTerm)),
    [customers, searchTerm]
  );

  const handleAdd = () => {
    if (!newC.name || !newC.phone) return alert("Nom et Téléphone requis.");
    onAddCustomer({
      ...newC,
      loyaltyPoints: 0,
      totalSpent: 0,
      lastVisit: new Date().toISOString()
    });
    setNewC({ name: '', phone: '', email: '', notes: '' });
    setShowAddModal(false);
  };

  const getCustomerTier = (spent: number) => {
    if (spent >= 1000000) return { label: 'PLATINUM', color: 'text-blue-400', bg: 'bg-blue-400/10', icon: Shield };
    if (spent >= 500000) return { label: 'GOLD', color: 'text-yellow-500', bg: 'bg-yellow-500/10', icon: Award };
    if (spent >= 100000) return { label: 'SILVER', color: 'text-slate-300', bg: 'bg-slate-300/10', icon: Star };
    return { label: 'BRONZE', color: 'text-orange-600', bg: 'bg-orange-600/10', icon: Heart };
  };

  return (
    <div className="space-y-16 pb-40 max-w-7xl mx-auto animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h2 className="text-7xl font-black italic tracking-tighter text-white uppercase leading-none">Clients Fidèles</h2>
          <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.5em] flex items-center gap-3">
            <Heart className="w-5 h-5 text-red-600" /> Gestion de la Relation Client Alpha
          </p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="px-12 py-7 ivoir-gradient text-white rounded-[36px] font-black text-xs uppercase tracking-widest shadow-4xl hover:scale-105 transition-all flex items-center gap-4">
          <UserPlus className="w-7 h-7" /> Nouveau Client
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-2">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Base Clients</p>
            <p className="text-4xl font-black italic text-white tracking-tighter">{customers.length} <span className="text-xl not-italic opacity-30">Actifs</span></p>
         </div>
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-2 group hover:border-yellow-600 transition-all">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Points Fidélité Distribués</p>
            <p className="text-4xl font-black italic text-yellow-600 tracking-tighter">{customers.reduce((acc, c) => acc + c.loyaltyPoints, 0)} <span className="text-xl not-italic opacity-30">Points</span></p>
         </div>
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-2 group hover:border-blue-500 transition-all">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Panier Moyen Client</p>
            <p className="text-4xl font-black italic text-blue-500 tracking-tighter">
              {customers.length > 0 ? (customers.reduce((acc, c) => acc + c.totalSpent, 0) / customers.length).toLocaleString() : 0} F
            </p>
         </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-10 top-1/2 -translate-y-1/2 w-8 h-8 text-slate-600 group-focus-within:text-yellow-600 transition-colors" />
        <input 
          type="text"
          placeholder="Rechercher un client (Nom, Téléphone)..."
          className="w-full bg-slate-900/50 border-2 border-slate-800 rounded-[56px] pl-24 py-10 font-black text-2xl text-white outline-none focus:border-yellow-600 shadow-4xl placeholder:text-slate-800"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredCustomers.map((c) => (
          <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-[64px] p-10 space-y-8 group hover:border-yellow-600 transition-all shadow-4xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-600/5 rounded-full blur-3xl" />
             
             <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-slate-800 rounded-[28px] flex items-center justify-center text-slate-500 group-hover:bg-yellow-600 group-hover:text-white transition-all shadow-2xl">
                   <Users className="w-10 h-10" />
                </div>
                <div>
                   <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">{c.name}</h3>
                   <div className="flex items-center gap-4 mt-2">
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                         <Phone className="w-3 h-3" /> {c.phone}
                      </div>
                      {(() => {
                        const tier = getCustomerTier(c.totalSpent);
                        const TierIcon = tier.icon;
                        return (
                          <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full ${tier.bg} ${tier.color} text-[8px] font-black tracking-widest`}>
                            <TierIcon className="w-3 h-3" /> {tier.label}
                          </div>
                        );
                      })()}
                   </div>
                </div>
             </div>

             <div className="grid grid-cols-2 gap-6 py-6 border-y border-slate-800">
                <div>
                   <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Points Fidélité</p>
                   <div className="flex items-center gap-2">
                      <Star className="w-4 h-4 text-yellow-600 fill-current" />
                      <span className="text-2xl font-black text-white italic">{c.loyaltyPoints}</span>
                   </div>
                </div>
                <div>
                   <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">Total Dépensé</p>
                   <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-green-500" />
                      <span className="text-2xl font-black text-white italic">{c.totalSpent.toLocaleString()} F</span>
                   </div>
                </div>
             </div>

             <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                   <Calendar className="w-4 h-4" /> {new Date(c.lastVisit).toLocaleDateString()}
                </div>
                <div className="flex gap-4">
                   <button onClick={() => {
                     const msg = `Bonjour ${c.name}, c'est le gérant de IVOIRCOMPTA. Merci pour votre fidélité ! Vous avez accumulé ${c.loyaltyPoints} points. Passez nous voir bientôt pour en profiter.`;
                     window.open(`https://wa.me/${c.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`, '_blank');
                   }} className="p-4 bg-green-500/10 rounded-2xl text-green-500 hover:bg-green-500 hover:text-white transition-all" title="Message WhatsApp">
                      <Phone className="w-5 h-5" />
                   </button>
                   <button className="p-4 bg-slate-800 rounded-2xl text-slate-400 hover:text-white transition-all"><Edit3 className="w-5 h-5" /></button>
                   <button onClick={() => onDeleteCustomer(c.id)} className="p-4 bg-slate-800 rounded-2xl text-slate-400 hover:text-red-500 transition-all"><Trash2 className="w-5 h-5" /></button>
                </div>
             </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[15000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in duration-500">
           <div className="bg-slate-900 w-full max-w-2xl rounded-[80px] p-16 space-y-12 border border-slate-800 text-white relative shadow-4xl">
              <button onClick={() => setShowAddModal(false)} className="absolute top-12 right-12 p-6 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-all"><X className="w-10 h-10" /></button>
              
              <div className="space-y-4">
                 <h3 className="text-6xl font-black italic uppercase tracking-tighter leading-none">Nouveau Client</h3>
                 <p className="text-slate-500 font-black text-[11px] uppercase tracking-[0.5em]">Initialisation du profil de fidélité</p>
              </div>

              <div className="space-y-8">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Nom Complet</label>
                    <input type="text" placeholder="Ex: Ahmadou Cissé" value={newC.name} onChange={e => setNewC({...newC, name: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-3xl outline-none focus:border-yellow-600 shadow-inner" />
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Téléphone</label>
                       <input type="tel" placeholder="+225..." value={newC.phone} onChange={e => setNewC({...newC, phone: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-2xl outline-none focus:border-yellow-600 shadow-inner" />
                    </div>
                    <div className="space-y-4">
                       <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Email (Optionnel)</label>
                       <input type="email" placeholder="client@ivoir.com" value={newC.email} onChange={e => setNewC({...newC, email: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-2xl outline-none focus:border-yellow-600 shadow-inner" />
                    </div>
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Notes / Préférences</label>
                    <textarea placeholder="Préférences d'achat, remises spéciales..." value={newC.notes} onChange={e => setNewC({...newC, notes: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-xl outline-none focus:border-yellow-600 shadow-inner h-32 resize-none" />
                 </div>
              </div>

              <button onClick={handleAdd} className="w-full py-12 ivoir-gradient text-white rounded-[56px] font-black uppercase text-xl tracking-[0.2em] shadow-4xl active:scale-95 transition-all flex items-center justify-center gap-8 border-4 border-white/10">
                 <UserPlus className="w-10 h-10" /> Créer Profil Client
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default CRMModule;
