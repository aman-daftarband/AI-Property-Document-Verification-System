import api from './axios';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  profile: () => api.get('/auth/profile'),
  refresh: () => api.post('/auth/refresh'),
};

export const documentsAPI = {
  upload: (formData) => api.post('/documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  list: (params) => api.get('/documents/', { params }),
  getById: (id) => api.get(`/documents/${id}`),
  delete: (id) => api.delete(`/documents/${id}`),
  getTypes: () => api.get('/documents/types'),
};

export const ocrAPI = {
  extract: (documentId) => api.post(`/ocr/extract/${documentId}`),
  getResult: (documentId) => api.get(`/ocr/result/${documentId}`),
};

export const verificationAPI = {
  verify: (documentId) => api.post(`/verify/${documentId}`),
  getResult: (documentId) => api.get(`/verify/result/${documentId}`),
};

export const reportsAPI = {
  getReport: (documentId) => api.get(`/reports/${documentId}`),
  downloadReport: (documentId) => api.get(`/reports/download/${documentId}`, {
    responseType: 'blob',
  }),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateRole: (userId, role) => api.put(`/admin/users/${userId}/role`, { role }),
  toggleUser: (userId) => api.put(`/admin/users/${userId}/toggle`),
  getAllDocuments: (params) => api.get('/admin/documents', { params }),
};
