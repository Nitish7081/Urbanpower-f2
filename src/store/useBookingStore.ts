import { create } from 'zustand';
import { bookingService } from '../services/bookingService';
import { serviceService } from '../services/serviceService';

export type BookingType = 'Service' | 'Kabadi' | 'Product';

export interface Booking {
  id: string;
  type: BookingType;
  title: string;
  subtitle?: string;
  date: string;
  time?: string;
  status: 'Pending' | 'Confirmed' | 'In-Progress' | 'Completed' | 'Cancelled';
  price: number;
  address: string;
  customerName: string;
  partner?: {
    name: string;
    phone: string;
    rating: number;
  };
}

interface BookingState {
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  
  fetchUserBookings: (userId: number) => Promise<void>;
  fetchTechnicianJobs: (technicianId: number) => Promise<void>;
  addBooking: (booking: Omit<Booking, 'id' | 'status'>, serviceId?: number, userId?: number) => Promise<string>;
  // schedulePickup belongs to Kabadi store; removed here
  updateBookingStatus: (id: string, status: Booking['status']) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;
}

export const useBookingStore = create<BookingState>((set, get) => ({
  bookings: [],
  isLoading: false,
  error: null,

  fetchUserBookings: async (userId: number) => {
    set({ isLoading: true, error: null });
    try {
      const res = await bookingService.getUserBookings(userId);
      if (res.success && Array.isArray(res.data)) {
        const mapped = res.data.map((b: any) => ({
          id: b.id?.toString() || b.bookingId?.toString() || '',
          type: 'Service',
          title: b.service?.name || b.serviceName || 'Service Booking',
          date: b.date || b.bookingDate || '',
          time: b.timeSlot || '',
          status: b.status || 'Pending',
          price: b.price || 0,
          address: b.address || '',
          customerName: b.user?.name || b.customerName || '',
        })) as Booking[];
        set({ bookings: mapped });
      }
    } catch (e: any) {
      set({ error: e.message || 'Failed to fetch bookings' });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchTechnicianJobs: async (technicianId: number) => {
     set({ isLoading: true, error: null });
    try {
      const res = await bookingService.getTechnicianJobs(technicianId);
      if (res.success && Array.isArray(res.data)) {
        const mapped = res.data.map((b: any) => ({
          id: b.id?.toString() || b.bookingId?.toString() || '',
          type: 'Service',
          title: b.service?.name || b.serviceName || 'Service Booking',
          date: b.date || b.bookingDate || '',
          time: b.timeSlot || '',
          status: b.status || 'Pending',
          price: b.price || 0,
          address: b.address || '',
          customerName: b.user?.name || b.customerName || '',
        })) as Booking[];
        set({ bookings: mapped });
      }
    } catch (e: any) {
      set({ error: e.message || 'Failed to fetch jobs' });
    } finally {
      set({ isLoading: false });
    }
  },

  addBooking: async (booking, serviceId: number, userId: number = 1) => {
    set({ isLoading: true, error: null });
    try {
      const finalServiceId = serviceId;
      const res = await bookingService.createBooking({
        userId,
        serviceId: finalServiceId,
        bookingDate: booking.date || new Date().toISOString().split('T')[0],
        timeSlot: booking.time || '10:00 AM',
        address: booking.address,
        notes: booking.subtitle || ''
      });

      if (res.success && res.data) {
        const newBooking: Booking = {
          ...booking,
          id: res.data.bookingId?.toString() || Math.random().toString(),
          status: 'Confirmed'
        };
        set((state) => ({
          bookings: [newBooking, ...state.bookings],
        }));
        return newBooking.id;
      }
      throw new Error(res.message || 'Failed to create booking');
    } catch (e: any) {
      set({ error: e.message || 'Failed to create booking' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  updateBookingStatus: async (id, status) => {
    set({ isLoading: true, error: null });
    try {
      await bookingService.updateStatus(parseInt(id), status);
      set((state) => ({
        bookings: state.bookings.map((b) =>
          b.id === id ? { ...b, status } : b
        ),
      }));
    } catch (e: any) {
      set({ error: e.message || 'Failed to update status' });
    } finally {
      set({ isLoading: false });
    }
  },

  cancelBooking: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await bookingService.cancelBooking(parseInt(id));
      set((state) => ({
        bookings: state.bookings.map((b) =>
          b.id === id ? { ...b, status: 'Cancelled' as const } : b
        ),
      }));
    } catch (e: any) {
      set({ error: e.message || 'Failed to cancel booking' });
    } finally {
      set({ isLoading: false });
    }
  },
}));
