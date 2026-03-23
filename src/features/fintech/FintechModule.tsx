import React, { useState } from 'react';
import { Smartphone, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

export const FintechModule: React.FC = () => {
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleReconciliation = () => {
    setIsSyncing(true);
    setSyncStatus('idle');
    
    // Simulation d'appel API vers un service comme CinetPay ou directement via API Mobile Money
    setTimeout(() => {
      setIsSyncing(false);
      setSyncStatus('success');
    }, 2000);
  };

  return (
    <div className="p-6 bg-slate-800 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
        <Smartphone className="text-indigo-400" /> Réconciliation Mobile Money
      </h2>
      
      <div className="bg-slate-900 p-6 rounded-lg mb-6">
        <p className="text-slate-400 mb-4">
          Synchronisez automatiquement vos transactions Wave, Orange Money, MTN et Moov.
        </p>
        
        <button 
          onClick={handleReconciliation}
          disabled={isSyncing}
          className="flex items-center gap-2 bg-indigo-600 px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50"
        >
          {isSyncing ? <RefreshCw className="animate-spin" /> : <RefreshCw />}
          {isSyncing ? 'Synchronisation...' : 'Lancer la réconciliation'}
        </button>
      </div>

      {syncStatus === 'success' && (
        <div className="flex items-center gap-2 text-emerald-400 bg-emerald-900/20 p-4 rounded-lg">
          <CheckCircle /> Réconciliation terminée avec succès.
        </div>
      )}
    </div>
  );
};
