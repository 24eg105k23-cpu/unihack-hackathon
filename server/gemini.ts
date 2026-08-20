import { GoogleGenAI } from '@google/genai';

let geminiClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

export interface SemanticExtractionPromptInput {
  mpn: string;
  description: string;
  manufacturer: string;
  brand: string;
  category: string;
}

export interface SemanticExtractionOutput {
  series?: string;
  model?: string;
  numberOfWashCycles?: string;
  voltageRating?: string;
  amperageRating?: string;
  mountingType?: string;
  plugType?: string;
  width?: string;
  depth?: string;
  height?: string;
  depthWithDoorOpen?: string;
  soundLevel?: string;
  material?: string;
  color?: string;
  additionalInfo?: string;
  evidenceMap: Record<string, { evidence: string; confidence: number; source: string }>;
  descriptions?: {
    invoiceDescription?: string;
    mobileDescription?: string;
    productTitle?: string;
    shortDescription?: string;
    longDescription?: string;
  };
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Executes Gemini semantic analysis with automated retry, model fallback,
 * and strict zero-hallucination guardrails.
 */
export async function runSemanticExtractionWithGemini(
  input: SemanticExtractionPromptInput
): Promise<SemanticExtractionOutput | null> {
  const ai = getGeminiClient();
  if (!ai) {
    return null;
  }

  const prompt = `You are a strict industrial product intelligence engine for B2B ecommerce catalog enrichment.
Analyze the following raw product record:
- MPN: "${input.mpn}"
- Raw Description: "${input.description}"
- Resolved Manufacturer: "${input.manufacturer}"
- Resolved Brand: "${input.brand}"
- Product Category: "${input.category}"

CRITICAL ZERO-HALLUCINATION RULES:
1. Extract specifications (Series, Model, Number of Wash Cycles, Voltage, Amperage, Mounting Type, Plug Type, Width, Depth, Height, Depth With Door Open, Sound Level, Material, Color, Additional Information) ONLY if they are explicitly mentioned or can be derived with near 100% domain certainty from the MPN/Description (e.g. "SS" -> "Stainless Steel", "47 dBA" -> "47 dBA", "120V" -> "120 V", "PDSH4816AF" -> Frigidaire Professional Series dishwasher).
2. DO NOT INVENT or hallucinate unknown dimensions, voltages, or certifications. If an attribute is unknown or missing, omit it or set it to null.
3. For EVERY extracted attribute, you MUST provide the exact textual substring from the input that serves as evidence.
4. For descriptions:
   - invoiceDescription: short uppercase technical text (max 40-50 chars).
   - mobileDescription: concise mobile summary (60-80 chars).
   - productTitle: formula "Brand + Series + MPN + Product Type + Important Attributes".
   - shortDescription: clear 1-sentence product summary.
   - longDescription: 2-3 sentence technical description based ONLY on confirmed/derived facts.

Respond strictly in valid JSON format matching this structure:
{
  "series": "string or null",
  "model": "string or null",
  "numberOfWashCycles": "string or null",
  "voltageRating": "string or null",
  "amperageRating": "string or null",
  "mountingType": "string or null",
  "plugType": "string or null",
  "width": "string or null",
  "depth": "string or null",
  "height": "string or null",
  "depthWithDoorOpen": "string or null",
  "soundLevel": "string or null",
  "material": "string or null",
  "color": "string or null",
  "additionalInfo": "string or null",
  "evidenceMap": {
    "attributeName": {
      "evidence": "exact text snippet or MPN pattern",
      "confidence": 0.95,
      "source": "Raw Description"
    }
  },
  "descriptions": {
    "invoiceDescription": "...",
    "mobileDescription": "...",
    "productTitle": "...",
    "shortDescription": "...",
    "longDescription": "..."
  }
}`;

  // List of compliant models to attempt in order if transient high demand occurs
  const candidateModels = ['gemini-3.7-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

  for (const model of candidateModels) {
    // Up to 2 attempts per model with exponential backoff for transient 503 / 429
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
          },
        });

        const text = response.text?.trim();
        if (!text) continue;

        const parsed = JSON.parse(text) as SemanticExtractionOutput;
        return parsed;
      } catch (error: any) {
        const statusCode = error?.status || error?.code || error?.error?.code;
        const isTransient = statusCode === 503 || statusCode === 429 || error?.message?.includes('high demand') || error?.message?.includes('UNAVAILABLE');

        if (isTransient && attempt < 2) {
          // Wait briefly with jitter before retry
          await sleep(500 * attempt + Math.floor(Math.random() * 200));
          continue;
        }

        // If non-transient or last attempt for this model, break to try next model
        break;
      }
    }
  }

  // Gracefully return null so deterministic parser seamlessly takes over
  return null;
}
