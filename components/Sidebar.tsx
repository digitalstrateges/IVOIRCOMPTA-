import React from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, Package, History, LogOut, Menu, 
  ShieldCheck, Truck, CreditCard, BrainCircuit, 
  Camera, Scale, Newspaper, MessageSquare, UserCircle, Zap
} from 'lucide-react';

interface SidebarProps {
  isSidebarOpen: boolean;
  setIsSidebarOpen: (open: boolean) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAllowed: (tab: string) => boolean;
  appMode: string;
  setAppMode: (mode: any) => void;
  handleLogout: () => void;
  setShowFeedbackModal: (show: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  isSidebarOpen, setIsSidebarOpen, activeTab, setActiveTab, isAllowed, 
  appMode, setAppMode, handleLogout, setShowFeedbackModal 
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Caisse POS', icon: LayoutDashboard },
    { id: 'inventory', label: 'Inventaire', icon: Package },
    { id: 'history', label: 'Historique', icon: History },
    { id: 'suppliers', label: 'Partenaires', icon: Truck },
    { id: 'crm', label: 'Clients CRM', icon: UserCircle },
    { id: 'analytics', label: 'Analytique', icon: Zap },
    { id: 'neural', label: 'Neural BI', icon: BrainCircuit },
    { id: 'lens', label: 'Ivoir-Lens', icon: Camera },
    { id: 'expertise', label: 'Expertise', icon: Scale },
    { id: 'debts', label: 'Crédits', icon: CreditCard },
    { id: 'entrepreneur', label: 'Hub Entrepreneur', icon: Newspaper },
    { id: 'admin', label: 'Gouvernance', icon: ShieldCheck }
  ];

  return (
    <aside className={`fixed inset-y-0 left-0 z-[5000] w-80 bg-slate-900/80 backdrop-blur-3xl border-r border-white/5 transform transition-all duration-700 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      <div className="flex flex-col h-full">
        <div className="p-10 flex items-center gap-5">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 5 }}
            className="w-16 h-16 ivoir-gradient rounded-[28px] flex items-center justify-center font-black text-3xl text-white shadow-4xl animate-pulse"
          >
            I
          </motion.div>
          <div>
            <h1 className="text-2xl font-black italic tracking-tighter text-white uppercase leading-none">IVOIRCOMPTA</h1>
            <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.6em] mt-1">Alpha Sovereign OS</p>
          </div>
        </div>
        
        <nav className="flex-1 px-8 space-y-4 mt-8 overflow-y-auto custom-scrollbar">
          {navItems.map(item => {
            if (!isAllowed(item.id)) return null;
            const Icon = item.icon;
            return (
              <button 
                key={item.id} 
                onClick={() => { setActiveTab(item.id); setIsSidebarOpen(false); }} 
                className={`w-full flex items-center gap-6 px-8 py-6 rounded-[32px] transition-all font-black text-[10px] uppercase tracking-widest ${activeTab === item.id ? 'bg-yellow-600 text-white shadow-2xl scale-[1.05]' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'}`}
              >
                <Icon className="w-6 h-6" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="p-8 border-t border-white/5 space-y-4">
          <div className="bg-slate-800/30 rounded-[32px] p-6 border border-white/5">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-ping" />
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Sovereign Node Active</p>
            </div>
            <div className="flex justify-between items-center">
              <p className="text-[8px] font-black text-slate-500 uppercase">Local Sync</p>
              <p className="text-[8px] font-black text-green-500 uppercase">100% Secure</p>
            </div>
          </div>
          
          <button onClick={() => setAppMode(appMode === 'simple' ? 'advanced' : 'simple')} className="w-full flex items-center justify-between p-5 bg-slate-950/50 border border-white/5 rounded-[28px] text-slate-400 font-black text-[9px] uppercase tracking-widest transition-all">
            <span>{appMode === 'simple' ? 'Mode Simplifié' : 'Mode Pro'}</span>
            <div className={`w-10 h-5 rounded-full relative transition-all ${appMode === 'simple' ? 'bg-slate-800' : 'bg-yellow-600'}`}>
              <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${appMode === 'simple' ? 'left-1' : 'left-6'}`} />
            </div>
          </button>
          <button onClick={handleLogout} className="w-full flex items-center gap-4 p-5 bg-red-600/10 border border-red-500/20 rounded-[28px] text-red-500 hover:bg-red-600 hover:text-white font-black text-[9px] uppercase tracking-widest transition-all shadow-xl group">
            <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform" /> Déconnexion
          </button>
          <button onClick={() => setShowFeedbackModal(true)} className="w-full flex items-center gap-4 p-5 bg-yellow-600/10 border border-yellow-500/20 rounded-[28px] text-yellow-500 hover:bg-yellow-600 hover:text-white font-black text-[9px] uppercase tracking-widest transition-all shadow-xl group">
            <MessageSquare className="w-5 h-5 group-hover:rotate-12 transition-transform" /> Feedback
          </button>
        </div>
      </div>
    </aside>
  );
};
