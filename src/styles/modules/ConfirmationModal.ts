import { StyleSheet } from 'react-native';

import { ms, rf } from '../../constants/responsive';
import { BORDER_RADIUS, COLORS, FONTS, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  content: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  iconBox: {
    width: ms(44),
    height: ms(44),
    borderRadius: BORDER_RADIUS.xl,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
  },
  iconBoxDestructive: {
    backgroundColor: COLORS.accentSoft,
  },
  text: {
    flex: 1,
    gap: SPACING.xs,
  },
  title: {
    fontSize: rf(17),
    lineHeight: rf(24),
    fontFamily: FONTS.bold,
  },
  message: {
    fontSize: rf(14),
    lineHeight: rf(21),
    color: COLORS.textMuted,
  },
  actions: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  action: {
    flex: 1,
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
  },
});
