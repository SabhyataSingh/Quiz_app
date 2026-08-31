const GEMINI_MODEL = 'gemini-2.5-flash';

const PROFILE_CONTEXT = {
  kids: 'The questions should be very simple, suitable for a 5-8 year old child.',
  student: 'The questions should be suitable for a high school or college student (age 15-20).',
  adult: 'The questions can be more complex, suitable for a knowledgeable adult.',
};

const RESPONSE_SCHEMA = {
  type: 'ARRAY',
  items: {
    type: 'OBJECT',
    properties: {
      q: {
        type: 'OBJECT',
        properties: {
          en: { type: 'STRING' },
          hi: { type: 'STRING' },
        },
        required: ['en', 'hi'],
      },
      o: { type: 'ARRAY', items: { type: 'STRING' } },
      a: { type: 'INTEGER' },
    },
    required: ['q', 'o', 'a'],
  },
};

function buildPrompt(topic, difficulty, count, profile) {
  const profileContext = PROFILE_CONTEXT[profile] || '';
  return `Generate a quiz with exactly ${count} questions about "${topic}".
The difficulty should be ${difficulty}.
${profileContext}
Provide 4 options for each question (in English).
The 'a' property must be the zero-based index (0, 1, 2, or 3) of the correct answer.
The 'q' property must be an object with two keys:
1. 'en': The question in English.
2. 'hi': The *exact same question* translated into simple Hindi (using Latin/Hinglish script, not Devanagari).`;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Calls the Gemini API with exponential backoff, mirroring the original
 * client-side retry behaviour (now safely run on the server).
 */
async function fetchFromGemini(topic, difficulty, count, profile) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error('AI generation is not configured on the server (missing GEMINI_API_KEY).');
    err.status = 503;
    throw err;
  }

  const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`;

  const payload = {
    contents: [{ parts: [{ text: buildPrompt(topic, difficulty, count, profile) }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    },
  };

  let delay = 1000;
  let lastError;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        return response.json();
      }

      if (response.status === 429) {
        await sleep(delay);
        delay *= 2;
        continue;
      }

      const errorBody = await response.json().catch(() => ({}));
      const err = new Error(errorBody.error?.message || `Gemini API error: ${response.statusText}`);
      err.status = response.status >= 400 && response.status < 600 ? response.status : 502;
      throw err;
    } catch (error) {
      lastError = error;
      if (attempt === 2) break;
      await sleep(delay);
      delay *= 2;
    }
  }

  lastError = lastError || new Error('Gemini API request failed after retries.');
  lastError.status = lastError.status || 502;
  throw lastError;
}

/**
 * Validates that each generated question has the shape the frontend
 * and Question model expect. Malformed questions are dropped rather
 * than trusted blindly.
 */
function validateAndCleanQuestions(rawQuestions, difficulty) {
  if (!Array.isArray(rawQuestions) || rawQuestions.length === 0) {
    const err = new Error('Received invalid or empty data from AI.');
    err.status = 502;
    throw err;
  }

  const cleaned = [];

  for (const item of rawQuestions) {
    if (!item || typeof item !== 'object') continue;
    const q = item.q;
    const options = item.o;
    const correctIndex = item.a;

    if (!q || typeof q.en !== 'string' || typeof q.hi !== 'string') continue;
    if (!Array.isArray(options) || options.length !== 4) continue;
    if (options.some((o) => typeof o !== 'string' || !o.trim())) continue;

    const uniqueOptions = new Set(options.map((o) => o.trim().toLowerCase()));
    if (uniqueOptions.size !== 4) continue; // duplicate options

    if (
      typeof correctIndex !== 'number' ||
      !Number.isInteger(correctIndex) ||
      correctIndex < 0 ||
      correctIndex > 3
    ) {
      continue; // missing/invalid correct answer
    }

    cleaned.push({
      question: { en: q.en.trim(), hi: q.hi.trim() },
      options: options.map((o) => o.trim()),
      correctAnswer: correctIndex,
      difficulty,
    });
  }

  if (cleaned.length === 0) {
    const err = new Error('AI response did not contain any valid questions.');
    err.status = 502;
    throw err;
  }

  return cleaned;
}

async function generateQuizQuestions({ topic, difficulty, count, profile }) {
  const result = await fetchFromGemini(topic, difficulty, count, profile);

  const parts = result?.candidates?.[0]?.content?.parts;
  const jsonText = parts && parts[0] && parts[0].text;

  if (!jsonText) {
    const err = new Error('Received invalid or empty data from AI.');
    err.status = 502;
    throw err;
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch (e) {
    const err = new Error('AI returned malformed JSON.');
    err.status = 502;
    throw err;
  }

  return validateAndCleanQuestions(parsed, difficulty);
}

module.exports = { generateQuizQuestions };
