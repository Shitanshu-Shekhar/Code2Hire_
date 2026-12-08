import api from './api';

export const questionService = {
  getQuestions: (params) => api.get('/questions', { params }),
  updateProgress: (questionId, payload) => api.put(`/progress/${questionId}`, payload),
};
