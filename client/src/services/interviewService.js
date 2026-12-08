import api from './api';

export const interviewService = {
  getMeta: () => api.get('/interviews/meta'),
  listSessions: () => api.get('/interviews'),
  getSession: (sessionId) => api.get(`/interviews/${sessionId}`),
  startSession: (payload) => api.post('/interviews/start', payload),
  submitAnswer: (sessionId, payload) => api.post(`/interviews/${sessionId}/answer`, payload),
  deleteSession: (sessionId) => api.delete(`/interviews/${sessionId}`),
};
