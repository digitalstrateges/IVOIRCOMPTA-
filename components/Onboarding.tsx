
import React, { useState } from 'react';
import { 
  Sparkles, BrainCircuit, ChevronRight, 
  ChevronLeft, Camera, Lock
} from 'lucide-react';

interface OnboardingProps {
  onComplete: () => void;
}

const steps = [
  {
    title: "Bienvenue sur IVOIRCOMPTA Alpha",
    description: "Le premier Business OS souverain conçu pour propulser les entreprises africaines. Sécurité Alpha et Intelligence Native.",
    icon: Sparkles,
    color: "bg-yellow-600",
    details: "Gérez tout : Caisse, Stock, Dettes et Personnel."
  },
  {
    title: "AI COMPTA Agentic IA",
    description: "Plus qu'un assistant, AI COMPTA est votre associé virtuel agentique. Il comprend vos besoins vocaux et analyse vos chiffres pour vous conseiller.",
    icon: BrainCircuit,
    color: "bg-blue-600",
    details: "Dites lui simplement : 'AI COMPTA, combien ai-je vendu aujourd'hui ?'"
  },
  {
    title: "Souveraineté et Sécurité",
    description: "Le Patron dispose d'un PIN à 6 chiffres et d'une phrase de 12 mots. Vous contrôlez tout, même à distance via le flux Push-Pull.",
    icon: Lock,
    color: "bg-red-600",
    details: "Générez des accès PIN 4 chiffres pour votre staff et révoquez-les instantanément."
  },
  {
    title: "Ivoir-Lens Vision",
    description: "Analysez n'importe quel produit avec votre caméra. AI COMPTA trouve les prix du marché et les meilleurs fournisseurs instantanément.",
    icon: Camera,
    color: "bg-green-600",
    details: "Ne perdez plus jamais d'argent sur un mauvais prix d'achat."
  }
];

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [current, setCurrent] = useState(0);

  const next = () => {
    if (current === steps.length - 1) onComplete();
    else setCurrent(current + 1);
  };

  const step = steps[current];

  return (
    <div className="fixed inset-0 z-[20000] bg-[#020617] flex flex-col items-center justify-center p-8 text-white font-inter animate-in fade-in duration-1000">
       <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-20">
          <div className={`absolute -top-1/4 -left-1/4 w-[150%] h-[150%] ${step.color} rounded-full blur-[200px] transition-all duration-1000`} />
       </div>

       <div className="w-full max-w-2xl space-y-16 text-center relative z-10">
          <div className="relative mx-auto w-56 h-56 group">
             <div className={`absolute inset-0 ${step.color} rounded-[64px] blur-3xl opacity-40 animate-pulse`} />
             <div className={`w-full h-full ${step.color} rounded-[64px] flex items-center justify-center shadow-4xl relative z-10 border-4 border-white/20 group-hover:rotate-6 transition-transform duration-700`}>
                <step.icon className="w-28 h-28 text-white drop-shadow-2xl" />
             </div>
          </div>
          
          <div className="space-y-8">
             <div className="space-y-4">
                <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.5em] ${step.color} bg-opacity-20 border border-white/10`}>Étape {current + 1} / {steps.length}</span>
                <h2 className="text-7xl font-black italic uppercase tracking-tighter leading-[0.9]">{step.title}</h2>
             </div>
             <p className="text-2xl text-slate-400 font-medium leading-relaxed max-w-xl mx-auto">{step.description}</p>
             <div className="p-8 bg-white/5 border border-white/10 rounded-[40px] inline-block">
                <p className="text-sm font-black text-yellow-500 uppercase tracking-widest">{step.details}</p>
             </div>
          </div>

          <div className="flex justify-center gap-4">
             {steps.map((_, i) => (
               <div key={i} className={`h-3 rounded-full transition-all duration-700 ${i === current ? 'w-20 bg-yellow-600 shadow-[0_0_20px_#ca8a04]' : 'w-3 bg-slate-800'}`} />
             ))}
          </div>

          <div className="flex items-center justify-between gap-8 pt-8">
             <button 
               onClick={() => current > 0 && setCurrent(current - 1)}
               className={`p-8 rounded-full border border-slate-800 text-slate-500 hover:text-white transition-all active:scale-90 ${current === 0 ? 'opacity-0 pointer-events-none' : ''}`}
             >
                <ChevronLeft className="w-10 h-10" />
             </button>
             <button 
               onClick={next}
               className="flex-1 py-10 ivoir-gradient rounded-[48px] font-black text-3xl uppercase italic tracking-tighter shadow-4xl active:scale-95 transition-all flex items-center justify-center gap-6 border-4 border-white/10"
             >
                {current === steps.length - 1 ? "Ouvrir mon Business" : "Continuer"} <ChevronRight className="w-10 h-10" />
             </button>
          </div>
       </div>

       <div className="absolute bottom-10 text-[10px] font-black text-slate-700 uppercase tracking-[0.8em]">IVOIRCOMPTA Sovereign OS • AI COMPTA Agentic IA</div>
    </div>
  );
};

export default Onboarding;
