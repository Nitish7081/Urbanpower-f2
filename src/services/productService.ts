import { apiClient } from './apiClient';
import { ProductResponseDTO } from '../types/backend.types';

export interface ProductRequestDTO {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  brand: string;
  imageUrl: string;
  categoryId: number;
}

export interface CategoryResponseDTO {
  id: number;
  name: string;
  description: string;
  active: boolean;
}

export const productService = {
  addProduct: async (request: ProductRequestDTO): Promise<ProductResponseDTO> => {
    const response = await apiClient.post<ProductResponseDTO>('/products', request);
    return response.data;
  },

  getAllProducts: async (): Promise<ProductResponseDTO[]> => {
    const response = await apiClient.get<ProductResponseDTO[]>('/products');
    return response.data;
  },

  getProductsByCategory: async (categoryId: number): Promise<ProductResponseDTO[]> => {
    const response = await apiClient.get<ProductResponseDTO[]>(`/products/category/${categoryId}`);
    return response.data;
  },

  getProductCategories: async (): Promise<CategoryResponseDTO[]> => {
    const response = await apiClient.get<CategoryResponseDTO[]>('/product-categories');
    return response.data;
  },
};

