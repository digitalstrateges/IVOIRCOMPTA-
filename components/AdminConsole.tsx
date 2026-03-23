
import React, { useState } from 'react';
import { 
  Users, UserPlus, ShieldCheck, Palette, X, Sparkles, Loader2,
  Building2, UserCircle, Facebook, MessageCircle, ShieldX, Key, Upload,
  Download, Database, Trash2, FileJson, FileSpreadsheet
} from 'lucide-react';
import { StaffMember, AuditLog, UserProfile, BusinessType, UserRole, ReceiptConfig, StaffTask, AppLanguage, PaymentConfig } from '../types';
import { generateBusinessLogo } from '../src/services/geminiService';

interface AdminConsoleProps {
  staff: StaffMember[];
  tasks: StaffTask[];
  auditLogs: AuditLog[];
  user: UserProfile;
  transactions: any[];
  products: any[];
  customers: any[];
  suppliers: any[];
  debts: any[];
  onAddStaff: (member: StaffMember) => void;
  onRevokeAccess: (id: string) => void;
  onUpdateBusiness: (type: BusinessType) => void;
  onUpdateLanguage: (lang: AppLanguage) => void;
  onUpdateLogo: (logo: string) => void;
  onUpdateReceiptConfig: (conf: ReceiptConfig) => void;
  onUpdatePaymentConfig: (conf: PaymentConfig) => void;
  onAddTask: (task: any) => void;
  onUpdateTaskStatus: (id: string, status: 'pending' | 'completed') => void;
}

