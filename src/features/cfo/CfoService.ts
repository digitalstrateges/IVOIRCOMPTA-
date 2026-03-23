import { Transaction, Product } from '../../types';

export interface CfoInsights {
  cashFlowForecast: number;
  profitabilityByProduct: { productName: string; margin: number }[];
  estimatedTax: number;
}

export const calculateCfoInsights = (transactions: Transaction[], products: Product[]): CfoInsights => {
  // 1. Cash Flow Forecast (Simple: Last 30 days trend)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentTransactions = transactions.filter(t => new Date(t.date) >= thirtyDaysAgo);
  const cashFlowForecast = recentTransactions.reduce((acc, t) => acc + (t.type === 'sale' ? t.amount : -t.amount), 0);

  // 2. Profitability by Product
  const profitabilityByProduct = products.map(p => {
    const sales = transactions.filter(t => t.productId === p.id && t.type === 'sale');
    const totalRevenue = sales.reduce((acc, t) => acc + t.amount, 0);
    const totalCost = sales.length * p.costPrice;
    return { productName: p.name, margin: totalRevenue - totalCost };
  });

  // 3. Estimated Tax (Simple 15% of net profit)
  const totalProfit = profitabilityByProduct.reduce((acc, p) => acc + p.margin, 0);
  const estimatedTax = totalProfit > 0 ? totalProfit * 0.15 : 0;

  return { cashFlowForecast, profitabilityByProduct, estimatedTax };
};
