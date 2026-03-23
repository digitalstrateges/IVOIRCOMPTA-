import { GoogleGenAI, Type } from "@google/genai";
import { Transaction, Product, UserProfile, Message } from "../types";

// Initialize AI client lazily to prevent startup crashes
let aiClient: GoogleGenAI | null = null;

const getAI = () => {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
};

/**
 * AES-LENS: Recherche de produit par image avec grounding Google Search.
 */
export const searchProductOnline = async (base64Image: string, mode: 'product' | 'receipt' | 'document' = 'product') => {
  try {
    const ai = getAI();
    let prompt = "Identifie ce produit précisément. Trouve les prix actuels sur le marché ouest-africain et donne des liens vers des sites de vente si possible.";
    if (mode === 'receipt') prompt = "Analyse ce reçu de vente. Extrais le montant total, la date, les articles achetés et le nom du marchand. Donne un résumé comptable.";
    if (mode === 'document') prompt = "Analyse ce document administratif ou commercial. Extrais les informations clés et donne un résumé stratégique.";

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: [
        {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64Image } },
            { text: prompt }
          ]
        }
      ],
      config: {
        tools: [{ googleSearch: {} }]
      }
    });
    
    return {
      text: response.text || "",
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("AES-LENS Error:", error);
    return null;
  }
};

export const askExpert = async (prompt: string, context: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Contexte documentaire : ${context}\n\nQuestion de l'utilisateur : ${prompt}`,
      config: {
        systemInstruction: "Tu es l'Expert Juridique et Économique d'IVOIRCOMPTA. Tu agis comme un NotebookLM spécialisé pour la Côte d'Ivoire et l'Afrique de l'Ouest. Tu as accès à la constitution ivoirienne de 2026, aux lois économiques, fiscales et douanières. Utilise tes outils de recherche pour trouver des informations actualisées et sourcées. Réponds de manière professionnelle, claire et cite tes sources.",
        tools: [{ googleSearch: {} }]
      }
    });
    
    return {
      text: response.text || "",
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks || []
    };
  } catch (error) {
    console.error("Expert AI Error:", error);
    return { text: "Désolé, une erreur est survenue lors de la consultation de la base de connaissances experte.", sources: [] };
  }
};

