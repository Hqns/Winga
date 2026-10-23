export const GENERATION_MODEL = 'gemini-2.5-flash';
export const UTILITY_MODEL = 'gemini-2.5-flash';

export const MODEL_CONFIG = {
  generation: {
    model: GENERATION_MODEL,
    temperature: 0.7,
    maxOutputTokens: 3500,
  },
  utility: {
    model: UTILITY_MODEL,
    temperature: 0.3,
    maxOutputTokens: 2500,
  },
};


