import api from './api';

export const companyService = {
  listCompanies: () => api.get('/companies'),
  getCompany: (slug) => api.get(`/companies/${slug}`),
  updateProgress: (slug, payload) => api.put(`/companies/${slug}/progress`, payload),
};