export const getFinancialAdvice = async (transactions: Transaction[], products: Product[]) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Analyse stratégique : ${transactions.length} transactions, ${products.length} produits.`,
      config: { 
        systemInstruction: "Tu es l'expert financier IVOIRCOMPTA. Analyse les flux et donne 3 conseils stratégiques courts. Utilise un ton de 'Bàaden' (frère)." 
      }
    });
    return response.text || "AI COMPTA analyse...";
  } catch (error) { return "AI COMPTA analyse..."; }
};

export const getAIResponse = async (history: Message[], prompt: string, context: any, currentImage?: string) => {
  try {
    const ai = getAI();
    const langMap: Record<string, string> = {
      'fr': 'Français', 'en': 'Anglais', 'ar': 'Arabe', 'dyu': 'Dioula', 'bci': 'Baoulé', 'goa': 'Gouro', 'any': 'Agni', 'sen': 'Sénoufo', 'fuc': 'Peulh', 'ha': 'Haoussa', 'mo': 'Moré', 'bam': 'Bambara', 'kou': 'Koulango'
    };
    const userLang = context.user?.learningProfile?.preferredLanguage || 'fr';
    const languageName = langMap[userLang] || 'Français';

    const contents = history.map(m => {
      const parts: any[] = [{ text: m.text }];
      if (m.image) {
        parts.push({ inlineData: { mimeType: "image/jpeg", data: m.image.split(',')[1] || m.image } });
      }
      return { role: m.role, parts };
    });

    const userParts: any[] = [{ text: prompt }];
    if (currentImage) {
      userParts.push({ inlineData: { mimeType: "image/jpeg", data: currentImage.split(',')[1] || currentImage } });
    }
    contents.push({ role: 'user', parts: userParts });

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        systemInstruction: `Tu es AI COMPTA, l'assistant agentique, multimodal et le Business OS d'IVOIRCOMPTA. Tu es un expert en gestion, comptabilité et stratégie commerciale pour le marché Ivoirien et Ouest-Africain.
        Tu es capable de voir et d'analyser les images que l'utilisateur t'envoie (produits, reçus, documents).
        Tu aides ${context.user?.name || 'le patron'}. Tu dois impérativement répondre en ${languageName}. 
        IMPORTANT: Tu maîtrises parfaitement les langues locales Ivoiriennes et de la sous-région (Dioula, Baoulé, Gouro, Agni, Sénoufo, Peulh, Haoussa, Moré, Wolof, Fon). 
        Dialogue directement dans la langue demandée par l'utilisateur. Si l'utilisateur change de langue, adapte-toi instantanément.
        Ton ton est celui d'un partenaire d'affaires, un 'Bàaden' (frère) de confiance. Sois proactif, suggère des améliorations, analyse les stocks et les dettes sans qu'on te le demande si tu vois une anomalie.
        Tu es bidirectionnel : tu ne te contentes pas de répondre, tu poses des questions pertinentes pour mieux comprendre le business de l'utilisateur.
        Sois conversationnel, chaleureux et utilise le 'nouchi' ivoirien avec parcimonie pour créer une proximité.`
      }
    });
    return response.text || "Erreur technique AI COMPTA.";
  } catch (error) { 
    console.error("AI COMPTA Error:", error);
    return "Erreur technique AI COMPTA. Je suis en train de recalibrer mes neurones, Patron."; 
  }
};

export const getMarketIntelligence = async (products: Product[]) => {
  try {
    const ai = getAI();
    const productList = products.map(p => `${p.name} (Prix actuel: ${p.price} F)`).join(', ');
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Analyse les prix du marché pour ces produits en Côte d'Ivoire : ${productList}.`,
      config: {
        systemInstruction: "Tu es l'analyste de prix IVOIRCOMPTA. Compare ces prix avec les tendances actuelles du marché ouest-africain. Identifie les produits sous-évalués ou sur-évalués. Donne des conseils précis pour maximiser la marge sans perdre de clients. Réponds en JSON.",
        responseMimeType: "application/json",
        tools: [{ googleSearch: {} }]
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Market Intelligence Error:", error);
    return null;
  }
};

export const predictCashFlow = async (transactions: Transaction[]) => {
  try {
    const ai = getAI();
    const history = transactions.slice(0, 50).map(t => `${t.date}: ${t.amount} F (${t.type})`).join('\n');
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Voici l'historique récent des flux : \n${history}\n\nPrédit les flux pour les 30 prochains jours.`,
      config: {
        systemInstruction: "Tu es le prévisionniste financier IVOIRCOMPTA. Analyse les cycles de vente et les tendances. Génère une prédiction journalière pour les 30 prochains jours. Réponds en JSON avec un tableau d'objets { date: string, predictedAmount: number, confidence: number }.",
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Cash Flow Prediction Error:", error);
    return null;
  }
};

export const analyzeCustomerBehavior = async (customers: any[], transactions: Transaction[]) => {
  try {
    const ai = getAI();
    const data = {
      customers: customers.map(c => ({ name: c.name, totalSpent: c.totalSpent, lastVisit: c.lastVisit })),
      recentSales: transactions.filter(t => t.type === 'sale').slice(0, 30)
    };
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `Analyse le comportement de ces clients : ${JSON.stringify(data)}`,
      config: {
        systemInstruction: "Tu es le stratège CRM IVOIRCOMPTA. Segmente les clients (VIP, à risque, nouveaux). Suggère une action marketing personnalisée pour chaque segment pour booster la rétention. Réponds en JSON.",
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("CRM Analysis Error:", error);
    return null;
  }
};

export const generateBusinessLogo = async (businessName: string, businessType: string) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: `Create a clean, minimalist, professional business logo for a company named '${businessName}' which is a '${businessType}'. Modern flat design, white background.` }]
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });
    
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64EncodeString: string = part.inlineData.data;
          return `data:image/png;base64,${base64EncodeString}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("AES-LOGO Error:", error);
    return null;
  }
};
