import api from './api';
import type { Document } from '../types';

export const documentService = {
  getAll: async () => {
    const response = await api.get('/documents');
    return response.data;
  },

  getByEmployee: async (employeeId: string) => {
    const response = await api.get(`/documents/employee/${employeeId}`);
    return response.data;
  },

  upload: async (formData: FormData) => {
    const response = await api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  download: async (id: string) => {
    const response = await api.get(`/documents/${id}/download`, {
      responseType: 'blob',
    });
    return response;
  },

  markAsRead: async (id: string) => {
    const response = await api.patch(`/documents/${id}/read`);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/documents/${id}`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/documents/stats');
    return response.data;
  },
};