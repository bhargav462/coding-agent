import { GoogleGenerativeAI, GenerativeModel } from "@google/generative-ai";

export type Message = {
  role: "user" | "assistant" | "system";
  content: string;
};

export class GoogleLLMService {
  private readonly genAI: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor() {
    const apiKey = process.env.GOOGLE_API_KEY || "";
    this.genAI = new GoogleGenerativeAI(apiKey);

    this.model = this.genAI.getGenerativeModel({
      model: "models/gemini-2.5-flash",
    });
  }

  async call(messages: Message[]): Promise<string> {
    // 1. Extract System Instruction (Gemini handles this separately)
    const systemMessage = messages.find((m) => m.role === "system");
    const systemInstruction = systemMessage ? systemMessage.content : undefined;

    // 2. Filter system message out of the chat history
    const chatHistory = messages.filter((m) => m.role !== "system");

    // 3. Re-initialize model with specific system instruction for this turn
    // (This allows dynamic system prompts per agent run)
    this.model = this.genAI.getGenerativeModel({
      model: "models/gemini-2.5-flash",
      systemInstruction: systemInstruction,
    });

    const formattedContent = chatHistory.map((message) => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.content }],
    }));

    try {
      const result = await this.model.generateContent({
        contents: formattedContent,
      });
      return result.response.text();
    } catch (error: any) {
      console.error("Gemini API Error:", error.message);
      throw new Error("Failed to communicate with Gemini API");
    }
  }
}
