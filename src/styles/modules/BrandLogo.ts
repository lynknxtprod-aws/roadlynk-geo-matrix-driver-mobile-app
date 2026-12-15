import { StyleSheet } from 'react-native';

import { rf } from '../../constants/responsive';
import { COLORS, FONTS, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: SPACING.sm,
  },
  name: {
    fontSize: rf(26),
    lineHeight: rf(32),
    fontFamily: FONTS.bold,
  },
  nameAccent: {
    color: COLORS.accent,
  },
});
