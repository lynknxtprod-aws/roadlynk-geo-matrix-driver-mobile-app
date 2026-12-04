import React, { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { styles } from '../../styles/modules/ScreenHeader';
import { GlobalText } from '../GlobalText';

interface ScreenHeaderProps {
  /** Small red uppercase label above the title (web `.eyebrow`). */
  eyebrow?: string;
  title: string;
  /** Optional element on the right, e.g. a status dot or icon button. */
  right?: ReactNode;
}

/** White top bar with a hairline border, matching the RoadLynk web app header. */
export const ScreenHeader = ({ eyebrow, title, right }: ScreenHeaderProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <View style={styles.titles}>
          {!!eyebrow && (
            <GlobalText style={styles.eyebrow} numberOfLines={1}>
              {eyebrow}
            </GlobalText>
          )}
          <GlobalText style={styles.title} numberOfLines={1} accessibilityRole="header">
            {title}
          </GlobalText>
        </View>
        {right}
      </View>
    </View>
  );
};
