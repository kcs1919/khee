import { GoogleGenAI, Type } from "@google/genai";
import { ExplanationResponse } from '../types';

const getAiClient = () => {
  if (!process.env.API_KEY) {
    console.warn("API_KEY is missing from environment variables.");
    return null;
  }
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

export const explainThaiWord = async (word: string, meaning: string): Promise<ExplanationResponse | null> => {
  const ai = getAiClient();
  if (!ai) return null;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Explain the Thai word "${word}" (meaning: ${meaning}) in Korean. Provide a short example sentence in Thai with Korean translation, and a brief nuance explanation.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            example: {
              type: Type.STRING,
              description: 'A short Thai sentence using the word, followed by Korean translation.',
            },
            nuance: {
              type: Type.STRING,
              description: 'A brief explanation of the nuance or cultural context in Korean.',
            },
          },
          required: ['example', 'nuance'],
        },
      },
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text) as ExplanationResponse;

  } catch (error) {
    console.error("Gemini API Error:", error);
    return null;
  }
};