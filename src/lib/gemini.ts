import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getInsights(dataSummary: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a world-class data analyst. Analyze this dataset summary and provide 3 key business insights and 2 recommendations in a clear, concise bulleted list. 
      
      Dataset Summary:
      ${dataSummary}
      
      Formatting: Return only the insights and recommendations.`,
    });
    return response.text || "No insights generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate insights. Please check your data and try again.";
  }
}

export async function suggestCharts(headers: string[], sampleData: any[]) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Given these CSV headers: [${headers.join(", ")}] and this sample data: ${JSON.stringify(sampleData.slice(0, 3))}, 
      suggest the top 2 types of charts (Bar, Line, Pie, Area) that would best visualize this data and explain why. 
      Format your response as a JSON array of objects with "type" and "reason" fields.`,
      config: {
        responseMimeType: "application/json"
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Gemini Suggestion Error:", error);
    return [];
  }
}
