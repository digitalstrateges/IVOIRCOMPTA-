
import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, ShieldAlert, Loader2, ChevronLeft, 
  X, UserCircle, Key, Lock, Copy, Check, Eye, EyeOff, Sparkles, Zap
} from 'lucide-react';
import { StaffMember, UserProfile } from '../types';

// Firebase Auth
import { auth } from '../src/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';

interface AuthProps {
  onAuthSuccess: (userData: any) => void;
  staffList: StaffMember[];
  existingProfile: UserProfile | null;
}

const RECOVERY_POOL = ["Soleil", "Fleuve", "Cacao", "Djembe", "Baobab", "Sable", "Marche", "Etoile", "Niger", "Aigle", "Force", "Paix", "Honneur", "Courage", "Sagesse", "Lion", "Or", "Fer", "Mil", "Riz"];

const Auth: React.FC<AuthProps> = ({ onAuthSuccess, staffList, existingProfile }) => {
  const [mode, setMode] = useState<'selection' | 'pin-owner' | 'pin-staff' | 'setup-words' | 'setup-pin'>('selection');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [recoveryWords] = useState<string[]>(() => {
    if (!existingProfile) {
      return [...RECOVERY_POOL].sort(() => 0.5 - Math.random()).slice(0, 12);
    }
    return [];
  });
  const [copied, setCopied] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const firebaseUser = result.user;
      
      // If profile exists, it will be handled by App.tsx listener
      // If not, we pass a default profile to onAuthSuccess to create it
      if (!existingProfile) {
        const profile = {
          uid: firebaseUser.uid,
          role: 'owner',
          name: firebaseUser.displayName || 'Patron',
          email: firebaseUser.email || '',
          businessName: 'IVOIRCOMPTA Pro',
          businessType: 'general',
          location: 'Abidjan',
          onboardingCompleted: false,
          securityProfile: { recoveryWords: [], ownerPin: '000000', isSetup: true },
          learningProfile: { preferredLanguage: 'fr', appMode: 'simple', lastTopics: [], commonActions: {}, businessPatterns: [], autoOptimizerEnabled: true },
          receiptConfig: { headerNote: 'IVOIRCOMPTA', footerNote: 'Merci de votre confiance', color: '#FF8200', showLogo: true, logoSize: 100, showQR: true, socialLinks: {} },
          paymentConfig: { waveQr: '', orangeMoneyQr: '', mtnMoneyQr: '', moovMoneyQr: '', cinetPayApiKey: '' }
        };
        onAuthSuccess(profile);
      }
    } catch (err: any) {
      setError("Erreur d'authentification Google : " + err.message);
      setIsLoading(false);
    }
  };

  const handleOwnerPinSubmit = () => {
    if (existingProfile) {
      if (pin === existingProfile.securityProfile.ownerPin) {
        setIsLoading(true);
        setTimeout(() => onAuthSuccess(existingProfile), 1200);
      } else {
        setError("Code PIN Souverain incorrect.");
        setPin('');
        if (window.navigator.vibrate) window.navigator.vibrate(200);
      }
    } else {
      const profile = {
        role: 'owner',
        name: 'Patron',
        businessName: 'IVOIRCOMPTA Alpha',
        businessType: 'general',
        location: 'Abidjan',
        onboardingCompleted: false,
        securityProfile: { recoveryWords, ownerPin: pin, isSetup: true },
        learningProfile: { preferredLanguage: 'fr', appMode: 'simple', lastTopics: [], commonActions: {}, businessPatterns: [], autoOptimizerEnabled: true },
        receiptConfig: { headerNote: 'IVOIRCOMPTA', footerNote: 'Merci de votre confiance', color: '#FF8200', showLogo: true, logoSize: 100, showQR: true, socialLinks: {} }
      };
      setIsLoading(true);
      setTimeout(() => onAuthSuccess(profile), 1500);
    }
  };

  const handleStaffPinSubmit = () => {
    const s = staffList.find(member => member.accessCode === pin && member.isActive);
    if (s) {
      setIsLoading(true);
      const baseProfile = existingProfile || {
        businessName: 'IVOIRCOMPTA Alpha',
        businessType: 'general',
        location: 'Abidjan',
        learningProfile: { preferredLanguage: 'fr', appMode: 'simple' },
        receiptConfig: { showQR: true }
      };
      setTimeout(() => onAuthSuccess({
        ...baseProfile,
        name: s.name,
        role: s.role,
        onboardingCompleted: true
      }), 1200);
    } else {
      setError("PIN Collaborateur invalide.");
      setPin('');
      if (window.navigator.vibrate) window.navigator.vibrate(200);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 text-white font-inter">
      <div className="w-full max-w-xl space-y-16">
        <div className="text-center space-y-6 animate-in fade-in duration-1000">
           <div className="w-32 h-32 ivoir-gradient rounded-[40px] flex items-center justify-center shadow-4xl mx-auto border-4 border-white/10 group relative">
              <ShieldCheck className="w-16 h-16 text-white group-hover:scale-110 transition-transform" />
              <div className="absolute -inset-2 bg-yellow-600/20 blur-xl rounded-full animate-pulse" />
           </div>
           <div className="space-y-2">
              <h1 className="text-7xl font-black italic tracking-tighter uppercase leading-none">IVOIRCOMPTA</h1>
              <p className="text-slate-500 font-black uppercase text-[10px] tracking-[0.6em]">Système de Gouvernance Native</p>
           </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-[64px] p-12 shadow-4xl backdrop-blur-3xl relative overflow-hidden group">
          {isLoading ? (
            <div className="py-24 flex flex-col items-center justify-center space-y-10">
               <div className="relative">
                  <div className="w-24 h-24 border-4 border-yellow-600 border-t-transparent rounded-full animate-spin" />
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 text-yellow-500" />
               </div>
               <p className="text-xs font-black uppercase tracking-[0.4em] text-yellow-600 animate-pulse">Lancement du Kernel IVOIRCOMPTA Alpha...</p>
            </div>
          ) : (
            <div className="space-y-10">
              {error && (
                <div className="p-6 bg-red-500/10 border border-red-500/20 rounded-[32px] flex items-center gap-5 text-red-500 text-[10px] font-black uppercase animate-in shake">
                  <ShieldAlert className="w-8 h-8 shrink-0" /> {error}
                </div>
              )}

               {mode === 'selection' && (
                <div className="grid grid-cols-1 gap-6">
                   <button onClick={handleGoogleLogin} className="p-10 bg-white text-slate-900 rounded-[44px] flex items-center gap-10 hover:bg-slate-100 transition-all group shadow-2xl">
                      <div className="w-20 h-20 bg-slate-100 rounded-[28px] flex items-center justify-center shadow-xl">
                        <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-10 h-10" alt="Google" />
                      </div>
                      <div className="text-left">
                        <span className="block text-3xl font-black italic uppercase tracking-tighter">Connexion Google</span>
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Accès Cloud Sécurisé</span>
                      </div>
                   </button>

                   <div className="flex items-center gap-6 py-4">
                      <div className="flex-1 h-px bg-slate-800" />
                      <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Ou Accès Local</span>
                      <div className="flex-1 h-px bg-slate-800" />
                   </div>

                   {!existingProfile ? (
                     <button onClick={() => setMode('setup-words')} className="p-12 ivoir-gradient rounded-[48px] flex items-center gap-10 shadow-4xl hover:scale-105 transition-all text-left">
                        <div className="w-24 h-24 bg-white/20 rounded-[32px] flex items-center justify-center shadow-inner"><Zap className="w-12 h-12 text-white" /></div>
                        <div>
                           <span className="block text-4xl font-black italic uppercase tracking-tighter">Initialiser</span>
                           <span className="text-[10px] font-black uppercase tracking-widest opacity-80">Gouvernance Souveraine</span>
                        </div>
                     </button>
                   ) : (
                     <>
                       <button onClick={() => { setMode('pin-owner'); setPin(''); }} className="p-10 bg-slate-950 border border-slate-800 rounded-[44px] flex items-center gap-10 hover:border-yellow-600 transition-all group shadow-2xl">
                          <div className="w-20 h-20 ivoir-gradient rounded-[28px] flex items-center justify-center shadow-xl"><ShieldCheck className="w-10 h-10 text-white" /></div>
                          <div className="text-left">
                            <span className="block text-3xl font-black italic uppercase text-white tracking-tighter">Patron</span>
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">PIN Souverain (6)</span>
                          </div>
                       </button>
                       <button onClick={() => { setMode('pin-staff'); setPin(''); }} className="p-10 bg-slate-950 border border-slate-800 rounded-[44px] flex items-center gap-10 hover:border-blue-500 transition-all group shadow-2xl">
                          <div className="w-20 h-20 bg-blue-600/10 rounded-[28px] flex items-center justify-center text-blue-500"><UserCircle className="w-10 h-10" /></div>
                          <div className="text-left">
                            <span className="block text-3xl font-black italic uppercase text-white tracking-tighter">Collaborateur</span>
                            <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">PIN Staff (4)</span>
                          </div>
                       </button>
                     </>
                   )}
                </div>
              )}

              {mode === 'setup-words' && (
                <div className="flex flex-col items-center space-y-8 animate-in zoom-in">
                   <div className="flex items-center justify-between w-full">
                      <button onClick={() => setMode('selection')} className="p-5 bg-slate-800 rounded-[24px] active:scale-90 transition-all"><ChevronLeft className="w-8 h-8" /></button>
                      <h3 className="text-2xl font-black italic uppercase tracking-tighter">Mots de Récupération</h3>
                      <div className="w-10" />
                   </div>
                   <p className="text-slate-400 text-sm text-center">Notez ces 12 mots en lieu sûr. Ils sont l'unique moyen de restaurer votre accès.</p>
                   <div className="grid grid-cols-3 gap-4 w-full">
                     {recoveryWords.map((word, idx) => (
                       <div key={idx} className="bg-slate-950 border border-slate-800 p-4 rounded-2xl flex items-center gap-3">
                         <span className="text-slate-600 font-black text-xs">{idx + 1}.</span>
                         <span className="font-black text-sm">{word}</span>
                       </div>
                     ))}
                   </div>
                   <button 
                     onClick={() => {
                       navigator.clipboard.writeText(recoveryWords.join(' '));
                       setCopied(true);
                       setTimeout(() => setCopied(false), 2000);
                     }}
                     className="flex items-center gap-2 text-yellow-600 text-sm font-black uppercase tracking-widest hover:text-yellow-500"
                   >
                     {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                     {copied ? 'Copié !' : 'Copier les mots'}
                   </button>
                   <button onClick={() => setMode('setup-pin')} className="w-full py-8 ivoir-gradient text-white rounded-[32px] font-black uppercase tracking-[0.2em] shadow-4xl active:scale-95 transition-all">
                     J'ai noté les mots
                   </button>
                </div>
              )}

              {(mode === 'pin-owner' || mode === 'setup-pin') && (
                <div className="flex flex-col items-center space-y-12 animate-in zoom-in">
                   <div className="flex items-center justify-between w-full">
                      <button onClick={() => setMode('selection')} className="p-5 bg-slate-800 rounded-[24px] active:scale-90 transition-all"><ChevronLeft className="w-8 h-8" /></button>
                      <h3 className="text-3xl font-black italic uppercase tracking-tighter">{mode === 'setup-pin' ? 'Nouveau PIN Alpha' : 'Code Souverain'}</h3>
                      <button onClick={() => setShowPin(!showPin)} className="p-5 bg-slate-800 rounded-[24px] text-slate-500">{showPin ? <EyeOff className="w-8 h-8" /> : <Eye className="w-8 h-8" />}</button>
                   </div>
                   <div className="flex gap-4">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className={`w-10 h-10 rounded-full border-4 transition-all duration-300 ${pin.length > i ? 'bg-yellow-500 border-white shadow-[0_0_20px_#ca8a04]' : 'bg-slate-950 border-slate-800'}`}>
                           {showPin && pin[i] && <span className="flex items-center justify-center h-full text-lg font-black">{pin[i]}</span>}
                        </div>
                      ))}
                   </div>
                   <div className="grid grid-cols-3 gap-6">
                      {[1,2,3,4,5,6,7,8,9, 'C', 0, 'OK'].map((n) => (
                        <button 
                          key={n.toString()}
                          onClick={() => {
                            if (n === 'C') setPin('');
                            else if (n === 'OK') { if(pin.length === 6) handleOwnerPinSubmit(); else alert("Le PIN doit faire 6 chiffres."); }
                            else if (pin.length < 6) { setPin(prev => prev + n); if(window.navigator.vibrate) window.navigator.vibrate(10); }
                          }}
                          className={`w-24 h-24 rounded-[32px] flex items-center justify-center text-4xl font-black transition-all active:scale-90 ${n === 'OK' ? 'ivoir-gradient text-white' : 'bg-slate-950 border border-slate-800 hover:bg-yellow-600'}`}
                        >
                          {n}
                        </button>
                      ))}
                   </div>
                </div>
              )}

              {mode === 'pin-staff' && (
                <div className="flex flex-col items-center space-y-12 animate-in zoom-in">
                   <div className="flex items-center justify-between w-full">
                      <button onClick={() => setMode('selection')} className="p-5 bg-slate-800 rounded-[24px] active:scale-90 transition-all"><ChevronLeft className="w-8 h-8" /></button>
                      <h3 className="text-3xl font-black italic uppercase tracking-tighter">Accès Staff</h3>
                      <div className="w-10" />
                   </div>
                   <div className="flex gap-6">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className={`w-12 h-12 rounded-full border-4 transition-all duration-300 ${pin.length > i ? 'bg-blue-600 border-white shadow-[0_0_20px_#2563eb]' : 'bg-slate-950 border-slate-800'}`} />
                      ))}
                   </div>
                   <div className="grid grid-cols-3 gap-6">
                      {[1,2,3,4,5,6,7,8,9, 'C', 0, 'OK'].map((n) => (
                        <button 
                          key={n.toString()}
                          onClick={() => {
                            if (n === 'C') setPin('');
                            else if (n === 'OK') { if(pin.length === 4) handleStaffPinSubmit(); else alert("PIN Staff : 4 chiffres."); }
                            else if (pin.length < 4) { setPin(prev => prev + n); if(window.navigator.vibrate) window.navigator.vibrate(10); }
                          }}
                          className={`w-24 h-24 rounded-[32px] flex items-center justify-center text-4xl font-black transition-all active:scale-90 ${n === 'OK' ? 'bg-blue-600 text-white' : 'bg-slate-950 border border-slate-800 hover:bg-blue-600'}`}
                        >
                          {n}
                        </button>
                      ))}
                   </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
