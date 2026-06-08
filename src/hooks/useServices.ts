import { useQuery } from '@tanstack/react-query';
import { serviceService } from '../services/serviceService';

// Backend categories are strings grouped by the frontend
const MOCK_CATEGORIES = [
  { id: 101, name: 'Cleaning', icon: 'sparkles' },
  { id: 102, name: 'Beauty', icon: 'scissors' },
];

export const useCategories = () => {
  return useQuery({ 
    queryKey: ['categories'], 
    queryFn: async () => MOCK_CATEGORIES // Fallback if backend has no category endpoint
  });
};

export const useTrendingServices = () => {
  return useQuery({ 
    queryKey: ['trending'], 
    queryFn: serviceService.getAllServices 
  });
};

export const useMostBooked = () => {
  return useQuery({ 
    queryKey: ['most-booked'], 
    queryFn: serviceService.getAllServices 
  });
};

export const useRecommended = () => {
  return useQuery({ 
    queryKey: ['recommended'], 
    queryFn: serviceService.getAllServices 
  });
};

export const useOffers = () => {
  // Using services as offers for demo purposes
  return useQuery({ 
    queryKey: ['offers'], 
    queryFn: serviceService.getAllServices 
  });
};

export const useServiceDetails = (serviceId: string) => {
  return useQuery({ 
      queryKey: ['serviceDetails', serviceId], 
      queryFn: () => serviceService.getServiceById(parseInt(serviceId)) 
  });
};

export const useBookings = () => {
  // Now handled by useBookingStore, keeping stub for compatibility if needed elsewhere
  return useQuery({ queryKey: ['bookings'], queryFn: async () => [] });
}

export const useAddresses = () => {
  return useQuery({ queryKey: ['addresses'], queryFn: async () => [] });
}

