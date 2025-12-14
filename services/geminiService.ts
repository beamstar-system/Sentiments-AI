import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisSchema, ExecutiveSummarySchema, ReviewAnalysis, ExecutiveSummaryData } from "../types";

// Initialize Gemini Client
// Note: In a real app, ensure API_KEY is set. Here we assume process.env.API_KEY is available.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Models
const FAST_MODEL = 'gemini-2.5-flash';
const REASONING_MODEL = 'gemini-3-pro-preview';

export const analyzeReviewsRaw = async (rawText: string): Promise<ReviewAnalysis[]> => {
  try {
    const prompt = `
      Analyze the following raw customer reviews. 
      For each review:
      1. Determine a sentiment score between -1.0 (very negative) and 1.0 (very positive).
      2. Extract the date if mentioned, otherwise assign a hypothetical date starting from 2023-01-01 and incrementing slightly for each review to show a trend.
      3. Extract 2-3 significant keywords (nouns/phrases) representing the core topic (e.g. "wait time", "flavor", "bug").
      4. Keep a short snippet.
      
      Reviews:
      ${rawText.slice(0, 30000)} // Truncate to avoid token limits if extremely large
    `;

    const response = await ai.models.generateContent({
      model: FAST_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: AnalysisSchema,
      },
    });

    const data = JSON.parse(response.text || "{}");
    return data.reviews || [];
  } catch (error) {
    console.error("Error analyzing reviews:", error);
    throw new Error("Failed to analyze reviews. Please try again.");
  }
};

export const generateExecutiveSummary = async (reviews: ReviewAnalysis[]): Promise<ExecutiveSummaryData> => {
  try {
    // We synthesize the input for the summary to save tokens, sending a structured summary of the data
    const reviewsSummary = reviews.map(r => `[${r.date}] Score: ${r.sentimentScore}, Keywords: ${r.keywords.join(', ')}`).join('\n');

    const prompt = `
      You are a Chief Customer Officer. 
      Based on the following analysis of customer reviews, write an executive summary.
      Identify exactly 3 top actionable areas for improvement.
      
      Review Data Summary:
      ${reviewsSummary}
    `;

    // Uses Thinking Mode for deep reasoning on the summary
    const response = await ai.models.generateContent({
      model: REASONING_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: ExecutiveSummarySchema,
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking budget for deep analysis
        // Do not set maxOutputTokens when using thinkingBudget logic for this specific requirement unless balanced carefully, 
        // but here we let the model decide the output length within its remaining context.
      },
    });

    const data = JSON.parse(response.text || "{}");
    return data;
  } catch (error) {
    console.error("Error generating summary:", error);
    throw new Error("Failed to generate executive summary.");
  }
};

export const chatWithGemini = async (
  history: { role: string; parts: { text: string }[] }[],
  message: string,
  useThinking: boolean
) => {
  try {
    const config: any = {
      systemInstruction: "You are a helpful customer sentiment analysis assistant. You have access to the context of customer experience and business improvement.",
    };

    if (useThinking) {
      config.thinkingConfig = { thinkingBudget: 32768 };
    }

    const chat = ai.chats.create({
      model: REASONING_MODEL,
      config: config,
      history: history,
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat error:", error);
    throw error;
  }
};