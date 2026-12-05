import { StyleSheet } from 'react-native';

import { ms } from '../../constants/responsive';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  // Slate navy bar, drawn under the Android gesture area too (bottom padding is added in the component).
  bar: {
    flexDirection: 'row',
    backgroundColor: COLORS.tabBar,
  },
  // Each tab fills its half of the bar edge to edge; the active one is a solid red rectangle.
  pill: {
    flex: 1,
    height: ms(60),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.lg,
  },
  pillActive: {
    backgroundColor: COLORS.accent,
  },
  pillPressed: {
    opacity: 0.75,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.medium,
    color: COLORS.tabInactive,
  },
  labelActive: {
    fontFamily: FONTS.semiBold,
    color: COLORS.white,
  },
});
