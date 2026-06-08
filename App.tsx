import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AppNavigator from './src/navigation/AppNavigator';
import SplashScreen from './src/screens/Auth/SplashScreen';
import { useAuthStore } from './src/store/useAuthStore';
import { setLogoutHandler } from './src/services/apiClient';

const queryClient = new QueryClient();

export default function App() {
  const [showSplash, setShowSplash] = React.useState(true);

  useEffect(() => {
    // Helpful for tracing "crash on launch" reports in both debug and release logs.
    console.log('[App] mounted');
    
    // Setup global logout handler for 401s
    setLogoutHandler(() => {
      useAuthStore.getState().logout();
    });

    return () => console.log('[App] unmounted');
  }, []);

  if (showSplash) {
    return (
      <SafeAreaProvider>
        <SplashScreen onFinish={() => setShowSplash(false)} />
      </SafeAreaProvider>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <QueryClientProvider client={queryClient}>
        <SafeAreaProvider>
          <StatusBar style="auto" />
          <AppNavigator />
        </SafeAreaProvider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
}
