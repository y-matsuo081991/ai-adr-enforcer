import { GoogleGenAI } from '@google/genai';
import { createGenAIClient } from '../utils/genaiClient';
import { LlmJudge } from '../LlmJudge';
import { AdrRouter } from '../utils/adrRouter';

jest.mock('@google/genai', () => ({
  Type: { OBJECT: 'OBJECT', STRING: 'STRING', ARRAY: 'ARRAY' },
  GoogleGenAI: jest.fn().mockImplementation(() => ({ models: { generateContent: jest.fn() } })),
}));

// ADR 014: the SDK switches to Vertex AI when vertexai is omitted and the
// GOOGLE_GENAI_USE_VERTEXAI / GOOGLE_GENAI_USE_ENTERPRISE env vars are "true".
// An explicit vertexai: false wins over the env vars.
describe('createGenAIClient (ADR 014: pin to the Gemini Developer API)', () => {
  const saved = { ...process.env };

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.GOOGLE_GENAI_USE_VERTEXAI = 'true';
    process.env.GOOGLE_GENAI_USE_ENTERPRISE = 'true';
  });

  afterEach(() => {
    process.env = { ...saved };
  });

  it('passes vertexai: false explicitly even when the Vertex AI env vars are set', () => {
    createGenAIClient('dummy_api_key');
    expect(GoogleGenAI).toHaveBeenCalledWith({ apiKey: 'dummy_api_key', vertexai: false });
  });

  it('LlmJudge builds its client through the pinned factory', () => {
    new LlmJudge('dummy_api_key');
    expect(GoogleGenAI).toHaveBeenCalledWith(expect.objectContaining({ vertexai: false }));
  });

  it('AdrRouter builds its client through the pinned factory', () => {
    new AdrRouter('dummy_api_key');
    expect(GoogleGenAI).toHaveBeenCalledWith(expect.objectContaining({ vertexai: false }));
  });
});
