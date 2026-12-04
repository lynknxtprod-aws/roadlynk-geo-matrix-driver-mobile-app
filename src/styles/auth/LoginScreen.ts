import { StyleSheet } from 'react-native';

import { COLORS, EYEBROW, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';
import { LOGO_ASPECT } from '../../constants/images';
import { rw } from '../../constants/responsive';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING['2xl'],
  },
  logo: {
    alignSelf: 'center',
    width: rw(150),
    height: rw(150) / LOGO_ASPECT,
  },
  card: {
    padding: SPACING['2xl'],
    gap: SPACING['2xl'],
  },
  header: {
    gap: SPACING.xs,
  },
  eyebrow: {
    ...EYEBROW,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    fontFamily: FONTS.semiBold,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
    lineHeight: 20,
  },
  form: {
    gap: SPACING.lg,
  },
  formError: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
  submit: {
    marginTop: SPACING.xs,
  },
});
