import React, { useMemo } from 'react';
import { calculateCfoInsights } from './CfoService';
import { Transaction, Product } from '../../types';
import { TrendingUp, DollarSign, PieChart } from 'lucide-react';

export const CfoModule: React.FC<{ transactions: Transaction[], products: Product[] }> = ({ transactions, products }) => {
  const insights = useMemo(() => calculateCfoInsights(transactions, products), [transactions, products]);

  return (
    <div className="p-6 bg-slate-800 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-6">CFO Virtuel (BI Avancée)</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2 text-indigo-400"><TrendingUp /> Trésorerie (30j)</div>
          <p className="text-2xl font-bold">{insights.cashFlowForecast.toLocaleString()} FCFA</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2 text-emerald-400"><DollarSign /> Taxe Estimée</div>
          <p className="text-2xl font-bold">{insights.estimatedTax.toLocaleString()} FCFA</p>
        </div>
        <div className="bg-slate-900 p-4 rounded-lg">
          <div className="flex items-center gap-2 mb-2 text-amber-400"><PieChart /> Rentabilité par Produit</div>
          <div className="text-sm">
            {insights.profitabilityByProduct.slice(0, 3).map(p => (
              <div key={p.productName} className="flex justify-between">
                <span>{p.productName}</span>
                <span>{p.margin.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
