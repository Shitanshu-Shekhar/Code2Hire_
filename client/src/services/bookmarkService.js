import api from './api';

export const bookmarkService = {
  listBookmarks: () => api.get('/bookmarks'),
  toggleBookmark: (payload) => api.post('/bookmarks/toggle', payload),
  deleteBookmark: (id) => api.delete(`/bookmarks/${id}`),
};
