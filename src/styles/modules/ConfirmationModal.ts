import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, shadowCard, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(17, 19, 22, 0.45)',
    justifyContent: 'center',
    padding: SPACING['2xl'],
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS['2xl'],
    padding: SPACING['2xl'],
    gap: SPACING.md,
    ...shadowCard,
  },
  title: {
    fontSize: FONT_SIZE.lg,
    fontFamily: FONTS.semiBold,
    letterSpacing: -0.4,
  },
  message: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    lineHeight: 22,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.md,
  },
  action: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
});
