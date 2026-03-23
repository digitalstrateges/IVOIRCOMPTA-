import { GoogleGenAI } from "@google/genai";

export const enhanceProductImage = async (
  base64ImageData: string,
  mimeType: string,
  prompt: string
): Promise<string | null> => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY manquante.");
  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: `Améliore cette photo de produit pour une publication professionnelle sur les réseaux sociaux. Applique un filtre esthétique, ajoute un filigrane discret et professionnel, et assure-toi que l'éclairage est optimal. Prompt additionnel : ${prompt}`,
          },
        ],
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error enhancing image:", error);
    return null;
  }
};
