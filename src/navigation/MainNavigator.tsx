import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { COLORS } from '../constants/theme';
import type { LatLng } from '../services/trips';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePushNotifications } from '../hooks/usePushNotifications';
import { LoginScreen } from '../components/screens/auth/LoginScreen';
import { SplashScreen } from '../components/screens/auth/SplashScreen';
import { HomeScreen } from '../components/screens/main/HomeScreen';
import { ProfileScreen } from '../components/screens/main/ProfileScreen';
import { UnloadBagScreen } from '../components/screens/trip/UnloadBagScreen';
import { TabBar } from '../components/modules/TabBar';

// Add a screen: create it under components/screens/<group>/, register its
// params here, then add a <Screen> to the matching navigator below.
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  /**
   * Unloading entry sheet (count + photo), opened from Profile. lastPosition = truck position known so far;
   * total and remaining are bag counts, null when the trip has no bag count.
   */
  UnloadBag: {
    tripId: string;
    total: number | null;
    remaining: number | null;
    lastPosition: LatLng | null;
  };
};

export type AuthStackParamList = {
  Login: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Profile: undefined;
};

// Makes screen transitions and default backgrounds use the RoadLynk backdrop.
const NAV_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: COLORS.accent, background: COLORS.bg, card: COLORS.card, text: COLORS.text, border: COLORS.border },
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();



const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
  </AuthStack.Navigator>
);

const MainTabNavigator = () => {
  // Push registration and the distance alarm run only while a driver is logged in.
  usePushNotifications();

  return (
    <MainTab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <MainTab.Screen name="Home" component={HomeScreen} />
      <MainTab.Screen name="Profile" component={ProfileScreen} />
    </MainTab.Navigator>
  );
};


const AppNavigator = () => {
  const { session, isLoading } = useAuth();
  const { isReady: languageReady } = useLanguage();

  if (isLoading || !languageReady) return <SplashScreen />;

  return (
    <NavigationContainer theme={NAV_THEME}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          <>
            <RootStack.Screen name="Main" component={MainTabNavigator} />
            <RootStack.Screen
              name="UnloadBag"
              component={UnloadBagScreen}
              options={{
                presentation: 'transparentModal',
                animation: 'fade',
                contentStyle: { backgroundColor: 'transparent' },
              }}
            />
          </>
        ) : (
          <RootStack.Screen name="Auth" component={AuthNavigator} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
