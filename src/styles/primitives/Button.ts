import { StyleSheet } from 'react-native';

import { COLORS, FONTS, FONT_SIZE, shadowAccent, shadowSoft, SPACING, BUTTON_RADIUS } from '../../constants/theme';
import { ms } from '../../constants/responsive';

export const styles = StyleSheet.create({
  button: {
    height: ms(50),
    flexDirection: 'row',
    gap: SPACING.sm,
    borderRadius: BUTTON_RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING['2xl'],
  },
  gradient: {
    ...StyleSheet.absoluteFill,
    borderRadius: BUTTON_RADIUS, // round the fill itself so the iOS shadow isn't clipped
  },
  primary: {
    backgroundColor: COLORS.accent, // fallback under the gradient
    ...shadowAccent,
  },
  dark: {
    backgroundColor: COLORS.primary,
    ...shadowSoft,
  },
  secondary: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.input,
    ...shadowSoft,
  },
  secondaryPressed: {
    backgroundColor: COLORS.secondary,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  danger: {
    backgroundColor: COLORS.destructive,
  },
  pressed: {
    opacity: 0.88,
  },
  disabled: {
    opacity: 0.5,
  },
  title: {
    color: COLORS.textOnAccent,
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  titleDark: {
    color: COLORS.text,
  },
  titleGhost: {
    color: COLORS.textMuted,
  },
});
