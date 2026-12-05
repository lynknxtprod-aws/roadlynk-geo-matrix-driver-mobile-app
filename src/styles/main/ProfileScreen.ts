import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING, BUTTON_RADIUS } from '../../constants/theme';
import { ms, rf } from '../../constants/responsive';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.xl,
    gap: SPACING.xl,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
  },
  identityDetails: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.sm,
  },
  name: {
    fontSize: FONT_SIZE.lg,
    fontFamily: FONTS.semiBold,
    lineHeight: rf(26),
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  phoneNumber: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  signOutAction: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: ms(52),
    paddingVertical: SPACING.xs,
  },
  signOutIcon: {
    width: ms(42),
    height: ms(42),
    borderRadius: BUTTON_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accent,
  },
  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
    paddingVertical: SPACING.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
  },
  languageLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  languageTitle: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.medium,
  },
  tripError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.destructiveSoft,
  },
  tripErrorText: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
});
