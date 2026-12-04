import { StyleSheet } from 'react-native';

import { COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING['3xl'],
    gap: SPACING.lg,
  },
  iconRing: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE['2xl'],
    color: COLORS.white,
    textAlign: 'center',
  },
  message: {
    fontSize: FONT_SIZE.md,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  button: {
    alignSelf: 'stretch',
    marginTop: SPACING['3xl'],
  },
});
