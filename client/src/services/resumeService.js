import api from './api';

export const resumeService = {
  listAnalyses: () => api.get('/resume'),
  getAnalysis: (id) => api.get(`/resume/${id}`),
  analyzeResume: (formData) =>
    api.post('/resume/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  deleteAnalysis: (id) => api.delete(`/resume/${id}`),
};
