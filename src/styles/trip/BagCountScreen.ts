import { StyleSheet } from 'react-native';

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING } from '../../constants/theme';

export const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  content: {
    padding: SPACING.xl,
  },
  card: {
    gap: SPACING.lg,
  },
  intro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  iconChip: {
    width: 48,
    height: 48,
    borderRadius: BORDER_RADIUS.lg,
    backgroundColor: COLORS.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.semiBold,
  },
  subtitle: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.textMuted,
  },
  ringingNote: {
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.semiBold,
    color: COLORS.accent,
  },
  options: {
    gap: SPACING.sm,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    minHeight: 56,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: COLORS.input,
    backgroundColor: COLORS.card,
  },
  optionSelected: {
    borderColor: COLORS.accent,
    backgroundColor: COLORS.accentSoft,
  },
  optionPressed: {
    opacity: 0.8,
  },
  optionLabel: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.medium,
    color: COLORS.textSecondary,
  },
  optionLabelSelected: {
    color: COLORS.accent,
    fontFamily: FONTS.semiBold,
  },
  formError: {
    fontSize: FONT_SIZE.sm,
    color: COLORS.destructive,
  },
});
