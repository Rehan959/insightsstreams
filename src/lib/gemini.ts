import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getInsights(dataSummary: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are a world-class data analyst and business strategist. Your goal is to uncover hidden stories in data and present them in a way that drives decision-making.

Analyze the dataset below and provide:

**TOP 3-5 INSIGHTS** - Each insight should:
- Identify a specific pattern, trend, or segment in the data
- Explain WHY this matters and WHO it affects
- Be surprising, counterintuitive, or commercially valuable
- Include actual numbers/percentages from the data when possible

**SEGMENT ANALYSIS** (if applicable):
- Look for variations across different groups (age, gender, region, time periods, etc.)
- Identify which segments overperform or underperform
- Highlight statistically significant differences

**KEY TRENDS**:
- Temporal patterns or shifts over time
- Correlations between variables
- Outliers or anomalies that warrant attention

Format your response with clear headings and bullet points. Use bold for key numbers. Keep it concise but data-driven.

DATASET:
${dataSummary}`,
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
