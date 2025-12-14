import { GoogleGenAI, Type } from "@google/genai";
import { TutorResponse } from "../types";

let client: GoogleGenAI | null = null;

const getClient = () => {
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return client;
};

export const generateTutorResponse = async (
  history: { role: string; parts: string[] }[],
  userMessage: string
): Promise<TutorResponse> => {
  try {
    const ai = getClient();
    const model = 'gemini-2.5-flash';
    
    const context = history.map(h => `${h.role}: ${h.parts[0]}`).join('\n');
    const prompt = `
    Previous conversation:
    ${context}

    User's new question: ${userMessage}
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { 
              type: Type.STRING,
              description: "The answer to the user's question, formatted in Markdown." 
            },
            smartReplies: {
              type: Type.ARRAY,
              description: "3 short, relevant follow-up questions or responses the user might want to say next.",
              items: { type: Type.STRING }
            }
          }
        },
        systemInstruction: "You are JD, an advanced AI tutor for iGraduate. You help university students in Zambia and globally. You are encouraging, smart, conversational, and concise. Explain complex topics simply. Always provide 3 smart reply options for the user.",
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response");
    
    return JSON.parse(jsonText) as TutorResponse;

  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      text: "I'm having a bit of trouble connecting to my knowledge base right now. Please try again in a moment.",
      smartReplies: ["Try again", "Check connection", "Go to Home"]
    };
  }
};
