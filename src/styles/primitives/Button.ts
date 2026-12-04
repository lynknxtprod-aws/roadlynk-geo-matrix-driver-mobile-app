import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, shadowAccent, shadowSoft, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  button: {
    height: 50,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING['2xl'],
  },
  gradient: {
    ...StyleSheet.absoluteFill,
    borderRadius: BORDER_RADIUS.md, // round the fill itself so the iOS shadow isn't clipped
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
  titleTamil: {
    fontSize: 14,
  },
  titleDark: {
    color: COLORS.text,
  },
  titleGhost: {
    color: COLORS.textMuted,
  },
});
