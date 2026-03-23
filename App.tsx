
import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, Package, History, LogOut, Menu, 
  ShieldCheck, Truck, CreditCard, Sparkles, BrainCircuit, 
  Camera, Lock, Bell, UserCircle, Key, Zap, Settings, Info, Scale, Newspaper, MessageSquare
} from 'lucide-react';
import { ThemeProvider } from './src/features/theme/ThemeProviderComponent';
import { FeedbackModule } from './src/features/feedback/FeedbackModule';
import { MarketingStudio } from './src/features/marketing/MarketingStudio';
import { SocialMediaModule } from './src/features/marketing/SocialMediaModule';
import { CfoModule } from './src/features/cfo/CfoModule';
import { FintechModule } from './src/features/fintech/FintechModule';
import { RoleGuard } from './src/components/RoleGuard';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { LiveAgent } from './src/components/LiveAgent';
import { Transaction, Product, UserProfile, StaffMember, PushNotification, Debt, Supplier, AppMode } from './types';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Transactions from './components/Transactions';
import FloatingConsole from './components/FloatingConsole';
import Auth from './components/Auth';
import Receipt from './components/Receipt';
import AdminConsole from './components/AdminConsole';
import DebtsModule from './components/DebtsModule';
import SuppliersModule from './components/SuppliersModule';
import LensModule from './components/LensModule';
import ExpertModule from './components/ExpertModule';
import Onboarding from './components/Onboarding';
import AnalyticsModule from './components/AnalyticsModule';
import CRMModule from './components/CRMModule';
import NeuralBI from './components/NeuralBI';
import EntrepreneurModule from './components/EntrepreneurModule';
import { AnimatedLogo } from './components/AnimatedLogo';
import { FeedbackModal } from './components/FeedbackModal';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { Customer } from './types';

