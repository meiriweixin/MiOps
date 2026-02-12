
import { GoogleGenAI } from "@google/genai";

export const getModelInsights = async (modelName: string, metrics: any) => {
  const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY });
  const prompt = `
    Analyze the performance of the ML model "${modelName}".
    Current Metrics:
    - Precision: ${metrics.precision}
    - Recall: ${metrics.recall}
    - F1 Score: ${metrics.f1}
    - AUC: ${metrics.auc}
    - Latency: ${metrics.latency}ms

    Provide a concise, professional MLOps insight. 
    Focus on potential drift issues or optimization suggestions.
    Return only the insight text. Keep it under 100 words.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    // Fix: Access response.text directly as a property (not a method) as per guidelines
    return response.text || "No insights available at this moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error fetching AI insights. Please check your connection or API key configuration.";
  }
};
