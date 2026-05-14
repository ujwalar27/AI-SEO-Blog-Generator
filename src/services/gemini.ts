import { GoogleGenAI } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY environment variable is required');
  }
  return new GoogleGenAI({ apiKey });
};

export interface BlogGenRequest {
  topic: string;
  keywords: string[];
  targetAudience: string;
  tone: string;
}

export const generateBlogArticle = async (request: BlogGenRequest) => {
  const ai = getAI();

  const prompt = `
    You are an expert SEO copywriter. Generate a high-quality, professional, and engaging blog article.
    
    Topic: ${request.topic}
    Keywords: ${request.keywords.join(', ')}
    Target Audience: ${request.targetAudience}
    Tone: ${request.tone}
    
    Requirements:
    1. Research and include key insights from top sources.
    2. SEO optimized structure (H1, H2, H3).
    3. Natural, human-like flow.
    4. Meaningful content, not generic AI spam.
    5. Include meta title, meta description (max 160 chars), and an excerpt.
    
    IMPORTANT: Return the response in strict JSON format:
    {
      "title": "...",
      "content": "Full markdown content...",
      "excerpt": "...",
      "seoScore": 0-100,
      "metaTitle": "...",
      "metaDescription": "..."
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error('No response from AI');
    
    return JSON.parse(text);
  } catch (error) {
    console.error('AI Generation error:', error);
    throw new Error('Failed to generate article');
  }
};
