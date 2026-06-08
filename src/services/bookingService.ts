import { apiClient } from './apiClient';
import { ApiResponse, BookingResponse } from '../types/backend.types';

export interface BookingRequest {
  userId: number;
  serviceId: number;
  bookingDate: string;
  timeSlot: string;
  address: string;
  notes: string;
}

export const bookingService = {
  createBooking: async (request: BookingRequest): Promise<ApiResponse<BookingResponse>> => {
    const response = await apiClient.post<ApiResponse<BookingResponse>>('/bookings/create', request);
    return response.data;
  },

  assign: async (bookingId: number, technicianId: number): Promise<ApiResponse<any>> => {
    const response = await apiClient.post<ApiResponse<any>>('/bookings/assign', null, {
      params: { bookingId, technicianId },
    });
    return response.data;
  },

  updateStatus: async (bookingId: number, status: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put<ApiResponse<any>>('/bookings/status', null, {
      params: { bookingId, status },
    });
    return response.data;
  },

  getUserBookings: async (userId: number): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`/bookings/user/${userId}`);
    return response.data;
  },

  cancelBooking: async (bookingId: number): Promise<ApiResponse<any>> => {
    const response = await apiClient.put<ApiResponse<any>>('/bookings/cancel', null, {
      params: { bookingId },
    });
    return response.data;
  },

  getTechnicianJobs: async (technicianId: number): Promise<ApiResponse<any[]>> => {
    const response = await apiClient.get<ApiResponse<any[]>>(`/bookings/technician/${technicianId}`);
    return response.data;
  },

  completeBooking: async (bookingId: number): Promise<ApiResponse<any>> => {
    const response = await apiClient.put<ApiResponse<any>>('/bookings/complete', null, {
      params: { bookingId },
    });
    return response.data;
  },

  getSlots: async (date: string): Promise<ApiResponse<string[]>> => {
    const response = await apiClient.get<ApiResponse<string[]>>('/bookings/slots', {
      params: { date },
    });
    return response.data;
  },

  reschedule: async (bookingId: number, date: string, timeSlot: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put<ApiResponse<any>>('/bookings/reschedule', null, {
      params: { bookingId, date, timeSlot },
    });
    return response.data;
  },

  updateLiveStatus: async (bookingId: number, liveStatus: string): Promise<ApiResponse<any>> => {
    const response = await apiClient.put<ApiResponse<any>>('/bookings/live-status', null, {
      params: { bookingId, liveStatus },
    });
    return response.data;
  },
};
