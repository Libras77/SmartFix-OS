
import { GoogleGenAI, Type } from "@google/genai";

// Guideline: Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY}); 
// right before making an API call to ensure it uses the most up-to-date key.
export const getRepairSuggestions = async (model: string, defect: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Sugira passos técnicos para consertar o seguinte aparelho: ${model}. Defeito relatado: ${defect}. Responda em Português do Brasil com uma lista de 3 a 5 passos práticos e avisos de segurança.`,
      config: {
        temperature: 0.7,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            steps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de passos para o reparo."
            },
            warnings: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Avisos de segurança importantes."
            }
          },
          required: ["steps", "warnings"]
        }
      }
    });

    // Guideline: Access text property directly and trim.
    const text = response.text?.trim();
    if (text) {
      return JSON.parse(text);
    }
    return null;
  } catch (error) {
    console.error("Erro ao obter sugestões do Gemini:", error);
    return null;
  }
};
