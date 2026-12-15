import { StyleSheet } from 'react-native';

import { LOGO_ASPECT } from '../../constants/images';
import { ms, rf } from '../../constants/responsive';
import { COLORS, FONTS, SPACING } from '../../constants/theme';

const LOGO_WIDTH = ms(68);

export const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.card,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  row: {
    minHeight: ms(64),
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
  },
  logo: {
    width: LOGO_WIDTH,
    height: LOGO_WIDTH / LOGO_ASPECT,
  },
  titles: {
    flex: 1,
    minWidth: 0,
  },
  appName: {
    fontFamily: FONTS.bold,
    fontSize: rf(17),
    lineHeight: rf(22),
    fontVariant: [], // tabular digits also widen the hyphen in "RoadLynk-Driver"
  },
  title: {
    fontFamily: FONTS.medium,
    fontSize: rf(12),
    lineHeight: rf(17),
    color: COLORS.textMuted,
  },
});
