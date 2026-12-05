import { StyleSheet } from 'react-native';

import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';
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
  titles: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandName: {
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZE.md,
    color: COLORS.text,
    lineHeight: rf(20),
  },
  title: {
    fontFamily: FONTS.regular,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    lineHeight: rf(16),
  },
});
