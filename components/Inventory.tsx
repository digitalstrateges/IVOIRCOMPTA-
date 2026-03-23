import React, { useState, useMemo } from 'react';
import { 
  Package, Search, Plus, AlertTriangle, X, QrCode,
  Printer, Share2, Trash2, Edit3, Loader2, Sparkles, LayoutGrid, List, Box, TrendingDown, Tag,
  ShieldCheck, Scan, Zap, Camera, Calendar, Clock, AlertCircle
} from 'lucide-react';
import { Product, Supplier, BusinessType } from '../types';

interface InventoryProps {
  products: Product[];
  suppliers: Supplier[];
  businessType: BusinessType;
  location: string;
  onAddProduct: (p: any) => void;
  onUpdateStock: (id: string, qty: number) => void;
  onDeleteProduct: (id: string) => void;
}

const Inventory: React.FC<InventoryProps> = ({ products, onAddProduct, onUpdateStock, onDeleteProduct }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tagsFilter, setTagsFilter] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  
  const [newP, setNewP] = useState({ 
    name: '', price: '', purchasePrice: '', stock: '', minStock: '', unit: 'unit', image: '', category: 'Général', expiryDate: '', tags: ''
  });
  
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      alert("Erreur d'accès à la caméra");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const imageUrl = canvasRef.current.toDataURL('image/jpeg');
        setNewP(prev => ({ ...prev, image: imageUrl }));
        stopCamera();
      }
    }
  };

  const filteredProducts = useMemo(() => 
    products.filter(p => 
      (p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.includes(searchTerm.toUpperCase())) &&
      (tagsFilter.length === 0 || p.tags.some(t => tagsFilter.includes(t))) &&
      (p.price >= priceRange[0] && p.price <= priceRange[1])
    ),
    [products, searchTerm, tagsFilter, priceRange]
  );

  const [now] = useState(() => Date.now());

  const stats = useMemo(() => {
    return {
      totalValue: products.reduce((acc, p) => acc + (p.price * p.stock), 0),
      lowStock: products.filter(p => p.stock <= p.minStock).length,
      dormant: products.filter((p, i) => p.stock > 0 && (i % 5 === 0)).length, // Simulation AI COMPTA
      nearExpiry: products.filter(p => p.expiryDate && new Date(p.expiryDate).getTime() < now + 30*24*60*60*1000).length
    };
  }, [products, now]);

  const getQrUrl = (sku: string) => `https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=IVOIR-${sku}&bgcolor=ffffff&color=020617`;

  const handleAdd = () => {
    if (!newP.name || !newP.price) return alert("Champs obligatoires manquants.");
    const prefix = newP.name.substring(0, 3).toUpperCase();
    const random = Math.floor(1000 + Math.random() * 9000);
    const sku = `${prefix}-${random}`;

    onAddProduct({
      ...newP,
      price: Number(newP.price),
      purchasePrice: Number(newP.purchasePrice),
      stock: Number(newP.stock),
      minStock: Number(newP.minStock),
      sku,
      category: newP.category,
      image: newP.image,
      expiryDate: newP.expiryDate,
      tags: newP.tags.split(',').map(t => t.trim()),
      stockHistory: []
    });
    setNewP({ name: '', price: '', purchasePrice: '', stock: '', minStock: '', unit: 'unit', image: '', category: 'Général', expiryDate: '', tags: '' });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-16 pb-48 max-w-7xl mx-auto animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
           <h2 className="text-7xl font-black italic tracking-tighter text-white uppercase leading-none">Stock Alpha</h2>
           <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.5em] flex items-center gap-3"><Sparkles className="w-5 h-5 text-yellow-600" /> Gestionnaire d'Actifs Souverain</p>
        </div>
        <div className="flex gap-4">
           <div className="hidden md:flex bg-slate-900 border border-slate-800 rounded-3xl p-1 shadow-inner">
              <button onClick={() => setViewMode('grid')} className={`p-4 rounded-2xl transition-all ${viewMode === 'grid' ? 'bg-slate-800 text-white shadow-xl' : 'text-slate-600'}`}><LayoutGrid className="w-6 h-6" /></button>
              <button onClick={() => setViewMode('list')} className={`p-4 rounded-2xl transition-all ${viewMode === 'list' ? 'bg-slate-800 text-white shadow-xl' : 'text-slate-600'}`}><List className="w-6 h-6" /></button>
           </div>
           <button onClick={() => setShowAddModal(true)} className="px-12 py-7 ivoir-gradient text-white rounded-[36px] font-black text-xs uppercase tracking-widest shadow-4xl hover:scale-105 transition-all flex items-center gap-4">
              <Plus className="w-7 h-7" /> Ajouter Article
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-2">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Valeur Marchande</p>
            <p className="text-4xl font-black italic text-white tracking-tighter">{stats.totalValue.toLocaleString()} F</p>
         </div>
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-2 group hover:border-red-500 transition-all">
            <div className="flex justify-between items-center">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Articles en Rupture</p>
               <AlertTriangle className="w-6 h-6 text-red-500" />
            </div>
            <p className="text-4xl font-black italic text-red-500 tracking-tighter">{stats.lowStock} <span className="text-xl not-italic opacity-30">Alertes</span></p>
         </div>
         <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-2 group hover:border-yellow-600 transition-all">
            <div className="flex justify-between items-center">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Péremption Proche</p>
               <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <p className="text-4xl font-black italic text-yellow-600 tracking-tighter">{stats.nearExpiry} <span className="text-xl not-italic opacity-30">Articles</span></p>
         </div>
      </div>

      <div className="relative group">
        <Search className="absolute left-10 top-1/2 -translate-y-1/2 w-8 h-8 text-slate-600 group-focus-within:text-yellow-600 transition-colors" />
        <input 
          type="text"
          placeholder="Recherche Multi-Critères (SKU, Nom, Tag)..."
          className="w-full bg-slate-900/50 border-2 border-slate-800 rounded-[56px] pl-24 py-10 font-black text-2xl text-white outline-none focus:border-yellow-600 shadow-4xl placeholder:text-slate-800"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <div className="flex gap-4">
        <input type="text" placeholder="Tags (ex: bio)" className="bg-slate-900 border border-slate-800 rounded-full p-4 text-white" onChange={(e) => setTagsFilter(e.target.value.split(','))} />
        <input type="number" placeholder="Prix Min" className="bg-slate-900 border border-slate-800 rounded-full p-4 text-white" onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])} />
        <input type="number" placeholder="Prix Max" className="bg-slate-900 border border-slate-800 rounded-full p-4 text-white" onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])} />
      </div>

      <div className={viewMode === 'grid' ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-12" : "space-y-6"}>
        {filteredProducts.map((p) => (
          viewMode === 'grid' ? (
            <div key={p.id} className="bg-slate-900 border border-slate-800 rounded-[64px] overflow-hidden group hover:border-yellow-600 transition-all shadow-4xl p-4 flex flex-col relative animate-in zoom-in duration-500">
               <div className="relative h-72 bg-slate-950 rounded-[48px] overflow-hidden border border-slate-800 shadow-inner">
                  {p.image ? (
                    <img src={p.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 opacity-60 group-hover:opacity-100" alt={p.name} />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-800 group-hover:text-yellow-600/20 transition-all"><Box className="w-24 h-24" /></div>
                  )}
                  <div className="absolute top-8 left-8 flex gap-3">
                     <button onClick={() => setSelectedProduct(p)} className="p-4 bg-black/60 backdrop-blur-xl rounded-2xl text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-yellow-600 shadow-2xl">
                        <QrCode className="w-6 h-6" />
                     </button>
                     <button onClick={() => setProductToDelete(p)} className="p-4 bg-black/60 backdrop-blur-xl rounded-2xl text-white opacity-0 group-hover:opacity-100 transition-all hover:bg-red-600 shadow-2xl">
                        <Trash2 className="w-6 h-6" />
                     </button>
                  </div>
                  {p.stock <= p.minStock && (
                    <div className="absolute top-8 right-8 bg-red-600 text-white px-5 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest animate-pulse shadow-4xl">
                      Alerte Stock
                    </div>
                  )}
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 px-6 py-3 bg-black/40 backdrop-blur-md rounded-full text-[9px] font-black uppercase text-slate-400 opacity-0 group-hover:opacity-100 transition-all tracking-widest border border-white/10">SKU: {p.sku}</div>
               </div>
               
               <div className="p-10 space-y-8 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                     <h3 className="text-3xl font-black italic text-white truncate uppercase tracking-tighter leading-tight group-hover:text-yellow-500 transition-colors">{p.name}</h3>
                     <div className="flex items-center gap-3">
                        <Tag className="w-3 h-3 text-slate-700" />
                        <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{p.category || 'Catégorie'}</span>
                     </div>
                  </div>

                  <div className="flex justify-between items-end border-t border-slate-800 pt-8">
                     <div>
                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mb-2">Vente Unitaire</p>
                        <p className="text-4xl font-black text-white italic tracking-tighter">{p.price.toLocaleString()} <span className="text-lg not-italic opacity-20">F</span></p>
                     </div>
                     <div className="text-right">
                        <p className="text-[10px] text-slate-600 font-black uppercase tracking-widest mb-2">Quantité</p>
                        <p className={`text-2xl font-black italic ${p.stock <= p.minStock ? 'text-red-500' : 'text-slate-400'}`}>{p.stock} <span className="text-[10px] uppercase opacity-50">{p.unit}</span></p>
                     </div>
                  </div>
               </div>
            </div>
          ) : (
            <div key={p.id} className="p-8 bg-slate-900 border border-slate-800 rounded-[32px] flex items-center justify-between hover:bg-slate-800/50 transition-all">
               <div className="flex items-center gap-8">
                  <div className="w-16 h-16 bg-slate-950 rounded-2xl flex items-center justify-center text-slate-700 shadow-inner overflow-hidden">
                     {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-cover" /> : <Box className="w-8 h-8" />}
                  </div>
                  <div>
                     <p className="text-2xl font-black italic text-white uppercase tracking-tighter">{p.name}</p>
                     <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mt-1">SKU: {p.sku} • {p.unit}</p>
                  </div>
               </div>
               <div className="flex items-center gap-16">
                  <div className="text-right">
                     <p className="text-[9px] font-black text-slate-600 uppercase mb-1">Prix Vente</p>
                     <p className="text-2xl font-black text-yellow-500 italic">{p.price.toLocaleString()} F</p>
                  </div>
                  <div className="text-right min-w-[100px]">
                     <p className="text-[9px] font-black text-slate-600 uppercase mb-1">Dispo</p>
                     <p className={`text-2xl font-black ${p.stock <= p.minStock ? 'text-red-500' : 'text-white'}`}>{p.stock}</p>
                  </div>
                  <button onClick={() => setSelectedProduct(p)} className="p-5 bg-slate-800 rounded-2xl text-slate-500 hover:text-white"><QrCode className="w-6 h-6" /></button>
                  <button onClick={() => setProductToDelete(p)} className="p-5 bg-slate-800 rounded-2xl text-slate-500 hover:text-red-500"><Trash2 className="w-6 h-6" /></button>
               </div>
            </div>
          )
        ))}
      </div>

      {/* Modal Étiquette QR Pro */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[15000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in zoom-in duration-500">
           <div className="bg-white w-full max-w-xl rounded-[80px] p-20 space-y-16 text-center relative shadow-4xl text-slate-950 overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-4 ivoir-gradient" />
              <button onClick={() => setSelectedProduct(null)} className="absolute top-12 right-12 p-5 bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition-all"><X className="w-10 h-10" /></button>
              
              <div className="space-y-6">
                 <h3 className="text-5xl font-black uppercase italic tracking-tighter leading-none">{selectedProduct.name}</h3>
                 <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.5em] flex items-center justify-center gap-3">
                    <ShieldCheck className="w-4 h-4" /> Certification IVOIRCOMPTA Pro
                 </p>
              </div>

              <div className="flex flex-col md:flex-row items-center justify-center gap-8">
                 {selectedProduct.image && (
                    <div className="aspect-square w-64 h-64 border-[12px] border-slate-50 rounded-[48px] overflow-hidden shadow-inner">
                       <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" />
                    </div>
                 )}
                 <div className="aspect-square w-80 h-80 border-[16px] border-slate-50 rounded-[64px] p-8 flex items-center justify-center shadow-inner relative group">
                    <img src={getQrUrl(selectedProduct.sku)} alt="QR Code" className="w-full h-full group-hover:scale-105 transition-transform" />
                    <div className="absolute inset-0 bg-white/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                       <Scan className="w-20 h-20 text-slate-950 animate-pulse" />
                    </div>
                 </div>
              </div>

              <div className="bg-slate-950 p-12 rounded-[56px] space-y-4 shadow-3xl">
                 <p className="text-7xl font-black text-yellow-500 italic tracking-tighter">{selectedProduct.price.toLocaleString()} <span className="text-2xl not-italic">F</span></p>
                 <p className="text-[11px] font-black text-white/40 uppercase tracking-[0.6em]">SKU: {selectedProduct.sku}</p>
              </div>

              <div className="grid grid-cols-2 gap-8">
                 <button onClick={() => window.print()} className="py-8 bg-slate-100 rounded-[40px] font-black uppercase text-xs tracking-widest flex items-center justify-center gap-5 hover:bg-slate-200 transition-all active:scale-95 shadow-xl">
                    <Printer className="w-7 h-7" /> Imprimer
                 </button>
                 <button onClick={() => { setProductToDelete(selectedProduct); setSelectedProduct(null); }} className="py-8 bg-red-600 text-white rounded-[40px] font-black uppercase text-xs tracking-widest flex items-center justify-center gap-5 hover:bg-red-700 transition-all active:scale-95 shadow-xl">
                    <Trash2 className="w-7 h-7" /> Supprimer
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-[16000] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6">
           <div className="bg-slate-900 p-16 rounded-[64px] border border-slate-800 text-center space-y-8 max-w-lg">
              <AlertTriangle className="w-24 h-24 text-red-500 mx-auto" />
              <h3 className="text-4xl font-black italic text-white uppercase tracking-tighter">Supprimer {productToDelete.name} ?</h3>
              <p className="text-slate-500 font-bold">Cette action est irréversible. Êtes-vous sûr de vouloir supprimer cet article de votre inventaire ?</p>
              <div className="flex gap-6 pt-8">
                <button onClick={() => setProductToDelete(null)} className="flex-1 py-6 bg-slate-800 rounded-3xl font-black uppercase text-xs text-white">Annuler</button>
                <button onClick={() => { onDeleteProduct(productToDelete.id); setProductToDelete(null); }} className="flex-1 py-6 bg-red-600 rounded-3xl font-black uppercase text-xs text-white">Supprimer</button>
              </div>
           </div>
        </div>
      )}

      {/* Modal Ajout Haute Qualité */}
      {showAddModal && (
        <div className="fixed inset-0 z-[12000] bg-black/98 backdrop-blur-3xl flex items-center justify-center p-6 animate-in slide-in-from-bottom-20 duration-500">
           <div className="bg-slate-900 w-full max-w-3xl rounded-[80px] p-20 space-y-16 border border-slate-800 text-white relative shadow-4xl overflow-hidden">
              <div className="absolute -top-32 -right-32 w-80 h-80 bg-yellow-600/10 rounded-full blur-[120px]" />
              <button onClick={() => setShowAddModal(false)} className="absolute top-12 right-12 p-6 bg-slate-800 rounded-full text-slate-400 hover:text-white transition-all"><X className="w-10 h-10" /></button>
              
              <div className="space-y-4">
                 <h3 className="text-6xl font-black italic uppercase tracking-tighter">Nouveau Stock</h3>
                 <p className="text-slate-500 font-black text-[11px] uppercase tracking-[0.5em]">Initialisation de l'actif business</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 <div className="col-span-2 space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Désignation Commerciale</label>
                    <input type="text" placeholder="Ex: Sac de Riz Gambi (50kg)" value={newP.name} onChange={e => setNewP({...newP, name: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-3xl outline-none focus:border-yellow-600 shadow-inner" />
                 </div>
                 <div className="col-span-2 space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Catégorie (Marché Ivoirien)</label>
                    <select value={newP.category} onChange={e => setNewP({...newP, category: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-xl outline-none focus:border-yellow-600 shadow-inner text-white cursor-pointer">
                       <option value="Général">Général</option>
                       <option value="Vivrier">Vivrier (Riz, Huile, etc.)</option>
                       <option value="Cosmétique">Cosmétique</option>
                       <option value="Quincaillerie">Quincaillerie</option>
                       <option value="Boutique">Boutique / Divers</option>
                       <option value="Électronique">Électronique</option>
                       <option value="Textile">Textile / Prêt-à-porter</option>
                    </select>
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Prix de Vente Unitaire</label>
                    <input type="number" placeholder="0 F" value={newP.price} onChange={e => setNewP({...newP, price: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-yellow-500 text-4xl outline-none" />
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Coût d'Achat</label>
                    <input type="number" placeholder="0 F" value={newP.purchasePrice} onChange={e => setNewP({...newP, purchasePrice: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-white text-4xl outline-none opacity-60" />
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Stock à l'Entrée</label>
                    <input type="number" placeholder="100" value={newP.stock} onChange={e => setNewP({...newP, stock: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-white text-4xl outline-none" />
                 </div>
                 <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Seuil d'Alerte</label>
                    <input type="number" placeholder="10" value={newP.minStock} onChange={e => setNewP({...newP, minStock: e.target.value})} className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 font-black text-red-500 text-4xl outline-none" />
                 </div>
                 
                 <div className="col-span-2 space-y-4">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-10">Photo du Produit</label>
                    <div className="w-full bg-slate-950 border-2 border-slate-800 rounded-[40px] p-8 flex flex-col items-center justify-center gap-4">
                        {isCameraOpen ? (
                          <div className="relative w-full max-w-sm rounded-[24px] overflow-hidden">
                            <video ref={videoRef} autoPlay playsInline className="w-full h-auto" />
                            <canvas ref={canvasRef} className="hidden" />
                            <button onClick={capturePhoto} className="absolute bottom-4 left-1/2 -translate-x-1/2 p-4 bg-yellow-600 text-white rounded-full shadow-lg hover:scale-105 transition-all">
                              <Camera className="w-8 h-8" />
                            </button>
                            <button onClick={stopCamera} className="absolute top-4 right-4 p-2 bg-slate-900/80 text-white rounded-full hover:bg-slate-800 transition-all">
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ) : newP.image ? (
                          <div className="relative w-full max-w-sm rounded-[24px] overflow-hidden">
                            <img src={newP.image} alt="Produit" className="w-full h-auto object-cover" />
                            <button onClick={() => setNewP(prev => ({ ...prev, image: '' }))} className="absolute top-4 right-4 p-2 bg-slate-900/80 text-white rounded-full hover:bg-slate-800 transition-all">
                              <X className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <button onClick={startCamera} className="py-6 px-10 bg-slate-800 text-white rounded-[24px] font-black uppercase text-xs tracking-widest flex items-center justify-center gap-4 hover:bg-slate-700 transition-all">
                            <Camera className="w-6 h-6" /> Prendre une photo
                          </button>
                        )}
                    </div>
                 </div>
              </div>

              <button onClick={handleAdd} className="w-full py-14 ivoir-gradient text-white rounded-[56px] font-black uppercase text-xl tracking-[0.2em] shadow-4xl active:scale-95 transition-all flex items-center justify-center gap-8 border-4 border-white/10">
                 <Zap className="w-10 h-10 fill-current" /> Certifier & Créer SKU
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
