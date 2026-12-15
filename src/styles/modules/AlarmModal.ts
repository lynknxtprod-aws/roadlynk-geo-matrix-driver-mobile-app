import { StyleSheet } from 'react-native';

import { ms, rf } from '../../constants/responsive';
import { COLORS, FONTS, FONT_SIZE, SPACING, BUTTON_RADIUS } from '../../constants/theme';

const RING = ms(180);
const ICON_CIRCLE = ms(116);

export const styles = StyleSheet.create({
  // Fills the whole screen; top/bottom padding (safe area) is added in the component.
  root: {
    flex: 1,
    paddingHorizontal: SPACING['2xl'],
  },
  // Takes all space above the button and centres the icon + text in it.
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  iconArea: {
    width: RING,
    height: RING,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.lg,
  },
  ring: {
    ...StyleSheet.absoluteFill,
    borderRadius: RING / 2,
    backgroundColor: COLORS.alarm,
  },
  iconCircle: {
    width: ICON_CIRCLE,
    height: ICON_CIRCLE,
    borderRadius: ICON_CIRCLE / 2,
    backgroundColor: COLORS.alarm,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE['2xl'],
    lineHeight: rf(38),
    color: COLORS.white,
    textAlign: 'center',
  },
  message: {
    fontSize: FONT_SIZE.md,
    lineHeight: rf(24),
    color: 'rgba(255, 255, 255, 0.92)',
    textAlign: 'center',
  },
  stopButton: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    minHeight: ms(60),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    paddingHorizontal: SPACING.xl,
    borderRadius: BUTTON_RADIUS,
    backgroundColor: COLORS.white,
    elevation: 6,
  },
  stopButtonPressed: {
    opacity: 0.85,
  },
  stopLabel: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.lg,
    color: COLORS.alarmDark,
    textAlign: 'center',
    flexShrink: 1,
  },
});
