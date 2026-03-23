
import React from 'react';
/* Added CheckCircle2 and Printer to the imports from lucide-react */
import { Share2, X, Building, CheckCircle2, Printer } from 'lucide-react';
import { Transaction, UserProfile } from '../types';

interface ReceiptProps {
  transaction: Transaction;
  user: UserProfile;
  onClose: () => void;
}

const Receipt: React.FC<ReceiptProps> = ({ transaction, user, onClose }) => {
  const config = user.receiptConfig;
  
  const handleShare = async () => {
    const text = `📜 IVOIRCOMPTA - ${user.businessName}\n📝 Réf : #IVOIR-${transaction.id.substr(0,8)}\n💰 TOTAL : ${transaction.amount.toLocaleString()} F\n\nMerci de votre confiance.`.trim();
    if (navigator.share) {
      await navigator.share({ title: `Reçu ${user.businessName}`, text });
    } else {
      alert("Contenu du reçu copié dans le presse-papier !");
      navigator.clipboard.writeText(text);
    }
  };

  const getTransactionQR = () => `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=IVOIR-${transaction.id}`;

  return (
    <div className="fixed inset-0 z-[15000] flex items-center justify-center p-6 bg-black/98 backdrop-blur-3xl animate-in fade-in duration-500 overflow-y-auto">
      <div className="flex flex-col lg:flex-row gap-12 w-full max-w-6xl my-auto">
        
        {/* Panneau de contrôle rapide */}
        <div className="w-full lg:w-96 bg-slate-900 border border-slate-800 rounded-[64px] p-12 space-y-12 shadow-4xl h-fit">
           <div className="flex flex-col items-center text-center gap-6">
              <div className="w-24 h-24 ivoir-gradient rounded-[32px] flex items-center justify-center shadow-3xl">
                 <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <div>
                 <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">Vente Validée</h3>
                 <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-2">Prêt pour Impression</p>
              </div>
           </div>

           <div className="space-y-4">
              <button onClick={() => window.print()} className="w-full py-8 bg-slate-800 text-white rounded-[32px] font-black uppercase text-xs tracking-widest flex items-center justify-center gap-4 hover:bg-slate-700 transition-all">
                 <Printer className="w-6 h-6" /> Imprimer Ticket
              </button>
              <button onClick={handleShare} className="w-full py-10 ivoir-gradient text-white rounded-[40px] font-black uppercase text-sm tracking-[0.2em] shadow-4xl active:scale-95 transition-all flex items-center justify-center gap-4">
                 <Share2 className="w-6 h-6" /> Partager Reçu
              </button>
              <button onClick={onClose} className="w-full py-6 text-slate-500 font-black uppercase text-[10px] tracking-widest hover:text-white transition-all">Terminer</button>
           </div>
        </div>

        {/* Aperçu Reçu Dynanique (Look Pro) */}
        <div id="receipt-content" className="flex-1 bg-white rounded-[72px] shadow-4xl p-16 md:p-24 flex flex-col items-center text-center relative print:p-0 print:shadow-none" style={{ color: config.color }}>
           <button onClick={onClose} className="absolute top-12 right-12 p-5 bg-slate-100 rounded-full text-slate-400 hover:text-red-500 transition-all print:hidden"><X className="w-10 h-10" /></button>
           
           <div className="w-full max-w-md space-y-16">
              <div className="flex flex-col items-center gap-8">
                 {config.showLogo && (
                    <div className="bg-slate-50 rounded-[48px] flex items-center justify-center overflow-hidden border border-slate-100 shadow-inner" style={{ width: config.logoSize, height: config.logoSize }}>
                       {user.logo ? <img src={user.logo} className="w-full h-full object-contain p-4" /> : <Building className="w-20 h-20 text-slate-200" />}
                    </div>
                 )}
                 <div className="space-y-3">
                    <h2 className="text-6xl font-black uppercase tracking-tighter leading-none italic">{config.headerNote || user.businessName}</h2>
                    <p className="text-[11px] font-black uppercase tracking-[0.5em] opacity-50">{user.location} • Gouvernance Pro</p>
                 </div>
              </div>

              <div className="space-y-5 py-10 border-y-2 border-dashed border-slate-200 uppercase text-[12px] font-black tracking-widest text-slate-400">
                 <div className="flex justify-between"><span>Réf Ticket</span><span style={{ color: config.color }}>#IVOIR-{transaction.id.substr(0,8)}</span></div>
                 <div className="flex justify-between"><span>Date Émission</span><span style={{ color: config.color }}>{new Date(transaction.date).toLocaleDateString()} {new Date(transaction.date).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span></div>
                 <div className="flex justify-between"><span>Caisse</span><span style={{ color: config.color }}>{transaction.staffName || user.name}</span></div>
              </div>

              {/* Reçu Normalisé DGI Section */}
              <div className="p-8 bg-slate-50 rounded-[40px] space-y-4 text-left border border-slate-200">
                 <div className="flex items-center gap-4 mb-2">
                    <div className="w-10 h-10 ivoir-gradient rounded-xl flex items-center justify-center text-white font-black text-[10px]">DGI</div>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Reçu Normalisé (Côte d'Ivoire)</p>
                 </div>
                 <div className="grid grid-cols-2 gap-4 text-[9px] font-bold uppercase text-slate-400">
                    <div>
                       <p>Code de Contrôle</p>
                       <p className="text-slate-900 font-black">DGI-{transaction.id.substr(0,12).toUpperCase()}</p>
                    </div>
                    <div>
                       <p>Régime Fiscal</p>
                       <p className="text-slate-900 font-black">RSI (Simplifié)</p>
                    </div>
                    <div>
                       <p>Centre des Impôts</p>
                       <p className="text-slate-900 font-black">{user.location || 'Abidjan Plateau'}</p>
                    </div>
                    <div>
                       <p>Type Document</p>
                       <p className="text-slate-900 font-black">Facture Définitive</p>
                    </div>
                 </div>
              </div>

              {/* Liste des articles du panier */}
              <div className="space-y-6 text-left w-full">
                 {transaction.items && transaction.items.length > 0 ? (
                    <div className="space-y-4">
                       {transaction.items.map((item, i) => (
                          <div key={i} className="flex justify-between items-start">
                             <div className="space-y-1">
                                <p className="text-xl font-black uppercase tracking-tighter italic">{item.name}</p>
                                <p className="text-[10px] font-bold opacity-60 uppercase">{item.qty} x {item.price.toLocaleString()} F</p>
                             </div>
                             <span className="text-2xl font-black">{(item.qty * item.price).toLocaleString()} F</span>
                          </div>
                       ))}
                    </div>
                 ) : (
                    <div className="flex justify-between items-start">
                       <p className="text-2xl font-black uppercase tracking-tighter italic">{transaction.description}</p>
                       <span className="text-4xl font-black">{transaction.amount.toLocaleString()} F</span>
                    </div>
                 )}
                 
                 <div className="pt-10 border-t-4 border-slate-100 flex justify-between items-center mt-12 w-full">
                    <span className="text-[12px] font-black uppercase tracking-[0.6em] opacity-40">Net à Payer</span>
                    <span className="text-6xl sm:text-8xl font-black tracking-tighter leading-none italic">{transaction.amount.toLocaleString()} <span className="text-3xl not-italic">F</span></span>
                 </div>
              </div>

              <div className="pt-12 flex flex-col items-center gap-8">
                 {config.showQR && <img src={getTransactionQR()} className="w-40 h-40 opacity-30 grayscale" alt="QR Transaction" />}
                 <div className="space-y-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] opacity-40 leading-relaxed">
                       {config.footerNote}<br/>Sécurisé par AI COMPTA Agentic IA.
                    </p>
                 </div>
              </div>
           </div>
        </div>

        {/* Thermal Print Styles */}
        <style>{`
          @media print {
            body * { visibility: hidden; }
            #receipt-content, #receipt-content * { visibility: visible; }
            #receipt-content {
              position: absolute;
              left: 0;
              top: 0;
              width: 80mm;
              padding: 5mm;
              font-family: monospace;
              color: black !important;
              background: white !important;
              box-shadow: none !important;
              border-radius: 0 !important;
            }
            #receipt-content .bg-slate-50 { background: transparent !important; border: none !important; }
            #receipt-content .ivoir-gradient { background: transparent !important; color: black !important; border: 1px solid black; }
          }
        `}</style>
      </div>
    </div>
  );
};

export default Receipt;
