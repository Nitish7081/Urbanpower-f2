import { apiClient } from './apiClient';
import { ApiResponse, LoginResponse } from '../types/backend.types';

export const authService = {
  sendOtp: async (phone: string): Promise<ApiResponse<String>> => {
    const response = await apiClient.post<ApiResponse<String>>('/auth/send-otp', null, {
      params: { phone },
    });
    return response.data;
  },

  verifyOtp: async (phone: string, otp: string, name?: string): Promise<ApiResponse<LoginResponse>> => {
    const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/verify-otp', null, {
      params: { phone, otp, name },
    });
    return response.data;
  },
};
