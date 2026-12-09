import api from './api';

export const resumeService = {
  listAnalyses: () => api.get('/resume'),
  getAnalysis: (id) => api.get(`/resume/${id}`),
  analyzeResume: (formData, onUploadProgress) =>
    api.post('/resume/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress,
    }),
  deleteAnalysis: (id) => api.delete(`/resume/${id}`),
};
