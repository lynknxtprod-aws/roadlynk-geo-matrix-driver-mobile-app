import React from 'react';
import { Pressable, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ms } from '../../constants/responsive';
import { COLORS, SPACING } from '../../constants/theme';
import { useLanguage } from '../../context/LanguageContext';
import { styles } from '../../styles/modules/TabBar';
import { GlobalText } from '../GlobalText';

type IconName = keyof typeof Ionicons.glyphMap;

const TABS: Record<string, { label: 'tabs.home' | 'tabs.profile'; active: IconName; inactive: IconName }> = {
  Home: { label: 'tabs.home', active: 'home', inactive: 'home-outline' },
  Profile: { label: 'tabs.profile', active: 'person', inactive: 'person-outline' },
};

/**
 * Slate-navy bottom navigation, so it reads as separate from the white cards/panels above it.
 * The active tab is a red pill with icon + label; inactive tabs are muted.
 */
export const TabBar = ({ state, navigation }: BottomTabBarProps) => {
  const { t } = useLanguage();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, SPACING.sm) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const tab = TABS[route.name];
        if (!tab) return null;
        const label = t(tab.label);

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name, route.params);
        };

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: focused }}
            onPress={onPress}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            style={({ pressed }) => [styles.pill, focused && styles.pillActive, pressed && styles.pillPressed]}
          >
            <Ionicons
              name={focused ? tab.active : tab.inactive}
              size={ms(22)}
              color={focused ? COLORS.white : COLORS.tabInactive}
            />
            <GlobalText style={[styles.label, focused && styles.labelActive]} numberOfLines={1}>
              {label}
            </GlobalText>
          </Pressable>
        );
      })}
    </View>
  );
};
