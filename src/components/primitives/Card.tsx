import React, { ReactNode } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';

import { styles } from '../../styles/primitives/Card';

/** White rounded card with a soft border and shadow (web `rounded-xl border bg-card shadow-card`). */
export const Card = ({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) => (
  <View style={[styles.card, style]}>{children}</View>
);
