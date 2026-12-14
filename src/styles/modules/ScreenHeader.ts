import { StyleSheet } from 'react-native';

import { COLORS, FONTS, SPACING } from '../../constants/theme';
import { ms, rf } from '../../constants/responsive';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.bg,
  },
  row: {
    minHeight: ms(64),
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  brand: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  logo: {
    width: ms(44),
    height: ms(38),
  },
  logoButton: {
    width: ms(44),
    height: ms(38),
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  title: {
    flexShrink: 1,
    fontFamily: FONTS.bold,
    fontSize: rf(22),
    lineHeight: rf(30),
    color: COLORS.text,
  },
});