// Firebase Imports
import { auth, db } from './src/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { 
  doc, onSnapshot, setDoc, collection, query, 
  orderBy, addDoc, updateDoc, deleteDoc, getDoc 
} from 'firebase/firestore';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isAuth, setIsAuth] = useState(false);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [appMode, setAppMode] = useState<AppMode>('simple');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [notifications, setNotifications] = useState<PushNotification[]>([]);
  const [debts, setDebts] = useState<Debt[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);

  // Firebase Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        
        if (userSnap.exists()) {
          const userData = userSnap.data() as UserProfile;
          setUser(userData);
          setAppMode(userData.learningProfile?.appMode || 'simple');
          setIsAuth(true);
        } else {
          // New user - will be handled by Onboarding or Auth success
          setIsAuth(false);
        }
      } else {
        setUser(null);
        setIsAuth(false);
      }
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, []);

  // Firestore Data Listeners
  useEffect(() => {
    if (isAuth && auth.currentUser) {
      const uid = auth.currentUser.uid;
      
      const unsubProducts = onSnapshot(collection(db, 'users', uid, 'products'), (snap) => {
        setProducts(snap.docs.map(d => ({ ...d.data(), id: d.id }) as Product));
      });
      
      const unsubTransactions = onSnapshot(query(collection(db, 'users', uid, 'transactions'), orderBy('date', 'desc')), (snap) => {
        setTransactions(snap.docs.map(d => ({ ...d.data(), id: d.id }) as Transaction));
      });

      const unsubDebts = onSnapshot(collection(db, 'users', uid, 'debts'), (snap) => {
        setDebts(snap.docs.map(d => ({ ...d.data(), id: d.id }) as Debt));
      });

      const unsubSuppliers = onSnapshot(collection(db, 'users', uid, 'suppliers'), (snap) => {
        setSuppliers(snap.docs.map(d => ({ ...d.data(), id: d.id }) as Supplier));
      });

      const unsubCustomers = onSnapshot(collection(db, 'users', uid, 'customers'), (snap) => {
        setCustomers(snap.docs.map(d => ({ ...d.data(), id: d.id }) as Customer));
      });

      const unsubNotifications = onSnapshot(query(collection(db, 'users', uid, 'notifications'), orderBy('timestamp', 'desc')), (snap) => {
        setNotifications(snap.docs.map(d => ({ ...d.data(), id: d.id }) as PushNotification));
      });

      const unsubStaff = onSnapshot(collection(db, 'users', uid, 'staff'), (snap) => {
        setStaff(snap.docs.map(d => ({ ...d.data(), id: d.id }) as StaffMember));
      });

      return () => {
        unsubProducts();
        unsubTransactions();
        unsubDebts();
        unsubSuppliers();
        unsubCustomers();
        unsubNotifications();
        unsubStaff();
      };
    }
  }, [isAuth]);

  // Hide splash screen
  useEffect(() => {
    const splash = document.getElementById("splash-screen");
    if (splash) {
      setTimeout(() => {
        splash.style.opacity = "0";
        setTimeout(() => (splash.style.display = "none"), 500);
      }, 1000);
    }
  }, []);

  const addNotification = useCallback(async (type: 'sale' | 'security' | 'stock' | 'system', title: string, msg: string, amount?: number) => {
    if (!auth.currentUser) return;
    const newN = {
      type, title, message: msg, timestamp: new Date().toISOString(), isRead: false, amount
    };
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'notifications'), newN);
    
    if (window.navigator.vibrate) window.navigator.vibrate([100, 50, 100]);
  }, []);

  const addTransaction = useCallback(async (t: Omit<Transaction, 'id' | 'date'>) => {
    if (!auth.currentUser) return;
    const newT = { 
      ...t, 
      date: new Date().toISOString(), 
      staffName: user?.name || "Système"
    };
    const docRef = await addDoc(collection(db, 'users', auth.currentUser.uid, 'transactions'), newT);
    const transactionWithId = { ...newT, id: docRef.id } as Transaction;

    if (newT.type === 'sale') {
      setActiveReceipt(transactionWithId);
      
      // Update customer loyalty if customerId is present
      if (newT.customerId) {
        const customer = customers.find(c => c.id === newT.customerId);
        if (customer) {
          await updateDoc(doc(db, 'users', auth.currentUser.uid, 'customers', newT.customerId), {
            totalSpent: customer.totalSpent + newT.amount,
            loyaltyPoints: customer.loyaltyPoints + Math.floor(newT.amount / 1000), // 1 point per 1000F
            lastVisit: new Date().toISOString()
          });
        }
      }

      if (user?.role !== 'owner') {
        addNotification('sale', "Encaissement Collaborateur", `${newT.staffName} a validé une vente de ${newT.amount.toLocaleString()} F.`, newT.amount);
      }
      
      if (newT.items) {
        for (const item of newT.items) {
          const product = products.find(p => p.id === item.productId);
          if (product) {
            const historyEntry = {
              id: Math.random().toString(36).substr(2,9).toUpperCase(),
              productId: product.id,
              amount: item.qty,
              previousStock: product.stock,
              newStock: Math.max(0, product.stock - item.qty),
              action: 'sale',
              date: new Date().toISOString(),
              userId: user?.id || 'unknown'
            };
            await updateDoc(doc(db, 'users', auth.currentUser.uid, 'products', product.id), {
              stock: Math.max(0, product.stock - item.qty),
              lastUpdated: new Date().toISOString(),
              stockHistory: [...(product.stockHistory || []), historyEntry]
            });
          }
        }
      }
    }
  }, [user, customers, products, addNotification]);

  const updateUserProfile = useCallback(async (updatedUser: UserProfile) => {
    if (!auth.currentUser) return;
    await setDoc(doc(db, 'users', auth.currentUser.uid), updatedUser);
    setUser(updatedUser);
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setIsAuth(false);
    setUser(null);
  };

  const handleAuthSuccess = async (u: any) => {
    if (auth.currentUser) {
      const userData = { ...u, uid: auth.currentUser.uid };
      await setDoc(doc(db, 'users', auth.currentUser.uid), userData);
      setUser(userData);
      setIsAuth(true);
      setAppMode(userData.learningProfile.appMode || 'simple');
    }
  };

  const handleAddProduct = useCallback(async (p: any) => {
    if (!auth.currentUser) return;
    const newProduct = { ...p, lastUpdated: new Date().toISOString() };
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'products'), newProduct);
    if (user?.role !== 'owner') {
      addNotification('stock', "Nouveau Produit", `${user?.name} a ajouté le produit ${p.name}.`);
    }
  }, [user, addNotification]);

  const handleUpdateStock = useCallback(async (id: string, qty: number) => {
    if (!auth.currentUser) return;
    const product = products.find(p => p.id === id);
    if (!product) return;
    
    const historyEntry = {
      id: Math.random().toString(36).substr(2,9).toUpperCase(),
      productId: id,
      amount: Math.abs(qty - product.stock),
      previousStock: product.stock,
      newStock: qty,
      action: qty > product.stock ? 'add' : 'remove',
      date: new Date().toISOString(),
      userId: user?.id || 'unknown'
    };
    
    await updateDoc(doc(db, 'users', auth.currentUser.uid, 'products', id), {
      stock: qty,
      lastUpdated: new Date().toISOString(),
      stockHistory: [...(product.stockHistory || []), historyEntry]
    });
    
    if (user?.role !== 'owner') {
      addNotification('stock', "Mise à jour Stock", `${user?.name} a modifié le stock de ${product.name} à ${qty}.`);
    }
  }, [user, products, addNotification]);

  const handleAddDebt = useCallback(async (d: any) => {
    if (!auth.currentUser) return;
    const newDebt = { ...d, remainingAmount: d.amount, status: 'pending', date: new Date().toISOString() };
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'debts'), newDebt);
    if (user?.role !== 'owner') {
      addNotification('system', "Nouveau Crédit", `${user?.name} a accordé un crédit de ${d.amount.toLocaleString()} F à ${d.customerName}.`);
    }
  }, [user, addNotification]);

  const handlePayDebt = useCallback(async (id: string, amount: number) => {
    if (!auth.currentUser) return;
    const debt = debts.find(d => d.id === id);
    if (!debt) return;
    
    const newRemaining = Math.max(0, debt.remainingAmount - amount);
    await updateDoc(doc(db, 'users', auth.currentUser.uid, 'debts', id), {
      remainingAmount: newRemaining,
      status: newRemaining <= 0 ? 'paid' : 'pending'
    });
    
    if (user?.role !== 'owner') {
      addNotification('system', "Remboursement Crédit", `${user?.name} a encaissé ${amount.toLocaleString()} F pour le crédit de ${debt.customerName}.`);
    }
  }, [user, debts, addNotification]);

  const handleAddSupplier = useCallback(async (s: any) => {
    if (!auth.currentUser) return;
    const newSupplier = { ...s, totalBusiness: 0, balance: 0 };
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'suppliers'), newSupplier);
    if (user?.role !== 'owner') {
      addNotification('system', "Nouveau Fournisseur", `${user?.name} a ajouté le fournisseur ${s.name}.`);
    }
  }, [user, addNotification]);

  const handleAddCustomer = useCallback(async (c: any) => {
    if (!auth.currentUser) return;
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'customers'), c);
    if (user?.role !== 'owner') {
      addNotification('system', "Nouveau Client", `${user?.name} a ajouté le client ${c.name}.`);
    }
  }, [user, addNotification]);

  const handleDeleteCustomer = useCallback(async (id: string) => {
    if (!auth.currentUser) return;
    const customer = customers.find(c => c.id === id);
    await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'customers', id));
    if (user?.role !== 'owner') {
      addNotification('security', "Suppression Client", `${user?.name} a supprimé le client ${customer?.name || id}.`);
    }
  }, [user, customers, addNotification]);

  const handleDeleteProduct = useCallback(async (id: string) => {
    if (!auth.currentUser) return;
    const product = products.find(p => p.id === id);
    await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'products', id));
    if (user?.role !== 'owner') {
      addNotification('security', "Suppression Produit", `${user?.name} a supprimé le produit ${product?.name || id}.`);
    }
  }, [user, products, addNotification]);

  const handleAddStaff = useCallback(async (m: any) => {
    if (!auth.currentUser) return;
    const newStaff = { ...m, isActive: true };
    await addDoc(collection(db, 'users', auth.currentUser.uid, 'staff'), newStaff);
    if (user?.role !== 'owner') {
      addNotification('security', "Nouveau Collaborateur", `${user?.name} a ajouté le collaborateur ${m.name}.`);
    }
  }, [user, addNotification]);

  const handleRevokeAccess = useCallback(async (id: string) => {
    if (!auth.currentUser) return;
    const staffMember = staff.find(s => s.id === id);
    if (!staffMember) return;
    await updateDoc(doc(db, 'users', auth.currentUser.uid, 'staff', id), {
      isActive: !staffMember.isActive
    });
    if (user?.role !== 'owner') {
      addNotification('security', "Modification Accès", `${user?.name} a modifié l'accès de ${staffMember.name}.`);
    }
  }, [user, staff, addNotification]);

  const isAllowed = (tab: string) => {
    if (!user) return false;
    if (user.role === 'owner') return true;
    const s = staff.find(sm => sm.name === user.name && sm.isActive);
    return s ? s.allowedTabs.includes(tab) : tab === 'dashboard';
  };

  if (!isAuthReady) return null;

  if (!isAuth || !user) return <Auth onAuthSuccess={handleAuthSuccess} staffList={staff} existingProfile={user} />;

  if (!user.onboardingCompleted) {
    return <Onboarding onComplete={() => setUser({ ...user, onboardingCompleted: true })} />;
  }

  return (
    <ErrorBoundary>
      <div className="flex h-screen bg-[#020617] text-slate-100 overflow-hidden font-inter select-none relative">
      {/* Sovereign Aura - Neural Background */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-yellow-600/10 rounded-full blur-[160px] animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/5 rounded-full blur-[160px] animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] mix-blend-overlay" />
      </div>

      {/* Sidebar IVOIRCOMPTA */}
      <Sidebar 
        isSidebarOpen={isSidebarOpen} 
        setIsSidebarOpen={setIsSidebarOpen}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAllowed={isAllowed}
        appMode={appMode}
        setAppMode={setAppMode}
        handleLogout={handleLogout}
        setShowFeedbackModal={setShowFeedbackModal}
      />
      {isAuth && <LiveAgent products={products} transactions={transactions} debts={debts} />}

       <main className="flex-1 flex flex-col overflow-hidden relative z-10">
        {/* Top Header IVOIRCOMPTA */}
        <Header 
          activeTab={activeTab}
          user={user}
          notifications={notifications}
          showNotifications={showNotifications}
          setShowNotifications={setShowNotifications}
          setNotifications={setNotifications}
          setIsSidebarOpen={setIsSidebarOpen}
        />

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 md:p-12 custom-scrollbar relative">
           <AnimatePresence mode="wait">
             <motion.div
               key={activeTab}
               initial={{ opacity: 0, y: 20, scale: 0.98 }}
               animate={{ opacity: 1, y: 0, scale: 1 }}
               exit={{ opacity: 0, y: -20, scale: 0.98 }}
               transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
               className="h-full"
             >
                {activeTab === 'dashboard' && <Dashboard transactions={transactions} products={products} debts={debts} customers={customers} user={user} mode={appMode} onAddTransaction={addTransaction} onSwitchMode={setAppMode} />}
                {activeTab === 'inventory' && <Inventory products={products} suppliers={suppliers} businessType={user!.businessType} location={user!.location} onAddProduct={handleAddProduct} onUpdateStock={handleUpdateStock} onDeleteProduct={handleDeleteProduct} />}
                {activeTab === 'history' && <Transactions transactions={transactions} />}
                {activeTab === 'suppliers' && <SuppliersModule suppliers={suppliers} onAddSupplier={handleAddSupplier} onUpdateBalance={() => {}} />}
                {activeTab === 'crm' && <CRMModule customers={customers} onAddCustomer={handleAddCustomer} onDeleteCustomer={handleDeleteCustomer} />}
                {activeTab === 'analytics' && <AnalyticsModule transactions={transactions} products={products} />}
                {activeTab === 'neural' && <NeuralBI transactions={transactions} products={products} customers={customers} />}
                {activeTab === 'lens' && <LensModule />}
                {activeTab === 'expertise' && <ExpertModule user={user!} />}
                {activeTab === 'debts' && <DebtsModule debts={debts} onAddDebt={handleAddDebt} onPayDebt={handlePayDebt} />}
                {activeTab === 'entrepreneur' && <EntrepreneurModule />}
                {activeTab === 'admin' && <AdminConsole staff={staff} auditLogs={[]} user={user!} tasks={[]} transactions={transactions} products={products} customers={customers} suppliers={suppliers} debts={debts} onUpdateLogo={(l) => updateUserProfile({...user!, logo:l})} onUpdateBusiness={(type) => updateUserProfile({...user!, businessType: type})} onUpdateLanguage={(lang) => updateUserProfile({...user!, learningProfile: {...user!.learningProfile, preferredLanguage: lang}})} onAddStaff={handleAddStaff} onRevokeAccess={handleRevokeAccess} onUpdateReceiptConfig={(conf) => updateUserProfile({...user!, receiptConfig: conf})} onUpdatePaymentConfig={(conf) => updateUserProfile({...user!, paymentConfig: conf})} onAddTask={()=>{}} onUpdateTaskStatus={()=>{}} />}
                {activeTab === 'marketing' && <MarketingStudio />}
                {activeTab === 'social' && <SocialMediaModule />}
                {activeTab === 'cfo' && <CfoModule transactions={transactions} products={products} />}
                {activeTab === 'fintech' && <FintechModule />}
             </motion.div>
           </AnimatePresence>
        </div>
      </main>

      {/* IVOIRCOMPTA AI COMPTA Agentic Controller */}
      <FloatingConsole 
        user={user!} 
        products={products} 
        debts={debts} 
        suppliers={suppliers} 
        customers={customers}
        onAddTransaction={addTransaction} 
        onAddDebt={handleAddDebt} 
        onAddSupplier={handleAddSupplier} 
        onUpdateStock={handleUpdateStock} 
        onOpenTab={setActiveTab} 
      />

      {activeReceipt && <Receipt transaction={activeReceipt} user={user!} onClose={() => setActiveReceipt(null)} />}
      <FeedbackModal isOpen={showFeedbackModal} onClose={() => setShowFeedbackModal(false)} />
    </div>
  </ErrorBoundary>
  );
};

export default App;
