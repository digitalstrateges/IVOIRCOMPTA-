
import React, { useState, useMemo } from 'react';
import { 
  Truck, Search, Plus, MapPin, X, Briefcase, MessageCircle, CreditCard, Star, ShoppingCart, Zap
} from 'lucide-react';
import { Supplier, PaymentMethod } from '../types';

interface SuppliersModuleProps {
  suppliers: Supplier[];
  onAddSupplier: (s: any) => void;
  onUpdateBalance?: (id: string, amount: number) => void;
}

const SuppliersModule: React.FC<SuppliersModuleProps> = ({ suppliers, onAddSupplier }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newSupplier, setNewSupplier] = useState({ name: '', contact: '', category: '', address: '', preferredPaymentMethod: 'Espèces' });

  const filtered = useMemo(() => 
    suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.category.toLowerCase().includes(searchTerm.toLowerCase())),
    [suppliers, searchTerm]
  );

  const openWhatsApp = (contact: string) => {
    const clean = contact.replace(/\D/g, '');
    window.open(`https://wa.me/${clean}`, '_blank');
  };

  return (
    <div className="space-y-12 pb-40 max-w-7xl mx-auto animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row gap-8 items-center justify-between">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-500" />
          <input 
            type="text"
            placeholder="Rechercher un partenaire (Gros, Matériaux...)"
            className="w-full bg-slate-900 border border-slate-800 rounded-[32px] pl-20 py-8 font-black text-white outline-none focus:border-yellow-500 shadow-2xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button onClick={() => setShowAddModal(true)} className="w-full lg:w-auto px-12 py-8 ivoir-gradient text-white rounded-[40px] font-black text-sm uppercase tracking-widest shadow-4xl flex items-center justify-center gap-4">
           <Plus className="w-7 h-7" /> Nouveau Partenaire
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filtered.map(s => (
          <div key={s.id} className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-8 group hover:border-blue-500 transition-all relative overflow-hidden">
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-600/5 rounded-full blur-3xl group-hover:bg-blue-600/10 transition-all" />
             
             <div className="flex justify-between items-start">
                <div className="flex items-center gap-5">
                   <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-blue-500 shadow-inner"><Truck className="w-8 h-8" /></div>
                   <div>
                      <h3 className="text-2xl font-black italic text-white uppercase tracking-tighter truncate max-w-[160px]">{s.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                         <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{s.category}</p>
                         <div className="flex items-center gap-1 px-2 py-0.5 bg-yellow-600/10 text-yellow-500 rounded-full text-[8px] font-black tracking-widest">
                            <Star className="w-2 h-2 fill-current" /> 4.8
                         </div>
                      </div>
                   </div>
                </div>
                <button onClick={() => openWhatsApp(s.contact)} className="p-4 bg-green-600/10 text-green-500 rounded-2xl hover:bg-green-600 hover:text-white transition-all shadow-xl"><MessageCircle className="w-6 h-6" /></button>
             </div>

             <div className="grid grid-cols-2 gap-6 py-6 border-y border-slate-800/50">
                <div>
                   <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-1">Volume Affaires</p>
                   <p className="text-xl font-black text-white">{s.totalBusiness.toLocaleString()} F</p>
                </div>
                <div className="text-right">
                   <p className="text-[9px] text-slate-600 font-black uppercase tracking-widest mb-1">Solde Dû</p>
                   <p className="text-xl font-black text-red-500">{s.balance.toLocaleString()} F</p>
                </div>
             </div>

             <div className="space-y-3">
                <div className="flex items-center gap-4 text-slate-500 text-xs font-medium"><MapPin className="w-4 h-4" /><span className="truncate">{s.address || 'Localisation non définie'}</span></div>
                <div className="flex items-center gap-4 text-slate-500 text-xs font-medium"><Briefcase className="w-4 h-4" /><span>ID Partenaire: {s.id}</span></div>
                {s.preferredPaymentMethod && (
                  <div className="flex items-center gap-4 text-slate-500 text-xs font-medium"><CreditCard className="w-4 h-4" /><span>Paiement: <span className="text-blue-500 font-bold">{s.preferredPaymentMethod}</span></span></div>
                )}
             </div>

             <div className="flex items-center justify-between pt-4 border-t border-slate-800/50">
                <div className="flex items-center gap-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                   <Zap className="w-4 h-4 text-yellow-600" /> Livraison Rapide
                </div>
                <button className="px-6 py-3 bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-yellow-600 transition-all flex items-center gap-2">
                   <ShoppingCart className="w-4 h-4" /> Commander
                </button>
             </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[12000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in duration-300">
           <div className="bg-slate-900 w-full max-w-lg rounded-[72px] p-16 border border-slate-800 shadow-4xl space-y-12">
              <div className="flex justify-between items-center text-white">
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter">Ajouter Partenaire</h3>
                 <button onClick={() => setShowAddModal(false)} className="p-5 bg-slate-800 rounded-full text-slate-500"><X className="w-8 h-8" /></button>
              </div>
              <div className="space-y-8">
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Nom Entreprise</label><input type="text" value={newSupplier.name} onChange={e => setNewSupplier({...newSupplier, name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-white text-xl outline-none focus:border-blue-500" /></div>
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Téléphone / WhatsApp</label><input type="text" placeholder="+225..." value={newSupplier.contact} onChange={e => setNewSupplier({...newSupplier, contact: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-white outline-none" /></div>
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Catégorie (Grossiste, USINE...)</label><input type="text" value={newSupplier.category} onChange={e => setNewSupplier({...newSupplier, category: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-white outline-none" /></div>
                 <div className="space-y-3"><label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Adresse Physique</label><input type="text" value={newSupplier.address} onChange={e => setNewSupplier({...newSupplier, address: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-white outline-none" /></div>
                 <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-6 tracking-widest">Paiement Préféré</label>
                    <select value={newSupplier.preferredPaymentMethod} onChange={e => setNewSupplier({...newSupplier, preferredPaymentMethod: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-[32px] p-8 font-black text-white outline-none cursor-pointer">
                       <option value="Espèces">Espèces</option>
                       <option value="Wave">Wave</option>
                       <option value="Orange Money">Orange Money</option>
                       <option value="MTN Money">MTN Money</option>
                       <option value="Moov Money">Moov Money</option>
                       <option value="Virement">Virement Bancaire</option>
                       <option value="Chèque">Chèque</option>
                    </select>
                 </div>
                 <button onClick={() => { onAddSupplier(newSupplier); setShowAddModal(false); setNewSupplier({ name: '', contact: '', category: '', address: '', preferredPaymentMethod: 'Espèces' }); }} className="w-full py-10 ivoir-gradient text-white rounded-[40px] font-black uppercase text-sm tracking-widest shadow-4xl active:scale-95 transition-all mt-6">Certifier Partenariat</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default SuppliersModule;
