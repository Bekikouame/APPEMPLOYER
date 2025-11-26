import api from './api';
import type { Employee } from '../types';

export const employeeService = {
  getAll: async () => {
    const response = await api.get('/employees');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/employees/${id}`);
    return response.data;
  },

  create: async (data: Partial<Employee>) => {
    const response = await api.post('/employees', data);
    return response.data;
  },

  update: async (id: string, data: Partial<Employee>) => {
    const response = await api.patch(`/employees/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/employees/${id}`);
    return response.data;
  },

  activate: async (id: string) => {
    const response = await api.patch(`/employees/${id}/activate`);
    return response.data;
  },

  search: async (query: string) => {
    const response = await api.get(`/employees/search?q=${query}`);
    return response.data;
  },

  getStats: async () => {
    const response = await api.get('/employees/stats');
    return response.data;
  },
};