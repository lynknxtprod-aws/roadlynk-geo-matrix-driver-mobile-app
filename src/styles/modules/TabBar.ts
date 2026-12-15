import { StyleSheet } from 'react-native';

import { ms } from '../../constants/responsive';
import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  // White bar with a hairline on top, drawn under the Android gesture area too (bottom padding is added in the component).
  bar: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: SPACING.xs,
  },
  tabPressed: {
    opacity: 0.6,
  },
  // Light grey bubble behind the active tab's icon.
  iconPill: {
    width: ms(56),
    height: ms(32),
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden', // without this Android draws the tint with square corners
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: COLORS.tabBubble,
  },
  label: {
    fontSize: FONT_SIZE.eyebrow,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  labelActive: {
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
});
