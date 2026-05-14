import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not defined");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateBlogOutline = async (topic: string, keywords: string[], tone: string, audience: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a detailed SEO blog outline for the topic: "${topic}".
    Keywords: ${keywords.join(", ")}
    Tone: ${tone}
    Audience: ${audience}
    
    Return the outline as a JSON array of sections. Each section should have:
    - title: Section heading
    - points: Array of key points to cover in this section
    - researchQuery: A search query to fetch detailed info for this specific section`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            points: { type: Type.ARRAY, items: { type: Type.STRING } },
            researchQuery: { type: Type.STRING }
          },
          required: ["title", "points", "researchQuery"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateBlogSection = async (section: any, context: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Write a detailed, engaging blog section for: "${section.title}".
    Context/Points: ${section.points.join(". ")}
    Additional Research Context: ${context}
    
    Guidelines:
    - Sound natural and professional.
    - Avoid AI clichés (e.g., "In the ever-evolving landscape...").
    - Use Markdown formatting.
    - Stay between 300-500 words for this section.`,
    config: {
      tools: [{ googleSearch: {} }] // Use search to verify facts or get fresh data
    }
  });
  return response.text;
};

export const generateFinalDetails = async (content: string) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following blog content and generate:
    1. A catchy SEO-optimized title.
    2. A meta description (max 160 chars).
    3. A 2-sentence excerpt.
    4. 5 relevant tags.
    5. An SEO Score (0-100) based on readability and formatting.
    6. A FAQ section (3 questions/answers).
    
    Content: ${content.substring(0, 5000)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          metaDescription: { type: Type.STRING },
          excerpt: { type: Type.STRING },
          tags: { type: Type.ARRAY, items: { type: Type.STRING } },
          seoScore: { type: Type.NUMBER },
          faq: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT, 
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              }
            } 
          }
        }
      }
    }
  });
  return JSON.parse(response.text);
};
