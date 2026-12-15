import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, shadowSoft, SPACING } from '../../constants/theme';
import { ms, rf } from '../../constants/responsive';

const AVATAR = ms(56);

// Tinted boxes with rounded corners need overflow: 'hidden', or Android draws square corners.
export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  // Padding is on the parts inside, so rows and the green footer can run edge to edge.
  card: {
    overflow: 'hidden',
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
    ...shadowSoft,
    elevation: 1,
  },
  divided: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  pressed: {
    opacity: 0.6,
  },

  // Driver
  identity: {
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  avatar: {
    width: AVATAR,
    height: AVATAR,
    borderRadius: AVATAR / 2,
    borderWidth: 1,
    borderColor: COLORS.accentRing,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.accentSoft,
  },
  avatarText: {
    fontSize: FONT_SIZE.lg,
    fontFamily: FONTS.bold,
    color: COLORS.accent,
  },
  identityDetails: {
    flex: 1,
    minWidth: 0,
    gap: SPACING.xs,
  },
  name: {
    fontSize: rf(17),
    fontFamily: FONTS.bold,
    lineHeight: rf(23),
  },
  phone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: ms(6),
  },
  phoneNumber: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },

  // Unloading status
  statusBody: {
    gap: SPACING.md,
    padding: SPACING.lg,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  statusTitle: {
    flex: 1,
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.semiBold,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.xs,
    paddingVertical: ms(3),
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    backgroundColor: COLORS.muted,
  },
  pillDot: {
    width: ms(7),
    height: ms(7),
    borderRadius: ms(7) / 2,
    backgroundColor: COLORS.textMuted,
  },
  pillText: {
    fontSize: FONT_SIZE.eyebrow,
    fontFamily: FONTS.semiBold,
    color: COLORS.textMuted,
  },
  doneFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderColor: COLORS.successRing,
    backgroundColor: COLORS.successSoft,
  },
  doneFooterText: {
    flexShrink: 1,
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.semiBold,
    color: COLORS.successStrong,
  },
  iconBox: {
    width: ms(36),
    height: ms(36),
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.muted,
  },
  iconBoxSignOut: {
    backgroundColor: COLORS.destructiveSoft,
  },
  tripLoading: {
    minHeight: ms(80),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
    gap: SPACING.xs,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.input,
    backgroundColor: COLORS.bg,
  },
  boxTitle: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  boxMessage: {
    fontSize: FONT_SIZE.sm,
    lineHeight: rf(21),
    color: COLORS.textMuted,
  },
  checkTrip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  checkTripIcon: {
    width: ms(20),
    height: ms(20),
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkTripText: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.semiBold,
    color: COLORS.accent,
  },
  tripError: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    overflow: 'hidden',
    backgroundColor: COLORS.destructiveSoft,
  },
  tripErrorText: {
    flexShrink: 1,
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
  unloadButton: {
    borderRadius: 5,
  },
  // Preferences
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
  },
  settingTitle: {
    flex: 1,
    fontSize: rf(15),
    fontFamily: FONTS.medium,
  },
  signOutTitle: {
    fontFamily: FONTS.semiBold,
    color: COLORS.destructive,
  },
});
