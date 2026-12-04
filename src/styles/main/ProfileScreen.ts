import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.xl,
    gap: SPACING.xl,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  // Same chip as the web sidebar's company initials: accent/10 square with red text.
  avatar: {
    width: 56,
    height: 56,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZE.lg,
    color: COLORS.accent,
  },
  userText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  name: {
    fontSize: FONT_SIZE.lg,
    fontFamily: FONTS.semiBold,
  },
  role: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
});
