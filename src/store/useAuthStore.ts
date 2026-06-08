import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authService } from '../services/authService';
import { setAuthToken } from '../services/apiClient';
import { UserResponse } from '../types/backend.types';

export type UserRole = 'Customer' | 'Technician' | 'Admin' | 'USER' | 'TECHNICIAN' | 'ADMIN' | string;

const AUTH_TOKEN_KEY = '@auth_token';
const AUTH_USER_KEY = '@auth_user';

interface AuthState {
  user: UserResponse | null;
  isAuthenticated: boolean;
  role: UserRole | null;
  isLoading: boolean;
  error: string | null;
  
  logout: () => Promise<void>;
  
  // Real API methods
  sendOtp: (phone: string) => Promise<void>;
  verifyOtp: (phone: string, otp: string, name?: string) => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  role: null,
  isLoading: false,
  error: null,

  sendOtp: async (phone) => {
    set({ isLoading: true, error: null });
    try {
      await authService.sendOtp(phone);
    } catch (error: any) {
      set({ error: error.message || 'Failed to send OTP' });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  verifyOtp: async (phone, otp, name) => {
    set({ isLoading: true, error: null });
    try {
      const res = await authService.verifyOtp(phone, otp, name);
      if (res.success && res.data) {
        const token = res.data.token;
        const user = res.data.user;
        
        // Update API Client
        setAuthToken(token);
        
        // Persist session
        await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
        await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
        
        set({
          user: user as any,
          isAuthenticated: true,
          role: user.role,
        });
      } else {
        set({ error: res.message });
      }
    } catch (error: any) {
      set({ error: error.message || 'OTP verification failed' });
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    // Clear API Client token
    setAuthToken(null);
    
    // Clear persistent storage
    try {
      await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
      await AsyncStorage.removeItem(AUTH_USER_KEY);
    } catch (e) {
      console.warn('Failed to clear persistent storage on logout', e);
    }

    set({ user: null, isAuthenticated: false, role: null });
  },

  restoreSession: async () => {
    set({ isLoading: true });
    try {
      const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
      const userStr = await AsyncStorage.getItem(AUTH_USER_KEY);
      
      if (token && userStr) {
        const user = JSON.parse(userStr);
        setAuthToken(token);
        set({ isAuthenticated: true, user: user, role: user.role });
      } else {
        setAuthToken(null);
        set({ isAuthenticated: false, user: null, role: null });
      }
    } catch (e) {
      console.warn('Failed to restore session from AsyncStorage', e);
      setAuthToken(null);
      set({ isAuthenticated: false, user: null, role: null });
    } finally {
      set({ isLoading: false });
    }
  }
}));
