
import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Loader2, BrainCircuit, Image as ImageIcon, X } from 'lucide-react';
import { getAIResponse } from '../services/geminiService';
import { Message, Transaction, Product, UserProfile } from '../types';

interface AIAssistantProps {
  transactions?: Transaction[];
  products?: Product[];
  user?: UserProfile | null;
}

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

const AIAssistant: React.FC<AIAssistantProps> = ({ transactions = [], products = [], user }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "I ni sogoma Patron ! Je suis AI COMPTA, votre Bàaden (frère) numérique. Je veille sur votre business comme sur ma propre famille. Je parle Dioula, Baoulé, et bien d'autres langues. Montrez-moi une facture, demandez-moi un conseil sur vos stocks, ou discutons simplement de votre stratégie." }
  ]);

  const quickActions = [
    { label: "Analyse de Stock", prompt: "Analyse mes stocks et dis-moi quoi commander." },
    { label: "Conseil Crédit", prompt: "Quels clients me doivent le plus et comment récupérer l'argent ?" },
    { label: "Prédiction Cash", prompt: "Prédit mon cash-flow pour les 30 prochains jours." },
    { label: "Logo Business", prompt: "Génère un nouveau logo moderne pour mon business." }
  ];
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userLang = user?.learningProfile.preferredLanguage || 'fr';
  const langName = langMap[userLang] || 'Français';
  const [lang, setLang] = useState(langName);
  
  useEffect(() => {
    setLang(langMap[user?.learningProfile.preferredLanguage || 'fr'] || 'Français');
  }, [user?.learningProfile.preferredLanguage]);
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const handleSendText = async (overrideText?: string) => {
    const textToSend = overrideText || input;
    if ((!textToSend.trim() && !selectedImage) || isLoading || !user) return;
    const userMsg = textToSend.trim() || (selectedImage ? "Analyse cette image, Patron." : "");
    const currentImg = selectedImage;
    
    setInput('');
    setSelectedImage(null);
    setMessages(prev => [...prev, { role: 'user', text: userMsg, image: currentImg || undefined }]);
    setIsLoading(true);

    try {
      const responseText = await getAIResponse(messages, userMsg, { transactions, products, user }, currentImg || undefined);
      setMessages(prev => [...prev, { role: 'model', text: responseText || "Je n'ai pas pu traiter cette requête. Réessayez." }]);
    } catch {
      setMessages(prev => [...prev, { role: 'model', text: "Désolé Patron, une erreur réseau bloque ma réflexion." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] bg-slate-900 border border-slate-800 rounded-[56px] overflow-hidden shadow-3xl">
      <div className="p-8 border-b border-slate-800 flex items-center justify-between bg-slate-800/20 backdrop-blur-xl">
        <div className="flex items-center gap-5">
           <div className="w-16 h-16 rounded-[24px] ivoir-gradient flex items-center justify-center shadow-2xl">
              <BrainCircuit className="w-9 h-9 text-white" />
           </div>
           <div>
              <h2 className="text-2xl font-black italic text-white uppercase tracking-tighter">AI COMPTA Neural Core</h2>
              <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-1">
                 <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" /> Apprentissage Agentique • {lang}
              </div>
           </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4`}>
            <div className={`flex gap-5 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'user' ? 'bg-slate-800 border border-slate-700' : 'ivoir-gradient'}`}>
                {msg.role === 'user' ? <User className="w-7 h-7 text-slate-400" /> : <Bot className="w-7 h-7 text-white" />}
              </div>
              <div className={`p-8 rounded-[40px] text-[15px] font-medium leading-relaxed shadow-2xl ${msg.role === 'user' ? 'bg-yellow-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>
                {msg.image && (
                  <img src={msg.image} alt="Upload" className="w-full max-w-[300px] rounded-2xl mb-4 border-2 border-white/20" referrerPolicy="no-referrer" />
                )}
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-4 items-center p-8 bg-slate-950/40 rounded-[32px] w-fit">
            <Loader2 className="w-6 h-6 animate-spin text-yellow-500" />
            <span className="text-xs font-black text-slate-500 uppercase tracking-widest">AI COMPTA analyse vos données...</span>
          </div>
        )}
      </div>

      <div className="p-8 border-t border-slate-800 bg-slate-950/40">
        {!selectedImage && messages.length < 3 && (
          <div className="flex flex-wrap gap-3 mb-8">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => {
                  handleSendText(action.prompt);
                }}
                className="px-6 py-3 bg-slate-800/50 border border-white/5 rounded-full text-[10px] font-black text-slate-400 uppercase tracking-widest hover:bg-yellow-600 hover:text-white transition-all"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
        {selectedImage && (
          <div className="mb-6 relative w-32 h-32 animate-in zoom-in">
            <img src={selectedImage} alt="Preview" className="w-full h-full object-cover rounded-2xl border-2 border-yellow-500" referrerPolicy="no-referrer" />
            <button onClick={() => setSelectedImage(null)} className="absolute -top-3 -right-3 p-1 bg-red-600 text-white rounded-full shadow-lg"><X className="w-5 h-5" /></button>
          </div>
        )}
        <div className="flex gap-5 items-center">
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleImageSelect} 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="p-6 bg-slate-800 text-slate-400 rounded-full hover:bg-slate-700 hover:text-white transition-all shadow-xl"
          >
            <ImageIcon className="w-8 h-8" />
          </button>
          <input 
            type="text" 
            placeholder={`Écrire à AI COMPTA (${lang})...`} 
            className="flex-1 bg-slate-950 border border-slate-800 rounded-[32px] px-10 py-7 text-white text-lg font-medium focus:border-yellow-500 outline-none transition-all shadow-inner" 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            onKeyPress={(e) => e.key === 'Enter' && handleSendText()} 
          />
          <button 
            onClick={handleSendText} 
            disabled={isLoading || (!input.trim() && !selectedImage)} 
            className="w-20 h-20 ivoir-gradient rounded-[32px] flex items-center justify-center shadow-3xl active:scale-90 transition-all text-white disabled:opacity-50"
          >
            <Send className="w-8 h-8" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