const AdminConsole: React.FC<AdminConsoleProps> = ({ 
    staff, user, transactions, products, customers, suppliers, debts,
    onAddStaff, onRevokeAccess, 
    onUpdateLogo, onUpdateReceiptConfig, onUpdatePaymentConfig, onUpdateBusiness, onUpdateLanguage
}) => {
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [isGeneratingLogo, setIsGeneratingLogo] = useState(false);

  const exportData = (type: 'json' | 'csv') => {
    const data = {
      transactions,
      products,
      customers,
      suppliers,
      debts,
      userProfile: user
    };

    if (type === 'json') {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ivoircompta_backup_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
    } else {
      // Simple CSV export for transactions
      if (transactions.length === 0) return alert("Aucune transaction à exporter.");
      const headers = ['ID', 'Date', 'Type', 'Montant', 'Description', 'Méthode'];
      const rows = transactions.map((t: any) => [t.id, t.date, t.type, t.amount, t.description, t.paymentMethod]);
      const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ivoircompta_transactions_${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    }
  };

  const clearAllData = () => {
    alert("La suppression des données n'est pas disponible dans cette version cloud.");
  };
  
  const [newStaff, setNewStaff] = useState<StaffMember>({ 
    id: '', name: '', role: 'cashier', allowedTabs: ['dashboard'], accessCode: '', isActive: true
  });

  const tabsList = [
    { id: 'dashboard', label: 'Caisse' },
    { id: 'inventory', label: 'Stock' },
    { id: 'suppliers', label: 'Partenaires' },
    { id: 'lens', label: 'Ivoir-Lens' },
    { id: 'crm', label: 'Clients' },
    { id: 'analytics', label: 'Analytique' },
    { id: 'debts', label: 'Dettes' }
  ];

  const handleUpdateSocial = (key: string, val: string) => {
    onUpdateReceiptConfig({ 
      ...user.receiptConfig, 
      socialLinks: { ...user.receiptConfig.socialLinks, [key]: val } 
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
       const reader = new FileReader();
       reader.onloadend = () => {
          onUpdateLogo(reader.result as string);
       };
       reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-16 pb-40 max-w-7xl mx-auto animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div>
           <span className="px-4 py-2 bg-yellow-600/10 border border-yellow-600/20 text-yellow-600 text-[10px] font-black uppercase tracking-[0.4em] rounded-full mb-4 inline-block">Gouvernance Patron IVOIRCOMPTA Alpha</span>
           <h2 className="text-7xl font-black italic tracking-tighter text-white uppercase leading-none">Console Patron</h2>
           
           <div className="mt-8 flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-4">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Nature de l'entreprise :</label>
                 <select 
                   value={user.businessType} 
                   onChange={e => onUpdateBusiness(e.target.value as BusinessType)} 
                   className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2 font-black text-white text-sm outline-none cursor-pointer focus:border-yellow-500"
                 >
                    <option value="general">Général</option>
                    <option value="boutique">Boutique</option>
                    <option value="restaurant">Restaurant</option>
                    <option value="hotel">Hôtel</option>
                    <option value="pharmacy">Pharmacie</option>
                    <option value="supermarket">Supermarché</option>
                    <option value="warehouse">Magasin / Entrepôt</option>
                 </select>
              </div>
              <div className="flex items-center gap-4">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Langue de l'IA :</label>
                 <select 
                   value={user.learningProfile.preferredLanguage} 
                   onChange={e => onUpdateLanguage(e.target.value as AppLanguage)} 
                   className="bg-slate-900 border border-slate-800 rounded-2xl px-4 py-2 font-black text-white text-sm outline-none cursor-pointer focus:border-yellow-500"
                 >
                    <option value="fr">Français</option>
                    <option value="en">English</option>
                    <option value="ar">Arabe (العربية)</option>
                    <option value="dyu">Dioula</option>
                    <option value="bci">Baoulé</option>
                    <option value="goa">Gouro</option>
                    <option value="any">Agni</option>
                    <option value="sen">Sénoufo</option>
                    <option value="fuc">Peulh</option>
                    <option value="ha">Haoussa</option>
                    <option value="mo">Moré</option>
                    <option value="bam">Bambara</option>
                    <option value="kou">Koulango</option>
                 </select>
              </div>
              <div className="flex items-center gap-4">
                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Thème Visuel :</label>
                 <button onClick={() => {
                   const isLight = document.documentElement.classList.toggle('light-mode');
                   localStorage.setItem('ivoir_theme', isLight ? 'light' : 'dark');
                   alert(isLight ? "Mode Soleil activé (Haute visibilité)" : "Mode Sombre activé");
                 }} className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-2xl font-black text-white text-[10px] uppercase tracking-widest hover:border-yellow-500 transition-all">
                    Basculer Mode Soleil ☀️
                 </button>
              </div>
           </div>
        </div>
        <button onClick={() => setShowAddStaff(true)} className="px-10 py-6 ivoir-gradient text-white rounded-[32px] font-black shadow-4xl hover:scale-105 transition-all flex items-center gap-4">
            <UserPlus className="w-6 h-6" /> Nouvel Accès Staff
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-12">
         {/* Staff Management */}
         <div className="p-12 bg-slate-900 border border-slate-800 rounded-[64px] shadow-3xl space-y-12">
            <h3 className="text-3xl font-black italic text-white flex items-center gap-6 border-b border-slate-800 pb-8 uppercase tracking-tighter"><Users className="w-10 h-10 text-blue-500" /> Gestion des Accès Collaborateurs</h3>
            <div className="space-y-6">
               {staff.length === 0 ? (
                 <div className="text-center py-20 opacity-20"><UserCircle className="w-24 h-24 mx-auto mb-6" /><p className="text-xl font-black italic uppercase">Aucun accès créé</p></div>
               ) : staff.map(s => (
                 <div key={s.id} className={`p-8 rounded-[40px] border flex justify-between items-center group transition-all ${s.isActive ? 'bg-slate-950 border-slate-800 hover:border-blue-500' : 'bg-red-500/5 border-red-500/20 opacity-60'}`}>
                    <div className="flex items-center gap-6">
                       <div className={`w-20 h-20 rounded-3xl flex items-center justify-center font-black text-3xl shadow-xl ${s.isActive ? 'ivoir-gradient text-white' : 'bg-slate-800 text-slate-500'}`}>{s.name[0]}</div>
                       <div>
                          <p className={`text-2xl font-black italic uppercase ${s.isActive ? 'text-white' : 'text-slate-500'}`}>{s.name}</p>
                          <div className="flex items-center gap-3 mt-1">
                             <span className="px-3 py-1 bg-blue-500/10 text-blue-500 text-[9px] font-black uppercase tracking-widest rounded-lg">{s.role}</span>
                             <span className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest bg-slate-900 px-3 py-1 rounded-lg border border-slate-800"><Key className="w-3 h-3" /> PIN: {s.accessCode}</span>
                          </div>
                       </div>
                    </div>
                    <button onClick={() => onRevokeAccess(s.id)} className={`p-5 rounded-2xl transition-all ${s.isActive ? 'text-red-500 bg-red-500/10 hover:bg-red-500 hover:text-white' : 'text-green-500 bg-green-500/10 hover:bg-green-500 hover:text-white'}`}>
                       {s.isActive ? <ShieldX className="w-7 h-7" /> : <ShieldCheck className="w-7 h-7" />}
                    </button>
                 </div>
               ))}
            </div>
         </div>

         {/* Design & Marketing */}
         <div className="p-12 bg-slate-900 border border-slate-800 rounded-[64px] shadow-3xl space-y-12">
            <h3 className="text-3xl font-black italic text-white flex items-center gap-6 border-b border-slate-800 pb-8 uppercase tracking-tighter"><Palette className="w-10 h-10 text-yellow-500" /> Identité & Réseaux</h3>
            <div className="space-y-10">
               <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-6">Réseaux Sociaux sur Reçu</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div className="relative"><MessageCircle className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-green-500" /><input type="text" placeholder="WhatsApp" value={user.receiptConfig.socialLinks.whatsapp || ''} onChange={e => handleUpdateSocial('whatsapp', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 pl-16 font-bold text-white text-sm outline-none" /></div>
                     <div className="relative"><Facebook className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-600" /><input type="text" placeholder="Facebook" value={user.receiptConfig.socialLinks.facebook || ''} onChange={e => handleUpdateSocial('facebook', e.target.value)} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 pl-16 font-bold text-white text-sm outline-none" /></div>
                  </div>
               </div>

               {/* Social Hub - Simulated API Interactions */}
               <div className="p-8 bg-slate-950 border border-slate-800 rounded-[40px] space-y-6">
                  <div className="flex items-center justify-between">
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Engagement Social Hub</p>
                     <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-[9px] font-black text-green-500 uppercase tracking-widest">API Active</span>
                     </div>
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                     <div className="text-center p-4 bg-slate-900 rounded-2xl border border-slate-800">
                        <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Portée</p>
                        <p className="text-xl font-black text-white italic">1.2k</p>
                     </div>
                     <div className="text-center p-4 bg-slate-900 rounded-2xl border border-slate-800">
                        <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Clics</p>
                        <p className="text-xl font-black text-white italic">450</p>
                     </div>
                     <div className="text-center p-4 bg-slate-900 rounded-2xl border border-slate-800">
                        <p className="text-[9px] font-black text-slate-500 uppercase mb-1">Partages</p>
                        <p className="text-xl font-black text-white italic">89</p>
                     </div>
                  </div>
                  <button className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all">Synchroniser Flux Social</button>
               </div>

               <div className="flex items-center gap-6 p-8 bg-slate-950 border border-slate-800 rounded-[32px]">
                  <div className="w-20 h-20 bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-800 overflow-hidden shadow-inner relative group">
                     {user.logo ? <img src={user.logo} className="w-full h-full object-cover" /> : <Building2 className="w-10 h-10 text-slate-800" />}
                     <label className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm">
                        <Upload className="w-6 h-6 text-white" />
                        <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                     </label>
                  </div>
                  <div className="flex-1">
                     <p className="text-xs font-black text-white uppercase mb-2">Logo Professionnel</p>
                     <div className="flex gap-4">
                        <button onClick={async () => { setIsGeneratingLogo(true); const l = await generateBusinessLogo(user.businessName, user.businessType); if(l) onUpdateLogo(l); setIsGeneratingLogo(false); }} className="text-[10px] font-black text-yellow-500 uppercase tracking-widest flex items-center gap-2 hover:underline">
                           {isGeneratingLogo ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />} IA Neural Logo
                        </button>
                        <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2 hover:underline cursor-pointer">
                           <Upload className="w-3 h-3" /> Importer
                           <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                        </label>
                     </div>
                  </div>
               </div>
               
               <div className="space-y-4 pt-6 border-t border-slate-800">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-6">Configuration Reçu</label>
                  <div className="grid grid-cols-1 gap-4">
                     <input type="text" placeholder="Message d'en-tête" value={user.receiptConfig.headerNote || ''} onChange={e => onUpdateReceiptConfig({...user.receiptConfig, headerNote: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 font-bold text-white text-sm outline-none" />
                     <input type="text" placeholder="Message de pied de page" value={user.receiptConfig.footerNote || ''} onChange={e => onUpdateReceiptConfig({...user.receiptConfig, footerNote: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 font-bold text-white text-sm outline-none" />
                     <div className="flex items-center justify-between p-6 bg-slate-950 border border-slate-800 rounded-3xl">
                        <span className="text-xs font-black text-slate-500 uppercase tracking-widest">Afficher QR Code</span>
                        <button onClick={() => onUpdateReceiptConfig({...user.receiptConfig, showQR: !user.receiptConfig.showQR})} className={`w-12 h-6 rounded-full transition-all ${user.receiptConfig.showQR ? 'bg-yellow-600' : 'bg-slate-800'}`}>
                           <div className={`w-4 h-4 bg-white rounded-full transition-all ${user.receiptConfig.showQR ? 'translate-x-7' : 'translate-x-1'}`} />
                        </button>
                     </div>
                  </div>
               </div>

               <div className="space-y-4 pt-6 border-t border-slate-800">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-6">Configuration Paiement Mobile</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <input type="text" placeholder="QR Wave (URL/Base64)" value={user.paymentConfig?.waveQr || ''} onChange={e => onUpdatePaymentConfig({...user.paymentConfig, waveQr: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 font-bold text-white text-sm outline-none" />
                     <input type="text" placeholder="QR Orange Money" value={user.paymentConfig?.orangeMoneyQr || ''} onChange={e => onUpdatePaymentConfig({...user.paymentConfig, orangeMoneyQr: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 font-bold text-white text-sm outline-none" />
                     <input type="text" placeholder="QR MTN Money" value={user.paymentConfig?.mtnMoneyQr || ''} onChange={e => onUpdatePaymentConfig({...user.paymentConfig, mtnMoneyQr: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 font-bold text-white text-sm outline-none" />
                     <input type="text" placeholder="QR Moov Money" value={user.paymentConfig?.moovMoneyQr || ''} onChange={e => onUpdatePaymentConfig({...user.paymentConfig, moovMoneyQr: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-6 font-bold text-white text-sm outline-none" />
                  </div>
               </div>
            </div>
         </div>
      </div>

      {showAddStaff && (
        <div className="fixed inset-0 z-[15000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in">
           <div className="bg-slate-900 w-full max-w-2xl rounded-[64px] p-16 space-y-12 border border-slate-800 shadow-4xl text-white relative">
              <button onClick={() => setShowAddStaff(false)} className="absolute top-10 right-10 p-5 bg-slate-800 rounded-full"><X className="w-8 h-8" /></button>
              <div className="space-y-3">
                <h3 className="text-5xl font-black italic uppercase tracking-tighter">Accès Collaborateur</h3>
                <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest">Générez un code PIN unique de 4 chiffres</p>
              </div>
              <div className="space-y-10">
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-6">Nom de l'employé</label>
                    <input type="text" placeholder="Ex: Moussa Keita" value={newStaff.name || ''} onChange={e => setNewStaff({...newStaff, name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 font-black text-2xl outline-none focus:border-yellow-500" />
                 </div>
                 <div className="grid grid-cols-2 gap-8">
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-6">Rôle Stratégique</label>
                        <select value={newStaff.role} onChange={e => setNewStaff({...newStaff, role: e.target.value as UserRole})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 font-black text-white text-xl outline-none cursor-pointer">
                           <option value="cashier">Caissier</option>
                           <option value="manager">Manager</option>
                           <option value="inventory_manager">Stock</option>
                        </select>
                    </div>
                    <div className="space-y-4">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-6">PIN de Sécurité (4 chiffres)</label>
                        <input type="text" placeholder="1234" maxLength={4} value={newStaff.accessCode || ''} onChange={e => setNewStaff({...newStaff, accessCode: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 font-black text-white text-4xl text-center outline-none focus:border-yellow-500" />
                    </div>
                 </div>
                 <div className="space-y-6">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] ml-6">Modules Autorisés</label>
                    <div className="grid grid-cols-3 gap-4">
                       {tabsList.map(tab => (
                         <button 
                           key={tab.id}
                           onClick={() => setNewStaff(p => ({ ...p, allowedTabs: p.allowedTabs.includes(tab.id) ? p.allowedTabs.filter(t => t !== tab.id) : [...p.allowedTabs, tab.id] }))}
                           className={`p-6 rounded-3xl border text-[11px] font-black uppercase tracking-widest transition-all ${newStaff.allowedTabs.includes(tab.id) ? 'bg-yellow-600 border-yellow-500 text-white shadow-xl scale-105' : 'bg-slate-950 border-slate-800 text-slate-700 hover:text-slate-400'}`}
                         >
                            {tab.label}
                         </button>
                       ))}
                    </div>
                 </div>
                 <button onClick={() => { if(!newStaff.name || !newStaff.accessCode) return alert("Champs obligatoires."); onAddStaff(newStaff); setShowAddStaff(false); }} className="w-full py-12 ivoir-gradient text-white rounded-[44px] font-black text-2xl uppercase tracking-[0.2em] shadow-4xl active:scale-95 transition-all">Enregistrer Collaborateur</button>
              </div>
           </div>
        </div>
      )}
      
      {/* Data Sovereignty Section */}
      <div className="p-12 bg-slate-900 border border-slate-800 rounded-[64px] shadow-3xl space-y-12">
         <div className="flex items-center justify-between border-b border-slate-800 pb-8">
            <h3 className="text-3xl font-black italic text-white flex items-center gap-6 uppercase tracking-tighter">
               <Database className="w-10 h-10 text-emerald-500" /> Souveraineté des Données
            </h3>
            <div className="flex items-center gap-2">
               <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
               <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Stockage Local Sécurisé</span>
            </div>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <button onClick={() => exportData('csv')} className="p-10 bg-slate-950 border border-slate-800 rounded-[48px] hover:border-emerald-500 transition-all group text-left space-y-4">
               <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center group-hover:bg-emerald-500 transition-all">
                  <FileSpreadsheet className="w-8 h-8 text-emerald-500 group-hover:text-white" />
               </div>
               <div>
                  <p className="text-xl font-black text-white italic uppercase">Exporter CSV</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Transactions & Ventes</p>
               </div>
            </button>

            <button onClick={() => exportData('json')} className="p-10 bg-slate-950 border border-slate-800 rounded-[48px] hover:border-blue-500 transition-all group text-left space-y-4">
               <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center group-hover:bg-blue-500 transition-all">
                  <FileJson className="w-8 h-8 text-blue-500 group-hover:text-white" />
               </div>
               <div>
                  <p className="text-xl font-black text-white italic uppercase">Sauvegarde JSON</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Backup complet du système</p>
               </div>
            </button>

            <button onClick={clearAllData} className="p-10 bg-slate-950 border border-slate-800 rounded-[48px] hover:border-red-500 transition-all group text-left space-y-4">
               <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center group-hover:bg-red-500 transition-all">
                  <Trash2 className="w-8 h-8 text-red-500 group-hover:text-white" />
               </div>
               <div>
                  <p className="text-xl font-black text-white italic uppercase">Réinitialiser</p>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Effacer toutes les données</p>
               </div>
            </button>
         </div>
      </div>
    </div>
  );
};

export default AdminConsole;
