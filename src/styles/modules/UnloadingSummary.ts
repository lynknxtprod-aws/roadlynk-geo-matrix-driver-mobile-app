import { StyleSheet } from 'react-native';

import { ms, rf } from '../../constants/responsive';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const RING_SIZE = ms(84);

export const styles = StyleSheet.create({
  textActive: {
    color: COLORS.warningStrong,
  },
  textDone: {
    color: COLORS.successStrong,
  },
  rowDivided: {
    borderTopWidth: 1,
    borderColor: COLORS.border,
  },
  label: {
    flex: 1,
    fontSize: rf(13),
    lineHeight: rf(18),
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.lg,
  },
  ring: {
    width: RING_SIZE,
    height: RING_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Starts the arc at the top instead of the right.
  ringSvg: {
    position: 'absolute',
    transform: [{ rotate: '-90deg' }],
  },
  percent: {
    fontSize: rf(17),
    fontFamily: FONTS.bold,
  },
  percentDone: {
    fontSize: rf(10),
    color: COLORS.successStrong,
  },
  rows: {
    flex: 1,
    minWidth: 0,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    paddingVertical: ms(6),
  },
  value: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.bold,
  },
});
