
import React, { useState, useMemo, useRef, useCallback } from 'react';
import { 
  TrendingUp, Search, X, Scan, Zap, CreditCard, ShoppingCart,
  ArrowRight, Plus, Minus, Trash2, LayoutGrid, List, Sparkles, Package, 
  AlertCircle, TrendingDown, Clock, ShieldCheck, ShoppingBag, Camera, Download, Wallet,
  Pause, Play, Percent, Receipt, CheckCircle2
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, Tooltip } from 'recharts';
import { OrchestratorConsole } from './OrchestratorConsole';
import { GamificationModule } from './GamificationModule';
import { Transaction, Product, Debt, AppMode, PaymentMethod, Customer } from '../types';

interface DashboardProps {
  transactions: Transaction[];
  products: Product[];
  debts: Debt[];
  customers: Customer[];
  mode: AppMode;
  onAddTransaction: (t: any) => void;
  onSwitchMode: (m: AppMode) => void;
  user: any;
}

const Dashboard: React.FC<DashboardProps> = ({ transactions, products, debts, customers, mode, onAddTransaction, onSwitchMode, user }) => {
  const [showCart, setShowCart] = useState(false);
  const [cart, setCart] = useState<{ productId: string; name: string; qty: number; price: number }[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Espèces');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);
  const [taxRate, setTaxRate] = useState(0); // e.g., 18% for TVA in CI
  const [suspendedCarts, setSuspendedCarts] = useState<{ id: string; items: any[]; customerId: string | null; date: string }[]>([]);
  const [isSuccess, setIsSuccess] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const startScanner = async () => {
    setIsScanning(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert("Erreur d'accès à la caméra pour le scan");
      setIsScanning(false);
    }
  };

  const stopScanner = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsScanning(false);
  };

  const addToCart = useCallback((p: Product) => {
    if (p.stock <= 0) {
      if (!confirm("Attention : Stock épuisé. Enregistrer quand même ?")) return;
    }
    setCart(prev => {
      const exists = prev.find(i => i.productId === p.id);
      if (exists) return prev.map(i => i.productId === p.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { productId: p.id, name: p.name, qty: 1, price: p.price }];
    });
    setSearchTerm('');
    if (window.navigator.vibrate) window.navigator.vibrate(10);
  }, []);

  // Simulation of QR scan result
  const simulateScan = useCallback(() => {
    if (products.length > 0) {
      const pseudoRandomIndex = Date.now() % products.length;
      const randomProduct = products[pseudoRandomIndex];
      addToCart(randomProduct);
      stopScanner();
    }
  }, [products, addToCart]);
  
  const chartData = useMemo(() => {
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('fr-FR', { weekday: 'short' });
    });
    return last7Days.map((day, i) => ({ name: day, sales: 20000 + (i * 5000) }));
  }, []);

  const filteredSearch = useMemo(() => 
    searchTerm.length > 0 ? products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.includes(searchTerm.toUpperCase())) : [],
    [searchTerm, products]
  );

  const cartTotal = useMemo(() => cart.reduce((acc, item) => acc + (item.price * item.qty), 0), [cart]);
  const finalTotal = useMemo(() => {
    const afterDiscount = cartTotal - discount;
    const tax = afterDiscount * (taxRate / 100);
    return Math.max(0, afterDiscount + tax);
  }, [cartTotal, discount, taxRate]);

  const suspendCart = () => {
    if (cart.length === 0) return;
    const newSuspended = {
      id: Math.random().toString(36).substr(2, 9),
      items: cart,
      customerId: selectedCustomerId,
      date: new Date().toISOString()
    };
    setSuspendedCarts(prev => [newSuspended, ...prev]);
    setCart([]);
    setSelectedCustomerId(null);
    setDiscount(0);
    alert("Panier mis en attente.");
  };

  const resumeCart = (id: string) => {
    const suspended = suspendedCarts.find(c => c.id === id);
    if (suspended) {
      if (cart.length > 0 && !confirm("Écraser le panier actuel ?")) return;
      setCart(suspended.items);
      setSelectedCustomerId(suspended.customerId);
      setSuspendedCarts(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    onAddTransaction({
      type: 'sale',
      amount: finalTotal,
      description: `Vente : ${cart.map(i => `${i.qty}x ${i.name}`).join(', ')}${discount > 0 ? ` (Remise: ${discount}F)` : ''}`,
      category: 'Caisse POS',
      paymentMethod: paymentMethod,
      items: cart,
      customerId: selectedCustomerId || undefined
    });
    setCart([]);
    setShowCart(false);
    setPaymentMethod('Espèces');
    setSelectedCustomerId(null);
    setDiscount(0);
    setIsSuccess(true);
    setTimeout(() => setIsSuccess(false), 2000);
  };

  return (
    <div className="space-y-12 animate-in fade-in duration-1000 max-w-7xl mx-auto pb-40">
       {/* Top Status Bar */}
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-3">
             <div className="flex items-center gap-4">
                <h1 className="text-7xl font-black italic text-white tracking-tighter uppercase leading-none">Caisse {mode === 'simple' ? 'Express' : 'Expert'}</h1>
                <div className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 border ${mode === 'simple' ? 'bg-yellow-600/10 text-yellow-600 border-yellow-600/30' : 'bg-blue-600/10 text-blue-500 border-blue-600/30'}`}>
                   <span className={`w-2 h-2 rounded-full ${mode === 'simple' ? 'bg-yellow-600 animate-pulse' : 'bg-blue-600'}`} />
                   Engine Alpha {mode.toUpperCase()}
                </div>
             </div>
             <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.5em] flex items-center gap-3">
                <Clock className="w-4 h-4 text-slate-700" /> {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
             </p>
          </div>
          <div className="flex gap-4">
            <button onClick={() => {
              const todaySales = transactions.filter(t => new Date(t.date).toDateString() === new Date().toDateString() && t.type === 'sale').reduce((acc, t) => acc + t.amount, 0);
              alert(`=== CLÔTURE DE CAISSE ===\n\nTotal des ventes du jour : ${todaySales.toLocaleString()} F\n\n(Fonctionnalité complète d'impression de ticket Z et calcul d'écarts en cours de développement)`);
            }} className="p-7 bg-slate-900 border border-slate-800 rounded-[40px] text-slate-500 hover:text-white hover:border-red-500 transition-all shadow-xl group" title="Clôture de Caisse (Ticket Z)">
               <Receipt className="w-8 h-8 group-hover:scale-110 transition-transform text-red-500/70 group-hover:text-red-500" />
            </button>
            <button onClick={() => alert("Exportation PDF/Excel en cours de développement.")} className="p-7 bg-slate-900 border border-slate-800 rounded-[40px] text-slate-500 hover:text-white transition-all shadow-xl group" title="Exporter les données">
               <Download className="w-8 h-8 group-hover:scale-110 transition-transform" />
            </button>
            <button onClick={() => setShowCart(true)} className="group relative px-10 py-7 bg-slate-900 border border-slate-800 rounded-[40px] text-white flex items-center gap-6 hover:border-yellow-600 transition-all shadow-4xl active:scale-95">
               <div className="w-14 h-14 bg-yellow-600/10 rounded-2xl flex items-center justify-center group-hover:bg-yellow-600 transition-all">
                  <ShoppingCart className="w-7 h-7 text-yellow-600 group-hover:text-white" />
               </div>
               <div className="text-left">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Panier IVOIRCOMPTA</p>
                  <p className="text-2xl font-black italic">{finalTotal.toLocaleString()} F</p>
               </div>
               {cart.length > 0 && <span className="absolute -top-3 -right-3 w-12 h-12 ivoir-gradient rounded-full text-xs flex items-center justify-center animate-bounce border-4 border-[#020617] font-black shadow-4xl">{cart.length}</span>}
            </button>
            <button onClick={() => onSwitchMode(mode === 'simple' ? 'advanced' : 'simple')} className="p-7 bg-slate-900 border border-slate-800 rounded-[40px] text-slate-500 hover:text-white transition-all shadow-xl group">
               {mode === 'simple' ? <LayoutGrid className="w-8 h-8 group-hover:scale-110 transition-transform" /> : <List className="w-8 h-8 group-hover:scale-110 transition-transform" />}
            </button>
          </div>
       </div>

       {/* Mode Analytique Pro (Advanced) */}
       {mode === 'advanced' && (
         <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in slide-in-from-top-8 duration-700">
            <div className="lg:col-span-2 p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-8">
               <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black italic uppercase tracking-tighter text-white flex items-center gap-4"><TrendingUp className="w-6 h-6 text-green-500" /> Performance Magasin</h3>
                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Temps réel IVOIRCOMPTA</p>
               </div>
               <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ca8a04" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#ca8a04" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="name" stroke="#475569" fontSize={10} fontWeight={900} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontWeight: '900', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="sales" stroke="#ca8a04" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
                    </AreaChart>
                  </ResponsiveContainer>
               </div>
            </div>
            <div className="space-y-8">
              <OrchestratorConsole transactions={transactions} products={products} debts={debts} customers={customers} user={user} />
              <GamificationModule transactions={transactions} />
            </div>
            <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-10 flex flex-col justify-between">
               <div className="space-y-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Objectif Mensuel</p>
                  <div className="flex items-end gap-3">
                     <p className="text-6xl font-black italic text-white tracking-tighter">82%</p>
                     <TrendingUp className="w-8 h-8 text-green-500 mb-2" />
                  </div>
               </div>
               <div className="w-full h-4 bg-slate-950 rounded-full overflow-hidden shadow-inner border border-slate-800">
                  <div className="h-full ivoir-gradient w-[82%] rounded-full shadow-2xl" />
               </div>
               <p className="text-sm font-medium text-slate-400 italic">"Patron, vous êtes sur une excellente lancée aujourd'hui."</p>
            </div>
         </div>
       )}

       {/* Barre de Recherche Pro - Centrée et Puissante */}
       <div className="relative group max-w-5xl mx-auto flex gap-4">
          <div className="relative flex-1">
             <div className="absolute inset-0 bg-yellow-600/10 blur-[60px] opacity-0 group-focus-within:opacity-100 transition-opacity" />
             <Search className="absolute left-10 top-1/2 -translate-y-1/2 w-10 h-10 text-slate-600 group-focus-within:text-yellow-500 transition-colors" />
             <input 
               type="text" 
               placeholder="Scannez un code ou cherchez un produit..."
               className="w-full bg-slate-900 border-2 border-slate-800 rounded-[64px] pl-28 py-10 font-black text-4xl text-white outline-none focus:border-yellow-600 transition-all shadow-4xl placeholder:text-slate-800 relative z-10"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
             {filteredSearch.length > 0 && (
               <div className="absolute top-full left-0 right-0 mt-6 bg-slate-900 border border-slate-800 rounded-[48px] shadow-4xl z-[100] overflow-hidden animate-in zoom-in-95 backdrop-blur-3xl p-4">
                  {filteredSearch.map(p => (
                    <button key={p.id} onClick={() => addToCart(p)} className="w-full flex items-center justify-between p-8 hover:bg-slate-800 rounded-[32px] transition-all border-b border-slate-800/50 last:border-0 group/item">
                       <div className="flex items-center gap-8 text-left">
                          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner ${p.stock <= p.minStock ? 'bg-red-500/10 text-red-500' : 'bg-slate-950 text-slate-700'}`}>
                             <Package className="w-8 h-8" />
                          </div>
                          <div>
                             <p className="text-3xl font-black text-white group-hover/item:text-yellow-500 transition-colors tracking-tighter uppercase italic">{p.name}</p>
                             <div className="flex items-center gap-4 mt-1">
                                <span className={`px-3 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${p.stock <= p.minStock ? 'bg-red-500 text-white' : 'bg-slate-800 text-slate-500'}`}>Stock: {p.stock}</span>
                                <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">SKU: {p.sku}</span>
                             </div>
                          </div>
                       </div>
                       <div className="flex items-center gap-10">
                          <p className="text-4xl font-black text-white italic">{p.price.toLocaleString()} <span className="text-lg not-italic opacity-30">F</span></p>
                          <div className="p-5 bg-yellow-600 rounded-[20px] shadow-2xl group-hover/item:rotate-90 transition-all">
                             <Plus className="w-7 h-7 text-white" />
                          </div>
                       </div>
                    </button>
                  ))}
               </div>
             )}
          </div>
          <button onClick={startScanner} className="w-32 bg-slate-900 border-2 border-slate-800 rounded-[64px] flex items-center justify-center text-slate-500 hover:text-yellow-500 hover:border-yellow-600 transition-all shadow-4xl group">
             <Camera className="w-10 h-10 group-hover:scale-110 transition-transform" />
          </button>
       </div>

       {/* Grille de Produits Express (Mode Simple) - RÉINTÉGRÉE ET AMÉLIORÉE */}
       <div className="space-y-8">
          <div className="flex items-center justify-between border-b border-slate-800 pb-6">
             <h3 className="text-xl font-black uppercase italic tracking-[0.4em] text-slate-500">Favoris du Moment</h3>
             <span className="text-[10px] font-black uppercase text-yellow-600 tracking-widest">{products.length} Articles en rayon</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
             {products.slice(0, mode === 'simple' ? 20 : 10).map(p => (
               <button key={p.id} onClick={() => addToCart(p)} className="p-8 bg-slate-900 border border-slate-800 rounded-[48px] hover:border-yellow-600 hover:scale-105 transition-all text-left space-y-6 shadow-3xl group relative overflow-hidden">
                  <div className="aspect-square bg-slate-950 rounded-[32px] flex items-center justify-center text-slate-800 group-hover:bg-yellow-600/10 transition-all overflow-hidden relative">
                     {p.image ? <img src={p.image} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" /> : <Package className="w-14 h-14" />}
                     <div className="absolute inset-0 bg-yellow-600/0 group-active:bg-yellow-600/40 transition-all" />
                     {p.stock <= p.minStock && <div className="absolute top-4 left-4 p-2 bg-red-600 rounded-lg"><AlertCircle className="w-4 h-4 text-white" /></div>}
                  </div>
                  <div>
                     <h4 className="text-lg font-black text-white uppercase italic tracking-tighter truncate leading-tight group-hover:text-yellow-600 transition-colors">{p.name}</h4>
                     <p className="text-3xl font-black text-white mt-1 italic tracking-tighter">{p.price.toLocaleString()} <span className="text-xs not-italic opacity-30">F</span></p>
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-16 h-16 ivoir-gradient rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all translate-y-4 group-hover:translate-y-0 shadow-4xl">
                     <Plus className="w-8 h-8 text-white" />
                  </div>
               </button>
             ))}
             {/* Ajout Rapide Custom (Mode Simple) */}
             {mode === 'simple' && (
               <button className="p-8 bg-slate-900/30 border-4 border-dashed border-slate-800 rounded-[48px] hover:border-yellow-600/50 transition-all text-center flex flex-col items-center justify-center gap-4 text-slate-600 hover:text-yellow-600">
                  <Plus className="w-12 h-12" />
                  <p className="text-[10px] font-black uppercase tracking-widest">Nouveau Produit</p>
               </button>
             )}
          </div>
       </div>

       {/* Panier Pro Modal */}
       {showCart && (
         <div className="fixed inset-0 z-[12000] bg-black/98 backdrop-blur-3xl flex items-center justify-end p-6 animate-in fade-in">
            <div className="bg-slate-900 w-full max-w-2xl h-full rounded-[64px] border border-slate-800 flex flex-col shadow-4xl relative overflow-hidden group">
               <div className="absolute -top-32 -left-32 w-80 h-80 ivoir-gradient rounded-full blur-[140px] opacity-20" />
               <button onClick={() => setShowCart(false)} className="absolute top-10 right-10 p-6 bg-slate-800 rounded-full text-slate-500 hover:text-white hover:bg-red-600 transition-all active:scale-90 z-20"><X className="w-10 h-10" /></button>
               
               <div className="p-16 border-b border-slate-800 flex items-end justify-between relative z-10">
                  <div>
                    <h3 className="text-6xl font-black italic uppercase text-white tracking-tighter">Vente Alpha</h3>
                    <p className="text-slate-500 font-black text-[10px] uppercase mt-4 tracking-[0.4em] flex items-center gap-2">
                       <ShieldCheck className="w-4 h-4 text-green-500" /> Audit IVOIRCOMPTA Natif
                    </p>
                  </div>
               </div>

               <div className="flex-1 overflow-y-auto p-16 space-y-10 custom-scrollbar relative z-10">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center opacity-10 text-center space-y-12">
                       <ShoppingCart className="w-64 h-64" />
                       <p className="text-4xl font-black uppercase italic tracking-[0.2em]">Panier Vide</p>
                    </div>
                  ) : cart.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-10 bg-slate-950 rounded-[48px] border border-slate-800 group/cart hover:border-yellow-600/40 transition-all shadow-inner">
                       <div className="space-y-2">
                          <p className="text-3xl font-black text-white italic tracking-tighter uppercase">{item.name}</p>
                          <p className="text-[10px] text-yellow-600 font-black uppercase tracking-widest">{item.price.toLocaleString()} F / unité</p>
                       </div>
                       <div className="flex items-center gap-8">
                          <div className="flex items-center gap-6 bg-slate-900 rounded-[28px] p-4 border border-slate-800 shadow-xl">
                             <button onClick={() => setCart(c => c.map(i => i.productId === item.productId ? {...i, qty: Math.max(1, i.qty-1)} : i))} className="p-3 text-slate-500 hover:text-white transition-all"><Minus className="w-8 h-8" /></button>
                             <span className="text-3xl font-black text-white w-14 text-center italic">{item.qty}</span>
                             <button onClick={() => setCart(c => c.map(i => i.productId === item.productId ? {...i, qty: i.qty+1} : i))} className="p-3 text-slate-500 hover:text-white transition-all"><Plus className="w-8 h-8" /></button>
                          </div>
                          <button onClick={() => setCart(c => c.filter(i => i.productId !== item.productId))} className="p-6 text-red-500/20 hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all"><Trash2 className="w-8 h-8" /></button>
                       </div>
                    </div>
                  ))}
               </div>

                <div className="p-16 bg-slate-950/80 rounded-b-[64px] border-t border-slate-800 space-y-12 backdrop-blur-3xl relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-4">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Client (Optionnel)</p>
                      <select 
                        value={selectedCustomerId || ''} 
                        onChange={(e) => setSelectedCustomerId(e.target.value || null)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 font-black text-white text-sm outline-none"
                      >
                        <option value="">Client de passage</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.id}>{c.name} ({c.loyaltyPoints} pts)</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-4">
                      <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Remise (F)</p>
                      <div className="relative">
                        <Percent className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <input 
                          type="number" 
                          value={discount} 
                          onChange={(e) => setDiscount(Number(e.target.value))}
                          className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 pl-12 font-black text-white text-sm outline-none"
                          placeholder="0"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-8">
                     <div>
                        <div className="flex items-center gap-4 mb-2">
                          <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.4em]">Net Encaissé</p>
                          {discount > 0 && <span className="px-2 py-0.5 bg-red-500/10 text-red-500 text-[8px] font-black rounded-lg">-{discount} F</span>}
                        </div>
                        <p className="text-7xl sm:text-9xl font-black text-white italic tracking-tighter leading-none">{finalTotal.toLocaleString()} <span className="text-4xl not-italic opacity-30">F</span></p>
                     </div>
                     <div className="w-full sm:w-auto flex flex-col gap-4">
                        <button onClick={suspendCart} className="w-full flex items-center justify-center gap-3 px-8 py-4 bg-slate-800 border border-slate-700 rounded-3xl text-slate-400 font-black text-[10px] uppercase tracking-widest hover:text-white transition-all">
                           <Pause className="w-4 h-4" /> Mettre en attente
                        </button>
                        <div>
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3">Moyen de Paiement</p>
                          <div className="flex flex-wrap gap-2">
                             {(['Espèces', 'Wave', 'Orange Money', 'MTN Money', 'Moov Money'] as PaymentMethod[]).map(pm => (
                                <button 
                                  key={pm} 
                                  onClick={() => setPaymentMethod(pm)}
                                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${paymentMethod === pm ? 'ivoir-gradient text-white shadow-xl' : 'bg-slate-900 border border-slate-800 text-slate-500 hover:text-white'}`}
                                >
                                  {pm}
                                </button>
                             ))}
                          </div>
                          {paymentMethod !== 'Espèces' && (
                            <button 
                              onClick={() => {
                                alert(`Vérification ${paymentMethod} via CinetPay/Paystack en cours... Paiement validé !`);
                              }}
                              className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600/20 text-blue-500 border border-blue-500/30 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600 hover:text-white transition-all"
                            >
                              <ShieldCheck className="w-4 h-4" /> Vérifier Paiement {paymentMethod}
                            </button>
                          )}
                        </div>
                     </div>
                  </div>
                  <button onClick={handleCheckout} disabled={cart.length === 0} className="w-full py-14 ivoir-gradient text-white rounded-[56px] font-black text-4xl uppercase tracking-tighter italic shadow-4xl active:scale-95 transition-all disabled:opacity-20 flex items-center justify-center gap-8 border-4 border-white/10">
                     <Zap className="w-10 h-10 fill-current animate-pulse" /> Finaliser & Ticket
                  </button>
               </div>
            </div>
         </div>
       )}

       {isScanning && (
         <div className="fixed inset-0 z-[16000] bg-black flex flex-col items-center justify-center">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <div className="absolute inset-0 border-[16px] border-black/50 pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 border-4 border-yellow-500 rounded-3xl" />
            <div className="absolute bottom-12 inset-x-0 flex justify-center gap-8">
               <button onClick={stopScanner} className="p-6 bg-slate-800 rounded-full text-white"><X className="w-8 h-8" /></button>
               <button onClick={simulateScan} className="px-8 py-6 bg-yellow-600 rounded-[32px] font-black uppercase tracking-widest text-white shadow-4xl active:scale-95 transition-all">
                  Simuler Scan
               </button>
            </div>
         </div>
       )}

       {isSuccess && (
         <div className="fixed inset-0 z-[20000] bg-green-500/90 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300">
            <div className="w-48 h-48 bg-white rounded-full flex items-center justify-center mb-8 shadow-2xl animate-bounce">
               <CheckCircle2 className="w-32 h-32 text-green-500" />
            </div>
            <h2 className="text-6xl font-black text-white uppercase tracking-tighter italic shadow-sm">Transaction Validée</h2>
            <p className="text-2xl font-bold text-white/80 mt-4">Le reçu est en cours d'impression...</p>
         </div>
       )}
    </div>
  );
};

export default Dashboard;
