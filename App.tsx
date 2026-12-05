import React, { useEffect, useState } from 'react';
import { LogBox } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as ExpoSplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Roboto_400Regular,
  Roboto_500Medium,
  Roboto_600SemiBold,
  Roboto_700Bold,
} from '@expo-google-fonts/roboto';
import {
  NotoSansTamil_400Regular,
  NotoSansTamil_500Medium,
  NotoSansTamil_600SemiBold,
  NotoSansTamil_700Bold,
} from '@expo-google-fonts/noto-sans-tamil';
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

  // Keys are the family names used in FONTS (constants/theme.ts).
  const [fontsLoaded, fontError] = useFonts({
    'Roboto-Regular': Roboto_400Regular,
    'Roboto-Medium': Roboto_500Medium,
    'Roboto-SemiBold': Roboto_600SemiBold,
    'Roboto-Bold': Roboto_700Bold,
    'NotoSansTamil-Regular': NotoSansTamil_400Regular,
    'NotoSansTamil-Medium': NotoSansTamil_500Medium,
    'NotoSansTamil-SemiBold': NotoSansTamil_600SemiBold,
    'NotoSansTamil-Bold': NotoSansTamil_700Bold,
  });

  // If the font fails to load, carry on with the system font rather than hang on the splash.
  const showApp = minimumSplashDone && (fontsLoaded || !!fontError);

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
