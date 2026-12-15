import { StyleSheet } from "react-native";

import { BUTTON_RADIUS, COLORS, FONTS } from "../../constants/theme";
import { ms, rf } from "../../constants/responsive";

const INSET = ms(4);

export const styles = StyleSheet.create({
  container: {
    width: ms(146),
    flexDirection: "row",
    alignItems: "center",
    padding: INSET,
    borderRadius: BUTTON_RADIUS,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.muted,
  },
  // Its width (one option) is measured in the component.
  pill: {
    position: "absolute",
    top: INSET,
    bottom: INSET,
    left: INSET,
    borderRadius: BUTTON_RADIUS,
    overflow: "hidden", // Android otherwise draws the fill with square corners
    backgroundColor: COLORS.primary,
  },
  option: {
    flex: 1,
    minHeight: ms(30),
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    color: COLORS.textMuted,
    fontSize: rf(13),
    fontFamily: FONTS.semiBold,
  },
  selectedLabel: {
    color: COLORS.textOnPrimary,
  },
});
