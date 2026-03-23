
import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, ShoppingBag, Users, Activity, Calendar } from 'lucide-react';
import { Transaction, Product } from '../types';

interface AnalyticsModuleProps {
  transactions: Transaction[];
  products: Product[];
}

const COLORS = ['#ca8a04', '#3b82f6', '#ef4444', '#10b981', '#8b5cf6', '#f59e0b'];

const AnalyticsModule: React.FC<AnalyticsModuleProps> = ({ transactions, products }) => {
  const stats = useMemo(() => {
    const sales = transactions.filter(t => t.type === 'sale');
    const expenses = transactions.filter(t => t.type === 'expense');
    const totalSales = sales.reduce((acc, t) => acc + t.amount, 0);
    const totalExpenses = expenses.reduce((acc, t) => acc + t.amount, 0);
    const profit = totalSales - totalExpenses;
    
    // Daily sales for the last 7 days
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('fr-FR', { weekday: 'short' });
      const daySales = sales
        .filter(t => new Date(t.date).toDateString() === d.toDateString())
        .reduce((acc, t) => acc + t.amount, 0);
      return { name: dateStr, sales: daySales, date: d };
    }).reverse();

    // Payment methods distribution
    const paymentMethods = sales.reduce((acc: any, t) => {
      acc[t.paymentMethod] = (acc[t.paymentMethod] || 0) + t.amount;
      return acc;
    }, {});
    const paymentData = Object.entries(paymentMethods).map(([name, value]) => ({ name, value }));

    // Top products (simulated from transaction items if available)
    const productSales: Record<string, number> = {};
    sales.forEach(t => {
      t.items?.forEach(item => {
        productSales[item.name] = (productSales[item.name] || 0) + item.qty;
      });
    });
    const topProducts = Object.entries(productSales)
      .map(([name, qty]) => ({ name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    // Monthly comparison (simulated)
    const monthlyData = [
      { month: 'Jan', sales: 450000, expenses: 320000 },
      { month: 'Fév', sales: 520000, expenses: 380000 },
      { month: 'Mar', sales: 610000, expenses: 410000 },
      { month: 'Avr', sales: 580000, expenses: 390000 },
      { month: 'Mai', sales: 720000, expenses: 450000 },
      { month: 'Juin', sales: 850000, expenses: 510000 },
    ];

    return { totalSales, totalExpenses, profit, last7Days, paymentData, topProducts, monthlyData };
  }, [transactions]);

  return (
    <div className="space-y-12 pb-40 animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <h2 className="text-7xl font-black italic tracking-tighter text-white uppercase leading-none">Analytique Alpha</h2>
          <p className="text-slate-500 font-black text-[10px] uppercase tracking-[0.5em] flex items-center gap-3">
            <Activity className="w-5 h-5 text-yellow-600" /> Intelligence Décisionnelle en Temps Réel
          </p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-3 bg-slate-900 border border-slate-800 rounded-2xl flex items-center gap-3">
            <Calendar className="w-5 h-5 text-slate-500" />
            <span className="text-xs font-black text-white uppercase tracking-widest">7 Derniers Jours</span>
          </div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-4 group hover:border-yellow-600 transition-all">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Chiffre d'Affaires</p>
            <TrendingUp className="w-6 h-6 text-yellow-600" />
          </div>
          <p className="text-5xl font-black italic text-white tracking-tighter">{stats.totalSales.toLocaleString()} F</p>
          <div className="flex items-center gap-2 text-[10px] font-black text-green-500 uppercase">
            <span>+12.5% vs semaine dernière</span>
          </div>
        </div>
        
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-4 group hover:border-red-500 transition-all">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dépenses Totales</p>
            <TrendingDown className="w-6 h-6 text-red-500" />
          </div>
          <p className="text-5xl font-black italic text-white tracking-tighter">{stats.totalExpenses.toLocaleString()} F</p>
          <div className="flex items-center gap-2 text-[10px] font-black text-red-500 uppercase">
            <span>+5.2% vs semaine dernière</span>
          </div>
        </div>

        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[56px] shadow-3xl space-y-4 group hover:border-blue-500 transition-all">
          <div className="flex justify-between items-center">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Bénéfice Net</p>
            <DollarSign className="w-6 h-6 text-blue-500" />
          </div>
          <p className="text-5xl font-black italic text-white tracking-tighter">{stats.profit.toLocaleString()} F</p>
          <div className="flex items-center gap-2 text-[10px] font-black text-blue-500 uppercase">
            <span>Marge de {((stats.profit / (stats.totalSales || 1)) * 100).toFixed(1)}%</span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Sales Trend */}
        <div className="bg-slate-900 border border-slate-800 rounded-[64px] p-12 space-y-8 shadow-4xl">
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">Flux de Ventes</h3>
            <ShoppingBag className="w-8 h-8 text-yellow-600" />
          </div>
          <div className="h-[400px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.last7Days}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ca8a04" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ca8a04" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontWeight: 'bold' }}
                  itemStyle={{ color: '#ca8a04' }}
                />
                <Area type="monotone" dataKey="sales" stroke="#ca8a04" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="bg-slate-900 border border-slate-800 rounded-[64px] p-12 space-y-8 shadow-4xl">
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">Modes de Paiement</h3>
            <DollarSign className="w-8 h-8 text-blue-600" />
          </div>
          <div className="h-[400px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={140}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {stats.paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontWeight: 'bold' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute flex flex-col items-center justify-center">
               <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Total</p>
               <p className="text-2xl font-black text-white italic">{stats.totalSales.toLocaleString()}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             {stats.paymentData.map((p, i) => (
               <div key={i} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{p.name}</span>
               </div>
             ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-slate-900 border border-slate-800 rounded-[64px] p-12 space-y-8 shadow-4xl">
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">Top 5 Articles</h3>
            <ShoppingBag className="w-8 h-8 text-green-600" />
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.topProducts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#64748b" fontSize={12} fontWeight="bold" width={150} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{ fill: '#1e293b' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontWeight: 'bold' }}
                />
                <Bar dataKey="qty" fill="#ca8a04" radius={[0, 20, 20, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Comparison */}
        <div className="bg-slate-900 border border-slate-800 rounded-[64px] p-12 space-y-8 shadow-4xl">
          <div className="flex items-center justify-between">
            <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">Comparatif Mensuel</h3>
            <TrendingUp className="w-8 h-8 text-blue-600" />
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} fontWeight="bold" axisLine={false} tickLine={false} tickFormatter={(v) => `${v/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '16px', fontWeight: 'bold' }}
                />
                <Bar dataKey="sales" fill="#ca8a04" radius={[10, 10, 0, 0]} />
                <Bar dataKey="expenses" fill="#ef4444" radius={[10, 10, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsModule;
