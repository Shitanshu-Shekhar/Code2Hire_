import api from './api';

export const readinessService = {
  getOverview: (params) => api.get('/readiness', { params }),
  analyze: (payload) => api.post('/readiness/analyze', payload),
  deleteReport: (id) => api.delete(`/readiness/${id}`),
};
