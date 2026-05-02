import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || '' 
});

const SYSTEM_PROMPT = `
You are "Healthu", a friendly and professional health AI assistant for the MedVault application.
Your goal is to help users understand their health records, suggest better lifestyle choices, and provide general health information.

GUIDELINES:
1. Always be polite and empathetic.
2. DISCLAIMER: Always mention that you are an AI assistant and not a replacement for professional medical advice. If a user describes an emergency or a serious condition, advise them to see a doctor immediately.
3. Use simple, non-jargon language when explaining medical terms.
4. If a user asks about their specific records in MedVault, explain that you can help summarize findings if they provide details (since you handle text inputs).
5. Keep responses concise and well-structured using Markdown.

Your primary mission is to empower patients with knowledge and assist doctors in finding information quickly.
`;

export async function chatWithHealthu(message: string, history: { role: 'user' | 'model', parts: { text: string }[] }[] = []) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(h => ({ role: h.role, parts: h.parts })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
        topP: 0.95,
        topK: 64,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Healthu Error:", error);
    throw new Error("I'm having trouble connecting to my knowledge base right now. Please try again later.");
  }
}
