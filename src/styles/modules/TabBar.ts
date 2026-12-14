import { StyleSheet } from 'react-native';

import { ms } from '../../constants/responsive';
import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  // Soft grey bar with a hairline on top, drawn under the Android gesture area too (bottom padding is added in the component).
  bar: {
    flexDirection: 'row',
    backgroundColor: COLORS.tabBar,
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
  // White bubble behind the active tab's icon.
  iconPill: {
    width: ms(58),
    height: ms(30),
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden', // without this Android draws the tint with square corners
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPillActive: {
    backgroundColor: COLORS.white,
  },
  label: {
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  labelActive: {
    fontFamily: FONTS.bold,
    color: COLORS.text,
  },
});
