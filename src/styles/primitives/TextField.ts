import { StyleSheet } from "react-native";

import {
  BORDER_RADIUS,
  COLORS,
  FONTS,
  FONT_SIZE,
  SPACING,
  TABULAR_NUMS,
} from "../../constants/theme";
import { ms } from '../../constants/responsive';

export const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm,
  },
  label: {
    fontSize: FONT_SIZE.sm,
    fontFamily: FONTS.medium,
    color: COLORS.text,
  },
  // Outer wrapper draws the accent/20 focus ring, like the web `focus:ring-2`.
  ring: {
    borderRadius: BORDER_RADIUS.md + 3,
    borderWidth: 3,
    borderColor: "transparent",
    margin: -3,
  },
  ringFocused: {
    borderColor: COLORS.accentRing,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    height: ms(50),
    borderWidth: 1,
    borderColor: COLORS.input,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.card,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  inputRowFocused: {
    borderColor: COLORS.accent,
  },
  inputRowFocusedDark: {
    borderColor: COLORS.primary,
  },
  inputRowError: {
    borderColor: COLORS.destructive,
  },
  inputRowFilled: {
    height: ms(56),
    borderRadius: ms(14),
    borderColor: COLORS.secondary,
    backgroundColor: COLORS.secondary,
  },
  inputRowFilledFocused: {
    backgroundColor: COLORS.card,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.regular,
    color: COLORS.text,
    ...TABULAR_NUMS,
  },
  prefix: {
    fontSize: FONT_SIZE.md,
    fontFamily: FONTS.medium,
    color: COLORS.textSecondary,
  },
  prefixContainer: {
    height: "58%",
    justifyContent: "center",
    paddingRight: SPACING.md,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: COLORS.border,
  },
  suffix: {
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.medium,
    color: COLORS.textMuted,
  },
  error: {
    fontSize: FONT_SIZE.xs,
    color: COLORS.destructive,
  },
});
