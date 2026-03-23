import React, { useState } from 'react';
import { Share2, Linkedin, Facebook, Instagram } from 'lucide-react';

export const SocialMediaModule: React.FC = () => {
  const [postContent, setPostContent] = useState('');

  const handleConnect = (platform: string) => {
    // Cette fonction sera reliée à notre backend OAuth
    alert(`Connexion à ${platform} en cours...`);
  };

  return (
    <div className="p-6 bg-slate-800 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-4">Marketing & Réseaux Sociaux</h2>
      
      <div className="flex gap-4 mb-6">
        <button onClick={() => handleConnect('Facebook')} className="p-3 bg-blue-600 rounded-lg"><Facebook /></button>
        <button onClick={() => handleConnect('Instagram')} className="p-3 bg-pink-600 rounded-lg"><Instagram /></button>
        <button onClick={() => handleConnect('LinkedIn')} className="p-3 bg-blue-800 rounded-lg"><Linkedin /></button>
      </div>

      <textarea
        value={postContent}
        onChange={(e) => setPostContent(e.target.value)}
        className="w-full p-3 bg-slate-900 rounded-lg mb-4"
        placeholder="Rédigez votre publication ici..."
      />
      
      <button className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-lg">
        <Share2 size={16} /> Programmer la publication
      </button>
    </div>
  );
};
