const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1/games'

async function request(path = '', options = {}) {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  })
  if (!response.ok) {
    let message = `Ошибка API: ${response.status}`
    try {
      const body = await response.json()
      message = body.message || body.detail || message
    } catch { /* response is not JSON */ }
    throw new Error(message)
  }
  return response.status === 204 ? null : response.json()
}

export const gameApi = {
  start: () => request('', { method: 'POST' }),
  askQuestion: sessionId => request(`/${sessionId}/questions/next`, { method: 'POST' }),
  answer: (sessionId, candidateId) => request(`/${sessionId}/answers`, {
    method: 'POST', body: JSON.stringify({ candidateId })
  }),
  summary: sessionId => request(`/${sessionId}/summary`),
  hire: (sessionId, candidateId) => request(`/${sessionId}/hire`, {
    method: 'POST', body: JSON.stringify({ candidateId })
  }),
  nextWorkScenario: sessionId => request(`/${sessionId}/work/scenarios/next`, { method: 'POST' }),
  workDecision: (sessionId, optionId) => request(`/${sessionId}/work/decisions`, {
    method: 'POST', body: JSON.stringify({ optionId })
  }),
  result: sessionId => request(`/${sessionId}/result`),
  careerResult: sessionId => request(`/${sessionId}/career-result`)
}
