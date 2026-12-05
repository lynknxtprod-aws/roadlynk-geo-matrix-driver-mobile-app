import { StyleSheet } from 'react-native';

import { COLORS, FONT_SIZE, SPACING, BUTTON_RADIUS } from '../../constants/theme';
import { LOGO_ASPECT } from '../../constants/images';
import { ms, rw } from '../../constants/responsive';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: SPACING['2xl'],
    paddingTop: SPACING.sm,
    paddingBottom: SPACING['2xl'],
  },
  main: {
    flex: 1,
    justifyContent: 'center',
    gap: SPACING['2xl'],
  },
  hero: {
    alignItems: 'center',
  },
  logo: {
    width: rw(116),
    height: rw(116) / LOGO_ASPECT,
    marginBottom: SPACING.md,
  },
  brandAccent: {
    width: ms(28),
    height: 3,
    borderRadius: 999,
    backgroundColor: COLORS.accent,
  },
  form: {
    gap: SPACING.xl,
  },
  formError: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
  submit: {
    height: ms(52),
    borderRadius: BUTTON_RADIUS,
    marginTop: SPACING.xs,
  },
});
