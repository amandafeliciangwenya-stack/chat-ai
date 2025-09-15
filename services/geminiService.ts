// Fix: Use the correct `GoogleGenAI` import instead of the deprecated `GoogleGenerativeAI`.
import { GoogleGenAI, Chat } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const chat: Chat = ai.chats.create({
  model: 'gemini-2.5-flash',
  config: {
    systemInstruction: SYSTEM_INSTRUCTION,
  },
});

export async function* streamMessage(message: string): AsyncGenerator<string> {
    const result = await chat.sendMessageStream({ message });

    for await (const chunk of result) {
        yield chunk.text;
    }
}
