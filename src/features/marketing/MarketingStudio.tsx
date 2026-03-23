import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { enhanceProductImage } from './ImageProcessor';
import { Sparkles, Loader2 } from 'lucide-react';

export const MarketingStudio: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [enhancedImage, setEnhancedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onDrop = (acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    const reader = new FileReader();
    reader.onload = () => {
      setImage(reader.result as string);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const { getRootProps, getInputProps } = useDropzone({ onDrop, accept: {'image/*': []} });

  const handleEnhance = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const mimeType = image.split(';')[0].split(':')[1];
      const base64Data = image.split(',')[1];
      const result = await enhanceProductImage(base64Data, mimeType, "Produit premium, éclairage studio, fond épuré");
      if (!result) throw new Error("Échec de l'amélioration de l'image.");
      setEnhancedImage(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-slate-800 rounded-xl shadow-md">
      <h2 className="text-xl font-bold mb-4">Studio Marketing IA</h2>
      <div {...getRootProps()} className="border-2 border-dashed border-slate-600 p-8 rounded-lg text-center cursor-pointer mb-4">
        <input {...getInputProps()} />
        <p>Glissez une photo de produit ici</p>
      </div>
      {error && <p className="text-red-400 mb-4">{error}</p>}
      {image && (
        <button onClick={handleEnhance} disabled={loading} className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-lg mb-4">
          {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
          {loading ? 'Traitement en cours...' : 'Optimiser avec l\'IA'}
        </button>
      )}
      {enhancedImage && <img src={enhancedImage} alt="Enhanced" className="rounded-lg shadow-lg" />}
    </div>
  );
};
