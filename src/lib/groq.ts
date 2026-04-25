const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";

function getApiKey(): string {
  return (typeof process !== 'undefined' && process.env?.GROQ_API_KEY) || '';
}

async function groqChat(messages: { role: string; content: string }[], jsonMode = false): Promise<string> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not set. Please add it to your .env file.");
  }

  const body: any = {
    model: "llama-3.3-70b-versatile",
    messages,
    temperature: 0.7,
    max_tokens: 2048,
  };

  if (jsonMode) {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch(GROQ_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content || "";
}

function stripMarkdown(text: string): string {
  return text
    .replace(/^#{1,6}\s*/gm, '')      
    .replace(/\*\*([^*]+)\*\*/g, '$1') 
    .replace(/\*([^*]+)\*/g, '$1')     
    .replace(/__([^_]+)__/g, '$1')     
    .replace(/_([^_]+)_/g, '$1')       
    .replace(/`([^`]+)`/g, '$1')       
    .trim();
}

export async function getInsights(dataSummary: string): Promise<string> {
  try {
    const content = await groqChat([
      {
        role: "system",
        content: `You are a friendly data analyst explaining findings to a non-technical colleague. Write naturally, like you're talking to someone — not like a report. Never use markdown formatting like **, ##, ###, or backticks. Just use plain text with line breaks.`
      },
      {
        role: "user",
        content: `Look at this CSV dataset and tell me about it in a natural, conversational way. Imagine you're explaining it to a teammate over coffee.

Cover these points naturally (don't use these as rigid headings, just flow through them):

- What is this data about? How many rows and columns, and what kind of info each column holds.
- For the number columns, what are the ranges, averages, and anything that stands out.
- What are the 3 most interesting things you notice? Actual patterns, not generic observations. Use real numbers.
- Are there any trends, groupings, or correlations worth knowing about?
- Is the data clean or are there issues like missing values or weird entries?
- Wrap up with one sentence that captures the most important takeaway.

RULES:
- Do NOT use any markdown. No **, no ##, no ###, no backticks, no bold syntax.
- Use plain section labels like "Dataset Overview" or "What Stands Out" followed by a line break.
- Use simple dashes (-) or numbers (1. 2. 3.) for lists.
- Keep it conversational but specific. Use actual column names and values from the data.

DATASET:
${dataSummary}`
      }
    ]);
    return stripMarkdown(content) || "No summary generated.";
  } catch (error) {
    console.error("Groq API Error:", error);
    return "Failed to generate summary. Please check your API key and try again.";
  }
}

export async function suggestCharts(headers: string[], sampleData: any[]): Promise<any[]> {
  try {
    const content = await groqChat([
      {
        role: "system",
        content: "You are a data visualization expert. Respond only with valid JSON."
      },
      {
        role: "user",
        content: `Given these CSV headers: [${headers.join(", ")}] and this sample data: ${JSON.stringify(sampleData.slice(0, 3))}, 
suggest the top 2 types of charts (Bar, Line, Pie, Area) that would best visualize this data and explain why. 
Return a JSON array of objects with "type" and "reason" fields. Example: [{"type":"Bar","reason":"..."}]`
      }
    ], true);
    return JSON.parse(content || "[]");
  } catch (error) {
    console.error("Groq Suggestion Error:", error);
    return [];
  }
}

export async function predictColumn(
  dataSummary: string,
  tagName: string,
  columnName: string
): Promise<string> {
  try {
    const content = await groqChat([
      {
        role: "system",
        content: "You are a friendly data analyst who explains predictions in plain, conversational English. Never use markdown formatting like **, ##, ###, or backticks. Write in plain text only."
      },
      {
        role: "user",
        content: `I uploaded a dataset and I want to know about "${tagName}"${columnName && columnName !== tagName ? ` (column: "${columnName}")` : ''}.

Tell me about it naturally, covering:

1. Current Pattern - What does the data show for this right now?
2. Prediction - Based on the trends, what might happen next with "${tagName}"?
3. Connections - How does "${tagName}" relate to other columns?
4. Interesting Findings - Any anomalies or surprises specific to "${tagName}"
5. Bottom Line - One clear takeaway I should know

RULES:
- Do NOT use markdown. No **, ##, ###, or backticks anywhere.
- Use plain numbered labels like "1. Current Pattern" on their own line.
- Use real numbers from the data. Be specific, not generic.

DATASET:
${dataSummary}`
      }
    ]);
    return stripMarkdown(content) || "No prediction generated.";
  } catch (error) {
    console.error("Groq Prediction Error:", error);
    return "Failed to generate prediction. Please check your API key and try again.";
  }
}

export async function getDetailedAnalysis(dataSummary: string): Promise<string> {
  try {
    const content = await groqChat([
      {
        role: "system",
        content: "You are a world-class data analyst and business strategist. Your goal is to uncover hidden stories in data and present them in a way that drives decision-making."
      },
      {
        role: "user",
        content: `Analyze the dataset below and provide:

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
${dataSummary}`
      }
    ]);
    return content || "No analysis generated.";
  } catch (error) {
    console.error("Groq Analysis Error:", error);
    return "Failed to generate analysis. Please check your API key and try again.";
  }
}
