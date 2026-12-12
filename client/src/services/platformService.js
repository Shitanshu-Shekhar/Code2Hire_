import api from './api';

export const platformService = {
  verify: (platform, username) => api.post('/platforms/verify', { platform, username }),
  connect: (payload) => api.post('/platforms/connect', payload),
  getOverview: (range = '30d') => api.get('/platforms/overview', { params: { range } }),
  getLeetCode: () => api.get('/platforms/leetcode'),
  getCodeforces: () => api.get('/platforms/codeforces'),
  getContests: (platform = 'all') => api.get('/platforms/contests', { params: { platform } }),
  sync: (platform = 'all') => api.post('/platforms/sync', { platform }),
  getInsights: (refreshAI = false) => api.post('/platforms/insights', { refreshAI }),
  disconnect: (platform) => api.delete(`/platforms/disconnect/${platform}`),
};
