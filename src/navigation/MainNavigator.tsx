import React from 'react';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { COLORS } from '../constants/theme';
import { styles } from '../styles/navigation';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { usePushNotifications } from '../hooks/usePushNotifications';
import { LoginScreen } from '../components/screens/auth/LoginScreen';
import { SplashScreen } from '../components/screens/auth/SplashScreen';
import { HomeScreen } from '../components/screens/main/HomeScreen';
import { ProfileScreen } from '../components/screens/main/ProfileScreen';
import { BagCountScreen } from '../components/screens/trip/BagCountScreen';

// Add a screen: create it under components/screens/<group>/, register its
// params here, then add a <Screen> to the matching navigator below.
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  /** Bag-count form for the active trip. */
  BagCount: { tripId: string; truckNumber?: string };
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


const TAB_ICONS: Record<keyof MainTabParamList, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  Home: { active: 'home', inactive: 'home-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const AuthNavigator = () => (
  <AuthStack.Navigator screenOptions={{ headerShown: false }}>
    <AuthStack.Screen name="Login" component={LoginScreen} />
  </AuthStack.Navigator>
);

const MainTabNavigator = () => {
  const { t } = useLanguage();
  // Push registration and bag-count prompts run only while a driver is logged in.
  usePushNotifications();

  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarAccessibilityLabel: t(route.name === 'Home' ? 'tabs.home' : 'tabs.profile'),
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name];
          return <Ionicons name={focused ? icons.active : icons.inactive} size={size} color={color} />;
        },
      })}>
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
              name="BagCount"
              component={BagCountScreen}
              options={{ animation: 'slide_from_bottom', gestureEnabled: false }}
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
