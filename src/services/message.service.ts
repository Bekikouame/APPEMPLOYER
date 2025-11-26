import api from './api';
import type { Message } from '../types';

export const messageService = {
  getAll: async () => {
    const response = await api.get('/messages');
    return response.data;
  },

  getByEmployee: async (employeeId: string) => {
    const response = await api.get(`/messages/employee/${employeeId}`);
    return response.data;
  },

  sendIndividual: async (data: {
    employee_id: string;
    sujet: string;
    contenu: string;
  }) => {
    const response = await api.post('/messages/send', data);
    return response.data;
  },

  sendGroup: async (data: {
    employee_ids: string[];
    sujet: string;
    contenu: string;
  }) => {
    const response = await api.post('/messages/send-group', data);
    return response.data;
  },

  markAsRead: async (id: string) => {
    const response = await api.patch(`/messages/${id}/read`);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/messages/${id}`);
    return response.data;
  },

  getUnreadCount: async () => {
    const response = await api.get('/messages/unread-count');
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/messages/stats');
    return response.data;
  },
};