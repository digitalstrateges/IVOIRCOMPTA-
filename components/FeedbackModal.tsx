import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageSquare, Send, Loader2 } from 'lucide-react';
import { addDoc, collection } from 'firebase/firestore';
import { db, auth } from '../src/firebase';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const [type, setType] = useState<'bug' | 'feature'>('bug');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'feedback'), {
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        type,
        title,
        description,
        timestamp: new Date().toISOString(),
        status: 'pending'
      });
      onClose();
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error('Error submitting feedback:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[6000]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-lg bg-slate-900 border border-white/10 rounded-[40px] p-8 shadow-4xl z-[6001]"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black italic text-white uppercase tracking-tighter flex items-center gap-3">
                <MessageSquare className="w-6 h-6 text-yellow-600" /> Feedback
              </h3>
              <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex gap-4">
                <button type="button" onClick={() => setType('bug')} className={`flex-1 py-3 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${type === 'bug' ? 'bg-red-600/20 text-red-500 border border-red-500/20' : 'bg-slate-800 text-slate-500'}`}>Bug</button>
                <button type="button" onClick={() => setType('feature')} className={`flex-1 py-3 rounded-full font-black text-[10px] uppercase tracking-widest transition-all ${type === 'feature' ? 'bg-blue-600/20 text-blue-500 border border-blue-500/20' : 'bg-slate-800 text-slate-500'}`}>Feature</button>
              </div>
              <input 
                value={title} 
                onChange={(e) => setTitle(e.target.value)} 
                placeholder="Titre" 
                required 
                className="w-full bg-slate-950 border border-white/5 rounded-2xl p-4 text-white placeholder:text-slate-600 font-bold text-sm"
              />
              <textarea 
                value={description} 
                onChange={(e) => setDescription(e.target.value)} 
                placeholder="Description" 
                required 
                rows={4}
                className="w-full bg-slate-950 border border-white/5 rounded-2xl p-4 text-white placeholder:text-slate-600 font-bold text-sm"
              />
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full py-4 bg-yellow-600 hover:bg-yellow-500 text-white rounded-full font-black uppercase text-[10px] tracking-widest transition-all flex items-center justify-center gap-3"
              >
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Send className="w-4 h-4" /> Envoyer</>}
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
