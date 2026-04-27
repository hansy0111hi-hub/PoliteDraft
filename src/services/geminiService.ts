import { GoogleGenAI } from "@google/genai";

function resolveGeminiApiKey(): string | undefined {
  const viteKey = (import.meta as any)?.env?.VITE_GEMINI_API_KEY as string | undefined;
  if (viteKey) return viteKey;

  // Fallback for builds that inject process.env.GEMINI_API_KEY via define().
  const procKey =
    typeof process !== "undefined"
      ? ((process as any)?.env?.GEMINI_API_KEY as string | undefined)
      : undefined;
  return procKey;
}

let ai: GoogleGenAI | null = null;
function getAi(): GoogleGenAI {
  if (ai) return ai;
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error(
      "GEMINI API 키가 설정되지 않았습니다. Vite에서는 .env에 VITE_GEMINI_API_KEY를 설정해주세요."
    );
  }
  ai = new GoogleGenAI({ apiKey });
  return ai;
}

export type Tone = 'formal' | 'friendly' | 'concise' | 'urgent';

const toneInstructions: Record<Tone, string> = {
  formal: "Extremely professional, respectful, and structured. Use high-level honorifics (especially important for Korean context).",
  friendly: "Polite but warm and approachable. Maintain professional boundaries while sounding natural.",
  concise: "Brief and to the point. Respect the recipient's time by being direct but still polite.",
  urgent: "Polite but conveys a sense of importance and time-sensitivity without being rude."
};

export async function transformToPoliteEmail(input: string, tone: Tone = 'formal') {
  if (!input.trim()) return "";

  const systemInstruction = `
    You are an expert professional correspondence assistant. 
    Your task is to transform casual, rough, or informal notes into highly polished, polite, and professional email drafts.
    
    Current Tone Requirement: ${toneInstructions[tone]}
    
    Instructions:
    1. If the input is in Korean, the output MUST be in Korean with appropriate honorifics (Jondaemal).
    2. If the input is in English, the output MUST be in professional English.
    3. Include a suitable subject line at the beginning, prefixed with "Subject: ".
    4. Provide a clear opening, well-structured body, and professional closing.
    5. Correct any grammatical errors in the original input while preserving the core intent.
    6. If the input is just a few keywords, expand them into a complete, coherent email.
    
    Output Format:
    Subject: [Subject Line]
    
    [Salutation]
    
    [Email Body]
    
    [Closing]
  `;

  try {
    const ai = getAi();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: input,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "변환에 실패했습니다. 다시 시도해주세요.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}
