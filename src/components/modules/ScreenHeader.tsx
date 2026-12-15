import React, { ReactNode } from 'react';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import IMAGES from '../../constants/images';
import { styles } from '../../styles/modules/ScreenHeader';
import { GlobalText } from '../GlobalText';

interface ScreenHeaderProps {
  title: string;
  /** Optional element after the title, e.g. an icon button. */
  right?: ReactNode;
  onLogoPress?: () => void;
  logoAccessibilityLabel?: string;
  logoDisabled?: boolean;
}

/** White page header: logo, then the app name with the page title under it. */
export const ScreenHeader = ({
  title,
  right,
  onLogoPress,
  logoAccessibilityLabel,
  logoDisabled = false,
}: ScreenHeaderProps) => {
  const insets = useSafeAreaInsets();
  const logo = <Image source={IMAGES.logo} style={styles.logo} resizeMode="contain" />;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        {onLogoPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={logoAccessibilityLabel ?? 'RoadLynk'}
            accessibilityState={{ disabled: logoDisabled, busy: logoDisabled }}
            disabled={logoDisabled}
            onPress={onLogoPress}
            hitSlop={8}>
            {logo}
          </Pressable>
        ) : (
          <View accessible accessibilityLabel="RoadLynk">
            {logo}
          </View>
        )}
        <View style={styles.titles}>
          <GlobalText style={styles.appName} numberOfLines={1}>
            RoadLynk-Driver
          </GlobalText>
          <GlobalText style={styles.title} numberOfLines={1} accessibilityRole="header">
            {title}
          </GlobalText>
        </View>
        {right}
      </View>
    </View>
  );
};
