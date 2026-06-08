import { apiClient } from './apiClient';
import { CartResponseDTO } from '../types/backend.types';

export interface AddToCartRequest {
  userId: number;
  productId: number;
  quantity: number;
}

export const cartService = {
  addToCart: async (request: AddToCartRequest): Promise<CartResponseDTO> => {
    const response = await apiClient.post<CartResponseDTO>('/cart/add', request);
    return response.data;
  },

  getUserCart: async (userId: number): Promise<CartResponseDTO> => {
    const response = await apiClient.get<CartResponseDTO>(`/cart/${userId}`);
    return response.data;
  },

  updateQuantity: async (userId: number, productId: number, quantity: number): Promise<CartResponseDTO> => {
    const response = await apiClient.put<CartResponseDTO>('/cart/update', null, {
      params: { userId, productId, quantity },
    });
    return response.data;
  },

  removeItem: async (userId: number, productId: number): Promise<CartResponseDTO> => {
    const response = await apiClient.delete<CartResponseDTO>('/cart/remove', {
      params: { userId, productId },
    });
    return response.data;
  },
};
