import { GoogleGenAI } from '@google/genai';

export class GeminiService {
    async sendMessage(chatHistory, prompt) {
        // Always instantiate with the current API key from process.env
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        // Convert history to correct Gemini part structure
        const contents = chatHistory.map(msg => ({
            role: msg.role === 'user' ? 'user' : 'model',
            parts: [{ text: msg.text }]
        }));

        // Add current user prompt
        contents.push({
            role: 'user',
            parts: [{ text: prompt }]
        });

        try {
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: contents,
                config: {
                    temperature: 1,
                    topP: 0.95,
                    topK: 64,
                }
            });

            // Guideline: text is a property, not a method
            return response.text || "No response received.";
        } catch (error) {
            console.error('Gemini API Error:', error);
            throw error;
        }
    }
}