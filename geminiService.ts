
import { GoogleGenAI, Type } from "@google/genai";
import { DaySegment, DailyPlanResponse } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

export const generateDailyPlan = async (userPrompt: string): Promise<DailyPlanResponse> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `The user wants to organize their day. User input: "${userPrompt}"`,
    config: {
      systemInstruction: `You are an expert productivity coach. 
      Generate a structured daily plan based on the user's constraints and goals. 
      Distribute tasks across segments: Sunrise, Morning, Afternoon, Evening, Night.
      Be realistic about timing and suggest healthy habits.
      Return exactly a JSON object matching the requested schema.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tasks: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                segment: { 
                  type: Type.STRING, 
                  enum: Object.values(DaySegment) 
                },
                priority: { 
                  type: Type.STRING, 
                  enum: ['low', 'medium', 'high'] 
                }
              },
              required: ['title', 'description', 'segment', 'priority']
            }
          },
          summary: { type: Type.STRING }
        },
        required: ['tasks', 'summary']
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as DailyPlanResponse;
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("Could not generate plan. Please try again.");
  }
};
