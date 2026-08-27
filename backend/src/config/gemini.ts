import { GoogleGenAI } from "@google/genai";
import { env } from "./env";

export const genAI = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

// Flash is fast and cheap enough for interactive Q&A generation/evaluation —
// no need for a heavier model for this use case, and it's within the free tier.
export const GEMINI_MODEL = "gemini-3.5-flash";
