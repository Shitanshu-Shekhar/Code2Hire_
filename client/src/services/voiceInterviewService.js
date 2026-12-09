import api from './api';

export const voiceInterviewService = {
  getMeta: () => api.get('/interviews/voice/meta'),
  listSessions: () => api.get('/interviews/voice'),
  startSession: (payload) => api.post('/interviews/voice/start', payload),
  getSession: (sessionId) => api.get(`/interviews/voice/${sessionId}`),
  submitAudioAnswer: (sessionId, formData) =>
    api.post(`/interviews/voice/${sessionId}/answer`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      timeout: 90000,
    }),
  completeEarly: (sessionId) => api.post(`/interviews/voice/${sessionId}/complete`),
  deleteSession: (sessionId) => api.delete(`/interviews/voice/${sessionId}`),
  fetchAudioBlobUrl: async (sessionId, questionNumber) => {
    const token = localStorage.getItem('code2hire_token');
    const baseUrl = api.defaults.baseURL || '/api';
    const response = await fetch(
      `${baseUrl}/interviews/voice/${sessionId}/audio/${questionNumber}`,
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      }
    );
    if (!response.ok) {
      throw new Error('Audio recording is not available.');
    }
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  },
};
