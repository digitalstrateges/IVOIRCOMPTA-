import React, { useState, useRef } from 'react';
import { Camera, X, ExternalLink, Sparkles, Globe, Zap, DollarSign, BrainCircuit, FileText, Receipt } from 'lucide-react';
import { searchProductOnline } from '../src/services/geminiService';

const LensModule: React.FC = () => {
  const [isCapturing, setIsCapturing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'product' | 'receipt' | 'document'>('product');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = async () => {
    setIsCapturing(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) videoRef.current.srcObject = stream;
      if (window.navigator.vibrate) window.navigator.vibrate(50);
    } catch {
      alert("Accès caméra requis pour Ivoir-Lens Vision.");
      setIsCapturing(false);
    }
  };

  const captureAndSearch = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    
    // Flash visuel
    if (window.navigator.vibrate) window.navigator.vibrate([50, 20, 50]);
    
    ctx.drawImage(videoRef.current, 0, 0, 1280, 720);
    const base64 = canvasRef.current.toDataURL('image/jpeg', 0.8).split(',')[1];
    
    setIsLoading(true);
    const data = await searchProductOnline(base64, mode);
    setResult(data);
    setIsLoading(false);
    
    const stream = videoRef.current.srcObject as MediaStream;
    stream.getTracks().forEach(t => t.stop());
    setIsCapturing(false);
  };

  return (
    <div className="space-y-16 max-w-5xl mx-auto pb-40 animate-in fade-in duration-700">
       <div className="text-center space-y-6">
          <h2 className="text-7xl font-black italic uppercase tracking-tighter text-white leading-none">Ivoir-Lens Vision</h2>
          <p className="text-slate-500 font-black text-[11px] uppercase tracking-[0.6em] flex items-center justify-center gap-4"><Sparkles className="w-5 h-5 text-yellow-600" /> Intelligence Visuelle de Marché Alpha</p>
       </div>

       {!isCapturing && !result && (
         <div className="space-y-12">
            <div className="flex justify-center gap-6">
               {[
                 { id: 'product', label: 'Produit', icon: Camera },
                 { id: 'receipt', label: 'Reçu', icon: Receipt },
                 { id: 'document', label: 'Document', icon: FileText }
               ].map((m) => (
                 <button 
                   key={m.id}
                   onClick={() => setMode(m.id as any)}
                   className={`px-8 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest transition-all flex items-center gap-3 ${mode === m.id ? 'bg-yellow-600 text-white shadow-xl scale-105' : 'bg-slate-900 text-slate-500 border border-slate-800'}`}
                 >
                   <m.icon className="w-4 h-4" /> {m.label}
                 </button>
               ))}
            </div>

            <div className="aspect-video bg-slate-900 border-4 border-dashed border-slate-800 rounded-[72px] flex flex-col items-center justify-center p-20 text-center space-y-12 group hover:border-yellow-600 transition-all shadow-4xl relative overflow-hidden">
               <div className="absolute inset-0 bg-yellow-600/5 opacity-0 group-hover:opacity-100 transition-opacity" />
               <div className="w-40 h-40 bg-slate-800 rounded-[48px] flex items-center justify-center text-slate-600 group-hover:bg-yellow-600 group-hover:text-white group-hover:rotate-12 transition-all shadow-3xl">
                  {mode === 'product' && <Camera className="w-20 h-20" />}
                  {mode === 'receipt' && <Receipt className="w-20 h-20" />}
                  {mode === 'document' && <FileText className="w-20 h-20" />}
               </div>
               <div className="space-y-6 relative z-10">
                  <h3 className="text-4xl font-black text-white italic tracking-tighter uppercase">
                     {mode === 'product' && 'Analyser un Produit'}
                     {mode === 'receipt' && 'Scanner un Reçu'}
                     {mode === 'document' && 'Lire un Document'}
                  </h3>
                  <p className="text-slate-500 font-medium text-lg max-w-md mx-auto leading-relaxed">
                     {mode === 'product' && "Pointez AI COMPTA vers un produit pour identifier son prix juste et trouver les meilleurs fournisseurs."}
                     {mode === 'receipt' && "Analysez vos tickets de caisse pour une comptabilité automatique et instantanée."}
                     {mode === 'document' && "Extrayez les informations stratégiques de vos contrats, factures ou documents officiels."}
                  </p>
               </div>
               <button onClick={startCamera} className="px-16 py-10 ivoir-gradient rounded-[40px] font-black uppercase text-sm tracking-widest shadow-4xl active:scale-95 transition-all flex items-center gap-4">
                  <Zap className="w-6 h-6 fill-current" /> Activer Ivoir-Lens
               </button>
            </div>
         </div>
       )}

       {isCapturing && (
         <div className="relative aspect-video bg-black rounded-[72px] overflow-hidden border-8 border-yellow-600/50 shadow-4xl animate-in zoom-in group">
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <canvas ref={canvasRef} width="1280" height="720" className="hidden" />
            
            {/* Overlay de visée intelligent */}
            <div className="absolute inset-0 border-[80px] border-black/60 pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40%] h-[60%] border-4 border-white/20 rounded-[48px] animate-pulse">
               <div className="absolute top-0 left-0 w-10 h-10 border-t-8 border-l-8 border-yellow-500 rounded-tl-3xl" />
               <div className="absolute top-0 right-0 w-10 h-10 border-t-8 border-r-8 border-yellow-500 rounded-tr-3xl" />
               <div className="absolute bottom-0 left-0 w-10 h-10 border-b-8 border-l-8 border-yellow-500 rounded-bl-3xl" />
               <div className="absolute bottom-0 right-0 w-10 h-10 border-b-8 border-r-8 border-yellow-500 rounded-br-3xl" />
            </div>

            <div className="absolute bottom-12 inset-x-0 flex justify-center gap-10">
               <button onClick={() => { setIsCapturing(false); if(videoRef.current?.srcObject) (videoRef.current.srcObject as MediaStream).getTracks().forEach(t=>t.stop()); }} className="p-8 bg-slate-900/90 backdrop-blur-3xl text-white rounded-full hover:bg-red-600 transition-all shadow-4xl"><X className="w-10 h-10" /></button>
               <button onClick={captureAndSearch} className="w-32 h-32 bg-white rounded-full border-8 border-slate-300 shadow-4xl active:scale-90 transition-all flex items-center justify-center">
                  <div className="w-20 h-20 border-4 border-slate-100 rounded-full ivoir-gradient" />
               </button>
            </div>
            
            <div className="absolute top-12 left-1/2 -translate-x-1/2 px-10 py-4 bg-black/60 backdrop-blur-xl rounded-full text-[10px] font-black uppercase tracking-[0.4em] text-white">Focus AI COMPTA Alpha Pro</div>
         </div>
       )}

       {isLoading && (
         <div className="py-32 flex flex-col items-center justify-center space-y-12 animate-in fade-in">
            <div className="relative">
               <div className="w-40 h-40 border-8 border-yellow-600 border-t-transparent rounded-full animate-spin" />
               <div className="absolute top-0 left-0 w-full h-full border-8 border-blue-600 border-b-transparent rounded-full animate-reverse-spin opacity-50" />
               {/* Fixed: BrainCircuit is now imported */}
               <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 text-yellow-600 animate-pulse" />
            </div>
            <div className="text-center">
               <p className="text-3xl font-black uppercase italic tracking-tighter text-yellow-600 animate-pulse">Extraction de Données Neurales...</p>
               <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 mt-4">Consultation des Marchés Mondiaux via AI COMPTA IA</p>
            </div>
         </div>
       )}

       {result && (
         <div className="bg-slate-900 border border-slate-800 rounded-[72px] p-16 space-y-16 animate-in slide-in-from-bottom-12 shadow-4xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-yellow-600/5 rounded-full blur-[120px] pointer-events-none" />
            
            <div className="flex justify-between items-center border-b border-slate-800 pb-10">
               <div className="flex items-center gap-6">
                  <div className="p-6 bg-blue-600/10 rounded-[28px]"><Globe className="w-10 h-10 text-blue-500" /></div>
                  <div>
                     <h3 className="text-4xl font-black italic text-white uppercase tracking-tighter">Rapport Vision Alpha</h3>
                     <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Identifié via Grounding Google Search</p>
                  </div>
               </div>
               <button onClick={() => setResult(null)} className="p-6 bg-slate-800 rounded-[24px] text-slate-400 hover:text-white hover:bg-red-600 transition-all"><X className="w-8 h-8" /></button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
               <div className="lg:col-span-2 space-y-10">
                  <div className="prose prose-invert max-w-none text-2xl leading-relaxed text-slate-300 font-medium">
                     {result.text}
                  </div>
                  
                  {result.sources.length > 0 && (
                    <div className="space-y-8 pt-10 border-t border-slate-800">
                       <p className="text-[11px] font-black text-slate-500 uppercase tracking-[0.5em] flex items-center gap-3"><Globe className="w-4 h-4" /> Plateformes de Marché Détectées</p>
                       <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {result.sources.map((chunk: any, i: number) => (
                            <a key={i} href={chunk.web?.uri} target="_blank" className="p-6 bg-slate-950 border border-slate-800 rounded-[32px] text-xs font-black text-white hover:border-yellow-600 hover:bg-yellow-600/5 transition-all flex items-center justify-between group">
                               <span className="truncate pr-4">{chunk.web?.title || 'Consulter le Marché'}</span>
                               <ExternalLink className="w-5 h-5 text-slate-600 group-hover:text-yellow-600" />
                            </a>
                          ))}
                       </div>
                    </div>
                  )}
               </div>

               <div className="space-y-8">
                  <div className="p-10 bg-slate-950 border border-slate-800 rounded-[48px] space-y-6">
                     <div className="flex items-center gap-4 text-yellow-600"><Zap className="w-6 h-6 fill-current" /><span className="text-xs font-black uppercase tracking-widest">Conseil Stratégique AI COMPTA</span></div>
                     <p className="text-lg font-bold text-white leading-relaxed italic">"Bàaden, ce produit est très demandé. Si votre prix est 10% plus bas que ces concurrents, vous viderez votre stock en 48h."</p>
                  </div>
                  <div className="p-10 bg-slate-800/40 rounded-[48px] flex items-center gap-6">
                     <div className="p-4 bg-green-600 rounded-2xl shadow-xl"><DollarSign className="w-8 h-8 text-white" /></div>
                     <div><p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Rentabilité Estimée</p><p className="text-3xl font-black text-white italic">Élevée +++</p></div>
                  </div>
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

export default LensModule;