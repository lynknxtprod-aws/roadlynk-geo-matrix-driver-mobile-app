import { StyleSheet } from 'react-native';

import { ms, rf } from '../../constants/responsive';
import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

const ICON_CIRCLE = ms(104);

export const styles = StyleSheet.create({
  // Fills the whole screen; top/bottom padding (safe area) is added in the component.
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: SPACING['2xl'],
  },
  // Takes all space above the buttons and centres the icon + text in it.
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.md,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  iconCircle: {
    width: ICON_CIRCLE,
    height: ICON_CIRCLE,
    borderRadius: ICON_CIRCLE / 2,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  iconCircleDestructive: {
    backgroundColor: COLORS.destructiveSoft,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    lineHeight: rf(32),
    fontFamily: FONTS.bold,
    textAlign: 'center',
  },
  message: {
    fontSize: FONT_SIZE.md,
    lineHeight: rf(24),
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    gap: SPACING.md,
  },
  action: {
    alignSelf: 'stretch',
  },
});
