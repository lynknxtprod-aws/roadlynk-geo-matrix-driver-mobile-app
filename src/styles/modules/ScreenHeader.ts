import { StyleSheet } from 'react-native';

import { COLORS, EYEBROW, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
    shadowColor: '#11161F',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  row: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
    paddingHorizontal: SPACING.xl,
  },
  titles: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  eyebrow: {
    ...EYEBROW,
  },
  title: {
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZE.lg,
    letterSpacing: -0.4,
    color: COLORS.text,
  },
});
