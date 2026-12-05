import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONT_SIZE, SPACING } from '../constants/theme';
import { ms, rf } from '../constants/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    padding: SPACING['2xl'],
  },
  title: {
    fontSize: rf(22),
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: SPACING.md,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: rf(15),
    color: COLORS.textMuted,
    textAlign: 'center',
    marginBottom: SPACING['3xl'],
    lineHeight: rf(22),
  },
  button: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: SPACING['3xl'],
    paddingVertical: ms(14),
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING['2xl'],
  },
  buttonText: {
    color: COLORS.textOnAccent,
    fontSize: FONT_SIZE.md,
    fontWeight: '600',
  },
  errorBox: {
    backgroundColor: COLORS.secondary,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.sm,
    width: '100%',
    maxHeight: 300,
  },
  errorText: {
    fontSize: rf(11),
    fontFamily: 'monospace',
    color: COLORS.destructive,
  },
});
