import React, { useState } from 'react';
import { Send } from 'lucide-react';
import { db } from '../../firebase';
import { collection, addDoc } from 'firebase/firestore';

export const FeedbackModule: React.FC<{ user: any }> = ({ user }) => {
  const [feedback, setFeedback] = useState('');

  const submitFeedback = async () => {
    if (!feedback.trim()) return;
    try {
      await addDoc(collection(db, 'employee_suggestions'), {
        text: feedback,
        author: user.name,
        timestamp: new Date().toISOString(),
      });
      setFeedback('');
      alert('Suggestion envoyée avec succès !');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="p-6 bg-slate-800 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-4">Boîte à suggestions</h2>
      <textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        className="w-full p-3 bg-slate-900 rounded-lg mb-4"
        placeholder="Une idée pour améliorer le service ?"
      />
      <button onClick={submitFeedback} className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-lg">
        <Send size={16} /> Envoyer
      </button>
    </div>
  );
};
