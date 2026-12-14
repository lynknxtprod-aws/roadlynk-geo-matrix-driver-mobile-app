import { StyleSheet } from 'react-native';

import { ms, rf } from '../../constants/responsive';
import { COLORS, FONTS, FONT_SIZE, SPACING, BORDER_RADIUS } from '../../constants/theme';

const ICON_CHIP = ms(84);

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  // flexGrow + center keeps the form in the middle of the screen on every phone height.
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SPACING.xl,
    paddingVertical: SPACING['2xl'],
  },
  form: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
    gap: SPACING.xl,
  },
  intro: {
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconChip: {
    width: ICON_CHIP,
    height: ICON_CHIP,
    borderRadius: ICON_CHIP / 2,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  introText: {
    alignItems: 'center',
    gap: SPACING.xs,
  },
  title: {
    fontSize: FONT_SIZE.xl,
    lineHeight: rf(32),
    fontFamily: FONTS.bold,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: FONT_SIZE.md,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  formError: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
  photoSection: {
    gap: SPACING.sm,
  },
  photoLabel: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  photo: {
    width: '100%',
    height: ms(220),
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.muted,
  },
  actions: {
    gap: SPACING.sm,
  },
});
