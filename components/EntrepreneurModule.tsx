import React from 'react';
import { Newspaper, TrendingUp, MapPin } from 'lucide-react';

const EntrepreneurModule: React.FC = () => {
  return (
    <div className="space-y-12 pb-40 max-w-7xl mx-auto animate-in fade-in duration-1000">
      <h2 className="text-7xl font-black italic tracking-tighter text-white uppercase leading-none">Hub Entrepreneur</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-4">
          <Newspaper className="w-12 h-12 text-yellow-600" />
          <h3 className="text-2xl font-black text-white">Actualités Économiques</h3>
          <p className="text-slate-500">Dernières nouvelles du marché ivoirien.</p>
        </div>
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-4">
          <TrendingUp className="w-12 h-12 text-green-500" />
          <h3 className="text-2xl font-black text-white">Bourse & Économie</h3>
          <p className="text-slate-500">Suivi des indicateurs économiques.</p>
        </div>
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-4">
          <MapPin className="w-12 h-12 text-blue-500" />
          <h3 className="text-2xl font-black text-white">Géolocalisation</h3>
          <p className="text-slate-500">Trouvez vos fournisseurs et marchés.</p>
        </div>
      </div>
    </div>
  );
};

export default EntrepreneurModule;
