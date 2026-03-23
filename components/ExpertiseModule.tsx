
import React, { useState } from 'react';
import { Scale, Gavel, BookOpen, TrendingUp, Filter, Search, ChevronRight, FileText, ShieldAlert } from 'lucide-react';

const ExpertiseModule: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'jurisprudence' | 'fiscal' | 'financial'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const resources = [
    {
      id: 1,
      category: 'jurisprudence',
      title: "Jurisprudence OHADA : Recouvrement de créances",
      description: "Analyse des dernières décisions de la CCJA sur les procédures simplifiées de recouvrement en Côte d'Ivoire.",
      date: "15 Fév 2026",
      impact: "Crucial pour les PME"
    },
    {
      id: 2,
      category: 'fiscal',
      title: "Annexe Fiscale 2026",
      description: "Comprendre les nouvelles dispositions de l'annexe fiscale 2026 en Côte d'Ivoire, notamment sur les impôts synthétiques.",
      date: "10 Jan 2026",
      impact: "Optimisation Fiscale"
    },
    {
      id: 3,
      category: 'financial',
      title: "Financement PME: Fonds de Garantie Ivoirien",
      description: "Guide pratique pour préparer son dossier de financement auprès des banques locales avec le FGPME.",
      date: "05 Mar 2026",
      impact: "Croissance"
    },
    {
      id: 4,
      category: 'jurisprudence',
      title: "Droit du Travail : Licenciement économique",
      description: "Procédure et indemnités selon le Code du Travail Ivoirien révisé et l'Inspection du Travail.",
      date: "20 Déc 2025",
      impact: "Conformité"
    },
    {
      id: 5,
      category: 'fiscal',
      title: "Impôt sur les Bénéfices Industriels et Commerciaux (BIC)",
      description: "Calcul et déclarations pour le régime du bénéfice réel simplifié (RSI) à la DGI.",
      date: "01 Fév 2026",
      impact: "Obligation Légale"
    },
    {
      id: 6,
      category: 'financial',
      title: "Mobile Money & Comptabilité",
      description: "Comment intégrer efficacement les paiements Wave, Orange Money et MTN dans sa comptabilité journalière.",
      date: "28 Fév 2026",
      impact: "Trésorerie"
    }
  ];

  const filteredResources = resources.filter(r => {
    const matchesFilter = activeFilter === 'all' || r.category === activeFilter;
    const matchesSearch = r.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-12 max-w-6xl mx-auto pb-40 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4">
          <h2 className="text-6xl font-black italic uppercase tracking-tighter text-white leading-none">Expertise Alpha</h2>
          <p className="text-slate-500 font-black text-[11px] uppercase tracking-[0.5em] flex items-center gap-4">
            <Scale className="w-5 h-5 text-yellow-600" /> Intelligence Juridique, Fiscale & Financière
          </p>
        </div>
        
        <div className="flex items-center gap-4 bg-slate-900 p-2 rounded-[32px] border border-slate-800">
          {(['all', 'jurisprudence', 'fiscal', 'financial'] as const).map(f => (
            <button
              key={f}
              onClick={() => setActiveFilter(f)}
              className={`px-8 py-3 rounded-[24px] text-[10px] font-black uppercase tracking-widest transition-all ${activeFilter === f ? 'ivoir-gradient text-white shadow-xl' : 'text-slate-500 hover:text-white'}`}
            >
              {f === 'all' ? 'Tout' : f === 'jurisprudence' ? 'Jurisprudence' : f === 'fiscal' ? 'Fiscalité' : 'Finance'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-8 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-500" />
        <input 
          type="text"
          placeholder="Rechercher une loi, une stratégie ou une jurisprudence..."
          className="w-full bg-slate-900 border-2 border-slate-800 rounded-[40px] py-8 pl-20 pr-10 text-xl font-bold focus:border-yellow-600 outline-none transition-all placeholder:text-slate-700"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredResources.map(resource => (
          <div key={resource.id} className="bg-slate-900 border border-slate-800 rounded-[56px] p-10 hover:border-yellow-600 transition-all group cursor-pointer relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-600/5 rounded-full blur-3xl group-hover:bg-yellow-600/10 transition-all" />
            
            <div className="flex items-start justify-between mb-8">
              <div className={`p-5 rounded-3xl ${
                resource.category === 'jurisprudence' ? 'bg-blue-600/10 text-blue-500' : 
                resource.category === 'fiscal' ? 'bg-red-600/10 text-red-500' : 
                'bg-emerald-600/10 text-emerald-500'
              }`}>
                {resource.category === 'jurisprudence' ? <Gavel className="w-8 h-8" /> : 
                 resource.category === 'fiscal' ? <ShieldAlert className="w-8 h-8" /> : 
                 <TrendingUp className="w-8 h-8" />}
              </div>
              <span className="text-[9px] font-black uppercase tracking-widest text-slate-500 bg-slate-800 px-4 py-2 rounded-full">{resource.date}</span>
            </div>

            <h3 className="text-2xl font-black text-white italic tracking-tighter uppercase mb-4 leading-tight group-hover:text-yellow-600 transition-colors">{resource.title}</h3>
            <p className="text-slate-400 font-medium leading-relaxed mb-8">{resource.description}</p>

            <div className="flex items-center justify-between pt-8 border-t border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-yellow-600 rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{resource.impact}</span>
              </div>
              <div className="flex items-center gap-2 text-white font-black text-[10px] uppercase tracking-widest group-hover:translate-x-2 transition-transform">
                Consulter <ChevronRight className="w-4 h-4" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-12 ivoir-gradient rounded-[64px] flex flex-col md:flex-row items-center justify-between gap-10 shadow-4xl">
        <div className="space-y-4 text-center md:text-left">
          <h4 className="text-4xl font-black text-white italic tracking-tighter uppercase leading-none">Besoin d'un Expert ?</h4>
          <p className="text-white/80 font-bold text-lg max-w-md">Nos experts comptables et fiscalistes certifiés sont disponibles pour une consultation personnalisée.</p>
        </div>
        <button className="px-12 py-8 bg-white text-slate-900 rounded-[40px] font-black uppercase text-sm tracking-widest shadow-2xl hover:scale-105 transition-all flex items-center gap-4">
          <FileText className="w-6 h-6" /> Prendre RDV Expert
        </button>
      </div>
    </div>
  );
};

export default ExpertiseModule;
