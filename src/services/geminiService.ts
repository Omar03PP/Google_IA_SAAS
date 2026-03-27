import { GoogleGenAI, Type } from "@google/genai";
import { Task, Reflection } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function prioritizeTasks(tasks: Task[]): Promise<Partial<Task>[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze these tasks and prioritize them based on impact and deadlines. 
    Return a list of objects with taskId, aiPriority (1-10), and aiReasoning.
    Tasks: ${JSON.stringify(tasks.map(t => ({ id: t.id, title: t.title, description: t.description, status: t.status })))}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            aiPriority: { type: Type.NUMBER },
            aiReasoning: { type: Type.STRING }
          },
          required: ["id", "aiPriority", "aiReasoning"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI prioritization", e);
    return [];
  }
}

export async function generateDailyReflection(tasks: Task[], sessions: any[]): Promise<Partial<Reflection>> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a daily productivity reflection based on these completed tasks and focus sessions.
    Tasks: ${JSON.stringify(tasks.filter(t => t.status === 'done'))}
    Sessions: ${JSON.stringify(sessions)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          achievements: { type: Type.ARRAY, items: { type: Type.STRING } },
          tomorrowPlan: { type: Type.STRING }
        },
        required: ["summary", "achievements", "tomorrowPlan"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI reflection", e);
    return { summary: "Could not generate reflection.", achievements: [], tomorrowPlan: "" };
  }
}
