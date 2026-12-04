import React, { useEffect, useState } from 'react';
import { LogBox } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ExpoSplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import AppNavigator from './src/navigation/MainNavigator';
import { AlarmProvider } from './src/context/AlarmContext';
import { AuthProvider } from './src/context/AuthContext';
import { ToastProvider } from './src/context/ToastContext';
import { SplashScreen } from './src/components/screens/auth/SplashScreen';
import { ErrorBoundary } from './src/components/ErrorBoundary';
import { appStyles } from './src/styles/app';
import { LanguageProvider } from './src/context/LanguageContext';

// Silence non-critical warnings in production builds.
if (!__DEV__) {
  LogBox.ignoreAllLogs(true);
}

// Keep the native splash up until our own SplashScreen is ready to draw.
ExpoSplashScreen.preventAutoHideAsync();

export default function App() {
  // Keep the splash visible briefly to avoid a flash during app startup.
  const [minimumSplashDone, setMinimumSplashDone] = useState(false);
  useEffect(() => {
    ExpoSplashScreen.hideAsync();
    const timer = setTimeout(() => setMinimumSplashDone(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const showApp = minimumSplashDone;

  return (
    <LanguageProvider>
      <ErrorBoundary>
        <GestureHandlerRootView style={appStyles.root}>
          <KeyboardProvider>
            <SafeAreaProvider>
              <StatusBar style="dark" />
              {showApp ? (
                <ToastProvider>
                  <AuthProvider>
                    <AlarmProvider>
                      <AppNavigator />
                    </AlarmProvider>
                  </AuthProvider>
                </ToastProvider>
              ) : (
                <SplashScreen />
              )}
            </SafeAreaProvider>
          </KeyboardProvider>
        </GestureHandlerRootView>
      </ErrorBoundary>
    </LanguageProvider>
  );
}
