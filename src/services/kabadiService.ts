import { apiClient } from './apiClient';
import { ApiResponse, KabadiRequest, KabadiSubCategory } from '../types/backend.types';

export interface KabadiRequestDTO {
  userId: number;
  categoryId: number;
  subCategoryId: number;
  scrapType: string;
  weight: number;
  pickupAddress: string;
  pickupDate: string;
  pickupTime: string;
  contactNumber: string;
  notes: string;
}

export const kabadiService = {
  create: async (request: KabadiRequestDTO): Promise<ApiResponse<KabadiRequest>> => {
    const response = await apiClient.post<ApiResponse<KabadiRequest>>('/kabadi/request', request);
    return response.data;
  },

  assign: async (requestId: number, agentId: number): Promise<ApiResponse<KabadiRequest>> => {
    const response = await apiClient.post<ApiResponse<KabadiRequest>>('/kabadi/assign', null, {
      params: { requestId, agentId },
    });
    return response.data;
  },

  complete: async (requestId: number): Promise<ApiResponse<KabadiRequest>> => {
    const response = await apiClient.put<ApiResponse<KabadiRequest>>('/kabadi/complete', null, {
      params: { requestId },
    });
    return response.data;
  },

  getRates: async (): Promise<ApiResponse<KabadiSubCategory[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>('/kabadi/rates');
    return {
      ...response.data,
      data: response.data.data.map((item: any) => ({
        id: item.subCategoryId,
        name: item.subCategoryName,
        price: item.pricePerUnit,
        unit: item.unit,
        categoryId: item.categoryId,
      })),
    };
  },

  getUserRequests: async (userId: number): Promise<ApiResponse<KabadiRequest[]>> => {
    const response = await apiClient.get<ApiResponse<KabadiRequest[]>>(`/kabadi/user/${userId}`);
    return response.data;
  },

  getAgentRequests: async (agentId: number): Promise<ApiResponse<KabadiRequest[]>> => {
    const response = await apiClient.get<ApiResponse<KabadiRequest[]>>(`/kabadi/agent/${agentId}`);
    return response.data;
  },

  finalizeRequest: async (requestId: number, actualWeight: number): Promise<ApiResponse<KabadiRequest>> => {
    const response = await apiClient.put<ApiResponse<KabadiRequest>>('/kabadi/finalize', null, {
      params: { requestId, actualWeight },
    });
    return response.data;
  },

  generateOtp: async (requestId: number): Promise<ApiResponse<KabadiRequest>> => {
    const response = await apiClient.put<ApiResponse<KabadiRequest>>('/kabadi/generate-otp', null, {
      params: { requestId },
    });
    return response.data;
  },

  verifyOtp: async (requestId: number, otp: string): Promise<ApiResponse<KabadiRequest>> => {
    const response = await apiClient.put<ApiResponse<KabadiRequest>>('/kabadi/verify-otp', null, {
      params: { requestId, otp },
    });
    return response.data;
  },
};
