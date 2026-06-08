import { apiClient } from './apiClient';
import { ServiceEntity } from '../types/backend.types';

export const serviceService = {
  getAllServices: async (): Promise<ServiceEntity[]> => {
    const response = await apiClient.get<ServiceEntity[]>('/services/all');
    return response.data;
  },

  getServiceById: async (id: number): Promise<ServiceEntity> => {
    const response = await apiClient.get<ServiceEntity>(`/services/${id}`);
    return response.data;
  },

  getServicesByCategory: async (category: string): Promise<ServiceEntity[]> => {
    const response = await apiClient.get<ServiceEntity[]>(`/services/category/${category}`);
    return response.data;
  },
};
