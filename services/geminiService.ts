import { GoogleGenAI, Type } from "@google/genai";
import { MealType, DayPlan, Dish, DAYS_OF_WEEK } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateWeeklyMenu = async (preferences: string): Promise<DayPlan[]> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please configure the environment.");
  }

  const modelId = "gemini-2.5-flash"; // Using flash for speed and JSON capabilities

  const prompt = `Genera un menú semanal saludable y variado para ${preferences}. 
  El menú debe cubrir Lunes a Domingo.
  Para cada día, incluye Desayuno, Almuerzo y Cena.
  Devuelve SOLO un objeto JSON válido.`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              dayId: { type: Type.STRING, description: "One of: monday, tuesday, wednesday, thursday, friday, saturday, sunday" },
              breakfast: { type: Type.STRING, description: "Name of the breakfast dish" },
              lunch: { type: Type.STRING, description: "Name of the lunch dish" },
              dinner: { type: Type.STRING, description: "Name of the dinner dish" },
            },
            required: ["dayId", "breakfast", "lunch", "dinner"],
          },
        },
      },
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Map the AI response to our internal application structure
    const structuredPlan: DayPlan[] = DAYS_OF_WEEK.map(dayRef => {
      const aiDay = rawData.find((d: any) => d.dayId.toLowerCase() === dayRef.id);
      
      const meals: DayPlan['meals'] = {};
      
      if (aiDay) {
        meals[MealType.BREAKFAST] = { id: crypto.randomUUID(), name: aiDay.breakfast, type: MealType.BREAKFAST };
        meals[MealType.LUNCH] = { id: crypto.randomUUID(), name: aiDay.lunch, type: MealType.LUNCH };
        meals[MealType.DINNER] = { id: crypto.randomUUID(), name: aiDay.dinner, type: MealType.DINNER };
      }

      return {
        id: dayRef.id,
        name: dayRef.name,
        meals: meals
      };
    });

    return structuredPlan;

  } catch (error) {
    console.error("Error generating menu:", error);
    throw error;
  }
};

export const suggestDish = async (ingredients: string, mealType: MealType): Promise<Dish[]> => {
    // Simple helper to get a single dish suggestion
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Sugiere 3 platos creativos para ${mealType} usando: ${ingredients}. Devuelve JSON.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        name: { type: Type.STRING },
                        calories: { type: Type.NUMBER }
                    }
                }
            }
        }
    });

    const data = JSON.parse(response.text || "[]");
    return data.map((d: any) => ({
        id: crypto.randomUUID(),
        name: d.name,
        type: mealType,
        calories: d.calories
    }));
}