import { create } from 'zustand';
import { kabadiService } from '../services/kabadiService';

export interface PickupRequest {
  id: string;
  categories: string[];
  address: string;
  date: string;
  timeSlot: string;
  status: 'Requested' | 'Assigned' | 'In-Progress' | 'Completed' | 'Cancelled';
  estimatedValue?: string;
}

interface KabadiState {
  pickups: PickupRequest[];
  isLoading: boolean;
  error: string | null;

  fetchUserPickups: (userId: number) => Promise<void>;
  schedulePickup: (pickup: Omit<PickupRequest, 'id' | 'status'>, userId?: number, categoryId?: number, subCategoryId?: number) => Promise<string>;
  updatePickupStatus: (id: string, status: PickupRequest['status']) => Promise<void>;
  getPickupById: (id: string) => PickupRequest | undefined;
}

export const useKabadiStore = create<KabadiState>((set, get) => ({
  pickups: [],
  isLoading: false,
  error: null,

  fetchUserPickups: async (userId: number) => {
    set({ isLoading: true, error: null });
    try {
      const res = await kabadiService.getUserRequests(userId);
      if (res.success && Array.isArray(res.data)) {
        const mapped = res.data.map((p: any) => ({
          id: p.id?.toString(),
          categories: [p.category?.name || 'Scrap', p.subCategory?.name || ''],
          address: p.pickupAddress,
          date: p.pickupDate,
          timeSlot: p.pickupTime,
          status: p.status || 'Requested',
          estimatedValue: p.estimatedPrice?.toString() || '0'
        })) as PickupRequest[];
        set({ pickups: mapped });
      }
    } catch (e: any) {
       set({ error: e.message || 'Failed to fetch pickups' });
    } finally {
      set({ isLoading: false });
    }
  },

  schedulePickup: async (pickup, userId, categoryId, subCategoryId) => {
    set({ isLoading: true, error: null });
    try {
      // Validate IDs are provided
      if (categoryId == null || subCategoryId == null) {
        throw new Error('Category and SubCategory IDs must be provided');
      }
      const validCategoryId = categoryId;
      const validSubCategoryId = subCategoryId;

      const res = await kabadiService.create({
        userId,
        categoryId: validCategoryId,
        subCategoryId: validSubCategoryId,
        scrapType: pickup.categories.join(', '),
        weight: parseFloat(pickup.estimatedValue || '10') || 10,
        pickupAddress: pickup.address,
        pickupDate: pickup.date || new Date().toISOString().split('T')[0],
        pickupTime: pickup.timeSlot,
        contactNumber: '1234567890',
        notes: ''
      });

      if (res.success && res.data) {
        const newId = res.data.id?.toString() || Math.random().toString();
        set((state) => ({
          pickups: [
            { ...pickup, id: newId, status: 'Requested' },
            ...state.pickups,
          ],
        }));
        return newId;
      }
      throw new Error(res.message || 'Failed to schedule pickup');
    } catch (e: any) {
      set({ error: e.message || 'Failed to schedule pickup' });
      throw e;
    } finally {
      set({ isLoading: false });
    }
  },

  updatePickupStatus: async (id, status) => {
     set({ isLoading: true, error: null });
    try {
      if (status === 'Completed') {
         await kabadiService.complete(parseInt(id));
      }
      set((state) => ({
        pickups: state.pickups.map((p) =>
          p.id === id ? { ...p, status } : p
        ),
      }));
    } catch (e: any) {
       set({ error: e.message || 'Failed to update status' });
    } finally {
      set({ isLoading: false });
    }
  },

  getPickupById: (id) => {
    return get().pickups.find((p) => p.id === id);
  },
}));
