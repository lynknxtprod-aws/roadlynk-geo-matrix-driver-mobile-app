import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING, BUTTON_RADIUS } from '../../constants/theme';
import { ms, rf } from '../../constants/responsive';

const AVATAR = ms(68);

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
    gap: SPACING.lg,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    overflow: 'hidden', // Android otherwise draws the tint with square corners
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accentSoft,
  },
  avatarText: {
    fontSize: FONT_SIZE.xl,
    fontFamily: FONTS.semiBold,
    color: COLORS.accent,
  },
  identityDetails: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.xs,
  },
  name: {
    fontSize: FONT_SIZE.lg,
    fontFamily: FONTS.semiBold,
    lineHeight: rf(26),
  },
  phoneNumber: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  quantities: {
    paddingVertical: SPACING.xs,
  },
  quantityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
  },
  quantityRowDivider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
  },
  quantityLabel: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  quantityValue: {
    fontSize: FONT_SIZE.lg,
    fontFamily: FONTS.semiBold,
  },
  unloadButton: {
    borderRadius: 5,
  },
  // Takes the place of the "Enter Unloaded Bags" button: same height, but not a button.
  unloadingDone: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    minHeight: ms(50),
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BUTTON_RADIUS,
    overflow: 'hidden',
    backgroundColor: COLORS.successSoft,
  },
  unloadingDoneText: {
    flexShrink: 1,
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
    color: COLORS.successStrong,
  },
  tripLoading: {
    minHeight: ms(50),
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Shown instead of the unloading button while there is no trip.
  noTrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  noTripText: {
    flex: 1,
    gap: SPACING.xs,
  },
  noTripTitle: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  noTripMessage: {
    fontSize: FONT_SIZE.sm,
    lineHeight: rf(20),
    color: COLORS.textMuted,
  },
  // Settings list: icon, label and control; rows run edge to edge so the press highlight does too.
  settings: {
    marginHorizontal: -SPACING.xl,
    paddingTop: SPACING.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderColor: COLORS.border,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xl,
    minHeight: ms(60),
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.sm,
  },
  settingRowPressed: {
    backgroundColor: COLORS.border,
  },
  settingTitle: {
    flex: 1,
    fontSize: FONT_SIZE.md,
  },
  signOutTitle: {
    color: COLORS.destructive,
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
