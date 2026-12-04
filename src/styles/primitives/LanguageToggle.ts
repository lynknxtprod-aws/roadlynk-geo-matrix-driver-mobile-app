import { StyleSheet } from "react-native";

import { BORDER_RADIUS, COLORS, FONTS, FONT_SIZE, SPACING } from "../../constants/theme";

export const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    padding: 3,
    gap: 2,
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.secondary,
  },
  option: {
    minHeight: 34,
    minWidth: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.sm,
    borderRadius: BORDER_RADIUS.full,
  },
  selectedOption: {
    backgroundColor: COLORS.primary,
  },
  label: {
    color: COLORS.textMuted,
    fontSize: FONT_SIZE.xs,
    fontFamily: FONTS.medium,
  },
  tamilLabel: {
    fontSize: 11,
    fontFamily: FONTS.tamil,
    fontWeight: '500',
  },
  selectedLabel: {
    color: COLORS.textOnPrimary,
  },
});
