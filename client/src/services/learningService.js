import api from './api';

export const learningService = {
  getOverview: (params = {}) => api.get('/learning', { params }),
  updateQuestionStatus: (questionId, status) =>
    api.patch(`/learning/questions/${questionId}`, { status }),
  toggleQuestionBookmark: (questionId) =>
    api.post(`/learning/questions/${questionId}/bookmark`),
  updateCourseProgress: (resourceId, payload) =>
    api.patch(`/learning/courses/${resourceId}`, payload),
  toggleCourseBookmark: (resourceId) =>
    api.post(`/learning/courses/${resourceId}/bookmark`),
};
