import { GoogleGenAI } from '@google/genai';

/**
 * ADR 014: every Gemini client is created here with an explicit `vertexai: false`.
 * When the option is omitted, @google/genai switches to Vertex AI if the
 * GOOGLE_GENAI_USE_VERTEXAI / GOOGLE_GENAI_USE_ENTERPRISE environment variables are
 * "true" on the runner. This Action authenticates with a Gemini API key only, so a
 * silent switch would either fail or bill a different product.
 */
export function createGenAIClient(apiKey: string): GoogleGenAI {
  return new GoogleGenAI({ apiKey, vertexai: false });
}
