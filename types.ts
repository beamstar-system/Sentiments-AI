import { Type } from "@google/genai";

export interface ReviewAnalysis {
  sentimentScore: number; // -1 to 1
  date: string; // ISO format YYYY-MM-DD
  keywords: string[];
  snippet: string;
}

export interface WordFrequency {
  text: string;
  value: number; // count
  sentiment: number; // average sentiment for this word
}

export interface ChartDataPoint {
  date: string;
  sentiment: number;
}

export interface ExecutiveSummaryData {
  overview: string;
  topAreas: {
    title: string;
    description: string;
    actionItem: string;
  }[];
}

// Chat Types
export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING_DATA = 'ANALYZING_DATA',
  GENERATING_SUMMARY = 'GENERATING_SUMMARY',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}

export const AnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    reviews: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          sentimentScore: { type: Type.NUMBER, description: "Sentiment score from -1.0 (negative) to 1.0 (positive)" },
          date: { type: Type.STRING, description: "Date of the review in YYYY-MM-DD format. If not present, infer a plausible sequential date." },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key nouns or phrases extracted from the review (e.g., 'customer service', 'battery life')" },
          snippet: { type: Type.STRING, description: "A short snippet of the review." }
        }
      }
    }
  }
};

export const ExecutiveSummarySchema = {
  type: Type.OBJECT,
  properties: {
    overview: { type: Type.STRING, description: "A high-level paragraph summarizing the overall sentiment trends." },
    topAreas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          actionItem: { type: Type.STRING, description: "A concrete, actionable step the company can take." }
        }
      },
      description: "Exactly 3 top actionable areas for improvement."
    }
  }
};