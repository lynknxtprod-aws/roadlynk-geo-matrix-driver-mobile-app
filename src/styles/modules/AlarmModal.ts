import { StyleSheet } from 'react-native';

import {
  BORDER_RADIUS,
  COLORS,
  FONTS,
  FONT_SIZE,
  shadowCard,
  SPACING,
} from '../../constants/theme';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS['2xl'],
    borderWidth: 1,
    borderColor: COLORS.borderSoft,
    padding: SPACING['2xl'],
    gap: SPACING.lg,
    ...shadowCard,
  },
  iconRing: {
    width: 68,
    height: 68,
    borderRadius: BORDER_RADIUS.full,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZE.xl,
    color: COLORS.text,
    textAlign: 'center',
  },
  message: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 22,
  },
  button: {
    alignSelf: 'stretch',
    marginTop: SPACING.sm,
  },
});
