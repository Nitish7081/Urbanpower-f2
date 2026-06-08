import { useQuery } from '@tanstack/react-query';
import { productService } from '../services/productService';

export const useProducts = () => {
  return useQuery({ 
    queryKey: ['products'], 
    queryFn: productService.getAllProducts 
  });
};

export const useProductsByCategory = (categoryId: number) => {
  return useQuery({
    queryKey: ['products', 'category', categoryId],
    queryFn: () => productService.getProductsByCategory(categoryId),
    enabled: !!categoryId
  });
};

