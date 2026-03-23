import React, { useState, useRef, useEffect } from 'react';
import { BookOpen, Search, Sparkles, FileText, Send, Loader2, Link as LinkIcon, AlertCircle } from 'lucide-react';
import { askExpert } from '../src/services/geminiService';

interface ExpertModuleProps {
  user: any;
}

const ExpertModule: React.FC<ExpertModuleProps> = ({ user }) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'expert', text: string, sources?: any[]}[]>([]);
  const [activeDocument, setActiveDocument] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const documents = [
    { id: 'const2026', title: 'Constitution Ivoirienne 2026', type: 'Loi Fondamentale', icon: BookOpen },
    { id: 'loi_finance', title: 'Loi de Finances 2026', type: 'Économie & Fiscalité', icon: FileText },
    { id: 'code_travail', title: 'Code du Travail Ivoirien', type: 'Réglementation', icon: BookOpen },
    { id: 'ohada', title: 'Droit OHADA', type: 'Droit des Affaires', icon: FileText },
  ];

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!query.trim()) return;

    const userQuery = query;
    setMessages(prev => [...prev, { role: 'user', text: userQuery }]);
    setQuery('');
    setIsSearching(true);

    const context = activeDocument 
      ? `L'utilisateur consulte actuellement le document : ${documents.find(d => d.id === activeDocument)?.title}.` 
      : "L'utilisateur pose une question générale sur le droit ou l'économie en Côte d'Ivoire.";

    const response = await askExpert(userQuery, context);
    
    setMessages(prev => [...prev, { 
      role: 'expert', 
      text: response.text,
      sources: response.sources
    }]);
    
    setIsSearching(false);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="space-y-12 pb-40 max-w-7xl mx-auto animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h2 className="text-7xl font-black italic tracking-tighter text-white uppercase leading-none">Expert IA</h2>
          <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.5em] flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-blue-500" /> Assistant Juridique & Économique (NotebookML)
          </p>
        </div>
        <div className="px-6 py-3 bg-blue-500/10 border border-blue-500/20 rounded-full flex items-center gap-3">
           <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
           <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Connecté au Web (Google Search)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar: Documents */}
        <div className="lg:col-span-1 space-y-6">
           <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Base de Connaissances</h3>
           <div className="space-y-4">
              {documents.map(doc => {
                const Icon = doc.icon;
                const isActive = activeDocument === doc.id;
                return (
                  <button 
                    key={doc.id}
                    onClick={() => setActiveDocument(isActive ? null : doc.id)}
                    className={`w-full text-left p-6 rounded-[32px] border transition-all flex flex-col gap-4 ${isActive ? 'bg-blue-500/10 border-blue-500 text-white shadow-[0_0_30px_rgba(59,130,246,0.15)]' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600'}`}
                  >
                     <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${isActive ? 'bg-blue-500 text-white' : 'bg-slate-800 text-slate-500'}`}>
                        <Icon className="w-6 h-6" />
                     </div>
                     <div>
                        <p className="font-black text-sm uppercase tracking-tight">{doc.title}</p>
                        <p className="text-[9px] font-bold uppercase tracking-widest opacity-60 mt-1">{doc.type}</p>
                     </div>
                  </button>
                );
              })}
           </div>
           
           <div className="p-6 bg-slate-900 border border-slate-800 rounded-[32px] mt-8">
              <div className="flex items-start gap-4">
                 <AlertCircle className="w-6 h-6 text-yellow-500 shrink-0" />
                 <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
                    L'Expert IA utilise la recherche Google en temps réel pour actualiser ses connaissances sur l'actualité économique et juridique Ivoirienne.
                 </p>
              </div>
           </div>
        </div>

        {/* Main Chat Area */}
        <div className="lg:col-span-3 bg-slate-900 border border-slate-800 rounded-[48px] shadow-4xl flex flex-col h-[700px] overflow-hidden relative">
           {/* Chat Header */}
           <div className="p-8 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md z-10 flex items-center justify-between">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center border border-blue-500/30">
                    <Sparkles className="w-6 h-6 text-blue-500" />
                 </div>
                 <div>
                    <h3 className="text-xl font-black italic text-white uppercase tracking-tighter">Deep Search Expert</h3>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">
                       {activeDocument ? `Focus: ${documents.find(d => d.id === activeDocument)?.title}` : 'Recherche Globale'}
                    </p>
                 </div>
              </div>
           </div>

           {/* Messages Area */}
           <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
              {messages.length === 0 ? (
                 <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                    <Search className="w-24 h-24 text-slate-700 mb-6" />
                    <p className="text-2xl font-black italic text-slate-500 uppercase tracking-tighter">Posez votre question</p>
                    <p className="text-xs font-bold text-slate-600 max-w-md mt-4">
                       Ex: "Quelles sont les nouvelles réformes fiscales pour les PME en 2026 ?" ou "Résume-moi les droits des employés selon le code du travail."
                    </p>
                 </div>
              ) : (
                 messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                       <div className={`max-w-[85%] rounded-[32px] p-8 ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'}`}>
                          <div className="prose prose-invert max-w-none prose-p:leading-relaxed prose-pre:bg-slate-900 prose-pre:border prose-pre:border-slate-700">
                             {msg.text.split('\n').map((line, i) => (
                               <p key={i} className="mb-2">{line}</p>
                             ))}
                          </div>
                          
                          {/* Sources Grounding */}
                          {msg.sources && msg.sources.length > 0 && (
                             <div className="mt-6 pt-6 border-t border-slate-700/50">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                                   <LinkIcon className="w-3 h-3" /> Sources consultées
                                </p>
                                <div className="flex flex-wrap gap-2">
                                   {msg.sources.map((source: any, sIdx: number) => (
                                      source.web?.uri && (
                                         <a 
                                           key={sIdx} 
                                           href={source.web.uri} 
                                           target="_blank" 
                                           rel="noopener noreferrer"
                                           className="px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-[10px] font-bold text-blue-400 hover:bg-slate-700 transition-colors truncate max-w-[200px]"
                                           title={source.web.title}
                                         >
                                            {source.web.title || new URL(source.web.uri).hostname}
                                         </a>
                                      )
                                   ))}
                                </div>
                             </div>
                          )}
                       </div>
                    </div>
                 ))
              )}
              {isSearching && (
                 <div className="flex justify-start">
                    <div className="bg-slate-800 text-slate-400 rounded-[32px] rounded-tl-none p-6 border border-slate-700 flex items-center gap-4">
                       <Loader2 className="w-5 h-5 animate-spin text-blue-500" />
                       <span className="text-sm font-bold animate-pulse">Recherche approfondie en cours...</span>
                    </div>
                 </div>
              )}
              <div ref={messagesEndRef} />
           </div>

           {/* Input Area */}
           <div className="p-6 border-t border-slate-800 bg-slate-900">
              <form onSubmit={handleSearch} className="relative flex items-center">
                 <input 
                   type="text" 
                   value={query}
                   onChange={(e) => setQuery(e.target.value)}
                   placeholder="Rechercher dans les lois, actualités, documents..."
                   className="w-full bg-slate-950 border-2 border-slate-800 rounded-[32px] py-6 pl-8 pr-20 text-white font-bold outline-none focus:border-blue-500 transition-colors shadow-inner"
                   disabled={isSearching}
                 />
                 <button 
                   type="submit" 
                   disabled={!query.trim() || isSearching}
                   className="absolute right-4 w-12 h-12 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-2xl flex items-center justify-center transition-all"
                 >
                    <Send className="w-5 h-5 ml-1" />
                 </button>
              </form>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ExpertModule;
