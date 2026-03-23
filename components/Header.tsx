import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, Bell } from 'lucide-react';
import { UserProfile, PushNotification } from '../types';

interface HeaderProps {
  activeTab: string;
  user: UserProfile | null;
  notifications: PushNotification[];
  showNotifications: boolean;
  setShowNotifications: (show: boolean) => void;
  setNotifications: (notifications: PushNotification[]) => void;
  setIsSidebarOpen: (open: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  activeTab, user, notifications, showNotifications, setShowNotifications, setNotifications, setIsSidebarOpen 
}) => {
  const getTabTitle = (tab: string) => {
    switch(tab) {
      case 'dashboard': return 'Terminal POS';
      case 'inventory': return 'Inventaire';
      case 'history': return 'Flux';
      case 'suppliers': return 'Partenaires';
      case 'crm': return 'Clients';
      case 'analytics': return 'Analytique';
      case 'neural': return 'Neural BI';
      case 'lens': return 'Vision';
      case 'expertise': return 'Expertise';
      case 'debts': return 'Crédits';
      default: return 'Gouvernance';
    }
  };

  return (
    <header className="h-32 flex items-center justify-between px-10 md:px-16 border-b border-white/5 bg-slate-900/30 backdrop-blur-xl shrink-0 z-30">
      <div className="flex items-center gap-8">
        <button className="lg:hidden p-5 bg-slate-800 rounded-[24px]" onClick={() => setIsSidebarOpen(true)}><Menu className="w-8 h-8" /></button>
        <div className="flex flex-col">
          <h2 className="text-4xl font-black italic text-white uppercase tracking-tighter leading-none">
            {getTabTitle(activeTab)}
          </h2>
          <div className="flex items-center gap-3 mt-2">
            <div className="w-2 h-2 bg-yellow-600 rounded-full animate-pulse" />
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em]">Neural Sovereign OS • v2.5</p>
          </div>
        </div>
        <div className="flex items-center gap-10">
          <div className="relative">
            <button onClick={() => setShowNotifications(!showNotifications)} className="w-16 h-16 bg-slate-800/50 border border-white/5 rounded-[24px] flex items-center justify-center relative shadow-2xl active:scale-95 transition-all group">
              <Bell className={`w-7 h-7 text-slate-400 group-hover:text-white transition-colors ${notifications.some(n=>!n.isRead) ? 'animate-bounce' : ''}`} />
              {notifications.filter(n=>!n.isRead).length > 0 && <span className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-600 rounded-full border-4 border-slate-950 flex items-center justify-center text-[9px] font-black text-white">{notifications.filter(n=>!n.isRead).length}</span>}
            </button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-24 right-0 w-[400px] bg-slate-900/95 backdrop-blur-3xl border border-white/10 rounded-[40px] shadow-4xl p-8 z-[100] max-h-[600px] overflow-y-auto custom-scrollbar"
                >
                    <div className="flex justify-between items-center mb-8 px-2">
                      <h4 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.4em]">Flux d'activité</h4>
                      <button onClick={() => setNotifications(notifications.map(n => ({...n, isRead: true})))} className="text-[8px] font-black text-yellow-600 uppercase">Tout marquer</button>
                    </div>
                    {notifications.length === 0 ? <p className="text-center text-[10px] uppercase font-black py-16 opacity-20">Aucun flux</p> : 
                      notifications.map(n => (
                        <div key={n.id} className="p-6 border-b border-white/5 last:border-0 hover:bg-white/5 rounded-[28px] transition-all mb-3">
                          <div className="flex justify-between items-start mb-2">
                            <p className="text-xs font-black text-white">{n.title}</p>
                            <span className="text-[8px] font-black text-slate-600 uppercase">{new Date(n.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    }
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="hidden sm:flex flex-col items-end">
          <p className="text-base font-black text-white italic tracking-tighter">{user?.businessName}</p>
          <p className="text-[10px] font-black text-yellow-600 uppercase tracking-widest">{user?.location}</p>
        </div>

        <motion.div 
          whileHover={{ scale: 1.05 }}
          className="w-16 h-16 rounded-[24px] ivoir-gradient p-1 shadow-2xl cursor-pointer"
        >
            <div className="w-full h-full bg-slate-900 rounded-[12px] flex items-center justify-center font-black text-white text-xl overflow-hidden">
              {user?.logo ? <img src={user.logo} className="w-full h-full object-cover" /> : user?.name?.[0]}
            </div>
        </motion.div>
      </div>
    </header>
  );
};
