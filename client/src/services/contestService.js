import api from './api';

export const contestService = {
  getContests: (params) => api.get('/contests', { params }),
};
