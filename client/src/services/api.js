const BASE_URL = import.meta.env.VITE_API_URL || '/api';

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
  } catch (networkErr) {
    throw new Error('Network error — could not reach the quiz server.');
  }

  let body = null;
  try {
    body = await response.json();
  } catch {
    // no JSON body
  }

  if (!response.ok) {
    const message = body?.message || `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    throw err;
  }

  return body;
}

export function checkHealth() {
  return request('/health');
}

export function getCategories(profile) {
  return request(`/questions/categories/${profile}`);
}

export function getQuestions({ profile, category, difficulty, count }) {
  const params = new URLSearchParams({ profile, category, difficulty, count });
  return request(`/questions?${params.toString()}`);
}

export function generateAIQuestions({ topic, difficulty, count, profile }) {
  return request('/ai/generate-questions', {
    method: 'POST',
    body: JSON.stringify({ topic, difficulty, count, profile }),
  });
}

export function submitQuizAttempt(attempt) {
  return request('/quiz-attempts', {
    method: 'POST',
    body: JSON.stringify(attempt),
  });
}

export function getLeaderboard(params = {}) {
  const query = new URLSearchParams(params);
  return request(`/leaderboard?${query.toString()}`);
}
