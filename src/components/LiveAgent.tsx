import React, { useState, useRef } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import { Mic, MicOff, BrainCircuit } from 'lucide-react';
import { Product, Transaction, Debt } from '../types';

interface LiveAgentProps {
  apiKey?: string;
  products: Product[];
  transactions: Transaction[];
  debts: Debt[];
}

export const LiveAgent: React.FC<LiveAgentProps> = ({ products, transactions, debts }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const sessionRef = useRef<any>(null);

  const connect = async () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error("GEMINI_API_KEY manquante.");
      return;
    }
    const ai = new GoogleGenAI({ apiKey });
    
    try {
      const session = await ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-12-2025",
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            console.log("Live session connected");
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.toolCall) {
              console.log("Tool call received:", message.toolCall);
            }
          },
          onclose: () => setIsConnected(false),
          onerror: (err) => console.error("Live session error:", err),
        },
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction: "Tu es l'assistant premium d'IVOIRCOMPTA. Tu aides à gérer les ventes, les stocks et les dettes de manière fluide et naturelle.",
          tools: [{
            functionDeclarations: [
              {
                name: "getInventory",
                description: "Récupère l'état actuel des stocks.",
                parameters: { type: Type.OBJECT, properties: {}, required: [] }
              },
              {
                name: "getRecentTransactions",
                description: "Récupère les transactions récentes.",
                parameters: { type: Type.OBJECT, properties: {}, required: [] }
              }
            ]
          }]
        },
      });
      sessionRef.current = session;
    } catch (error) {
      console.error("Failed to connect to Live API:", error);
    }
  };

  const toggleListening = () => {
    setIsListening(!isListening);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      <button
        onClick={isConnected ? toggleListening : connect}
        className={`p-4 rounded-full shadow-2xl transition-all ${
          isConnected ? (isListening ? 'bg-red-500' : 'bg-green-500') : 'bg-indigo-600'
        } text-white`}
      >
        {isConnected ? (isListening ? <MicOff /> : <Mic />) : <BrainCircuit />}
      </button>
    </div>
  );
};
