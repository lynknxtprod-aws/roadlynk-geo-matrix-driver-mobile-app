import React, { ReactNode } from 'react';
import { Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import IMAGES from '../../constants/images';
import { styles } from '../../styles/modules/ScreenHeader';
import { GlobalText } from '../GlobalText';

interface ScreenHeaderProps {
  title: string;
  /** Optional element on the right, e.g. a status dot or icon button. */
  right?: ReactNode;
  onLogoPress?: () => void;
  logoAccessibilityLabel?: string;
  logoDisabled?: boolean;
}

/** Compact brand header with the current page title. */
export const ScreenHeader = ({
  title,
  right,
  onLogoPress,
  logoAccessibilityLabel,
  logoDisabled = false,
}: ScreenHeaderProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.brand}>
          {onLogoPress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={logoAccessibilityLabel ?? 'RoadLynk logo'}
              accessibilityState={{ disabled: logoDisabled, busy: logoDisabled }}
              disabled={logoDisabled}
              onPress={onLogoPress}
              hitSlop={8}
              style={styles.logoButton}>
              <Image
                source={IMAGES.logo}
                style={styles.logo}
                resizeMode="contain"
                accessible={false}
              />
            </Pressable>
          ) : (
            <Image
              source={IMAGES.logo}
              style={styles.logo}
              resizeMode="contain"
              accessibilityLabel="RoadLynk logo"
            />
          )}
          <View style={styles.titles}>
            <GlobalText style={styles.brandName} numberOfLines={1} accessibilityRole="header">
              RoadLynk-Driver
            </GlobalText>
            <GlobalText style={styles.title} numberOfLines={1}>
              {title}
            </GlobalText>
          </View>
        </View>
        {right ? <View style={styles.actions}>{right}</View> : null}
      </View>
    </View>
  );
};
