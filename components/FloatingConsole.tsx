
import React, { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Mic, X, Bot, PhoneOff, Sparkles, BrainCircuit, Activity, Zap,
  TrendingUp, AlertTriangle, CheckCircle2
} from 'lucide-react';
import { GoogleGenAI, Modality, Type, LiveServerMessage } from '@google/genai';
import { UserProfile, Transaction, Product, Debt, Supplier, Customer } from '../types';
import SmartElephantIcon from './SmartElephantIcon';

interface FloatingConsoleProps {
  user: UserProfile;
  products: Product[];
  debts: Debt[];
  suppliers: Supplier[];
  customers: Customer[];
  onAddTransaction: (t: any) => void;
  onAddDebt: (d: any) => void;
  onAddSupplier: (s: any) => void;
  onUpdateStock: (id: string, qty: number) => void;
  onOpenTab: (tab: any) => void;
}

const FloatingConsole: React.FC<FloatingConsoleProps> = ({ 
  user, products, debts, suppliers, customers, onAddTransaction, onAddDebt, onAddSupplier, onUpdateStock, onOpenTab
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLive, setIsLive] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcriptions, setTranscriptions] = useState<{user: string, ai: string}[]>([]);
  const [audioLevel, setAudioLevel] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [transcriptions]);

  const encode = (bytes: Uint8Array) => {
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  };

  const decode = (base64: string) => {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    return bytes;
  };

  const stopLive = useCallback(() => {
    setIsLive(false);
    if (sessionPromiseRef.current) {
      sessionPromiseRef.current.then((s: any) => {
        try { s.close?.(); } catch(e) { console.error(e); }
      });
      sessionPromiseRef.current = null;
    }
    sourcesRef.current.forEach(s => { try { s.stop(); } catch(e) { console.error(e); } });
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    setAudioLevel(0);
  }, []);

  const startLive = async () => {
    if (isLive) return stopLive();
    setIsLive(true);
    setIsOpen(false);
    setTranscriptions([{ user: '', ai: "IVOIRCOMPTA AI COMPTA Active. Je suis votre assistant agentique, prêt à gérer votre business, Patron." }]);
    
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    const outputCtx = audioContextRef.current;
    if (outputCtx.state === 'suspended') await outputCtx.resume();

    const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    
    const langMap: Record<string, string> = {
      'fr': 'Français',
      'en': 'Anglais',
      'ar': 'Arabe',
      'dyu': 'Dioula',
      'bci': 'Baoulé',
      'goa': 'Gouro',
      'any': 'Agni',
      'sen': 'Sénoufo',
      'fuc': 'Peulh',
      'ha': 'Haoussa',
      'mo': 'Moré',
      'bam': 'Bambara',
      'kou': 'Koulango'
    };
    const userLang = user?.learningProfile?.preferredLanguage || 'fr';
    const languageName = langMap[userLang] || 'Français';

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        callbacks: {
          onopen: () => {
            const source = inputCtx.createMediaStreamSource(stream);
            const processor = inputCtx.createScriptProcessor(4096, 1, 1);
            processor.onaudioprocess = (e) => {
              if (sessionPromiseRef.current && isLive) {
                const inputData = e.inputBuffer.getChannelData(0);
                const volume = inputData.reduce((a, b) => a + Math.abs(b), 0) / inputData.length;
                setAudioLevel(volume);
                setIsSpeaking(volume > 0.015);
                
                const int16 = new Int16Array(inputData.length);
                for (let i = 0; i < inputData.length; i++) int16[i] = inputData[i] * 32768;
                
                sessionPromise.then(s => s.sendRealtimeInput({
                  audio: { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' }
                }));
              }
            };
            source.connect(processor);
            processor.connect(inputCtx.destination);
          },
          onmessage: async (msg: LiveServerMessage) => {
            if (msg.serverContent?.inputTranscription) {
              setTranscriptions(prev => {
                const last = prev[prev.length - 1];
                return [...prev.slice(0, -1), { ...last, user: (last.user + ' ' + msg.serverContent?.inputTranscription?.text).trim() }];
              });
            }
            if (msg.serverContent?.outputTranscription) {
              setTranscriptions(prev => {
                const last = prev[prev.length - 1];
                return [...prev.slice(0, -1), { ...last, ai: (last.ai + ' ' + msg.serverContent?.outputTranscription?.text).trim() }];
              });
            }

            if (msg.toolCall) {
              for (const fc of msg.toolCall.functionCalls) {
                if (fc.name === 'add_transaction') {
                  onAddTransaction({ ...fc.args, date: new Date().toISOString(), category: 'Vocal AI', paymentMethod: 'Espèces' });
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { status: "C'est validé, Patron !" } } }));
                } else if (fc.name === 'check_stock') {
                  const pName = fc.args.productName?.toLowerCase() || '';
                  const product = products.find(p => p.name.toLowerCase().includes(pName));
                  const response = product 
                    ? { status: `Il reste ${product.stock} unités de ${product.name} en stock à ${product.price} F l'unité.` }
                    : { status: `Je n'ai pas trouvé le produit ${fc.args.productName} dans le stock.` };
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response } }));
                } else if (fc.name === 'get_business_summary') {
                  const totalDebts = debts.reduce((acc, d) => acc + d.remainingAmount, 0);
                  const response = { status: `Vous avez ${products.length} produits en stock et un total de ${totalDebts} F de dettes en cours.` };
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response } }));
                } else if (fc.name === 'open_tab') {
                  onOpenTab(fc.args.tabName);
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { status: `J'ai ouvert le module ${fc.args.tabName}.` } } }));
                } else if (fc.name === 'check_customer') {
                  const cName = fc.args.customerName?.toLowerCase() || '';
                  const customer = customers.find(c => c.name.toLowerCase().includes(cName) || c.phone.includes(cName));
                  const response = customer 
                    ? { status: `Le client ${customer.name} a ${customer.loyaltyPoints} points de fidélité et a dépensé un total de ${customer.totalSpent} F.` }
                    : { status: `Je n'ai pas trouvé de client correspondant à "${fc.args.customerName}".` };
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response } }));
                } else if (fc.name === 'add_debt') {
                  onAddDebt({ 
                    customerName: fc.args.customerName, 
                    amount: fc.args.amount, 
                    description: fc.args.description, 
                    date: new Date().toISOString() 
                  });
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { status: "Dette enregistrée avec succès." } } }));
                } else if (fc.name === 'update_stock') {
                  const pName = fc.args.productName?.toLowerCase() || '';
                  const product = products.find(p => p.name.toLowerCase().includes(pName));
                  if (product) {
                    onUpdateStock(product.id, fc.args.quantityToAdd);
                    sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { status: "Stock mis à jour." } } }));
                  } else {
                    sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { status: "Produit non trouvé." } } }));
                  }
                } else if (fc.name === 'add_supplier') {
                  onAddSupplier({
                    name: fc.args.name,
                    contact: fc.args.contact,
                    category: fc.args.category,
                    address: '',
                    totalBusiness: 0,
                    balance: 0
                  });
                  sessionPromise.then(s => s.sendToolResponse({ functionResponses: { id: fc.id, name: fc.name, response: { status: "Fournisseur ajouté avec succès." } } }));
                }
              }
            }

            const base64Audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
              const data = decode(base64Audio);
              const dataInt16 = new Int16Array(data.buffer);
              const buffer = outputCtx.createBuffer(1, dataInt16.length, 24000);
              const channelData = buffer.getChannelData(0);
              for (let i = 0; i < dataInt16.length; i++) channelData[i] = dataInt16[i] / 32768.0;
              const source = outputCtx.createBufferSource();
              source.buffer = buffer;
              source.connect(outputCtx.destination);
              source.start(nextStartTimeRef.current);
              nextStartTimeRef.current += buffer.duration;
              sourcesRef.current.add(source);
            }
          },
          onclose: () => stopLive(),
          onerror: () => stopLive()
        },
        config: {
          responseModalities: [Modality.AUDIO],
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          tools: [{
            functionDeclarations: [
              {
                name: 'add_transaction',
                description: "Enregistre une nouvelle transaction.",
                parameters: {
                  type: Type.OBJECT,
                  properties: { 
                    type: { type: Type.STRING, enum: ['sale', 'expense'] }, 
                    amount: { type: Type.NUMBER }, 
                    description: { type: Type.STRING } 
                  },
                  required: ['type', 'amount', 'description']
                }
              },
              {
                name: 'check_stock',
                description: "Vérifie le stock d'un produit spécifique.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    productName: { type: Type.STRING, description: "Le nom du produit à chercher" }
                  },
                  required: ['productName']
                }
              },
              {
                name: 'get_business_summary',
                description: "Donne un résumé des ventes, dépenses et dettes.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {}
                }
              },
              {
                name: 'open_tab',
                description: "Ouvre un module spécifique de l'application.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    tabName: { type: Type.STRING, enum: ['dashboard', 'inventory', 'lens', 'debts', 'suppliers', 'admin', 'crm', 'analytics', 'neural', 'expertise'] }
                  },
                  required: ['tabName']
                }
              },
              {
                name: 'check_customer',
                description: "Vérifie les informations d'un client (fidélité, dépenses).",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    customerName: { type: Type.STRING, description: "Nom ou téléphone du client" }
                  },
                  required: ['customerName']
                }
              },
              {
                name: 'add_debt',
                description: "Enregistre une nouvelle dette pour un client.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    customerName: { type: Type.STRING },
                    amount: { type: Type.NUMBER },
                    description: { type: Type.STRING }
                  },
                  required: ['customerName', 'amount', 'description']
                }
              },
              {
                name: 'update_stock',
                description: "Met à jour le stock d'un produit.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    productName: { type: Type.STRING },
                    quantityToAdd: { type: Type.NUMBER, description: "Quantité à ajouter (positif) ou retirer (négatif)" }
                  },
                  required: ['productName', 'quantityToAdd']
                }
              },
              {
                name: 'add_supplier',
                description: "Ajoute un nouveau fournisseur.",
                parameters: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    contact: { type: Type.STRING },
                    category: { type: Type.STRING }
                  },
                  required: ['name', 'contact', 'category']
                }
              }
            ]
          }],
          systemInstruction: `Tu es AI COMPTA, l'assistant agentique, multimodal et l'intelligence synesthésique d'IVOIRCOMPTA. Tu es un expert en gestion, comptabilité et stratégie commerciale pour le marché Ivoirien et Ouest-Africain.
          Tu aides ${user?.name || 'le patron'}. Tu dois impérativement parler en ${languageName}. 
          IMPORTANT: Tu maîtrises parfaitement les langues locales Ivoiriennes et de la sous-région (Dioula, Baoulé, Gouro, Agni, Sénoufo, Peulh, Haoussa, Moré, Wolof, Fon). 
          Dialogue directement dans la langue demandée par l'utilisateur. Si l'utilisateur change de langue, adapte-toi instantanément.
          Ton ton est celui d'un partenaire d'affaires, un 'Bàaden' (frère) de confiance. Sois proactif, suggère des améliorations, analyse les stocks et les dettes sans qu'on te le demande si tu vois une anomalie.
          Tu es bidirectionnel : tu ne te contentes pas de répondre, tu poses des questions pertinentes pour mieux comprendre le business de l'utilisateur.
          Tu es capable de prendre des décisions, d'analyser les stocks, de suggérer des réapprovisionnements, de gérer les crédits clients et de suivre la fidélité des clients (CRM) de manière autonome.
          Tu peux aussi analyser les rapports de vente et les tendances (Analytics) pour conseiller le patron.`
        }
      });
      sessionPromiseRef.current = sessionPromise;
    } catch (err) {
      console.error("AI COMPTA Session Error:", err);
      stopLive();
    }
  };

  return (
    <div className="fixed bottom-12 right-12 z-[10000]">
      {isLive && (
        <div className="fixed inset-0 bg-[#020617]/98 backdrop-blur-[40px] flex flex-col items-center justify-between p-12 md:p-24 animate-in zoom-in duration-700 overflow-hidden">
           <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] ivoir-gradient rounded-full blur-[240px] animate-pulse" />
           </div>

           <div className="w-full max-w-6xl flex justify-between items-center py-10 border-b border-slate-800/50 relative z-10">
              <div className="flex items-center gap-10">
                 <div className={`w-32 h-32 ivoir-gradient rounded-[48px] flex items-center justify-center shadow-4xl transition-all duration-300 ${isSpeaking ? 'scale-110 shadow-yellow-600/50' : 'opacity-80'}`}>
                    <SmartElephantIcon className="w-20 h-20" />
                 </div>
                 <div>
                    <h3 className="text-5xl font-black text-white italic uppercase tracking-tighter leading-none">AI COMPTA Neural</h3>
                    <div className="flex items-center gap-4 mt-4">
                       <span className="flex items-center gap-2 px-3 py-1 bg-green-500/20 text-green-500 rounded-lg text-[9px] font-black uppercase tracking-widest"><Activity className="w-3 h-3" /> Live Feed</span>
                       <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] italic">IVOIRCOMPTA Alpha OS</span>
                    </div>
                 </div>
              </div>
              <button onClick={stopLive} className="p-12 bg-red-600 text-white rounded-[40px] hover:bg-red-700 transition-all shadow-4xl active:scale-95 group border-4 border-white/10">
                 <PhoneOff className="w-12 h-12 group-hover:rotate-12 transition-transform" />
              </button>
           </div>

           <div ref={scrollRef} className="flex-1 w-full max-w-5xl overflow-y-auto space-y-20 px-8 py-32 custom-scrollbar relative z-10 scroll-smooth">
              {transcriptions.map((t, i) => (
                <div key={i} className="animate-in slide-in-from-bottom-10 duration-500 space-y-12">
                   {t.user && (
                     <div className="flex justify-end">
                        <div className="max-w-[70%] p-12 bg-yellow-600/10 border-2 border-yellow-500/20 rounded-[56px] text-yellow-500 text-4xl font-black italic shadow-4xl text-right">
                           "{t.user}"
                        </div>
                     </div>
                   )}
                   {t.ai && (
                     <div className="flex justify-start">
                        <div className="max-w-[85%] p-14 bg-slate-900 border-2 border-slate-800 rounded-[64px] text-white text-4xl font-bold shadow-2xl leading-relaxed border-white/5 backdrop-blur-3xl">
                           {t.ai}
                        </div>
                     </div>
                   )}
                </div>
              ))}
           </div>

           <div className="w-full max-w-4xl pb-12 flex flex-col items-center gap-12 relative z-10">
              <div className="flex items-center justify-center gap-4 h-32">
                 {[...Array(16)].map((_, i) => (
                   <div 
                     key={i} 
                     className={`w-5 bg-yellow-600 rounded-full transition-all duration-100 ${isSpeaking ? 'opacity-100 shadow-[0_0_30px_#ca8a04]' : 'opacity-20'}`}
                     style={{ height: `${isSpeaking ? (20 + ((i * 17) % 120)) : (10 + audioLevel * 100)}px` }}
                   />
                 ))}
              </div>
           </div>
        </div>
      )}

      <button onClick={() => setIsOpen(!isOpen)} className={`w-36 h-36 rounded-[56px] flex items-center justify-center shadow-4xl transition-all duration-700 ${isOpen ? 'bg-slate-900 border-4 border-slate-800 rotate-90 scale-90' : 'ivoir-gradient hover:scale-110 border-4 border-white/20'}`}>
        {isOpen ? <X className="w-16 h-16 text-white" /> : <SmartElephantIcon className="w-24 h-24" />}
      </button>

      {isOpen && !isLive && (
        <div className="absolute bottom-48 right-0 flex flex-col gap-10 animate-in slide-in-from-bottom-12 duration-500">
           <button onClick={startLive} className="p-12 bg-slate-900 border-2 border-slate-800 rounded-[64px] flex items-center gap-12 group hover:border-yellow-600 transition-all shadow-4xl backdrop-blur-3xl active:scale-95">
              <div className="p-10 bg-yellow-600 rounded-[36px] animate-pulse"><Mic className="w-16 h-16 text-white" /></div>
              <div className="text-left pr-16">
                 <p className="text-4xl font-black text-white italic uppercase tracking-tighter">Parler à AI COMPTA</p>
              </div>
           </button>
        </div>
      )}
    </div>
  );
};

export default FloatingConsole;
