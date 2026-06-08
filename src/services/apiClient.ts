import axios from 'axios';
// Assuming Expo SecureStore or AsyncStorage would be used later.
// For now, we set up the interceptor to read from a local variable or a future storage hook.

export const BASE_URL = 'http://10.0.2.2:8081/api'; // Standard for Android Emulator accessing localhost

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// A temporary global token holder until Zustand is fully refactored
let currentToken: string | null = null;
let logoutHandler: (() => void) | null = null;

export const setAuthToken = (token: string | null) => {
  currentToken = token;
};

export const setLogoutHandler = (handler: () => void) => {
  logoutHandler = handler;
};

apiClient.interceptors.request.use(
  (config) => {
    if (currentToken) {
      config.headers.Authorization = `Bearer ${currentToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      if (error.response.status === 401) {
        console.warn('Unauthorized! Token may have expired.');
        if (logoutHandler) {
          logoutHandler();
        }
      } else if (error.response.status >= 500) {
        console.error('Server Error:', error.response.data);
      }
    } else {
      console.error('Network Error:', error.message);
    }
    return Promise.reject(error);
  }
);
