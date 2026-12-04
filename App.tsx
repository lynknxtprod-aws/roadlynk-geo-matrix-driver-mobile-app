import React, { useEffect, useState } from 'react';
import { LogBox } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  IBMPlexSans_400Regular,
  IBMPlexSans_500Medium,
  IBMPlexSans_600SemiBold,
  IBMPlexSans_700Bold,
} from '@expo-google-fonts/ibm-plex-sans';
import { Poppins_600SemiBold, Poppins_700Bold } from '@expo-google-fonts/poppins';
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

// Silence non-critical warnings in production builds.
if (!__DEV__) {
  LogBox.ignoreAllLogs(true);
}

// Keep the native splash up until our own SplashScreen is ready to draw.
ExpoSplashScreen.preventAutoHideAsync();

export default function App() {
  // Same type as the RoadLynk web apps: IBM Plex Sans for UI, Poppins for the logo.
  const [fontsLoaded, fontError] = useFonts({
    IBMPlexSans_400Regular,
    IBMPlexSans_500Medium,
    IBMPlexSans_600SemiBold,
    IBMPlexSans_700Bold,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });

  useEffect(() => {
    if (fontError) console.error('[ROADLYNK] Font loading error:', fontError);
  }, [fontError]);

  // Show the splash for a minimum time to avoid a flash.
  const [minimumSplashDone, setMinimumSplashDone] = useState(false);
  useEffect(() => {
    ExpoSplashScreen.hideAsync();
    const timer = setTimeout(() => setMinimumSplashDone(true), 500);
    return () => clearTimeout(timer);
  }, []);

  // Continue even if fonts fail: they are cosmetic and must not trap the app on the splash.
  const showApp = (fontsLoaded || !!fontError) && minimumSplashDone;

  return (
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
  );
}
