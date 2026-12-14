import { StyleSheet } from "react-native";

import { COLORS, FONTS, FONT_SIZE, SPACING, BUTTON_RADIUS } from "../../constants/theme";
import { ms } from '../../constants/responsive';

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 3,
    gap: 2,
    borderRadius: BUTTON_RADIUS,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.secondary,
  },
  option: {
    minHeight: ms(34),
    minWidth: ms(44),
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.sm,
    borderRadius: BUTTON_RADIUS,
    overflow: "hidden", // Android otherwise draws the fill with square corners
  },
  selectedOption: {
    backgroundColor: COLORS.primary,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.medium,
  },
  selectedLabel: {
    color: COLORS.textOnPrimary,
  },
});
