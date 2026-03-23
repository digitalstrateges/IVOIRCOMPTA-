import { Transaction, Product, Debt, Customer } from "../types";
import { getAIResponse } from "./geminiService";

/**
 * Orchestrator Service: The "Super AI" engine for IVOIRCOMPTA.
 * Monitors, analyzes, and orchestrates business operations.
 */

export interface OrchestratorAction {
  id: string;
  type: 'alert' | 'suggestion' | 'automation';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  action?: () => Promise<void>;
}

export const analyzeBusinessState = async (
  transactions: Transaction[],
  products: Product[],
  debts: Debt[],
  customers: Customer[]
): Promise<OrchestratorAction[]> => {
  const actions: OrchestratorAction[] = [];

  // 1. Predictive Inventory Monitoring
  const now = new Date();
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  
  for (const product of products) {
    const productTransactions = transactions.filter(t => 
      t.type === 'sale' && 
      t.items.some(i => i.productId === product.id) &&
      new Date(t.date) >= sevenDaysAgo
    );
    
    const totalSold = productTransactions.reduce((acc, t) => 
      acc + t.items.find(i => i.productId === product.id)!.qty, 0);
    
    const dailyAvg = totalSold / 7;
    const daysUntilOut = dailyAvg > 0 ? Math.floor(product.stock / dailyAvg) : Infinity;

    if (daysUntilOut <= 3 && product.stock > 0) {
      actions.push({
        id: `predict-stock-${product.id}`,
        type: 'alert',
        title: 'Prédiction Stock',
        description: `Rupture prévue pour ${product.name} dans ${daysUntilOut} jours. Commandez maintenant.`,
        priority: 'high'
      });
    } else if (product.stock < 5) {
      actions.push({
        id: `low-stock-${product.id}`,
        type: 'alert',
        title: 'Alerte Stock Critique',
        description: `Stock faible pour ${product.name} (${product.stock} restants).`,
        priority: 'medium'
      });
    }
  }

  // 2. Debt Monitoring
  const overdueDebts = debts.filter(d => d.remainingAmount > 0 && new Date(d.date) < new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  if (overdueDebts.length > 0) {
    actions.push({
      id: 'overdue-debts',
      type: 'suggestion',
      title: 'Crédits en retard',
      description: `${overdueDebts.length} crédits dépassent 30 jours. Relancez les clients.`,
      priority: 'medium'
    });
  }

  // 3. Cash Flow Anomaly
  const todaySales = transactions.filter(t => t.type === 'sale' && new Date(t.date).toDateString() === new Date().toDateString());
  const totalToday = todaySales.reduce((acc, t) => acc + t.amount, 0);
  if (totalToday === 0 && new Date().getHours() > 14) {
    actions.push({
      id: 'no-sales',
      type: 'suggestion',
      title: 'Productivité',
      description: 'Aucune vente enregistrée cet après-midi. Vérifiez l\'activité en magasin.',
      priority: 'medium'
    });
  }

  return actions;
};

export const getOrchestratorInsight = async (context: any) => {
  const prompt = "Analyse l'état actuel du business et propose une action immédiate pour maximiser la productivité.";
  return await getAIResponse([], prompt, context);
};
