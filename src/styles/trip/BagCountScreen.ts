import { StyleSheet } from 'react-native';

import { ms, rf } from '../../constants/responsive';
import { COLORS, FONTS, FONT_SIZE, SPACING, BUTTON_RADIUS } from '../../constants/theme';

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
  ringingNote: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.semiBold,
    color: COLORS.accent,
    textAlign: 'center',
  },
  options: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.xs,
    minHeight: ms(56),
    paddingHorizontal: SPACING.sm,
    borderRadius: BUTTON_RADIUS,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  optionPressed: {
    opacity: 0.8,
  },
  optionLabel: {
    flexShrink: 1,
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.medium,
    color: COLORS.text,
    textAlign: 'center',
  },
  optionLabelSelected: {
    color: COLORS.textOnPrimary,
    fontFamily: FONTS.semiBold,
  },
  formError: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
});
